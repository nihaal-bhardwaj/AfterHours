import type { AfterHoursConfig, ScoutResult, ScoutRunner } from "../types.js";

/**
 * Stub Scout runner returning an empty ScoutResult.
 * Owned by the `feat/scout` lane.
 */
export const runScout: ScoutRunner = async (
  config: AfterHoursConfig,
): Promise<ScoutResult> => {
  return {
    scannedAt: new Date().toISOString(),
    projectKey: config.targetSonarProjectKey || config.sonarProjectKey,
    totalIssues: 0,
    safeDecisions: [],
    escalatedDecisions: [],
  };
};
