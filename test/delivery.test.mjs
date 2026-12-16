import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, copyFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  advancePhase, createWorkItem, getDeliveryStatus, initializeDeliveryProject,
  listWorkItems, updateWorkStatus, validateDeliveryProject
} from "../dist/lib/delivery.js";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const lifeAsset = path.join(rootDir, "assets/project/.cdk/delivery/lifecycle.json");
const riskAsset = path.join(rootDir, "assets/project/.cdk/delivery/risk-profiles.json");

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), "cdk-delivery-test-"));
  await mkdir(path.join(root, ".cdk/delivery"), { recursive: true });
  await mkdir(path.join(root, ".cdk/work-items"), { recursive: true });
  await copyFile(lifeAsset, path.join(root, ".cdk/delivery/lifecycle.json"));
  await copyFile(riskAsset, path.join(root, ".cdk/delivery/risk-profiles.json"));
  const at = new Date().toISOString();
  await writeFile(path.join(root, ".cdk/cli-manifest.json"), JSON.stringify({
    schemaVersion: 1, engine: "cdk-kit", engineVersion: "0.5.0", installedAt: at,
    updatedAt: at, project: { id: "fixture", name: "fixture" }, files: {}
  }));
  await writeFile(path.join(root, "package.json"), JSON.stringify({
    name: "delivery-fixture", dependencies: { react: "^19.0.0", vite: "^6.0.0", typescript: "^5.8.0" }
  }));
  return root;
}

test("initializes versioned project metadata and lifecycle state", async () => {
  const root = await fixture();
  try {
    const project = await initializeDeliveryProject(root, { name: "Example Product", riskProfile: "enhanced" });
    assert.equal(project.id, "example-product");
    assert.equal(project.riskProfile, "enhanced");
    const status = await getDeliveryStatus(root);
    assert.equal(status.state.currentPhase, "E0");
    assert.equal(status.phase.id, "E0");
    assert.equal((await validateDeliveryProject(root)).length, 0);
    await assert.rejects(() => initializeDeliveryProject(root), /already initialized/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("creates stable work IDs, validates inputs and updates status", async () => {
  const root = await fixture();
  try {
    await initializeDeliveryProject(root);
    const first = await createWorkItem(root, {
      title: "Add custom payment amount", type: "feature", priority: "high",
      summary: "Allow an operator to enter a custom amount.",
      acceptanceCriteria: ["A valid amount can be entered.", "Negative amounts are rejected."]
    });
    const second = await createWorkItem(root, { title: "Fix rounding", type: "bug" });
    assert.equal(first.id, "WORK-0001");
    assert.equal(second.id, "WORK-0002");
    assert.equal((await listWorkItems(root)).length, 2);
    assert.equal((await updateWorkStatus(root, first.id, "in-progress")).status, "in-progress");
    await assert.rejects(() => createWorkItem(root, { title: "  " }), /must not be empty/);
    await assert.rejects(() => updateWorkStatus(root, first.id, "unknown"), /Invalid work status/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("records sequential phase advance with human-entered approver and evidence", async () => {
  const root = await fixture();
  try {
    await initializeDeliveryProject(root);
    const transition = await advancePhase(root, "Project owner", "Repository and constraints reviewed.");
    assert.equal(transition.from, "E0");
    assert.equal(transition.to, "E1");
    const status = await getDeliveryStatus(root);
    assert.equal(status.state.currentPhase, "E1");
    assert.deepEqual(status.state.completedPhases, ["E0"]);
    assert.equal(status.state.phaseHistory[0].approvedBy, "Project owner");
    await assert.rejects(() => advancePhase(root, "", "evidence"), /Approver must not be empty/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("a stale project lock prevents concurrent delivery writes", async () => {
  const root = await fixture();
  try {
    await initializeDeliveryProject(root);
    const lock = path.join(root, ".cdk/.delivery.lock");
    await writeFile(lock, JSON.stringify({ pid: 1 }));
    await assert.rejects(() => createWorkItem(root, { title: "Do not race" }), /Another CDK delivery write is in progress/);
    await rm(lock, { force: true });
    assert.equal((await listWorkItems(root)).length, 0);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("validation detects invalid current phase", async () => {
  const root = await fixture();
  try {
    await initializeDeliveryProject(root);
    const statePath = path.join(root, ".cdk/state.json");
    const state = JSON.parse(await readFile(statePath, "utf8"));
    state.currentPhase = "E99";
    await writeFile(statePath, JSON.stringify(state));
    const issues = await validateDeliveryProject(root);
    assert.ok(issues.some(issue => issue.includes("Unknown current phase: E99")));
  } finally { await rm(root, { recursive: true, force: true }); }
});
