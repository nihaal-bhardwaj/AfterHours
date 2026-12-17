export type RiskLevel = "safe" | "escalate";

export type SafeRuleId =
  | "typescript:S1128" // Unused imports
  | "typescript:S1481" // Unused local variables
  | "typescript:S1854" // Dead stores
  | "typescript:S1117" // Variable shadowing
  | "typescript:S3358" // Nested ternary operations
  | "typescript:S6582" // Optional chaining preference
  | "typescript:S6606" // Nullish coalescing preference
  | (string & {});

export interface SonarIssue {
  key: string;
  rule: string;
  severity: "INFO" | "MINOR" | "MAJOR" | "CRITICAL" | "BLOCKER" | (string & {});
  type?: "CODE_SMELL" | "BUG" | "VULNERABILITY" | "SECURITY_HOTSPOT" | (string & {});
  component: string;
  project: string;
  filePath: string;
  line?: number;
  message: string;
  effort?: string;
  tags?: string[];
}

export interface TriageDecision {
  issueKey: string;
  rule: string;
  riskLevel: RiskLevel;
  safeRuleId?: SafeRuleId;
  reason: string;
  issue: SonarIssue;
}

export interface ScoutResult {
  scannedAt: string;
  projectKey: string;
  totalIssues: number;
  safeDecisions: TriageDecision[];
  escalatedDecisions: TriageDecision[];
}

export type FixOutcome = "draft_pr_opened" | "failed" | "skipped";

export type GateOutcome = "ready" | "kept_draft" | "failed";

export interface FixJobResult {
  issueKey: string;
  branchName: string;
  outcome: FixOutcome;
  prNumber?: number;
  prUrl?: string;
  gateOutcome?: GateOutcome;
  summary: string;
  error?: string;
  startedAt: string;
  finishedAt: string;
}

export type IssueRunStatus =
  | "pending"
  | "in_progress"
  | "draft_opened"
  | "ready"
  | "escalated"
  | "failed";

export interface IssueStateRecord {
  issueKey: string;
  rule: string;
  riskLevel: RiskLevel;
  status: IssueRunStatus;
  branchName?: string;
  prNumber?: number;
  prUrl?: string;
  attempts: number;
  lastError?: string;
  updatedAt: string;
}

export interface NightShiftState {
  runId: string;
  startedAt: string;
  updatedAt: string;
  targetRepo: string;
  sonarProjectKey: string;
  status: "running" | "completed" | "aborted";
  issues: Record<string, IssueStateRecord>;
  completedCount: number;
  failedCount: number;
  escalatedCount: number;
}

export interface RunLogEntry {
  timestamp: string;
  level: "info" | "warn" | "error";
  lane: "orchestrator" | "scout" | "fixer" | "guardian" | "report";
  issueKey?: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface MorningReportData {
  runId: string;
  generatedAt: string;
  targetRepo: string;
  sonarProjectKey: string;
  startedAt: string;
  finishedAt: string;
  summary: {
    totalScanned: number;
    draftPrsOpened: number;
    markedReady: number;
    keptDraft: number;
    escalated: number;
    failed: number;
  };
  readyPrs: FixJobResult[];
  draftPrs: FixJobResult[];
  escalatedIssues: TriageDecision[];
  failures: FixJobResult[];
  markdown: string;
}

export interface AfterHoursConfig {
  geminiApiKey: string;
  omegaModel: string;
  githubToken: string;
  sonarToken: string;
  sonarOrg: string;
  sonarProjectKey: string;
  sonarCloudRegion: string;
  targetGithubRepo: string;
  targetSonarProjectKey: string;
  runsDir: string;
  maxRunDurationMs: number;
  dryRun: boolean;
}

export type ScoutRunner = (config: AfterHoursConfig) => Promise<ScoutResult>;

export type FixerRunner = (
  decision: TriageDecision,
  config: AfterHoursConfig,
) => Promise<FixJobResult>;

export type GuardianRunner = (
  fixResult: FixJobResult,
  config: AfterHoursConfig,
) => Promise<FixJobResult>;

export type ReporterRunner = (
  state: NightShiftState,
  results: FixJobResult[],
  escalations: TriageDecision[],
  logs: RunLogEntry[],
) => Promise<MorningReportData>;

export function createInitialNightShiftState(params: {
  runId: string;
  targetRepo: string;
  sonarProjectKey: string;
  now?: string;
}): NightShiftState {
  const timestamp = params.now ?? new Date().toISOString();
  return {
    runId: params.runId,
    startedAt: timestamp,
    updatedAt: timestamp,
    targetRepo: params.targetRepo,
    sonarProjectKey: params.sonarProjectKey,
    status: "running",
    issues: {},
    completedCount: 0,
    failedCount: 0,
    escalatedCount: 0,
  };
}
