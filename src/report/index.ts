import type {
  FixJobResult,
  MorningReportData,
  NightShiftState,
  ReporterRunner,
  RunLogEntry,
  TriageDecision,
} from "../types.js";

/**
 * Stub Reporter runner producing a minimal MorningReportData payload.
 * Owned by the `feat/report` lane.
 */
export const generateMorningReport: ReporterRunner = async (
  state: NightShiftState,
  results: FixJobResult[],
  escalations: TriageDecision[],
  _logs: RunLogEntry[],
): Promise<MorningReportData> => {
  const generatedAt = new Date().toISOString();
  const readyPrs = results.filter((r) => r.gateOutcome === "ready");
  const draftPrs = results.filter((r) => r.gateOutcome === "kept_draft");
  const failures = results.filter((r) => r.outcome === "failed" || r.gateOutcome === "failed");

  return {
    runId: state.runId,
    generatedAt,
    targetRepo: state.targetRepo,
    sonarProjectKey: state.sonarProjectKey,
    startedAt: state.startedAt,
    finishedAt: generatedAt,
    summary: {
      totalScanned: Object.keys(state.issues).length,
      draftPrsOpened: results.filter((r) => r.outcome === "draft_pr_opened").length,
      markedReady: readyPrs.length,
      keptDraft: draftPrs.length,
      escalated: escalations.length,
      failed: failures.length,
    },
    readyPrs,
    draftPrs,
    escalatedIssues: escalations,
    failures,
    markdown: `# AfterHours Morning Report (${state.runId})\n\nStub report generated at ${generatedAt}.\n`,
  };
};
