import { type AgentTarget } from "../lib/installer.js";
interface InitOptions {
    yes?: boolean;
    dryRun?: boolean;
    agent?: AgentTarget;
}
export declare function runInit(target?: string, options?: InitOptions): Promise<void>;
export {};
