import type {
  AfterHoursConfig,
  FixJobResult,
  FixerRunner,
  TriageDecision,
} from "../types.js";

/**
 * Stub Fixer runner returning a skipped FixJobResult.
 * Owned by the `feat/fixer` lane.
 */
export const runFixer: FixerRunner = async (
  decision: TriageDecision,
  _config: AfterHoursConfig,
): Promise<FixJobResult> => {
  const now = new Date().toISOString();
  return {
    issueKey: decision.issueKey,
    branchName: `afterhours/${decision.issueKey}`,
    outcome: "skipped",
    summary: "Fixer stub: not yet implemented.",
    startedAt: now,
    finishedAt: now,
  };
};
