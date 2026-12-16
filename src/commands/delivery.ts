import { Command } from "commander";
import { stdout } from "node:process";
import {
  advancePhase, createWorkItem, getDeliveryStatus, initializeDeliveryProject, listWorkItems,
  readLifecycle, updateWorkStatus, validateDeliveryProject, RISK_PROFILES, WORK_PRIORITIES,
  WORK_STATUSES, WORK_TYPES, type RiskProfile, type WorkPriority, type WorkStatus, type WorkType
} from "../lib/delivery.js";
import { detectProject } from "../lib/project.js";

const printJson = (value: unknown) => stdout.write(JSON.stringify(value, null, 2) + "\n");
const collect = (value: string, previous: string[] = []) => [...previous, value];

export function registerDeliveryCommands(program: Command): void {
  const project = program.command("project").description("Manage the CDK engineering delivery project");
  project.command("init").description("Preview or initialize delivery metadata and lifecycle state")
    .argument("[path]", "project directory", ".").option("--name <name>", "project display name")
    .option("--risk-profile <profile>", "lightweight, standard, enhanced, critical", "standard")
    .option("-y, --yes", "write project metadata and state")
    .action(async (target: string, options: { name?: string; riskProfile: string; yes?: boolean }) => {
      if (!RISK_PROFILES.includes(options.riskProfile as RiskProfile)) throw new Error("Invalid risk profile: " + options.riskProfile);
      const detected = await detectProject(target);
      stdout.write("Project: " + (options.name?.trim() || detected.name) + "\nRisk profile: " + options.riskProfile +
        "\nTechnology profiles: " + (detected.profiles.join(", ") || "none") + "\nInitial phase: E0 — Project context\n");
      if (!options.yes) { stdout.write("Preview only. Re-run with --yes to write .cdk/project.json and .cdk/state.json.\n"); return; }
      const created = await initializeDeliveryProject(target, { name: options.name, riskProfile: options.riskProfile as RiskProfile });
      stdout.write("Initialized CDK delivery project " + created.id + ".\n");
    });

  project.command("status").description("Show engineering lifecycle and work status")
    .argument("[path]", "project directory", ".").option("--json", "print machine-readable status")
    .action(async (target: string, options: { json?: boolean }) => {
      const s = await getDeliveryStatus(target);
      if (options.json) { printJson(s); return; }
      const open = s.workItems.filter(item => !["done", "cancelled"].includes(item.status));
      stdout.write("Project: " + s.project.name + " (" + s.project.id + ")\nRisk profile: " + s.project.riskProfile +
        "\nTechnology profiles: " + (s.project.technologyProfiles.join(", ") || "none") +
        "\nCurrent phase: " + s.phase.id + " — " + s.phase.name +
        "\nCompleted phases: " + (s.state.completedPhases.join(", ") || "none") +
        "\nWork items: " + s.workItems.length + " total, " + open.length + " open\nBlockers: " + s.state.blockers.length + "\n");
    });

  project.command("validate").description("Validate delivery metadata, lifecycle and work items")
    .argument("[path]", "project directory", ".").option("--json", "print machine-readable result")
    .action(async (target: string, options: { json?: boolean }) => {
      const issues = await validateDeliveryProject(target);
      if (options.json) { printJson({ valid: issues.length === 0, issues }); return; }
      if (!issues.length) { stdout.write("CDK delivery project is valid.\n"); return; }
      stdout.write("CDK delivery project has " + issues.length + " issue(s):\n");
      for (const issue of issues) stdout.write("- " + issue + "\n");
      process.exitCode = 1;
    });

  const work = program.command("work").description("Create and manage engineering work items");
  work.command("create").description("Preview a work item; add --yes to save")
    .argument("<title>", "work item title").argument("[path]", "project directory", ".")
    .option("--type <type>", "feature, bug, task, chore, spike, maintenance", "task")
    .option("--priority <priority>", "low, medium, high, critical", "medium")
    .option("--summary <summary>", "short problem/context summary", "")
    .option("--acceptance <criterion>", "acceptance criterion (repeatable)", collect, [])
    .option("-y, --yes", "write work item")
    .action(async (title: string, target: string, o: { type: string; priority: string; summary: string; acceptance: string[]; yes?: boolean }) => {
      if (!WORK_TYPES.includes(o.type as WorkType)) throw new Error("Invalid work type: " + o.type);
      if (!WORK_PRIORITIES.includes(o.priority as WorkPriority)) throw new Error("Invalid priority: " + o.priority);
      const items = await listWorkItems(target);
      const id = "WORK-" + String(items.reduce((n, i) => Math.max(n, Number(i.id.slice(5)) || 0), 0) + 1).padStart(4, "0");
      stdout.write("Work item preview\nID: " + id + "\nTitle: " + title + "\nType: " + o.type + "\nPriority: " + o.priority + "\nAcceptance criteria: " + o.acceptance.length + "\n");
      if (!o.yes) { stdout.write("Preview only. Re-run with --yes to save.\n"); return; }
      const item = await createWorkItem(target, { title, type: o.type as WorkType, priority: o.priority as WorkPriority, summary: o.summary, acceptanceCriteria: o.acceptance });
      stdout.write("Created " + item.id + ".\n");
    });

  work.command("list").description("List engineering work items")
    .argument("[path]", "project directory", ".").option("--json", "print machine-readable work items")
    .action(async (target: string, options: { json?: boolean }) => {
      const items = await listWorkItems(target);
      if (options.json) { printJson(items); return; }
      if (!items.length) { stdout.write("No work items. Create one with cdk-kit work create.\n"); return; }
      for (const item of items) stdout.write(item.id + "  " + item.status.padEnd(11) + " " + item.priority.padEnd(8) + " " + item.title + "\n");
    });

  work.command("update").description("Update work status (requires --yes)")
    .argument("<id>", "work item ID").argument("[path]", "project directory", ".")
    .requiredOption("--status <status>", "backlog, in-progress, blocked, done, cancelled")
    .option("-y, --yes", "confirm update")
    .action(async (id: string, target: string, o: { status: string; yes?: boolean }) => {
      if (!WORK_STATUSES.includes(o.status as WorkStatus)) throw new Error("Invalid work status: " + o.status);
      if (!o.yes) { stdout.write("Preview only: update " + id + " to " + o.status + ". Re-run with --yes.\n"); return; }
      const item = await updateWorkStatus(target, id, o.status as WorkStatus);
      stdout.write("Updated " + item.id + ": " + item.status + ".\n");
    });

  const phase = program.command("phase").description("Inspect and advance engineering lifecycle");
  phase.command("list").description("List lifecycle phases and progress")
    .argument("[path]", "project directory", ".").option("--json", "print machine-readable phases")
    .action(async (target: string, options: { json?: boolean }) => {
      const s = await getDeliveryStatus(target);
      const catalog = await readLifecycle(target);
      const data = catalog.phases.map(p => ({ ...p, status: s.state.completedPhases.includes(p.id) ? "completed" : p.id === s.state.currentPhase ? "current" : "upcoming" }));
      if (options.json) { printJson(data); return; }
      for (const p of data) stdout.write(p.id + "  " + p.status.padEnd(9) + " " + p.name + "\n");
    });
  phase.command("advance").description("Advance one phase with approver and evidence")
    .argument("[path]", "project directory", ".").requiredOption("--approved-by <name>", "human approver name/role")
    .requiredOption("--evidence <description>", "evidence supporting completion of current phase")
    .option("-y, --yes", "confirm phase transition")
    .action(async (target: string, o: { approvedBy: string; evidence: string; yes?: boolean }) => {
      const s = await getDeliveryStatus(target);
      if (!o.yes) {
        stdout.write("Preview only: advance " + s.state.currentPhase + " — " + s.phase.name +
          "\nApprover: " + o.approvedBy + "\nEvidence: " + o.evidence + "\nRe-run with --yes to record.\n");
        return;
      }
      const t = await advancePhase(target, o.approvedBy, o.evidence);
      stdout.write("Advanced " + t.from + " -> " + t.to + ". Approver and evidence recorded in .cdk/state.json.\n");
    });
}
