import { runInit } from "./init.js";
import type { AgentTarget } from "../lib/installer.js";

export async function runUpdate(target = ".", options: { yes?: boolean; dryRun?: boolean; agent?: AgentTarget } = {}): Promise<void> {
  await runInit(target, options);
}
