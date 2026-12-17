import { createInitialNightShiftState } from "../types.js";
import type { AfterHoursConfig, NightShiftState } from "../types.js";
import { runScout } from "../scout/index.js";

/**
 * Stub Orchestrator runner.
 * Owned by the `feat/orchestrator` lane.
 */
export async function runNightShift(
  config: AfterHoursConfig,
): Promise<NightShiftState> {
  const runId = `night-shift-${Date.now()}`;
  const state = createInitialNightShiftState({
    runId,
    targetRepo: config.targetGithubRepo,
    sonarProjectKey: config.targetSonarProjectKey || config.sonarProjectKey,
  });

  const scoutResult = await runScout(config);
  state.escalatedCount = scoutResult.escalatedDecisions.length;
  state.status = "completed";
  state.updatedAt = new Date().toISOString();

  return state;
}
