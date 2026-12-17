import type { AfterHoursConfig } from "./types.js";

export const DEFAULT_OMEGA_MODEL = "google:gemini-4-hydrogen";
export const DEFAULT_SONAR_CLOUD_REGION = "eu";
export const DEFAULT_RUNS_DIR = "runs";
export const DEFAULT_MAX_RUN_DURATION_MS = 6 * 60 * 60 * 1000;

export type EnvSource = Record<string, string | undefined>;

function readString(env: EnvSource, key: string, fallback = ""): string {
  const value = env[key];
  if (typeof value !== "string") {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function readBoolean(env: EnvSource, key: string, fallback = false): boolean {
  const value = env[key];
  if (typeof value !== "string") {
    return fallback;
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return fallback;
}

function readPositiveInt(env: EnvSource, key: string, fallback: number): number {
  const value = env[key];
  if (typeof value !== "string") {
    return fallback;
  }
  const parsed = Number.parseInt(value.trim(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Loads AfterHours configuration from environment variables with safe defaults.
 * Never throws on missing API keys so importing or unit testing stays safe.
 */
export function loadConfig(env: EnvSource = process.env): AfterHoursConfig {
  const sonarProjectKey = readString(env, "SONAR_PROJECT_KEY");
  const targetSonarProjectKey = readString(
    env,
    "TARGET_SONAR_PROJECT_KEY",
    sonarProjectKey,
  );

  return {
    geminiApiKey: readString(env, "GEMINI_API_KEY"),
    omegaModel: readString(env, "OMEGA_MODEL", DEFAULT_OMEGA_MODEL),
    githubToken: readString(env, "GITHUB_TOKEN"),
    sonarToken: readString(env, "SONAR_TOKEN"),
    sonarOrg: readString(env, "SONAR_ORG"),
    sonarProjectKey,
    sonarCloudRegion: readString(
      env,
      "SONAR_CLOUD_REGION",
      DEFAULT_SONAR_CLOUD_REGION,
    ),
    targetGithubRepo: readString(env, "TARGET_GITHUB_REPO"),
    targetSonarProjectKey,
    runsDir: readString(env, "AFTERHOURS_RUNS_DIR", DEFAULT_RUNS_DIR),
    maxRunDurationMs: readPositiveInt(
      env,
      "AFTERHOURS_MAX_RUN_DURATION_MS",
      DEFAULT_MAX_RUN_DURATION_MS,
    ),
    dryRun: readBoolean(env, "AFTERHOURS_DRY_RUN", false),
  };
}
