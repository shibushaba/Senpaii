import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, mkdir, lstat, unlink, rmdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENGINE_VERSION, MANIFEST_RELATIVE_PATH, projectIdentity, readManifest, writeManifest } from "./manifest.js";
import { detectProject, renderActivationYaml } from "./project.js";
import { normalizeNewlines } from "./text.js";
export function bundledAssetsDir() {
    return fileURLToPath(new URL("../../assets/project/", import.meta.url));
}
function sha256(content) {
    return createHash("sha256").update(content).digest("hex");
}
function destinationForAsset(assetPath) {
    // npm excludes files named .gitignore; ship this template under a package-safe name.
    return assetPath === ".cdk/cdk-gitignore" ? ".cdk/.gitignore" : assetPath;
}
async function walkFiles(directory, base = directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory())
            files.push(...await walkFiles(fullPath, base));
        else if (entry.isFile())
            files.push(path.relative(base, fullPath).split(path.sep).join("/"));
    }
    return files;
}
async function loadStaticAssets(assetsDir, agent) {
    const assets = new Map();
    for (const assetPath of await walkFiles(assetsDir)) {
        if (assetPath === ".cdk/activation.yaml")
            continue;
        if (assetPath.startsWith(".cursor/") && agent === "claude")
            continue;
        if (assetPath === "CLAUDE.md" && agent === "cursor")
            continue;
        if (assetPath.startsWith(".claude/") && agent === "cursor")
            continue;
        const destination = destinationForAsset(assetPath);
        assets.set(destination, await readFile(path.join(assetsDir, assetPath.split("/").join(path.sep))));
    }
    return assets;
}
async function loadAssets(projectRoot, assetsDir, agent) {
    const assets = await loadStaticAssets(assetsDir, agent);
    const project = await detectProject(projectRoot);
    assets.set(".cdk/activation.yaml", Buffer.from(renderActivationYaml(project), "utf8"));
    return new Map([...assets.entries()].sort(([a], [b]) => a.localeCompare(b)));
}
async function inspectDestination(root, relativePath) {
    let current = root;
    const segments = relativePath.split("/").filter(Boolean);
    for (let index = 0; index < segments.length; index++) {
        current = path.join(current, segments[index]);
        let info;
        try {
            info = await lstat(current);
        }
        catch (error) {
            if (error.code === "ENOENT")
                return "missing";
            throw error;
        }
        if (info.isSymbolicLink())
            return "blocked";
        if (index < segments.length - 1 && !info.isDirectory())
            return "blocked";
        if (index === segments.length - 1)
            return info.isFile() ? "file" : "blocked";
    }
    return "missing";
}
function renderAsset(relativePath, content, projectRoot) {
    const normalized = normalizeNewlines(content);
    if (relativePath === ".cdk/config.yaml") {
        const identity = projectIdentity(projectRoot);
        return normalized
            .replaceAll("replace-with-stable-project-slug", identity.id)
            .replaceAll("Replace with project name", identity.name);
    }
    return normalized;
}
function resolveInsideProject(root, relativePath) {
    const target = path.resolve(root, relativePath.split("/").join(path.sep));
    if (!target.startsWith(root + path.sep))
        throw new Error(`Unsafe managed path: ${relativePath}`);
    return target;
}
export async function buildInstallPlan(projectRoot, assetsDir = bundledAssetsDir(), agent = "cursor") {
    const root = path.resolve(projectRoot);
    const rootInfo = await lstat(root);
    if (rootInfo.isSymbolicLink() || !rootInfo.isDirectory()) {
        throw new Error("Target must be an existing, real project directory (not a symlink).");
    }
    const manifest = await readManifest(root);
    const managed = manifest?.files ?? {};
    const assets = await loadAssets(root, assetsDir, agent);
    const plan = [];
    for (const [relativePath, sourceContent] of assets) {
        const destination = resolveInsideProject(root, relativePath);
        const destinationState = await inspectDestination(root, relativePath);
        if (destinationState === "blocked") {
            plan.push({ relativePath, action: "skip-conflict", reason: "A path component is a symlink, directory, or non-directory; refusing to follow it." });
            continue;
        }
        const desiredHash = sha256(renderAsset(relativePath, sourceContent.toString("utf8"), root));
        const currentRecord = managed[relativePath];
        if (destinationState === "missing") {
            plan.push({ relativePath, action: "create" });
            continue;
        }
        const existingHash = sha256(await readFile(destination));
        if (!currentRecord) {
            plan.push({ relativePath, action: "skip-conflict", reason: "File exists but is not recorded as CDK-managed." });
        }
        else if (existingHash !== currentRecord.sha256) {
            plan.push({ relativePath, action: "skip-modified", reason: "Local file differs from the last CDK-managed version." });
        }
        else if (existingHash === desiredHash) {
            plan.push({ relativePath, action: "unchanged" });
        }
        else {
            plan.push({ relativePath, action: "update" });
        }
    }
    return plan;
}
export async function applyInstallPlan(projectRoot, _planned, assetsDir = bundledAssetsDir(), agent = "cursor") {
    const root = path.resolve(projectRoot);
    // Re-plan immediately before writing so files changed after the preview are protected.
    const plan = await buildInstallPlan(root, assetsDir, agent);
    const assets = await loadAssets(root, assetsDir, agent);
    const previous = await readManifest(root);
    const files = { ...(previous?.files ?? {}) };
    let created = 0;
    let updated = 0;
    let skipped = 0;
    let unchanged = 0;
    const now = new Date().toISOString();
    for (const item of plan) {
        if (item.action === "skip-conflict" || item.action === "skip-modified") {
            skipped++;
            continue;
        }
        if (item.action === "unchanged") {
            unchanged++;
            continue;
        }
        const raw = assets.get(item.relativePath);
        if (!raw)
            throw new Error(`CDK asset disappeared after planning: ${item.relativePath}`);
        const destination = resolveInsideProject(root, item.relativePath);
        const content = renderAsset(item.relativePath, raw.toString("utf8"), root);
        await mkdir(path.dirname(destination), { recursive: true });
        await writeFile(destination, content, "utf8");
        files[item.relativePath] = {
            sha256: sha256(content),
            engineVersion: ENGINE_VERSION,
            installedAt: now
        };
        if (item.action === "create")
            created++;
        else
            updated++;
    }
    const manifest = {
        schemaVersion: 1, engine: "cdk-kit", engineVersion: ENGINE_VERSION,
        installedAt: previous?.installedAt ?? now, updatedAt: now,
        project: projectIdentity(root), files
    };
    await writeManifest(root, manifest);
    return { created, updated, skipped, unchanged };
}
export async function uninstallManagedFiles(projectRoot) {
    const root = path.resolve(projectRoot);
    const manifest = await readManifest(root);
    if (!manifest)
        return { removed: 0, preserved: 0 };
    let removed = 0;
    let preserved = 0;
    const mirror = path.join(root, ".cdk", "global-mirror", "INDEX.md");
    try {
        const text = await readFile(mirror, "utf8");
        if (text.startsWith("<!-- generated_by: cdk-kit global-mirror -->"))
            await unlink(mirror);
    }
    catch (error) {
        if (error.code !== "ENOENT")
            throw error;
    }
    for (const [relativePath, record] of Object.entries(manifest.files)) {
        const state = await inspectDestination(root, relativePath);
        if (state === "blocked") {
            preserved++;
            continue;
        }
        if (state === "missing")
            continue;
        const target = resolveInsideProject(root, relativePath);
        const current = await readFile(target);
        if (sha256(current) === record.sha256) {
            await unlink(target);
            removed++;
        }
        else
            preserved++;
    }
    await unlink(path.join(root, MANIFEST_RELATIVE_PATH));
    const dirs = new Set();
    for (const relativePath of Object.keys(manifest.files)) {
        let parent = path.dirname(resolveInsideProject(root, relativePath));
        while (parent.startsWith(root + path.sep)) {
            dirs.add(parent);
            parent = path.dirname(parent);
        }
    }
    for (const directory of [...dirs].sort((a, b) => b.length - a.length)) {
        try {
            await rmdir(directory);
        }
        catch { /* Keep non-empty or user-owned directories. */ }
    }
    return { removed, preserved };
}
//# sourceMappingURL=installer.js.map