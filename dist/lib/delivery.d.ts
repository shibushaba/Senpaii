export declare const DELIVERY_SCHEMA_VERSION = 1;
export declare const RISK_PROFILES: readonly ["lightweight", "standard", "enhanced", "critical"];
export type RiskProfile = (typeof RISK_PROFILES)[number];
export declare const WORK_TYPES: readonly ["feature", "bug", "task", "chore", "spike", "maintenance"];
export type WorkType = (typeof WORK_TYPES)[number];
export declare const WORK_PRIORITIES: readonly ["low", "medium", "high", "critical"];
export type WorkPriority = (typeof WORK_PRIORITIES)[number];
export declare const WORK_STATUSES: readonly ["backlog", "in-progress", "blocked", "done", "cancelled"];
export type WorkStatus = (typeof WORK_STATUSES)[number];
export interface LifecyclePhase {
    id: string;
    name: string;
    purpose: string;
    outputs: string[];
}
export interface LifecycleCatalog {
    schemaVersion: number;
    phases: LifecyclePhase[];
}
export interface DeliveryProject {
    schemaVersion: number;
    id: string;
    name: string;
    createdAt: string;
    engineVersion: string;
    riskProfile: RiskProfile;
    technologyProfiles: string[];
}
export interface PhaseTransition {
    from: string;
    to: string;
    approvedBy: string;
    evidence: string;
    at: string;
}
export interface DeliveryState {
    schemaVersion: number;
    projectId: string;
    currentPhase: string;
    completedPhases: string[];
    blockers: string[];
    nextActions: string[];
    phaseHistory: PhaseTransition[];
    updatedAt: string;
}
export interface WorkItem {
    schemaVersion: number;
    id: string;
    title: string;
    type: WorkType;
    priority: WorkPriority;
    status: WorkStatus;
    summary: string;
    acceptanceCriteria: string[];
    createdAt: string;
    updatedAt: string;
}
export interface InitializeOptions {
    name?: string | undefined;
    riskProfile?: RiskProfile | undefined;
}
export interface CreateWorkOptions {
    title: string;
    type?: WorkType;
    priority?: WorkPriority;
    summary?: string;
    acceptanceCriteria?: string[];
}
export declare function readLifecycle(root: string): Promise<LifecycleCatalog>;
export declare function initializeDeliveryProject(root: string, options?: InitializeOptions): Promise<DeliveryProject>;
export declare function listWorkItems(root: string): Promise<WorkItem[]>;
export declare function getDeliveryStatus(root: string): Promise<{
    project: DeliveryProject;
    state: DeliveryState;
    phase: LifecyclePhase;
    workItems: WorkItem[];
}>;
export declare function validateDeliveryProject(root: string): Promise<string[]>;
export declare function createWorkItem(root: string, options: CreateWorkOptions): Promise<WorkItem>;
export declare function updateWorkStatus(root: string, id: string, status: WorkStatus): Promise<WorkItem>;
export declare function advancePhase(root: string, approvedByValue: string, evidenceValue: string): Promise<PhaseTransition>;
