import type { CoachingBrief } from "./coaching-brief.ts";
import {
  buildFitnessModel,
  type FitnessModel,
  workoutTargetForZone,
  type WorkoutTargetZone,
} from "./fitness-model.ts";
import {
  buildPlanFromBrief,
  type DeterministicPlanDraft,
} from "./plan-builder.ts";
import { generatePlanFromProfile } from "./openai.ts";
import {
  type GeneratedPlan,
  type GeneratedSession,
  removeSessionsOnRaceDate,
  StravaCoachingProfileSnapshotSchema,
} from "./schema.ts";
import {
  addStrideDefaults,
  avoidLegStrengthDayTraining,
  clearUnsupportedEffortRacePaceValues,
  detectGenericCoachCopyViolations,
  detectSessionTypePolicyViolations,
  dropSessionsBeforePlanStartDate,
  enforcePreRaceTaper,
  ensureFullCalendarWeeks,
  normalizeFirstPlannedSession,
  normalizePeakLongRun,
  normalizeSessionIds,
  normalizeTaper,
  normalizeTrainingDayCount,
  normalizeWeeklyVolumeRamp,
  normalizeWeekNumbersFromDates,
  normalizeWorkoutTypesByPhase,
  phaseForWeekFromCoachingBrief,
  placeLongRunsOnPreferredDay,
  restoreSessionCoachNotes,
  smoothLongRunProgression,
  snapshotSessionCoachNotesByIds,
  spaceStressfulSessions,
  truncateAfterRaceDate,
  validateGeneratedPlanAgainstCoachingBrief,
  validateGeneratedPlanShape,
  validateGeneratedSchedule,
} from "./plan-rules.ts";
import {
  type RepairPolicyViolationsResult,
  repairPolicyViolationsWithOpenAiPatches,
} from "./repair-loop.ts";
import { buildWorkoutSteps } from "./workout-steps.ts";

export type CoachLocale = "en" | "es";
export type CandidateProfile = Record<string, unknown> & {
  fitness?: Record<string, unknown>;
};
type ProfileShape = CandidateProfile;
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
    /** Legacy plans may retain this; canonical copy is rendered at display time. */
    generatedLocale?: CoachLocale;
    sessions: Array<Record<string, unknown>>;
  };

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

export type PlanBuilderMode = "legacy" | "shadow" | "primary";

export type PlanBuilderShadowSummary = {
  totalWeeks: number;
  sessionCount: number;
  weeklyVolumesKm: Record<string, number>;
  sessionTypes: Record<string, number>;
};

export type PlanBuilderShadowDiff = {
  legacy: PlanBuilderShadowSummary;
  deterministic: PlanBuilderShadowSummary;
  totalWeeksDelta: number;
  sessionCountDelta: number;
  weeklyVolumeDeltaKm: Record<string, number>;
};

/**
 * The deterministic builder is primary after shadow validation. An explicit
 * legacy value remains a temporary rollback valve until the retired code is
 * deleted; unknown values fail closed to the deterministic implementation.
 */
export function resolvePlanBuilderMode(
  value?: string,
): PlanBuilderMode {
  const configured = value ?? configuredPlanBuilderMode();
  return configured === "legacy" || configured === "shadow"
    ? configured
    : "primary";
}

function configuredPlanBuilderMode(): string | undefined {
  try {
    return Deno.env.get("PLAN_BUILDER_MODE");
  } catch {
    // Unit tests and pure consumers may not have environment permission.
    return undefined;
  }
}

/** Creates an intentionally compact, structured comparison for shadow logs. */
export function comparePlanBuilderOutput(
  legacyPlan: ShadowComparablePlan,
  deterministicPlan: ShadowComparablePlan,
): PlanBuilderShadowDiff {
  const legacy = summarizePlanForShadow(legacyPlan);
  const deterministic = summarizePlanForShadow(deterministicPlan);
  const weekNumbers = new Set([
    ...Object.keys(legacy.weeklyVolumesKm),
    ...Object.keys(deterministic.weeklyVolumesKm),
  ]);
  const weeklyVolumeDeltaKm = Object.fromEntries(
    [...weekNumbers].sort((left, right) => Number(left) - Number(right)).map(
      (weekNumber) => [
        weekNumber,
        roundKm(
          (deterministic.weeklyVolumesKm[weekNumber] ?? 0) -
            (legacy.weeklyVolumesKm[weekNumber] ?? 0),
        ),
      ],
    ),
  );

  return {
    legacy,
    deterministic,
    totalWeeksDelta: deterministic.totalWeeks - legacy.totalWeeks,
    sessionCountDelta: deterministic.sessionCount - legacy.sessionCount,
    weeklyVolumeDeltaKm,
  };
}

type ShadowComparablePlan = {
  totalWeeks: number;
  sessions: readonly ShadowComparableSession[];
};

type ShadowComparableSession = {
  weekNumber?: unknown;
  distanceKm?: unknown;
  type?: unknown;
};

function summarizePlanForShadow(
  plan: ShadowComparablePlan,
): PlanBuilderShadowSummary {
  const weeklyVolumes = new Map<number, number>();
  const sessionTypes = new Map<string, number>();
  for (const session of plan.sessions) {
    const type = typeof session.type === "string" ? session.type : "unknown";
    sessionTypes.set(type, (sessionTypes.get(type) ?? 0) + 1);

    const weekNumber = typeof session.weekNumber === "number" &&
        Number.isInteger(session.weekNumber) && session.weekNumber > 0
      ? session.weekNumber
      : null;
    const distanceKm = typeof session.distanceKm === "number" &&
        Number.isFinite(session.distanceKm) && session.distanceKm > 0
      ? session.distanceKm
      : 0;
    if (weekNumber != null) {
      weeklyVolumes.set(
        weekNumber,
        (weeklyVolumes.get(weekNumber) ?? 0) + distanceKm,
      );
    }
  }

  return {
    totalWeeks: plan.totalWeeks,
    sessionCount: plan.sessions.length,
    weeklyVolumesKm: Object.fromEntries(
      [...weeklyVolumes.entries()].sort(([left], [right]) => left - right).map(
        ([weekNumber, volumeKm]) => [String(weekNumber), roundKm(volumeKm)],
      ),
    ),
    sessionTypes: Object.fromEntries(
      [...sessionTypes.entries()].sort(([left], [right]) =>
        left.localeCompare(right)
      ),
    ),
  };
}

function roundKm(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Request-path entry point. It deliberately preserves the former signature so
 * generate-plan, new-goal, and edit-goal all move together without duplicate
 * schedule assembly logic.
 */
export async function buildCandidatePlan(
  input: BuildCandidatePlanInput,
): Promise<Response | CandidatePlan> {
  if (resolvePlanBuilderMode() === "primary") {
    return buildPrimaryCandidatePlan(input);
  }
  return await buildLegacyCandidatePlan(input);
}

/**
 * Finalizes the pure calendar draft into the persisted/mobile plan contract.
 * It contains no network request and persists only canonical copy keys, never
 * locale-pinned coach prose.
 */
export function buildPrimaryCandidatePlan(
  input: BuildCandidatePlanInput,
): Response | CandidatePlan {
  let draft: DeterministicPlanDraft;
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
  const invariantViolations = [
    ...validateGeneratedPlanShape(
      draft.sessions,
      draft.totalWeeks,
      validationProfile,
      input.generationStartedAt,
      draft.planStartDate,
    ),
    ...validateGeneratedSchedule(draft.sessions, validationProfile),
    ...validateGeneratedPlanAgainstCoachingBrief(
      {
        totalWeeks: draft.totalWeeks,
        raceGuidance: draft.raceGuidance,
        sessions: draft.sessions,
      },
      input.coachingBrief,
    ),
    ...detectSessionTypePolicyViolations(
      draft.sessions,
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
    ? [...draft.sessions]
    : removeSessionsOnRaceDate(draft.sessions, raceDate);
  const raceDayDate = raceDate ?? lastSessionDate(sessionsBeforeRaceDay);
  const sessions = sessionsBeforeRaceDay.map((session) => ({
    ...session,
    // Canonical localization is resolved on the device. Do not mirror the key
    // into a frozen prose description.
    description: null,
    status: "upcoming",
    workoutSteps: buildWorkoutSteps(session, draft.paceZones),
  }));
  if (raceDayDate != null) {
    sessions.push(buildCanonicalRaceDayInfoSession({
      date: raceDayDate,
      totalWeeks: draft.totalWeeks,
      planStartDate: draft.planStartDate,
    }));
  }

  const fitness = buildFitnessModel(validationProfile);
  const stravaCoachingProfileSnapshot = resolveStravaCoachingProfileSnapshot(
    undefined,
    input.stravaSnapshotSource,
  ) ??
    deterministicStravaSnapshot(input.coachingBrief, fitness);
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

function deterministicStravaSnapshot(
  coachingBrief: CoachingBrief,
  fitness: FitnessModel,
): StravaCoachingProfileSnapshot {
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
  return {
    id: `w${
      weekNumberForDate(input.date, input.planStartDate, input.totalWeeks)
    }-${input.date}-raceDay`,
    date: input.date,
    weekNumber: weekNumberForDate(
      input.date,
      input.planStartDate,
      input.totalWeeks,
    ),
    type: "raceDay",
    phase: "taperRace",
    distanceKm: null,
    durationMinutes: null,
    coachNote: null,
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

async function buildLegacyCandidatePlan({
  generationProfileWithPlanStartDate,
  sanitizedGenerationProfile,
  generationStartedAt,
  resolvedPlanStartDate,
  locale,
  coachingBrief,
  expectedWeeks,
  stravaSnapshotSource,
}: BuildCandidatePlanInput): Promise<Response | CandidatePlan> {
  const planBuilderMode = resolvePlanBuilderMode();
  let shadowDraft: DeterministicPlanDraft | null = null;
  if (planBuilderMode === "shadow") {
    try {
      shadowDraft = buildPlanFromBrief({
        profileData: generationProfileWithPlanStartDate,
        coachingBrief,
        planStartDate: resolvedPlanStartDate,
      });
    } catch (error) {
      // Shadow must never make the already-serving legacy route unavailable.
      console.error("Deterministic plan shadow build failed", {
        error: String(error),
      });
    }
  }

  let generatedPlan;
  try {
    generatedPlan = await generatePlanFromProfile(
      sanitizedGenerationProfile,
      locale,
      expectedWeeks,
      coachingBrief,
    );
  } catch (err) {
    console.error("OpenAI generation failed:", err);
    return new Response(
      JSON.stringify({ error: "Plan generation failed", detail: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const fitnessModel = buildFitnessModel(generationProfileWithPlanStartDate);
  generatedPlan = {
    ...generatedPlan,
    paceZones: fitnessModel.paceZones,
    sessions: applyDeterministicFitnessTargets(
      generatedPlan.sessions,
      fitnessModel,
    ),
  };

  generatedPlan = {
    ...generatedPlan,
    sessions: clearUnsupportedEffortRacePaceValues(
      generatedPlan.sessions,
      coachingBrief,
    ),
  };

  const briefViolations = validateGeneratedPlanAgainstCoachingBrief(
    generatedPlan,
    coachingBrief,
  );
  if (briefViolations.length > 0) {
    console.error(
      "Generated plan failed coaching brief validation:",
      briefViolations,
    );
    return new Response(
      JSON.stringify({
        error: "Generated plan failed coaching brief validation",
        violations: briefViolations,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const plannedWeeksCandidate = expectedWeeks ?? generatedPlan.totalWeeks;
  const resolvedStravaSnapshot = resolveStravaCoachingProfileSnapshot(
    generatedPlan.stravaCoachingProfileSnapshot,
    stravaSnapshotSource,
  );
  if (resolvedStravaSnapshot == null) {
    return new Response(
      JSON.stringify({
        error: "Plan generation failed",
        detail: "Invalid stravaCoachingProfile snapshot payload.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const dateNormalizedSessions = normalizeWeekNumbersFromDates(
    generatedPlan.sessions,
    generationProfileWithPlanStartDate,
    generationStartedAt,
    resolvedPlanStartDate,
  );
  const planStartFilteredGeneratedSessions = dropSessionsBeforePlanStartDate(
    dateNormalizedSessions,
    resolvedPlanStartDate,
  );
  const normalizedMaxWeek = planStartFilteredGeneratedSessions.reduce(
    (maximum, session) => Math.max(maximum, session.weekNumber),
    0,
  );

  const plannedWeeks = expectedWeeks == null
    ? Math.max(plannedWeeksCandidate, normalizedMaxWeek)
    : expectedWeeks;
  const safeGeneratedPlan = {
    ...generatedPlan,
    totalWeeks: plannedWeeks,
    sessions: planStartFilteredGeneratedSessions,
    currentWeekNumber: generatedPlan.currentWeekNumber ?? 1,
    generatedLocale: locale,
    coachingBriefSnapshot: coachingBrief,
    planRationale: coachingBrief.rationale,
    evidenceTarget: coachingBrief.evidenceTarget,
    ambitiousTarget: coachingBrief.ambitiousTarget,
    confidence: coachingBrief.confidence,
    phaseStrategy: coachingBrief.phaseStrategy,
    stravaCoachingProfileSnapshot: resolvedStravaSnapshot,
  };

  const scheduleNormalizedSessions = normalizeTrainingDayCount(
    safeGeneratedPlan.sessions,
    generationProfileWithPlanStartDate,
    locale,
    resolvedPlanStartDate,
  );
  const longRunPlacedSessions = placeLongRunsOnPreferredDay(
    scheduleNormalizedSessions,
    generationProfileWithPlanStartDate,
    locale,
  );
  const stressSpacedSessions = spaceStressfulSessions(
    longRunPlacedSessions,
    generationProfileWithPlanStartDate,
    locale,
  );
  const fullCalendarSessions = ensureFullCalendarWeeks(
    stressSpacedSessions,
    locale,
    resolvedPlanStartDate,
  );
  const fullCalendarLongRunPlacedSessions = placeLongRunsOnPreferredDay(
    fullCalendarSessions,
    generationProfileWithPlanStartDate,
    locale,
  );
  const strengthAdjustedSessions = avoidLegStrengthDayTraining(
    fullCalendarLongRunPlacedSessions,
    generationProfileWithPlanStartDate,
    locale,
  );
  const volumeRampedSessions = normalizeWeeklyVolumeRamp(
    strengthAdjustedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
  );
  const peakNormalizedSessions = normalizePeakLongRun(
    volumeRampedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
  );
  const progressionSmoothedSessions = smoothLongRunProgression(
    peakNormalizedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
  );
  const volumeStabilizedSessions = normalizeWeeklyVolumeRamp(
    progressionSmoothedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
  );
  const taperNormalizedSessions = normalizeTaper(
    volumeStabilizedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
  );
  const policyViolations = detectSessionTypePolicyViolations(
    taperNormalizedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    coachingBrief,
  );
  let policyRepairResult: RepairPolicyViolationsResult = {
    ok: true,
    sessions: taperNormalizedSessions,
    acceptedSessionIds: [],
    attempts: 0,
  };

  if (policyViolations.length > 0) {
    try {
      policyRepairResult = await repairPolicyViolationsWithOpenAiPatches(
        taperNormalizedSessions,
        generationProfileWithPlanStartDate,
        safeGeneratedPlan.totalWeeks,
        locale,
        coachingBrief,
      );
    } catch (error) {
      console.error("Generated plan failed OpenAI repair validation", {
        attempts: 0,
        requestedRepairs: policyViolations.length,
        error: String(error),
      });
      return new Response(
        JSON.stringify({
          error: "Generated plan failed OpenAI repair validation",
          detail: String(error),
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }
  }

  if (!policyRepairResult.ok) {
    console.error("Generated plan failed OpenAI repair validation", {
      attempts: policyRepairResult.attempts,
      remainingViolations: policyRepairResult.remainingViolations.length,
      repairFailures: policyRepairResult.repairFailures.length,
      requestedRepairs: policyViolations.length,
    });
    return new Response(
      JSON.stringify({
        error: "Generated plan failed OpenAI repair validation",
        remainingViolations: policyRepairResult.remainingViolations,
        repairFailures: policyRepairResult.repairFailures,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const preservedRepairCoachNotes = snapshotSessionCoachNotesByIds(
    policyRepairResult.sessions,
    policyRepairResult.acceptedSessionIds,
  );
  const policyRepairedPlanStartFilteredSessions =
    dropSessionsBeforePlanStartDate(
      policyRepairResult.sessions,
      resolvedPlanStartDate,
    );

  if (policyViolations.length > 0) {
    console.info("OpenAI repair loop completed", {
      attempts: policyRepairResult.attempts,
      repairedSessions: policyRepairResult.acceptedSessionIds.length,
      requestedRepairs: policyViolations.length,
    });
  }

  const phaseNormalizedSessions = normalizeWorkoutTypesByPhase(
    policyRepairedPlanStartFilteredSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
    coachingBrief,
    policyRepairResult.acceptedSessionIds,
  );
  const firstSessionNormalizedSessions = normalizeFirstPlannedSession(
    phaseNormalizedSessions,
    generationProfileWithPlanStartDate,
    locale,
  );
  const firstSessionNormalizedWithPreservedCoachNotes =
    restoreSessionCoachNotes(
      firstSessionNormalizedSessions,
      preservedRepairCoachNotes,
    );
  const phaseStampedSessions = firstSessionNormalizedWithPreservedCoachNotes
    .map((
      session,
    ) => ({
      ...session,
      phase: phaseForWeekFromCoachingBrief(
        session.weekNumber,
        safeGeneratedPlan.totalWeeks,
        generationProfileWithPlanStartDate,
        coachingBrief,
      ),
    }));
  const phaseStampedSessionsWithPreservedCoachNotes = restoreSessionCoachNotes(
    phaseStampedSessions,
    preservedRepairCoachNotes,
  );
  const truncatedSessions = truncateAfterRaceDate(
    phaseStampedSessionsWithPreservedCoachNotes,
    generationProfileWithPlanStartDate,
  );
  const goal = isRecord(generationProfileWithPlanStartDate.goal)
    ? generationProfileWithPlanStartDate.goal
    : {};
  const raceDate = typeof goal.raceDate === "string"
    ? goal.raceDate
    : undefined;
  const sessionsWithoutRaceDate = removeSessionsOnRaceDate(
    truncatedSessions,
    raceDate,
  );
  const preRaceTaperedSessions = enforcePreRaceTaper(
    sessionsWithoutRaceDate,
    generationProfileWithPlanStartDate,
    locale,
  );
  const preRaceTaperedWithPreservedCoachNotes = restoreSessionCoachNotes(
    preRaceTaperedSessions,
    preservedRepairCoachNotes,
  );
  const raceDayDate = raceDate ?? lastSessionDate(
    preRaceTaperedWithPreservedCoachNotes,
  );
  const sessionsBeforeRaceDayInfo = raceDayDate == null
    ? preRaceTaperedWithPreservedCoachNotes
    : removeSessionsOnRaceDate(
      preRaceTaperedWithPreservedCoachNotes,
      raceDayDate,
    );
  const planStartFilteredSessions = dropSessionsBeforePlanStartDate(
    sessionsBeforeRaceDayInfo,
    resolvedPlanStartDate,
  );
  const idNormalizedSessions = normalizeSessionIds(planStartFilteredSessions);
  const genericCoachCopyViolations = detectGenericCoachCopyViolations(
    idNormalizedSessions,
  );
  if (genericCoachCopyViolations.length > 0) {
    console.error("Generated plan failed generic coach note validation", {
      attempts: policyRepairResult.attempts,
      genericCoachCopyViolationCount: genericCoachCopyViolations.length,
      sessionIds: genericCoachCopyViolations.map((violation) =>
        violation.sessionId
      ),
      repairViolations: policyViolations.length,
    });
    return new Response(
      JSON.stringify({
        error: "Generated plan failed generic coach note validation",
        violations: genericCoachCopyViolations,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const sanitizedForValidation = withoutGoalDate(
    generationProfileWithPlanStartDate,
  );
  const finalViolations = [
    ...validateGeneratedPlanShape(
      idNormalizedSessions,
      safeGeneratedPlan.totalWeeks,
      sanitizedForValidation,
      generationStartedAt,
      resolvedPlanStartDate,
    ),
    ...validateGeneratedSchedule(idNormalizedSessions, sanitizedForValidation),
    ...validateGeneratedPlanAgainstCoachingBrief(
      {
        totalWeeks: safeGeneratedPlan.totalWeeks,
        raceGuidance: safeGeneratedPlan.raceGuidance,
        sessions: idNormalizedSessions,
      },
      coachingBrief,
    ),
  ];
  if (finalViolations.length > 0) {
    console.error(
      "Generated plan failed schedule validation:",
      finalViolations,
    );
    return new Response(
      JSON.stringify({
        error: "Generated plan failed schedule validation",
        violations: finalViolations,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const sessionsWithSteps = addStrideDefaults(
    idNormalizedSessions,
    generationProfileWithPlanStartDate,
    safeGeneratedPlan.totalWeeks,
    locale,
  ).map((session) => ({
    ...session,
    description: session.coachNote,
    status: "upcoming",
    workoutSteps: buildWorkoutSteps(session, safeGeneratedPlan.paceZones),
  }));
  const sessionsWithRaceDayInfo = raceDayDate == null ? sessionsWithSteps : [
    ...sessionsWithSteps,
    buildRaceDayInfoSession(
      raceDayDate,
      safeGeneratedPlan.totalWeeks,
      locale,
    ),
  ];

  const candidatePlan = {
    ...safeGeneratedPlan,
    sessions: sessionsWithRaceDayInfo,
  } as CandidatePlan;
  if (shadowDraft != null) {
    console.info("Deterministic plan shadow comparison", {
      mode: planBuilderMode,
      ...comparePlanBuilderOutput(candidatePlan, shadowDraft),
    });
  }

  return candidatePlan;
}

/**
 * The LLM still chooses the legacy draft's session structure during the shadow
 * transition, but it must never own pace numbers. Resolve each running
 * session's target from the deterministic fitness model before any rule pass
 * or workout-step expansion observes it.
 */
export function applyDeterministicFitnessTargets(
  sessions: readonly GeneratedSession[],
  fitnessModel: FitnessModel,
): GeneratedSession[] {
  return sessions.map((session) => {
    const zone = workoutZoneForSessionType(session.type);
    if (zone == null) return { ...session, workoutTarget: null };

    return {
      ...session,
      targetZone: zone,
      workoutTarget: workoutTargetForZone(fitnessModel, zone),
    };
  });
}

function workoutZoneForSessionType(
  sessionType: GeneratedSession["type"],
): WorkoutTargetZone | null {
  switch (sessionType) {
    case "recoveryRun":
      return "recovery";
    case "easyRun":
      return "easy";
    case "longRun":
      return "longRun";
    case "progressionRun":
      return "steady";
    case "intervals":
      return "interval";
    case "hillRepeats":
      return "threshold";
    case "fartlek":
    case "tempoRun":
      return "tempo";
    case "thresholdRun":
      return "threshold";
    case "racePaceRun":
      return "racePace";
    case "crossTraining":
    case "restDay":
    case "raceDay":
      return null;
  }
}

function lastSessionDate(sessions: { date: string }[]): string | null {
  const sorted = sessions
    .map((session) => session.date?.slice(0, 10))
    .filter((date): date is string =>
      typeof date === "string" && date.length > 0
    )
    .sort();
  return sorted.length === 0 ? null : sorted[sorted.length - 1];
}

function buildRaceDayInfoSession(
  date: string,
  totalWeeks: number,
  locale: CoachLocale,
) {
  return {
    id: "race-day-info",
    date: date.slice(0, 10),
    weekNumber: Math.max(1, totalWeeks),
    type: "raceDay",
    phase: "taperRace",
    distanceKm: null,
    durationMinutes: null,
    coachNote: locale === "es"
      ? "Revisa tu estrategia de carrera. Esta es una guía, no una sesión para iniciar."
      : "Review your race strategy. This is guidance, not a workout to start.",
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
    description: locale === "es"
      ? "Estrategia de carrera y recordatorios finales."
      : "Race strategy and final reminders.",
    status: "upcoming",
    workoutSteps: [],
  };
}

function isRecord(value: unknown): value is CandidateProfile {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

const COMPLETE_STRAVA_SNAPSHOT_KEYS = [
  "dataConfidence",
  "hasUsableRunHistory",
  "hasPaceEvidence",
  "terrain",
  "provenance",
  "trainingBase",
  "endurance",
  "speedMarkers",
  "currentBase",
  "recentState",
  "experience",
  "recoveryGuardrails",
  "raceTargets",
  "planFocus",
  "paceZones",
] as const;

/**
 * Resolve the plan snapshot without letting an older request payload downgrade
 * the complete multi-horizon evidence returned by the model. Source snapshots
 * remain a migration path for legacy model output, but must be complete and
 * demonstrably fresher before they replace a complete model snapshot.
 */
export function resolveStravaCoachingProfileSnapshot(
  modelSnapshot: unknown,
  sourceSnapshot: unknown,
): StravaCoachingProfileSnapshot | null {
  const parsedModelSnapshot = sanitizeStravaSnapshot(modelSnapshot);
  const parsedSourceSnapshot = sanitizeStravaSnapshot(sourceSnapshot);

  if (parsedModelSnapshot == null) return parsedSourceSnapshot;
  if (parsedSourceSnapshot == null) return parsedModelSnapshot;

  if (shouldUseSourceSnapshot(parsedSourceSnapshot, parsedModelSnapshot)) {
    return { ...parsedModelSnapshot, ...parsedSourceSnapshot };
  }

  if (isCompleteStravaSnapshot(parsedModelSnapshot)) {
    return { ...parsedSourceSnapshot, ...parsedModelSnapshot };
  }

  // Preserve the legacy source-first behavior when neither snapshot satisfies
  // the current complete response contract.
  return { ...parsedModelSnapshot, ...parsedSourceSnapshot };
}

function shouldUseSourceSnapshot(
  sourceSnapshot: StravaCoachingProfileSnapshot,
  modelSnapshot: StravaCoachingProfileSnapshot,
): boolean {
  if (!isCompleteStravaSnapshot(sourceSnapshot)) return false;
  if (!isCompleteStravaSnapshot(modelSnapshot)) return true;

  const sourceDataThroughMs = snapshotDataThroughMs(sourceSnapshot);
  const modelDataThroughMs = snapshotDataThroughMs(modelSnapshot);

  return sourceDataThroughMs != null &&
    modelDataThroughMs != null &&
    sourceDataThroughMs > modelDataThroughMs;
}

function isCompleteStravaSnapshot(
  snapshot: StravaCoachingProfileSnapshot,
): boolean {
  return COMPLETE_STRAVA_SNAPSHOT_KEYS.every((key) =>
    Object.prototype.hasOwnProperty.call(snapshot, key) &&
    snapshot[key] !== undefined
  );
}

function snapshotDataThroughMs(
  snapshot: StravaCoachingProfileSnapshot,
): number | null {
  const provenance = isRecord(snapshot.provenance) ? snapshot.provenance : null;
  const dataThroughDate = provenance?.dataThroughDate;
  if (typeof dataThroughDate !== "string") return null;

  const parsed = Date.parse(dataThroughDate);
  return Number.isFinite(parsed) ? parsed : null;
}

function pickStravaSnapshot(
  source: unknown,
): ProfileShape | undefined {
  if (!isRecord(source)) {
    return undefined;
  }

  const allowedKeys = [
    "dataConfidence",
    "hasUsableRunHistory",
    "terrain",
    "provenance",
    "trainingBase",
    "endurance",
    "speedMarkers",
    "currentBase",
    "recentState",
    "experience",
    "hasPaceEvidence",
    "paceZones",
    "recoveryGuardrails",
    "raceTargets",
    "planFocus",
  ];

  const snapshot: ProfileShape = {};
  for (const key of allowedKeys) {
    if (key in source) {
      snapshot[key] = source[key];
    }
  }

  return snapshot;
}

function withoutGoalDate(profile: ProfileShape): ProfileShape {
  const goal = isRecord(profile.goal) ? { ...profile.goal } : {};
  delete goal.raceDate;

  return {
    ...profile,
    goal,
  };
}

function sanitizeStravaSnapshot(
  source: unknown,
): StravaCoachingProfileSnapshot | null {
  const snapshot = pickStravaSnapshot(source);
  const parsed = StravaCoachingProfileSnapshotSchema.safeParse(snapshot);
  return parsed.success ? parsed.data : null;
}
