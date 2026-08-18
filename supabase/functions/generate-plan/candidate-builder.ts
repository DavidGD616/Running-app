/**
 * Deterministic request-path plan finalizer.
 *
 * Calendar construction, pace targets, session parameters, and canonical copy
 * are owned by `plan-builder.ts`. This module only adds persistence/mobile
 * fields and asserts the established schedule invariants before a plan is
 * stored. It intentionally contains no model or repair-loop dependency.
 */
import type { CoachingBrief } from "./coaching-brief.ts";
import { buildFitnessModel, type FitnessModel } from "./fitness-model.ts";
import { buildPlanFromBrief } from "./plan-builder.ts";
import {
  clearUnsupportedEffortRacePaceValues,
  detectSessionTypePolicyViolations,
  validateGeneratedPlanAgainstCoachingBrief,
  validateGeneratedPlanShape,
  validateGeneratedSchedule,
} from "./plan-rules.ts";
import {
  type GeneratedPlan,
  type GeneratedSession,
  removeSessionsOnRaceDate,
  StravaCoachingProfileSnapshotSchema,
} from "./schema.ts";
import { buildWorkoutSteps } from "./workout-steps.ts";

export type CoachLocale = "en" | "es";
export type CandidateProfile = Record<string, unknown> & {
  fitness?: Record<string, unknown>;
};

type StravaCoachingProfileSnapshot =
  GeneratedPlan["stravaCoachingProfileSnapshot"];
type FinalizedCandidateSession = GeneratedSession & {
  description: null;
  status: "upcoming";
  workoutSteps: ReturnType<typeof buildWorkoutSteps>;
};

export type CandidatePlan =
  & Omit<
    GeneratedPlan,
    "id" | "sessions" | "generatedLocale"
  >
  & {
    id?: string;
    /** Historical plans may retain this; new plans resolve copy at display time. */
    generatedLocale?: CoachLocale;
    sessions: Array<Record<string, unknown>>;
  };

/**
 * Kept stable for generate-plan, new-goal, and edit-goal. The sanitized and
 * locale fields are now intentionally ignored: no prompt is constructed and
 * canonical copy cannot be pinned to the locale at generation time.
 */
export type BuildCandidatePlanInput = {
  generationProfileWithPlanStartDate: CandidateProfile;
  sanitizedGenerationProfile: CandidateProfile;
  generationStartedAt: Date;
  resolvedPlanStartDate: string;
  locale: CoachLocale;
  coachingBrief: CoachingBrief;
  expectedWeeks: number | null;
  stravaSnapshotSource: unknown;
};

export function buildCandidatePlan(
  input: BuildCandidatePlanInput,
): Promise<Response | CandidatePlan> {
  return Promise.resolve(buildPrimaryCandidatePlan(input));
}

/**
 * Pure, synchronous version exposed for deterministic tests and callers that
 * already have the canonical request data.
 */
export function buildPrimaryCandidatePlan(
  input: BuildCandidatePlanInput,
): Response | CandidatePlan {
  let draft: ReturnType<typeof buildPlanFromBrief>;
  try {
    draft = buildPlanFromBrief({
      profileData: input.generationProfileWithPlanStartDate,
      coachingBrief: input.coachingBrief,
      planStartDate: input.resolvedPlanStartDate,
    });
  } catch (error) {
    console.error("Deterministic plan build failed", { error: String(error) });
    return deterministicPlanFailure("Unable to build a deterministic plan.", {
      error: String(error),
    });
  }

  const validationProfile = withEffectivePlanStartDate(
    input.generationProfileWithPlanStartDate,
    draft.planStartDate,
  );
  const normalizedSessions = clearUnsupportedEffortRacePaceValues(
    draft.sessions,
    input.coachingBrief,
  );
  const invariantViolations = [
    ...validateGeneratedPlanShape(
      normalizedSessions,
      draft.totalWeeks,
      validationProfile,
      input.generationStartedAt,
      draft.planStartDate,
    ),
    ...validateGeneratedSchedule(normalizedSessions, validationProfile),
    ...validateGeneratedPlanAgainstCoachingBrief(
      {
        totalWeeks: draft.totalWeeks,
        raceGuidance: draft.raceGuidance,
        sessions: normalizedSessions,
      },
      input.coachingBrief,
    ),
    ...detectSessionTypePolicyViolations(
      normalizedSessions,
      validationProfile,
      draft.totalWeeks,
      input.coachingBrief,
    ),
  ];
  if (invariantViolations.length > 0) {
    console.error("Deterministic plan violated a scheduling invariant", {
      invariantViolations,
    });
    return deterministicPlanFailure(
      "Unable to build a plan that satisfies the requested schedule.",
      { violations: invariantViolations },
    );
  }

  const raceDate = raceDateFromProfile(validationProfile);
  const sessionsBeforeRaceDay = raceDate == null
    ? normalizedSessions
    : removeSessionsOnRaceDate(normalizedSessions, raceDate);
  const raceDayDate = raceDate ?? lastSessionDate(sessionsBeforeRaceDay);
  const sessions: FinalizedCandidateSession[] = sessionsBeforeRaceDay.map(
    (session) => ({
      ...session,
      // Canonical localization is resolved on the device. Never duplicate a
      // key as locale-pinned prose in description/coachNote.
      description: null,
      status: "upcoming",
      workoutSteps: buildWorkoutSteps(session, draft.paceZones),
    }),
  );
  if (raceDayDate != null) {
    sessions.push(buildCanonicalRaceDayInfoSession({
      date: raceDayDate,
      totalWeeks: draft.totalWeeks,
      planStartDate: draft.planStartDate,
    }));
  }

  const fitness = buildFitnessModel(validationProfile);
  const stravaCoachingProfileSnapshot = snapshotForDeterministicPlan(
    input.stravaSnapshotSource,
    input.coachingBrief,
    fitness,
  );
  const { planStartDate: _effectivePlanStartDate, ...generatedPlan } = draft;

  return {
    ...generatedPlan,
    sessions,
    coachingBriefSnapshot: input.coachingBrief,
    planRationale: input.coachingBrief.rationale,
    evidenceTarget: input.coachingBrief.evidenceTarget,
    ambitiousTarget: input.coachingBrief.ambitiousTarget,
    confidence: input.coachingBrief.confidence,
    phaseStrategy: input.coachingBrief.phaseStrategy,
    stravaCoachingProfileSnapshot,
  } as CandidatePlan;
}

function deterministicPlanFailure(
  detail: string,
  extras: Record<string, unknown> = {},
): Response {
  return new Response(
    JSON.stringify({ error: "Plan generation failed", detail, ...extras }),
    { status: 422, headers: { "Content-Type": "application/json" } },
  );
}

function withEffectivePlanStartDate(
  profile: CandidateProfile,
  planStartDate: string,
): CandidateProfile {
  return {
    ...profile,
    schedule: isRecord(profile.schedule)
      ? { ...profile.schedule, planStartDate }
      : { planStartDate },
  };
}

function raceDateFromProfile(profile: CandidateProfile): string | null {
  const goal = isRecord(profile.goal) ? profile.goal : null;
  const value = goal?.raceDate;
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : null;
}

function snapshotForDeterministicPlan(
  source: unknown,
  coachingBrief: CoachingBrief,
  fitness: FitnessModel,
): StravaCoachingProfileSnapshot {
  const parsed = StravaCoachingProfileSnapshotSchema.safeParse(source);
  if (parsed.success) return parsed.data;

  return StravaCoachingProfileSnapshotSchema.parse({
    dataConfidence: coachingBrief.confidence,
    hasUsableRunHistory: fitness.source === "stravaBestEffort",
    hasPaceEvidence: fitness.hasPaceEvidence,
    paceZones: fitness.paceZones,
  });
}

function buildCanonicalRaceDayInfoSession(input: {
  date: string;
  totalWeeks: number;
  planStartDate: string;
}): FinalizedCandidateSession {
  const weekNumber = weekNumberForDate(
    input.date,
    input.planStartDate,
    input.totalWeeks,
  );
  return {
    id: `w${weekNumber}-${input.date}-raceDay`,
    date: input.date,
    weekNumber,
    type: "raceDay",
    phase: "taperRace",
    distanceKm: null,
    durationMinutes: null,
    coachNote: null,
    // Race-day copy lives in the dedicated race-guidance surface. This key
    // provides a stable, neutral session label without adding stored prose.
    coachNoteKey: "coachCueRestDay",
    coachNoteArgs: {},
    targetZone: null,
    warmUpMinutes: null,
    coolDownMinutes: null,
    intervalReps: null,
    intervalRepDistanceMeters: null,
    intervalRecoverySeconds: null,
    strideReps: null,
    strideSeconds: null,
    strideRecoverySeconds: null,
    workoutTarget: null,
    description: null,
    status: "upcoming",
    workoutSteps: [],
  };
}

function weekNumberForDate(
  date: string,
  planStartDate: string,
  totalWeeks: number,
): number {
  const start = Date.parse(`${planStartDate}T00:00:00.000Z`);
  const value = Date.parse(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(value)) return totalWeeks;
  return Math.max(
    1,
    Math.min(totalWeeks, Math.floor((value - start) / 604_800_000) + 1),
  );
}

function lastSessionDate(sessions: readonly { date: string }[]): string | null {
  const sorted = sessions
    .map((session) => session.date.slice(0, 10))
    .filter((date) => date.length > 0)
    .sort();
  return sorted.length === 0 ? null : sorted[sorted.length - 1];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}
