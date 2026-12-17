import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_MAX_RUN_DURATION_MS,
  DEFAULT_OMEGA_MODEL,
  DEFAULT_RUNS_DIR,
  DEFAULT_SONAR_CLOUD_REGION,
  loadConfig,
} from "../src/config.ts";
import { createInitialNightShiftState } from "../src/types.ts";
import { runScout } from "../src/scout/index.ts";

describe("loadConfig", () => {
  it("returns safe defaults when env vars are missing", () => {
    const config = loadConfig({});

    assert.equal(config.geminiApiKey, "");
    assert.equal(config.githubToken, "");
    assert.equal(config.sonarToken, "");
    assert.equal(config.omegaModel, DEFAULT_OMEGA_MODEL);
    assert.equal(config.sonarCloudRegion, DEFAULT_SONAR_CLOUD_REGION);
    assert.equal(config.runsDir, DEFAULT_RUNS_DIR);
    assert.equal(config.maxRunDurationMs, DEFAULT_MAX_RUN_DURATION_MS);
    assert.equal(config.dryRun, false);
  });

  it("reads configured env values and falls back for targetSonarProjectKey", () => {
    const config = loadConfig({
      GEMINI_API_KEY: "test-key",
      OMEGA_MODEL: "google:gemini-4-neon",
      SONAR_PROJECT_KEY: "org_proj",
      SONAR_CLOUD_REGION: "us",
      TARGET_GITHUB_REPO: "owner/repo",
      AFTERHOURS_DRY_RUN: "true",
      AFTERHOURS_MAX_RUN_DURATION_MS: "60000",
    });

    assert.equal(config.geminiApiKey, "test-key");
    assert.equal(config.omegaModel, "google:gemini-4-neon");
    assert.equal(config.sonarProjectKey, "org_proj");
    assert.equal(config.targetSonarProjectKey, "org_proj");
    assert.equal(config.sonarCloudRegion, "us");
    assert.equal(config.targetGithubRepo, "owner/repo");
    assert.equal(config.dryRun, true);
    assert.equal(config.maxRunDurationMs, 60000);
  });
});

describe("state and lane helpers", () => {
  it("creates an initial NightShiftState with zero counters", () => {
    const state = createInitialNightShiftState({
      runId: "run-001",
      targetRepo: "owner/repo",
      sonarProjectKey: "org_proj",
      now: "2026-04-12T00:00:00.000Z",
    });

    assert.equal(state.runId, "run-001");
    assert.equal(state.status, "running");
    assert.equal(state.startedAt, "2026-04-12T00:00:00.000Z");
    assert.equal(state.completedCount, 0);
    assert.equal(state.failedCount, 0);
    assert.equal(state.escalatedCount, 0);
    assert.deepEqual(state.issues, {});
  });

  it("runs the scout stub cleanly without API keys", async () => {
    const config = loadConfig({});
    const result = await runScout(config);

    assert.equal(result.totalIssues, 0);
    assert.deepEqual(result.safeDecisions, []);
    assert.deepEqual(result.escalatedDecisions, []);
  });
});
