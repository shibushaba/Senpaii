import { lstat, mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { detectProject } from "./project.js";
import { readManifest } from "./manifest.js";

export const DELIVERY_SCHEMA_VERSION = 1;
export const RISK_PROFILES = ["lightweight", "standard", "enhanced", "critical"] as const;
export type RiskProfile = (typeof RISK_PROFILES)[number];
export const WORK_TYPES = ["feature", "bug", "task", "chore", "spike", "maintenance"] as const;
export type WorkType = (typeof WORK_TYPES)[number];
export const WORK_PRIORITIES = ["low", "medium", "high", "critical"] as const;
export type WorkPriority = (typeof WORK_PRIORITIES)[number];
export const WORK_STATUSES = ["backlog", "in-progress", "blocked", "done", "cancelled"] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export interface LifecyclePhase { id: string; name: string; purpose: string; outputs: string[] }
export interface LifecycleCatalog { schemaVersion: number; phases: LifecyclePhase[] }
export interface DeliveryProject {
  schemaVersion: number; id: string; name: string; createdAt: string; engineVersion: string;
  riskProfile: RiskProfile; technologyProfiles: string[];
}
export interface PhaseTransition { from: string; to: string; approvedBy: string; evidence: string; at: string }
export interface DeliveryState {
  schemaVersion: number; projectId: string; currentPhase: string; completedPhases: string[];
  blockers: string[]; nextActions: string[]; phaseHistory: PhaseTransition[]; updatedAt: string;
}
export interface WorkItem {
  schemaVersion: number; id: string; title: string; type: WorkType; priority: WorkPriority;
  status: WorkStatus; summary: string; acceptanceCriteria: string[]; createdAt: string; updatedAt: string;
}
export interface InitializeOptions { name?: string | undefined; riskProfile?: RiskProfile | undefined }
export interface CreateWorkOptions {
  title: string; type?: WorkType; priority?: WorkPriority; summary?: string; acceptanceCriteria?: string[];
}

const PROJECT_FILE = path.join(".cdk", "project.json");
const STATE_FILE = path.join(".cdk", "state.json");
const WORK_DIR = path.join(".cdk", "work-items");
const DELIVERY_DIR = path.join(".cdk", "delivery");
const LIFE_FILE = path.join(DELIVERY_DIR, "lifecycle.json");
const RISK_FILE = path.join(DELIVERY_DIR, "risk-profiles.json");
const LOCK_FILE = path.join(".cdk", ".delivery.lock");
const now = () => new Date().toISOString();
const slug = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";

function nonEmpty(value: string, label: string): string {
  const v = value.trim();
  if (!v) throw new Error(label + " must not be empty.");
  if (v.length > 500) throw new Error(label + " must be 500 characters or fewer.");
  return v;
}
async function assertProjectRoot(root: string): Promise<void> {
  const info = await lstat(root);
  const cdk = await lstat(path.join(root, ".cdk")).catch((e: unknown) => {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  });
  if (info.isSymbolicLink() || !info.isDirectory() || !cdk || cdk.isSymbolicLink() || !cdk.isDirectory()) {
    throw new Error("CDK is not initialized in a real project directory. Run cdk-kit init --agent both first.");
  }
}
async function ensureDir(p: string, label: string): Promise<void> {
  try {
    const info = await lstat(p);
    if (info.isSymbolicLink() || !info.isDirectory()) throw new Error(label + " must be a real directory.");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    await mkdir(p);
  }
}
async function withLock<T>(root: string, fn: () => Promise<T>): Promise<T> {
  const lock = path.join(root, LOCK_FILE);
  try {
    await writeFile(lock, JSON.stringify({ pid: process.pid, createdAt: now() }) + "\n", { flag: "wx" });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error("Another CDK delivery write is in progress, or a stale .cdk/.delivery.lock exists. Verify no CDK process is active before removing a stale lock.");
    }
    throw e;
  }
  try { return await fn(); }
  finally { await unlink(lock).catch(() => undefined); }
}
async function readJson<T>(file: string, label: string): Promise<T> {
  try {
    const info = await lstat(file);
    if (info.isSymbolicLink() || !info.isFile()) throw new Error(label + " must be a regular file, not a symlink.");
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new Error(label + " is missing.");
    if (e instanceof SyntaxError) throw new Error(label + " contains invalid JSON.");
    throw e;
  }
}
async function writeJson(file: string, value: unknown): Promise<void> {
  const temp = file + "." + process.pid + "." + randomUUID() + ".tmp";
  await writeFile(temp, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
  try { await rename(temp, file); }
  catch (e) { await unlink(temp).catch(() => undefined); throw e; }
}
async function projectState(root: string): Promise<{ project: DeliveryProject; state: DeliveryState }> {
  await assertProjectRoot(root);
  const project = await readJson<DeliveryProject>(path.join(root, PROJECT_FILE), "Project metadata");
  const state = await readJson<DeliveryState>(path.join(root, STATE_FILE), "Project state");
  if (project.schemaVersion !== DELIVERY_SCHEMA_VERSION || state.schemaVersion !== DELIVERY_SCHEMA_VERSION) {
    throw new Error("Unsupported delivery schema. Supported schema: " + DELIVERY_SCHEMA_VERSION + ".");
  }
  if (project.id !== state.projectId) throw new Error("Project metadata and state refer to different project IDs.");
  return { project, state };
}
export async function readLifecycle(root: string): Promise<LifecycleCatalog> {
  const data = await readJson<LifecycleCatalog>(path.join(root, LIFE_FILE), "Lifecycle catalog");
  if (data.schemaVersion !== DELIVERY_SCHEMA_VERSION || !Array.isArray(data.phases) || data.phases.length !== 11) {
    throw new Error("Lifecycle catalog is invalid or uses an unsupported schema.");
  }
  if (data.phases.some((p, i) => p.id !== "E" + i || !p.name || !Array.isArray(p.outputs))) {
    throw new Error("Lifecycle catalog must define ordered phases E0 through E10.");
  }
  return data;
}
async function readRiskProfiles(root: string): Promise<void> {
  const data = await readJson<{ schemaVersion: number; profiles: Array<{ id: string }> }>(path.join(root, RISK_FILE), "Risk-profile catalog");
  if (data.schemaVersion !== DELIVERY_SCHEMA_VERSION || !Array.isArray(data.profiles)) {
    throw new Error("Risk-profile catalog is invalid or uses an unsupported schema.");
  }
  const ids = data.profiles.map(p => p.id);
  if (ids.length !== RISK_PROFILES.length || RISK_PROFILES.some(id => !ids.includes(id))) {
    throw new Error("Risk-profile catalog must define lightweight, standard, enhanced and critical.");
  }
}
export async function initializeDeliveryProject(root: string, options: InitializeOptions = {}): Promise<DeliveryProject> {
  const r = path.resolve(root);
  await assertProjectRoot(r);
  const manifest = await readManifest(r);
  if (!manifest) throw new Error("CDK files are not installed. Run cdk-kit init --agent both first.");
  const riskProfile = options.riskProfile ?? "standard";
  if (!RISK_PROFILES.includes(riskProfile)) throw new Error("Invalid risk profile: " + riskProfile);
  const detected = await detectProject(r);
  const name = nonEmpty(options.name ?? detected.name, "Project name");
  await readLifecycle(r);
  await readRiskProfiles(r);
  const deliveryDirs: Array<[string, string]> = [
    [WORK_DIR, "Work-item storage"], [path.join(".cdk", "plans"), "Plan storage"],
    [path.join(".cdk", "risks"), "Risk storage"], [path.join(".cdk", "approvals"), "Approval storage"],
    [path.join(".cdk", "evidence"), "Evidence storage"]
  ];
  for (const [rel, label] of deliveryDirs) await ensureDir(path.join(r, rel), label);
  const projectPath = path.join(r, PROJECT_FILE);
  const statePath = path.join(r, STATE_FILE);
  const createdAt = now();
  const project: DeliveryProject = {
    schemaVersion: DELIVERY_SCHEMA_VERSION, id: slug(name), name, createdAt,
    engineVersion: manifest.engineVersion, riskProfile, technologyProfiles: detected.profiles
  };
  const state: DeliveryState = {
    schemaVersion: DELIVERY_SCHEMA_VERSION, projectId: project.id, currentPhase: "E0",
    completedPhases: [], blockers: [], nextActions: ["Confirm project context and constraints."],
    phaseHistory: [], updatedAt: createdAt
  };
  return withLock(r, async () => {
    const exists = await Promise.all([projectPath, statePath].map(p => lstat(p).then(() => true).catch((e: unknown) => {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return false;
      throw e;
    })));
    if (exists.some(Boolean)) throw new Error("Delivery project is already initialized; existing data was not changed.");
    await writeJson(projectPath, project);
    try { await writeJson(statePath, state); }
    catch (e) { await unlink(projectPath).catch(() => undefined); throw e; }
    return project;
  });
}
export async function listWorkItems(root: string): Promise<WorkItem[]> {
  const r = path.resolve(root);
  await assertProjectRoot(r);
  const dir = path.join(r, WORK_DIR);
  let names: string[];
  try {
    const info = await lstat(dir);
    if (info.isSymbolicLink() || !info.isDirectory()) throw new Error(".cdk/work-items must be a real directory.");
    names = await readdir(dir);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
  const items: WorkItem[] = [];
  for (const name of names.filter(n => /^WORK-\d{4,}\.json$/i.test(n)).sort()) {
    const item = await readJson<WorkItem>(path.join(dir, name), "Work item " + name);
    if (item.schemaVersion !== DELIVERY_SCHEMA_VERSION || !/^WORK-\d{4,}$/.test(item.id) || name.toUpperCase() !== item.id + ".JSON") {
      throw new Error("Work item " + name + " has an unsupported schema or ID mismatch.");
    }
    items.push(item);
  }
  return items;
}
export async function getDeliveryStatus(root: string): Promise<{ project: DeliveryProject; state: DeliveryState; phase: LifecyclePhase; workItems: WorkItem[] }> {
  const r = path.resolve(root);
  const [records, lifecycle, workItems] = await Promise.all([projectState(r), readLifecycle(r), listWorkItems(r)]);
  const phase = lifecycle.phases.find(p => p.id === records.state.currentPhase);
  if (!phase) throw new Error("Current phase " + records.state.currentPhase + " is not in the lifecycle catalog.");
  if (![records.state.completedPhases, records.state.blockers, records.state.nextActions, records.state.phaseHistory].every(Array.isArray)) {
    throw new Error("Project state contains invalid arrays. Run cdk-kit project validate.");
  }
  return { ...records, phase, workItems };
}
export async function validateDeliveryProject(root: string): Promise<string[]> {
  const issues: string[] = [];
  try {
    const { project, state } = await projectState(path.resolve(root));
    if (!project.name.trim()) issues.push("Project name is missing.");
    if (!RISK_PROFILES.includes(project.riskProfile)) issues.push("Unknown risk profile: " + project.riskProfile);
    if (!Array.isArray(project.technologyProfiles)) issues.push("technologyProfiles must be an array.");
    const lifecycle = await readLifecycle(path.resolve(root));
    await readRiskProfiles(path.resolve(root));
    const ids = new Set(lifecycle.phases.map(p => p.id));
    if (!ids.has(state.currentPhase)) issues.push("Unknown current phase: " + state.currentPhase);
    if (!Array.isArray(state.completedPhases) || state.completedPhases.some(id => !ids.has(id))) issues.push("completedPhases contains an invalid phase ID.");
    if (![state.blockers, state.nextActions, state.phaseHistory].every(Array.isArray)) issues.push("Project state arrays are invalid.");
    const items = await listWorkItems(root);
    for (const item of items) {
      if (!item.title.trim()) issues.push("Work item " + item.id + " has no title.");
      if (!WORK_STATUSES.includes(item.status)) issues.push("Work item " + item.id + " has an invalid status.");
      if (!Array.isArray(item.acceptanceCriteria)) issues.push("Work item " + item.id + " has invalid acceptance criteria.");
    }
  } catch (e) { issues.push(e instanceof Error ? e.message : String(e)); }
  return issues;
}
export async function createWorkItem(root: string, options: CreateWorkOptions): Promise<WorkItem> {
  const r = path.resolve(root);
  return withLock(r, async () => {
    await projectState(r);
    const title = nonEmpty(options.title, "Work item title");
    const type = options.type ?? "task";
    const priority = options.priority ?? "medium";
    if (!WORK_TYPES.includes(type)) throw new Error("Invalid work type: " + type);
    if (!WORK_PRIORITIES.includes(priority)) throw new Error("Invalid priority: " + priority);
    const acceptanceCriteria = (options.acceptanceCriteria ?? []).map((v, i) => nonEmpty(v, "Acceptance criterion " + (i + 1)));
    const items = await listWorkItems(r);
    const highest = items.reduce((n, item) => Math.max(n, Number(item.id.slice(5)) || 0), 0);
    const id = "WORK-" + String(highest + 1).padStart(4, "0");
    const at = now();
    const item: WorkItem = {
      schemaVersion: DELIVERY_SCHEMA_VERSION, id, title, type, priority, status: "backlog",
      summary: (options.summary ?? "").trim(), acceptanceCriteria, createdAt: at, updatedAt: at
    };
    await writeFile(path.join(r, WORK_DIR, id + ".json"), JSON.stringify(item, null, 2) + "\n", { flag: "wx" });
    return item;
  });
}
export async function updateWorkStatus(root: string, id: string, status: WorkStatus): Promise<WorkItem> {
  const r = path.resolve(root);
  return withLock(r, async () => {
    await projectState(r);
    if (!/^WORK-\d{4,}$/.test(id)) throw new Error("Work item ID must look like WORK-0001.");
    if (!WORK_STATUSES.includes(status)) throw new Error("Invalid work status: " + status);
    const existing = await listWorkItems(r);
    if (!existing.some(item => item.id === id)) throw new Error("Work item " + id + " does not exist.");
    const file = path.join(r, WORK_DIR, id + ".json");
    const item = await readJson<WorkItem>(file, "Work item " + id);
    const updated = { ...item, status, updatedAt: now() };
    await writeJson(file, updated);
    return updated;
  });
}
export async function advancePhase(root: string, approvedByValue: string, evidenceValue: string): Promise<PhaseTransition> {
  const r = path.resolve(root);
  return withLock(r, async () => {
    const { project, state } = await projectState(r);
    const lifecycle = await readLifecycle(r);
    const index = lifecycle.phases.findIndex(p => p.id === state.currentPhase);
    if (index < 0) throw new Error("Current phase " + state.currentPhase + " is not in the lifecycle catalog.");
    if (index >= lifecycle.phases.length - 1) throw new Error("E10 is the final lifecycle phase; no next phase exists.");
    const approvedBy = nonEmpty(approvedByValue, "Approver");
    const evidence = nonEmpty(evidenceValue, "Phase evidence");
    const next = lifecycle.phases[index + 1];
    if (!next) throw new Error("Next lifecycle phase is missing.");
    const transition: PhaseTransition = { from: state.currentPhase, to: next.id, approvedBy, evidence, at: now() };
    const updated: DeliveryState = {
      ...state, currentPhase: next.id,
      completedPhases: Array.from(new Set([...state.completedPhases, state.currentPhase])),
      phaseHistory: [...state.phaseHistory, transition],
      nextActions: ["Review entry criteria for " + next.id + " — " + next.name + "."],
      updatedAt: transition.at
    };
    if (updated.projectId !== project.id) throw new Error("Project state identity mismatch.");
    await writeJson(path.join(r, STATE_FILE), updated);
    return transition;
  });
}
