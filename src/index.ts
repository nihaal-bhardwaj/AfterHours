import { loadConfig } from "./config.js";

export const AFTERHOURS_VERSION = "0.1.0";

export async function main(): Promise<void> {
  const config = loadConfig();
  const targetRepo = config.targetGithubRepo || "(not configured)";
  const sonarProject = config.targetSonarProjectKey || config.sonarProjectKey || "(not configured)";

  console.log(`AfterHours v${AFTERHOURS_VERSION}`);
  console.log(`Status: skeleton ready`);
  console.log(`Omega model: ${config.omegaModel}`);
  console.log(`SonarCloud region: ${config.sonarCloudRegion}`);
  console.log(`Target repo: ${targetRepo}`);
  console.log(`Target Sonar project: ${sonarProject}`);
}

main().catch((error: unknown) => {
  console.error("AfterHours CLI failed:", error);
  process.exitCode = 1;
});
