import type {
  AfterHoursConfig,
  FixJobResult,
  GuardianRunner,
} from "../types.js";

/**
 * Stub Guardian runner keeping Draft PRs unchanged.
 * Owned by the `feat/fixer` lane.
 */
export const runGuardian: GuardianRunner = async (
  fixResult: FixJobResult,
  _config: AfterHoursConfig,
): Promise<FixJobResult> => {
  return {
    ...fixResult,
    gateOutcome: fixResult.outcome === "draft_pr_opened" ? "kept_draft" : "failed",
    finishedAt: new Date().toISOString(),
  };
};
