import type { AgentTarget } from "../lib/installer.js";
export declare function runUpdate(target?: string, options?: {
    yes?: boolean;
    dryRun?: boolean;
    agent?: AgentTarget;
}): Promise<void>;
