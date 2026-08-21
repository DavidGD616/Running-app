import type { DeterministicPlanDraft } from "./plan-builder.ts";
import { isQualitySessionType } from "./session-params.ts";
import type { GeneratedSession } from "./schema.ts";

export type PlanWeekSummary = {
  weekNumber: number;
  phase: NonNullable<GeneratedSession["phase"]> | null;
  runCount: number;
  totalKm: number;
  longRunKm: number;
  longRunShare: number;
  qualityKm: number;
  qualitySessionCount: number;
  sessionTypes: GeneratedSession["type"][];
};

export type PlanSummary = {
  weeks: PlanWeekSummary[];
  peakWeeklyKm: number;
  peakWeekNumber: number;
  peakLongRunKm: number;
  peakLongRunWeekNumber: number;
};

const NON_RUNNING_SESSION_TYPES: ReadonlySet<GeneratedSession["type"]> =
  new Set(["crossTraining", "restDay"]);

export function summarizePlan(draft: DeterministicPlanDraft): PlanSummary {
  const weeks = Array.from({ length: draft.totalWeeks }, (_, index) => {
    const weekNumber = index + 1;
    const sessions = draft.sessions.filter((session) =>
      session.weekNumber === weekNumber
    );
    const runningSessions = sessions.filter((session) =>
      !NON_RUNNING_SESSION_TYPES.has(session.type)
    );
    const qualitySessions = sessions.filter((session) =>
      isQualitySessionType(session.type)
    );
    const totalKm = runningSessions.reduce(
      (sum, session) => sum + distanceKmFor(session),
      0,
    );
    const longRunKm = sessions
      .filter((session) => session.type === "longRun")
      .reduce((sum, session) => sum + distanceKmFor(session), 0);
    const qualityKm = qualitySessions.reduce(
      (sum, session) => sum + distanceKmFor(session),
      0,
    );

    return {
      weekNumber,
      phase: sessions.find((session) => session.phase != null)?.phase ?? null,
      runCount: runningSessions.length,
      totalKm: round1(totalKm),
      longRunKm: round1(longRunKm),
      longRunShare: totalKm > 0 ? round3(longRunKm / totalKm) : 0,
      qualityKm: round1(qualityKm),
      qualitySessionCount: qualitySessions.length,
      sessionTypes: sessions.map((session) => session.type),
    } satisfies PlanWeekSummary;
  });

  let peakWeeklyWeek = weeks[0];
  let peakLongRunWeek = weeks[0];
  for (const week of weeks.slice(1)) {
    if (peakWeeklyWeek == null || week.totalKm > peakWeeklyWeek.totalKm) {
      peakWeeklyWeek = week;
    }
    if (
      peakLongRunWeek == null ||
      week.longRunKm > peakLongRunWeek.longRunKm
    ) {
      peakLongRunWeek = week;
    }
  }

  return {
    weeks,
    peakWeeklyKm: peakWeeklyWeek?.totalKm ?? 0,
    peakWeekNumber: peakWeeklyWeek?.weekNumber ?? 0,
    peakLongRunKm: peakLongRunWeek?.longRunKm ?? 0,
    peakLongRunWeekNumber: peakLongRunWeek?.weekNumber ?? 0,
  };
}

function distanceKmFor(session: GeneratedSession): number {
  const distanceKm = session.distanceKm;
  return typeof distanceKm === "number" && Number.isFinite(distanceKm)
    ? Math.max(0, distanceKm)
    : 0;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round3(value: number): number {
  return Math.round(value * 1_000) / 1_000;
}
