import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import path from "node:path";
import { buildInstallPlan, applyInstallPlan, type InstallPlanEntry, type AgentTarget } from "../lib/installer.js";
import { detectProject } from "../lib/project.js";

interface InitOptions { yes?: boolean; dryRun?: boolean; agent?: AgentTarget }

function printPlan(plan: InstallPlanEntry[]): void {
  for (const item of plan) {
    const label = ({ create: "CREATE", update: "UPDATE", unchanged: "KEEP",
      "skip-conflict": "SKIP (user file)", "skip-modified": "SKIP (locally modified)" } as const)[item.action];
    stdout.write(`  ${label.padEnd(25)} ${item.relativePath}${item.reason ? ` — ${item.reason}` : ""}\n`);
  }
}

async function confirm(): Promise<boolean> {
  if (!stdin.isTTY || !stdout.isTTY) return false;
  const rl = createInterface({ input: stdin, output: stdout });
  try { return ["y", "yes"].includes((await rl.question("Apply this plan? [y/N] ")).trim().toLowerCase()); }
  finally { rl.close(); }
}

export async function runInit(target = ".", options: InitOptions = {}): Promise<void> {
  const root = path.resolve(target);
  const agent = options.agent ?? "cursor";
  if (!["cursor", "claude", "both"].includes(agent)) throw new Error("--agent must be cursor, claude, or both.");
  const project = await detectProject(root);
  const plan = await buildInstallPlan(root, undefined, agent);
  stdout.write(`\nCDK project setup: ${project.name}\nProject: ${root}\nAgent integration: ${agent}\nDetected profiles: ${project.profiles.join(", ") || "none (general guidance)"}\n`);
  const activeGates = project.gates.filter(gate => gate.status === "active").map(gate => gate.id);
  stdout.write(`Active quality gates: ${activeGates.join(", ")}\n\n`);
  printPlan(plan);
  const actionable = plan.some(item => item.action === "create" || item.action === "update");
  if (!actionable) { stdout.write("\nNo file changes are required.\n"); return; }
  if (options.dryRun) { stdout.write("\nDry run only. No files were changed.\n"); return; }
  const approved = options.yes === true || await confirm();
  if (!approved) { stdout.write("\nNothing changed. Re-run with --yes to apply the displayed plan.\n"); return; }
  const result = await applyInstallPlan(root, plan, undefined, agent);
  stdout.write(`\nCDK initialized for ${agent}. Created: ${result.created}, updated: ${result.updated}, skipped: ${result.skipped}, unchanged: ${result.unchanged}.\n`);
  stdout.write("Project memory remains shared in .cdk/ across selected agents. No application source files were changed.\n");
}
