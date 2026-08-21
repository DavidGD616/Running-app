/**
 * Pure deterministic training-plan assembly.
 *
 * This module intentionally owns the calendar and volume allocation that used
 * to be requested from a language model. It consumes only canonical profile
 * data and a CoachingBrief, so identical inputs always produce identical
 * sessions, targets, and localized-copy keys.
 */
import {
  type CoachingBrief,
  type ExperienceLevel,
  longRunHistorySeedKmFor,
  type ReadinessLevel,
  type StandardRaceType,
} from "./coaching-brief.ts";
import {
  type ClubRunAnchor,
  type ClubRunDayKey,
  clubRunMetadataForAnchor,
  clubRunMetadataForEffort,
  expandProtectedClubRunAnchors,
  parseClubRunAnchors,
  type ProtectedClubRunAnchor,
  selectLongRunClubRunMerge,
} from "./club-anchors.ts";
import { coachCopyForSession } from "./coach-copy.ts";
import {
  buildFitnessModel,
  type FitnessModel,
  workoutTargetForZone,
  type WorkoutTargetZone,
} from "./fitness-model.ts";
import {
  longRunCeilingForWeek,
  longRunCurveFor,
  type LongRunCurveInput,
  longRunPeakWindowPolicyFor,
} from "./long-run-plan.ts";
import {
  MINIMUM_POST_LEG_STRENGTH_RECOVERY_HOURS,
  MINIMUM_STRESS_RECOVERY_HOURS,
  phaseForWeekFromCoachingBrief,
  recoveryHoursBetweenSessions,
  type RecoveryTiming,
  workoutPolicyForPhase,
} from "./plan-rules.ts";
import {
  buildRaceGuidance,
  type CanonicalRaceGuidance,
} from "./race-guidance-builder.ts";
import {
  buildSessionParameters,
  estimatedPaceSecPerKm,
  isQualitySessionType,
  minimumUsefulDistanceKmForSession,
  qualityVolumeKmForSession,
  type SessionParameterFields,
  type SessionSlotKind,
} from "./session-params.ts";
import type {
  GeneratedPlan,
  GeneratedSession,
  LocalizedArgs,
  PreferredTimeOfDay,
  SameDayOrder,
  SessionChangeReasonKey,
} from "./schema.ts";
import {
  type QualityIntent,
  selectWeekSlotTemplates,
  type WeekSlotKind,
  type WeekSlotTemplate,
} from "./week-templates.ts";

export type BuildPlanFromBriefInput = {
  profileData: Record<string, unknown>;
  coachingBrief: CoachingBrief;
  /** The caller-resolved start date. The builder safely anchors it to Monday. */
  planStartDate?: string | null;
  currentWeekNumber?: number | null;
};

/**
 * The deterministic equivalent of the former generated draft. The candidate
 * finalizer adds persistence-only fields (status, workout steps, snapshot).
 */
export type DeterministicPlanDraft = {
  schemaVersion: 1;
  totalWeeks: number;
  currentWeekNumber: number;
  raceType: StandardRaceType;
  /** Effective Monday anchor used by every generated date/week number. */
  planStartDate: string;
  sessions: GeneratedSession[];
  paceZones: GeneratedPlan["paceZones"];
  raceGuidance: GeneratedPlan["raceGuidance"];
};

type CanonicalPhase = NonNullable<GeneratedSession["phase"]>;

type CalendarDay = {
  date: string;
  dayKey: ClubRunDayKey;
  dayIndex: number;
  weekNumber: number;
};

type PlannedSlot = {
  dayIndex: number;
  slot: SessionSlotKind;
  qualityIntent?: QualityIntent;
  /** Preserves the authoring intent when a quality token is downgraded. */
  originalKind: WeekSlotKind;
};

type RegularSessionPlan = PlannedSlot & {
  date: string;
  dayKey: ClubRunDayKey;
  isLongRun: boolean;
  clubRun?: {
    effort: "easy_social" | "steady" | "workout" | "varies";
    preferredDistanceKm: number;
  };
};

type ScheduleFacts = {
  trainingDays: number;
  selectedRunningDays: Set<ClubRunDayKey>;
  longRunDay: ClubRunDayKey;
  legStrengthDays: Set<ClubRunDayKey>;
  preferredTimeOfDay: PreferredTimeOfDay;
  sameDayOrder: SameDayOrder;
  raceDate: string | null;
  terrain: "flat" | "rolling" | "hilly" | "notSure";
};

type SessionChangeReason = {
  key: SessionChangeReasonKey;
  args: LocalizedArgs;
};

const DAY_KEYS_MONDAY_FIRST: readonly ClubRunDayKey[] = [
  "day_mon",
  "day_tue",
  "day_wed",
  "day_thu",
  "day_fri",
  "day_sat",
  "day_sun",
];

const QUALITY_INTENT_TYPE: Readonly<
  Record<QualityIntent, GeneratedSession["type"]>
> = {
  steady: "progressionRun",
  tempo: "tempoRun",
  threshold: "thresholdRun",
  hillRepeats: "hillRepeats",
  intervals: "intervals",
  racePace: "racePaceRun",
  sharpener: "intervals",
};

const QUALITY_SLOT_FOR_INTENT: Readonly<
  Record<QualityIntent, SessionSlotKind>
> = {
  steady: "progression",
  tempo: "tempo",
  threshold: "threshold",
  hillRepeats: "hillRepeats",
  intervals: "intervals",
  racePace: "racePace",
  sharpener: "sharpener",
};

const RUNNING_TYPES = new Set<GeneratedSession["type"]>([
  "easyRun",
  "recoveryRun",
  "longRun",
  "progressionRun",
  "intervals",
  "hillRepeats",
  "fartlek",
  "tempoRun",
  "thresholdRun",
  "racePaceRun",
]);

const RACE_WEEK_VOLUME_FRACTION = 0.28;

/**
 * Build every week of a plan without I/O, locale-dependent prose, external
 * state, or a repair pass. The result intentionally contains full seven-day
 * calendars (rest days included) so schedule assertions can be fail-fast.
 */
export function buildPlanFromBrief(
  input: BuildPlanFromBriefInput,
): DeterministicPlanDraft {
  const raceType = requireStandardRace(input.coachingBrief.raceType);
  const totalWeeks = positiveInteger(input.coachingBrief.planLengthWeeks, 1);
  const planStartDate = resolveMondayPlanStart(
    input.planStartDate ??
      stringAt(input.profileData, ["schedule", "planStartDate"]),
  );
  const facts = scheduleFacts(input.profileData, input.coachingBrief);
  const fitness = buildFitnessModel(input.profileData);
  const calendar = buildCalendar(planStartDate, totalWeeks);
  const volumeTargets = acwrBoundedVolumeTargets(
    input.coachingBrief,
    input.profileData,
  );
  const longRunCurveInput: LongRunCurveInput = {
    raceType,
    planLengthWeeks: totalWeeks,
    recentLongRunKm: longRunHistorySeedKmFor(
      input.profileData,
      input.coachingBrief.recentLongRunKm,
    ),
    longestPrior30DaysKm: input.coachingBrief.recentLongRunKm,
    longRunRampPercent:
      input.coachingBrief.trainingIntent?.longRunRampPercent ??
        0.1,
    targetKm: input.coachingBrief.trainingIntent?.longRunTargetKm ??
      input.coachingBrief.longRunCeilingKm,
    volumeCurve: volumeTargets,
    phaseForWeek: (weekNumber, planLengthWeeks) =>
      canonicalPhaseForWeek(
        weekNumber,
        planLengthWeeks,
        input.profileData,
        input.coachingBrief,
      ),
    ceilingForWeek: ({
      raceType: callbackRaceType,
      weeklyTargetKm,
      phase,
    }) =>
      longRunCeilingForWeek({
        raceType: callbackRaceType,
        weeklyTargetKm: Math.max(0.5, weeklyTargetKm),
        phase,
        longRunShareMax: input.coachingBrief.longRunShareMax,
        evidenceCeilingKm: input.coachingBrief.longRunCeilingKm,
        targetKm: input.coachingBrief.trainingIntent?.longRunTargetKm ??
          input.coachingBrief.longRunCeilingKm,
      }),
  };
  const peakWindowPolicy = longRunPeakWindowPolicyFor(longRunCurveInput);
  const longRunCurve = longRunCurveFor({
    ...longRunCurveInput,
    enforcePeakWindow: peakWindowPolicy.enforcePeakWindow,
  });
  const clubRuns = parseClubRunAnchors(input.profileData);
  const protectedAnchors = expandProtectedClubRunAnchors(
    clubRuns,
    calendar.map((day) => ({
      date: day.date,
      dayKey: day.dayKey,
      weekNumber: day.weekNumber,
    })),
  );

  const sessions: GeneratedSession[] = [];
  let peakPreRaceVolumeKm = 0;
  for (let weekOffset = 0; weekOffset < totalWeeks; weekOffset += 1) {
    const weekNumber = weekOffset + 1;
    const weekDays = calendar.filter((day) => day.weekNumber === weekNumber);
    const scheduledWeekDays = facts.raceDate == null
      ? weekDays
      : weekDays.filter((day) => day.date <= facts.raceDate!);
    const phase = canonicalPhaseForWeek(
      weekNumber,
      totalWeeks,
      input.profileData,
      input.coachingBrief,
    );
    const weeklyTargetKm = volumeTargets[weekOffset] ?? weeklyTargetFor(
      input.coachingBrief,
      weekNumber,
    );
    const isRaceWeek = facts.raceDate != null &&
      scheduledWeekDays.some((day) => day.date === facts.raceDate);
    const raceWeekTargetKm = isRaceWeek && peakPreRaceVolumeKm > 0
      ? Math.min(
        weeklyTargetKm,
        peakPreRaceVolumeKm * RACE_WEEK_VOLUME_FRACTION,
      )
      : weeklyTargetKm;
    const longRunDistanceKm = longRunCurve[weekOffset] ?? 0;
    const anchors = protectedAnchors.filter((anchor) =>
      anchor.weekNumber === weekNumber &&
      scheduledWeekDays.some((day) => day.date === anchor.date)
    );

    const weekSessions = buildWeek({
      weekNumber,
      weekDays: scheduledWeekDays,
      phase,
      weeklyTargetKm: raceWeekTargetKm,
      longRunDistanceKm,
      raceType,
      profileData: input.profileData,
      coachingBrief: input.coachingBrief,
      fitness,
      facts,
      anchors,
      clubRuns,
    });
    sessions.push(...weekSessions);

    if (!isRaceWeek) {
      const weekVolumeKm = weekSessions.reduce(
        (sum, session) =>
          sum + (RUNNING_TYPES.has(session.type) ? session.distanceKm ?? 0 : 0),
        0,
      );
      peakPreRaceVolumeKm = Math.max(peakPreRaceVolumeKm, weekVolumeKm);
    }
  }

  const canonicalGuidance = buildRaceGuidance({
    raceType,
    acceptedTarget: acceptedTargetFor(input.profileData),
    evidenceTarget: input.coachingBrief.evidenceTarget.timeSec == null
      ? undefined
      : { primaryTimeSec: input.coachingBrief.evidenceTarget.timeSec },
    terrain: facts.terrain,
  });

  return {
    schemaVersion: 1,
    totalWeeks,
    currentWeekNumber: boundedCurrentWeek(input.currentWeekNumber),
    raceType,
    planStartDate,
    sessions: sessions.sort(compareSessions),
    paceZones: fitness.paceZones,
    raceGuidance: flattenRaceGuidance(canonicalGuidance),
  };
}

function buildWeek(input: {
  weekNumber: number;
  weekDays: CalendarDay[];
  phase: CanonicalPhase;
  weeklyTargetKm: number;
  longRunDistanceKm: number;
  raceType: StandardRaceType;
  profileData: Record<string, unknown>;
  coachingBrief: CoachingBrief;
  fitness: FitnessModel;
  facts: ScheduleFacts;
  anchors: ProtectedClubRunAnchor[];
  clubRuns: ClubRunAnchor[];
}): GeneratedSession[] {
  const {
    weekNumber,
    weekDays,
    phase,
    weeklyTargetKm,
    longRunDistanceKm,
    raceType,
    profileData: _profileData,
    coachingBrief,
    fitness,
    facts,
    anchors,
    clubRuns,
  } = input;
  const anchorByDate = groupAnchorsByDate(anchors);
  const protectedDates = new Set(anchorByDate.keys());
  // Protected commitments may live on a selected day or on a legacy profile's
  // inferred day. Planner-owned sessions must use only the explicit selection.
  const plannerWeekDays = weekDays.filter((day) =>
    facts.selectedRunningDays.has(day.dayKey) || protectedDates.has(day.date)
  );
  const protectedWorkoutCount =
    anchors.filter((anchor) => anchor.countsTowardMaxStressDays).length;
  const reservedClubKm = anchors.reduce(
    (sum, anchor) => sum + anchor.distanceKm,
    0,
  );
  const templateSlots = selectWeekSlotTemplates({
    raceType,
    phase,
    runDays: facts.trainingDays,
    readinessLevel: templateReadiness(coachingBrief.readinessLevel),
  });
  const policy = workoutPolicyForPhase(
    phase,
    raceKeyFor(raceType),
    experienceForPlan(coachingBrief),
  );
  const weekCalendar = plannerWeekDays.map((day) => ({
    date: day.date,
    dayKey: day.dayKey,
    weekNumber,
    isLowStress: !anchors.some((anchor) =>
      anchor.date === day.date && anchor.isStressful
    ),
    hasStressfulSession: anchors.some((anchor) =>
      anchor.date === day.date && anchor.isStressful
    ),
    isLegStrengthDay: facts.legStrengthDays.has(day.dayKey),
    isRaceDay: facts.raceDate === day.date,
  }));
  const longMerge = selectLongRunClubRunMerge(anchors, {
    weekNumber,
    preferredLongRunDay: facts.longRunDay,
    longRunDistanceKm,
    toleranceKm: 1,
    legStrengthDays: [...facts.legStrengthDays],
    raceDate: facts.raceDate,
    weekCalendar,
    existingWeekSessions: anchors.map((anchor) => ({
      date: anchor.date,
      weekNumber,
      isLowStress: !anchor.isStressful,
      isStressful: anchor.isStressful,
      isRaceDay: facts.raceDate === anchor.date,
    })),
  });

  const mergedAnchorIds = new Set(
    longMerge == null ? [] : [longMerge.anchorId],
  );
  const protectedSessions = anchors.map((anchor) =>
    createProtectedClubSession({
      anchor,
      phase,
      raceType,
      fitness,
      weeklyTargetKm,
      coachingBrief,
      isLongRunMerge: mergedAnchorIds.has(anchor.anchorId),
      sameDayOrder: facts.sameDayOrder,
      isLegStrengthDay: facts.legStrengthDays.has(anchor.dayKey),
    })
  );
  const qualityEasyPaceSecPerKm = estimatedPaceSecPerKm(
    { raceType, targetSource: fitness },
    "easy",
  );
  const protectedQualityVolume = protectedSessions.reduce(
    (sum, session) =>
      sum + qualityVolumeKmForSession(session, qualityEasyPaceSecPerKm),
    0,
  );
  const sessions: GeneratedSession[] = [...protectedSessions];

  const occupiedDates = new Set(protectedDates);
  const stressDates = new Set(
    anchors.filter((anchor) =>
      anchor.isStressful || mergedAnchorIds.has(anchor.anchorId)
    )
      .map((anchor) => anchor.date),
  );
  const targetRegularRunDays = Math.max(
    0,
    facts.trainingDays - protectedDates.size,
  );
  const isRaceWeek = facts.raceDate != null &&
    weekDays.some((day) => day.date === facts.raceDate);
  const isDeloadWeek = deloadWeekFor(coachingBrief, weekNumber);
  const hasHealthGuardrail = healthGuardrailFor(coachingBrief);
  const hasRecoveryGuardrail = recoveryGuardrailFor(coachingBrief);
  const raceEve = facts.raceDate != null
    ? weekDays.find((day) =>
      day.date < facts.raceDate! &&
      dateDistanceDays(day.date, facts.raceDate!) === 1
    )
    : undefined;
  const raceWeekPlanningDays = plannerWeekDays.filter((day) =>
    raceEve == null || day.date !== raceEve.date || protectedDates.has(day.date)
  );
  const hasRaceWeekLongRunWindow = facts.raceDate != null &&
    weekDays.some((day) =>
      day.date < facts.raceDate! &&
      dateDistanceDays(day.date, facts.raceDate!) < 7
    );
  const effectiveTargetRegularRunDays = isRaceWeek
    ? Math.min(3, targetRegularRunDays)
    : targetRegularRunDays;
  const remainingTargetKm = Math.max(0, weeklyTargetKm - reservedClubKm);
  const canAddRegularSessions = remainingTargetKm >= 0.5;
  const longAllowed = policy.allowedTypes.includes("longRun");
  // The normal long-run preference yields to the race quiet window. A regular
  // long run cannot be shifted earlier while leaving the preferred day as a
  // low-stress rest day: the validator correctly treats that as an avoidable
  // schedule violation. Protected club anchors remain the explicit exception.
  const preferredLongRunIsInRaceQuietWindow = weekDays.some((day) =>
    day.dayKey === facts.longRunDay &&
    (day.date === facts.raceDate ||
      isWithinRaceSafetyWindow(day.date, facts.raceDate, raceType))
  );
  const shouldPlaceLong = !hasRaceWeekLongRunWindow && canAddRegularSessions &&
    longMerge == null && targetRegularRunDays > 0 && longAllowed;
  const shouldPlaceRegularLong = shouldPlaceLong &&
    !preferredLongRunIsInRaceQuietWindow;
  const regularSlots = selectRegularSlots({
    templateSlots,
    targetRegularRunDays: effectiveTargetRegularRunDays -
      (shouldPlaceRegularLong ? 1 : 0),
    allowQuality: !isRaceWeek &&
      effectiveTargetRegularRunDays - (shouldPlaceRegularLong ? 1 : 0) >= 2,
    phase,
    policyAllowedTypes: new Set(policy.allowedTypes),
    occupiedDates,
    stressDates,
    weekDays: raceWeekPlanningDays,
  });

  const regularPlans: RegularSessionPlan[] = [];
  if (shouldPlaceRegularLong) {
    const longDay = selectLongRunDay({
      weekDays: plannerWeekDays,
      preferredDay: facts.longRunDay,
      occupiedDates,
      legStrengthDays: facts.legStrengthDays,
      raceDate: facts.raceDate,
      raceType,
    });
    if (longDay != null) {
      occupiedDates.add(longDay.date);
      stressDates.add(longDay.date);
      regularPlans.push({
        dayIndex: longDay.dayIndex,
        date: longDay.date,
        dayKey: longDay.dayKey,
        slot: phase === "taperRace" ? "shortLongRun" : "longRun",
        originalKind: "longRun",
        isLongRun: true,
      });
    }
  }

  for (const slot of regularSlots) {
    const isQuality = slot.originalKind === "quality";
    const day = selectRegularDay({
      preferredDayIndex: slot.dayIndex,
      weekDays: raceWeekPlanningDays,
      occupiedDates,
      legStrengthDays: facts.legStrengthDays,
      stressDates,
      preferredTimeOfDay: facts.preferredTimeOfDay,
      sameDayOrder: facts.sameDayOrder,
      isQuality,
      raceDate: facts.raceDate,
      raceType,
    });
    if (day == null) continue;
    occupiedDates.add(day.date);
    if (isQuality && isQualitySlot(slot.slot)) stressDates.add(day.date);
    regularPlans.push({
      ...slot,
      date: day.date,
      dayKey: day.dayKey,
      dayIndex: day.dayIndex,
      isLongRun: false,
    });
  }

  // Unprotected clubs are preferences. They are offered a free easy slot only
  // after protected anchors and the long run have claimed their calendar days.
  applyFlexibleClubPreferences({
    clubRuns,
    weekDays: raceWeekPlanningDays,
    occupiedDates,
    targetRegularRunDays: effectiveTargetRegularRunDays,
    plans: regularPlans,
    raceDate: facts.raceDate,
  });

  const sessionPlans = allocateRegularSessions({
    plans: regularPlans,
    weeklyTargetKm,
    reservedClubKm,
    longRunDistanceKm,
    weekNumber,
    phase,
    raceType,
    fitness,
    coachingBrief,
    qualityVolumeUsedKm: protectedQualityVolume,
    qualitySessionsUsed: protectedWorkoutCount,
    qualityEasyPaceSecPerKm,
    sameDayOrder: facts.sameDayOrder,
    legStrengthDays: facts.legStrengthDays,
    isRaceWeek,
    isDeloadWeek,
    hasHealthGuardrail,
    hasRecoveryGuardrail,
  });
  sessions.push(...sessionPlans);

  const sessionDates = new Set(sessions.map((session) => session.date));
  const regularLongRunDate = regularPlans.find((plan) => plan.isLongRun)
    ?.date ?? null;
  const isInfeasibleWeek = reservedClubKm > weeklyTargetKm + 0.1 ||
    (remainingTargetKm >= 0.5 && targetRegularRunDays > 0 &&
      !sessionPlans.some(isRunningSession));
  for (const day of weekDays) {
    if (sessionDates.has(day.date)) continue;
    const isBeforeLongRun = regularLongRunDate != null &&
      dateDistanceDays(day.date, regularLongRunDate) === 1;
    sessions.push(
      createRestSession({
        day,
        phase,
        raceType,
        fitness,
        coachingBrief,
        sameDayOrder: facts.sameDayOrder,
        isLegStrengthDay: facts.legStrengthDays.has(day.dayKey),
        changeReason: changeReasonForRestDay({
          day,
          phase,
          isRaceWeek,
          isDeloadWeek,
          isUnselected: !facts.selectedRunningDays.has(day.dayKey) &&
            !protectedDates.has(day.date),
          isBeforeLongRun,
          isInfeasibleWeek,
          hasHealthGuardrail,
          hasRecoveryGuardrail,
        }),
      }),
    );
  }

  if (weekNumber !== 1) return sessions.sort(compareSessions);

  return ensureFirstSessionIsSafe(sessions, {
    weekNumber,
    phase,
    raceType,
    fitness,
    coachingBrief,
  });
}

function selectRegularSlots(input: {
  templateSlots: readonly WeekSlotTemplate[];
  targetRegularRunDays: number;
  allowQuality: boolean;
  phase: CanonicalPhase;
  policyAllowedTypes: ReadonlySet<string>;
  occupiedDates: ReadonlySet<string>;
  stressDates: ReadonlySet<string>;
  weekDays: readonly CalendarDay[];
}): PlannedSlot[] {
  const desired = Math.max(0, input.targetRegularRunDays);
  if (desired === 0) return [];
  const candidates = input.templateSlots
    .filter((slot) =>
      slot.kind !== "rest" &&
      slot.kind !== "longRun" &&
      input.weekDays.some((day) => day.dayIndex === slot.day - 1)
    )
    .map((slot) =>
      plannedSlotForTemplate(slot, input.policyAllowedTypes, input.allowQuality)
    );
  const selected: PlannedSlot[] = [];

  // Keep quality intent where policy allows it; otherwise the fallback is a
  // deterministic easy run. Sort by authoring day to retain template rhythm.
  for (const candidate of candidates.sort((a, b) => a.dayIndex - b.dayIndex)) {
    if (selected.length >= desired) break;
    selected.push(candidate);
  }

  const freeDays = input.weekDays.filter((day) =>
    !input.occupiedDates.has(day.date) &&
    !selected.some((slot) => slot.dayIndex === day.dayIndex)
  ).sort((left, right) => {
    const leftDistance = distanceFromNearestStressDay(
      left.dayIndex,
      selected,
      input.templateSlots,
      input.stressDates,
      input.weekDays,
    );
    const rightDistance = distanceFromNearestStressDay(
      right.dayIndex,
      selected,
      input.templateSlots,
      input.stressDates,
      input.weekDays,
    );
    return rightDistance - leftDistance || left.dayIndex - right.dayIndex;
  });
  for (const day of freeDays) {
    if (selected.length >= desired) break;
    selected.push({
      dayIndex: day.dayIndex,
      slot: "easy",
      originalKind: "easy",
    });
  }

  return selected;
}

function distanceFromNearestStressDay(
  dayIndex: number,
  selected: readonly PlannedSlot[],
  templateSlots: readonly WeekSlotTemplate[],
  stressDates: ReadonlySet<string>,
  weekDays: readonly CalendarDay[],
): number {
  const stressDayIndices = [
    ...selected
      .filter((slot) => slot.originalKind === "quality")
      .map((slot) => slot.dayIndex),
    ...templateSlots
      .filter((slot) => slot.kind === "longRun")
      .map((slot) => slot.day - 1),
    ...weekDays
      .filter((day) => stressDates.has(day.date))
      .map((day) => day.dayIndex),
  ];
  if (stressDayIndices.length === 0) return Number.POSITIVE_INFINITY;
  return Math.min(
    ...stressDayIndices.map((stressDayIndex) =>
      Math.abs(dayIndex - stressDayIndex)
    ),
  );
}

function plannedSlotForTemplate(
  slot: WeekSlotTemplate,
  allowedTypes: ReadonlySet<string>,
  allowQuality: boolean,
): PlannedSlot {
  if (slot.kind === "easy") {
    return { dayIndex: slot.day - 1, slot: "easy", originalKind: "easy" };
  }
  if (slot.kind === "strides") {
    return { dayIndex: slot.day - 1, slot: "strides", originalKind: "strides" };
  }
  if (slot.kind !== "quality") {
    return { dayIndex: slot.day - 1, slot: "easy", originalKind: slot.kind };
  }

  if (!allowQuality) {
    return { dayIndex: slot.day - 1, slot: "easy", originalKind: "easy" };
  }

  const intended = slot.qualityIntent ?? "steady";
  if (allowedTypes.has(QUALITY_INTENT_TYPE[intended])) {
    return {
      dayIndex: slot.day - 1,
      slot: QUALITY_SLOT_FOR_INTENT[intended],
      qualityIntent: intended,
      originalKind: "quality",
    };
  }
  if (allowedTypes.has("progressionRun")) {
    return {
      dayIndex: slot.day - 1,
      slot: "progression",
      qualityIntent: "steady",
      originalKind: "quality",
    };
  }
  if (allowedTypes.has("fartlek")) {
    return {
      dayIndex: slot.day - 1,
      slot: "fartlek",
      originalKind: "quality",
    };
  }
  return { dayIndex: slot.day - 1, slot: "easy", originalKind: "easy" };
}

type RegularSessionAllocationInput = {
  plans: readonly RegularSessionPlan[];
  weekNumber: number;
  weeklyTargetKm: number;
  reservedClubKm: number;
  longRunDistanceKm: number;
  phase: CanonicalPhase;
  raceType: StandardRaceType;
  fitness: FitnessModel;
  coachingBrief: CoachingBrief;
  qualityVolumeUsedKm: number;
  qualitySessionsUsed: number;
  qualityEasyPaceSecPerKm: number;
  sameDayOrder: SameDayOrder;
  legStrengthDays: ReadonlySet<ClubRunDayKey>;
  isRaceWeek: boolean;
  isDeloadWeek: boolean;
  hasHealthGuardrail: boolean;
  hasRecoveryGuardrail: boolean;
};

function allocateRegularSessions(
  input: RegularSessionAllocationInput,
): GeneratedSession[] {
  let remainingKm = Math.max(0, input.weeklyTargetKm - input.reservedClubKm);
  let qualityVolumeUsedKm = input.qualityVolumeUsedKm;
  let qualitySessionsUsed = input.qualitySessionsUsed;
  const result: GeneratedSession[] = [];
  const allNonLong = input.plans.filter((plan) => !plan.isLongRun);
  const longPlan = input.plans.find((plan) => plan.isLongRun);

  if (longPlan != null && remainingKm >= 0.5) {
    // An unprotected preference must not replace the ladder rung when it is
    // offered on the preferred long-run day.
    const allocatedDistanceKm = Math.min(input.longRunDistanceKm, remainingKm);
    const session = createRegularSession({
      plan: longPlan,
      allocatedDistanceKm,
      weeklyTargetKm: input.weeklyTargetKm,
      phase: input.phase,
      raceType: input.raceType,
      fitness: input.fitness,
      coachingBrief: input.coachingBrief,
      weekNumber: input.weekNumber,
      qualityVolumeUsedKm,
      qualitySessionsUsed,
      sameDayOrder: input.sameDayOrder,
      isLegStrengthDay: input.legStrengthDays.has(longPlan.dayKey),
      changeReason: changeReasonForRegularSession({
        phase: input.phase,
        isRaceWeek: input.isRaceWeek,
        isDeloadWeek: input.isDeloadWeek,
        hasHealthGuardrail: input.hasHealthGuardrail,
        hasRecoveryGuardrail: input.hasRecoveryGuardrail,
        isReduced: allocatedDistanceKm + 0.1 < input.longRunDistanceKm,
        isQuality: false,
        isBeforeLongRun: false,
      }),
    });
    if (isRunningSession(session)) {
      result.push(session);
      remainingKm = Math.max(0, remainingKm - (session.distanceKm ?? 0));
      qualityVolumeUsedKm += qualityVolumeKmForSession(
        session,
        input.qualityEasyPaceSecPerKm,
      );
    }
  }

  const nonLong = reserveUsefulRegularPlans({
    plans: allNonLong,
    availableKm: remainingKm,
    raceType: input.raceType,
    fitness: input.fitness,
  });
  const reservedMinimumKm = nonLong.reduce(
    (sum, plan) => sum + minimumUsefulDistanceForPlan(plan, input),
    0,
  );
  let distributableKm = Math.max(0, remainingKm - reservedMinimumKm);

  // A rung cap can leave safe volume unallocated; that is preferable to
  // making a regular non-long run longer than the planned long run.
  const nonLongDistanceCapKm = longPlan == null
    ? Number.POSITIVE_INFINITY
    : input.longRunDistanceKm;
  for (let index = 0; index < nonLong.length; index += 1) {
    const plan = nonLong[index];
    const plansRemaining = nonLong.length - index;
    if (remainingKm < 0.5) break;
    const isQuality = isQualitySlot(plan.slot);
    const minimumDistanceKm = minimumUsefulDistanceForPlan(plan, input);
    const fairExtraKm = plansRemaining === 1
      ? distributableKm
      : distributableKm / plansRemaining;
    const qualityAllocation = Math.min(
      Math.max(input.weeklyTargetKm * 0.16, 3),
      minimumDistanceKm + fairExtraKm,
    );
    const requestedDistanceKm = plan.clubRun == null
      ? isQuality
        ? Math.max(minimumDistanceKm, qualityAllocation)
        : minimumDistanceKm + fairExtraKm
      : Math.max(
        minimumDistanceKm,
        Math.min(
          plan.clubRun.preferredDistanceKm,
          minimumDistanceKm + fairExtraKm,
        ),
      );
    const allocatedDistanceKm = Math.min(
      requestedDistanceKm,
      remainingKm,
      nonLongDistanceCapKm,
    );
    const session = createRegularSession({
      plan,
      allocatedDistanceKm,
      weeklyTargetKm: input.weeklyTargetKm,
      phase: input.phase,
      raceType: input.raceType,
      fitness: input.fitness,
      coachingBrief: input.coachingBrief,
      weekNumber: input.weekNumber,
      qualityVolumeUsedKm,
      qualitySessionsUsed,
      sameDayOrder: input.sameDayOrder,
      isLegStrengthDay: input.legStrengthDays.has(plan.dayKey),
      changeReason: changeReasonForRegularSession({
        phase: input.phase,
        isRaceWeek: input.isRaceWeek,
        isDeloadWeek: input.isDeloadWeek,
        hasHealthGuardrail: input.hasHealthGuardrail,
        hasRecoveryGuardrail: input.hasRecoveryGuardrail,
        isReduced: allocatedDistanceKm + 0.1 <
          Math.min(requestedDistanceKm, nonLongDistanceCapKm),
        isQuality,
        isBeforeLongRun: input.plans.some((candidate) =>
          candidate.isLongRun &&
          dateDistanceDays(plan.date, candidate.date) === 1
        ),
      }),
    });
    if (!isRunningSession(session)) continue;
    result.push(session);
    const actualDistanceKm = session.distanceKm ?? 0;
    remainingKm = Math.max(0, remainingKm - actualDistanceKm);
    distributableKm = Math.max(
      0,
      distributableKm - Math.max(0, actualDistanceKm - minimumDistanceKm),
    );
    qualityVolumeUsedKm += qualityVolumeKmForSession(
      session,
      input.qualityEasyPaceSecPerKm,
    );
    if (
      isQualitySessionType(session.type) ||
      qualityVolumeKmForSession(session, input.qualityEasyPaceSecPerKm) > 0
    ) {
      qualitySessionsUsed += 1;
    }
  }

  return reconcileRegularQualityBudget(result, input);
}

function reserveUsefulRegularPlans(input: {
  plans: readonly RegularSessionPlan[];
  availableKm: number;
  raceType: StandardRaceType;
  fitness: FitnessModel;
}): RegularSessionPlan[] {
  let remainingKm = Math.max(0, input.availableKm);
  const selected: RegularSessionPlan[] = [];
  const candidates = [...input.plans].sort((left, right) => {
    const leftPriority = isQualitySlot(left.slot)
      ? 0
      : left.clubRun != null
      ? 1
      : 2;
    const rightPriority = isQualitySlot(right.slot)
      ? 0
      : right.clubRun != null
      ? 1
      : 2;
    return leftPriority - rightPriority || left.dayIndex - right.dayIndex;
  });
  const selectedPlans = new Set<RegularSessionPlan>();
  for (const plan of candidates) {
    const minimumKm = minimumUsefulDistanceForPlan(plan, {
      raceType: input.raceType,
      fitness: input.fitness,
    });
    if (minimumKm > remainingKm + 1e-9) continue;
    selectedPlans.add(plan);
    remainingKm -= minimumKm;
  }
  return input.plans.filter((plan) => selectedPlans.has(plan));
}

function minimumUsefulDistanceForPlan(
  plan: RegularSessionPlan,
  input: Pick<RegularSessionAllocationInput, "raceType" | "fitness">,
): number {
  return minimumUsefulDistanceKmForSession({
    raceType: input.raceType,
    slot: plan.slot,
    qualityIntent: plan.qualityIntent,
    targetSource: input.fitness,
  });
}

function reconcileRegularQualityBudget(
  sessions: GeneratedSession[],
  input: RegularSessionAllocationInput,
): GeneratedSession[] {
  const regularQualitySessionCount =
    sessions.filter((session) => isQualitySessionType(session.type)).length;
  // A single eligible workout is the minimum phase-level quality floor. If
  // rounding or a conservative long-run rung makes its shell slightly exceed
  // the aggregate share, preserve that workout rather than creating a
  // workout-free build/specific/peak phase.
  if (regularQualitySessionCount < 2) return sessions;

  const maximumQualityShare = Math.min(
    0.2,
    Math.max(0, 1 - input.coachingBrief.intensityPolicy.easyVolumeShareMin),
  );
  const totalRunningKm = input.reservedClubKm + sessions.reduce(
    (sum, session) => sum + (session.distanceKm ?? 0),
    0,
  );
  const allowedRegularQualityWorkKm = totalRunningKm * maximumQualityShare -
    input.qualityVolumeUsedKm;
  const qualityWorkKm = (candidateSessions: readonly GeneratedSession[]) =>
    candidateSessions.reduce(
      (sum, session) =>
        sum + qualityVolumeKmForSession(
          session,
          input.qualityEasyPaceSecPerKm,
        ),
      0,
    );

  if (qualityWorkKm(sessions) <= allowedRegularQualityWorkKm + 1e-9) {
    return sessions;
  }

  const reconciled = [...sessions];
  for (let index = reconciled.length - 1; index >= 0; index -= 1) {
    if (
      reconciled.filter((session) => isQualitySessionType(session.type))
        .length <= 1
    ) {
      break;
    }
    const session = reconciled[index];
    if (!isQualitySessionType(session.type)) continue;
    const plan = input.plans.find((candidate) =>
      candidate.date === session.date
    );
    if (plan == null) continue;

    reconciled[index] = createRegularSession({
      plan: {
        ...plan,
        slot: "easy",
        qualityIntent: undefined,
        originalKind: "easy",
      },
      allocatedDistanceKm: session.distanceKm ?? 0,
      weeklyTargetKm: input.weeklyTargetKm,
      phase: input.phase,
      raceType: input.raceType,
      fitness: input.fitness,
      coachingBrief: input.coachingBrief,
      weekNumber: input.weekNumber,
      qualityVolumeUsedKm: 0,
      qualitySessionsUsed: 0,
      sameDayOrder: input.sameDayOrder,
      isLegStrengthDay: input.legStrengthDays.has(plan.dayKey),
      changeReason: {
        key: "changeReasonQualityBudget",
        args: { weekNumber: input.weekNumber },
      },
    });

    if (qualityWorkKm(reconciled) <= allowedRegularQualityWorkKm + 1e-9) {
      break;
    }
  }

  return reconciled;
}

function createRegularSession(
  input:
    & {
      plan: RegularSessionPlan;
      allocatedDistanceKm: number;
      weeklyTargetKm: number;
      phase: CanonicalPhase;
      raceType: StandardRaceType;
      fitness: FitnessModel;
      coachingBrief: CoachingBrief;
      weekNumber: number;
      sameDayOrder: SameDayOrder;
      isLegStrengthDay: boolean;
      changeReason?: SessionChangeReason;
    }
    & Pick<
      Parameters<typeof buildSessionParameters>[0],
      "qualityVolumeUsedKm" | "qualitySessionsUsed"
    >,
): GeneratedSession {
  const parameters = buildSessionParameters({
    raceType: input.raceType,
    phase: input.phase,
    slot: input.plan.slot,
    qualityIntent: input.plan.qualityIntent,
    weeklyTargetKm: input.weeklyTargetKm,
    longRunCeilingKm: input.coachingBrief.longRunCeilingKm,
    longRunShareMax: input.coachingBrief.longRunShareMax,
    intensityPolicy: input.coachingBrief.intensityPolicy,
    targetSource: input.fitness,
    runDays: input.coachingBrief.weeklyRunDays,
    allocatedDistanceKm: Math.max(0, input.allocatedDistanceKm),
    qualityVolumeUsedKm: input.qualityVolumeUsedKm,
    qualitySessionsUsed: input.qualitySessionsUsed,
    racePaceSegmentKm: racePaceSegmentKmForSession({
      raceType: input.raceType,
      phase: input.phase,
      coachingBrief: input.coachingBrief,
      isLongRun: input.plan.isLongRun,
      allocatedDistanceKm: input.allocatedDistanceKm,
      weeklyTargetKm: input.weeklyTargetKm,
    }),
  });
  return createCanonicalSession({
    date: input.plan.date,
    weekNumber: input.weekNumber,
    phase: input.phase,
    raceType: input.raceType,
    slot: input.plan.slot,
    parameters,
    metadata: input.plan.clubRun == null
      ? undefined
      : clubRunMetadataForEffort(input.plan.clubRun.effort, false),
    clubRun: input.plan.clubRun == null
      ? undefined
      : { isProtected: false, effort: input.plan.clubRun.effort },
    sameDayOrder: input.isLegStrengthDay ? input.sameDayOrder : undefined,
    changeReason: input.changeReason,
  });
}

function racePaceSegmentKmForSession(input: {
  raceType: StandardRaceType;
  phase: CanonicalPhase;
  coachingBrief: CoachingBrief;
  isLongRun: boolean;
  allocatedDistanceKm: number;
  weeklyTargetKm: number;
}): number | null {
  if (
    input.raceType !== "marathon" ||
    input.phase !== "peak" ||
    !input.isLongRun ||
    input.allocatedDistanceKm < 12 ||
    input.weeklyTargetKm < 30
  ) {
    return null;
  }

  if (
    input.coachingBrief.experience !== "experience_intermediate" &&
    input.coachingBrief.experience !== "experience_experienced"
  ) {
    return null;
  }

  if (
    input.coachingBrief.trainingIntent?.qualityCappedByHealth === true ||
    input.coachingBrief.trainingIntent?.downgradeReason ===
      "strava_recovery_guardrail" ||
    input.coachingBrief.trainingIntent?.downgradeReason ===
      "health_current_pain" ||
    input.coachingBrief.trainingIntent?.downgradeReason ===
      "health_multiple_injuries" ||
    input.coachingBrief.trainingIntent?.downgradeReason ===
      "health_condition_reported"
  ) {
    return null;
  }

  const maximumBudgetedSegmentKm = input.weeklyTargetKm * 0.1;
  if (maximumBudgetedSegmentKm < 3) return null;
  return Math.min(
    10,
    Math.round(
      Math.min(input.allocatedDistanceKm * 0.25, maximumBudgetedSegmentKm) * 2,
    ) / 2,
  );
}

function createProtectedClubSession(input: {
  anchor: ProtectedClubRunAnchor;
  phase: CanonicalPhase;
  raceType: StandardRaceType;
  fitness: FitnessModel;
  weeklyTargetKm: number;
  coachingBrief: CoachingBrief;
  isLongRunMerge: boolean;
  sameDayOrder: SameDayOrder;
  isLegStrengthDay: boolean;
  changeReason?: SessionChangeReason;
}): GeneratedSession {
  const { anchor, phase, raceType, fitness, weeklyTargetKm, coachingBrief } =
    input;
  const slot: SessionSlotKind = input.isLongRunMerge
    ? "longRun"
    : anchor.effort === "workout"
    ? "tempo"
    : anchor.effort === "steady"
    ? "progression"
    : "easy";
  const zone: WorkoutTargetZone = input.isLongRunMerge
    ? "longRun"
    : anchor.targetZoneHint;
  const provisional = buildSessionParameters({
    raceType,
    phase,
    slot,
    weeklyTargetKm: Math.max(weeklyTargetKm, anchor.distanceKm / 0.2),
    longRunCeilingKm: Math.max(
      coachingBrief.longRunCeilingKm,
      anchor.distanceKm,
    ),
    longRunShareMax: 1,
    intensityPolicy: {
      easyVolumeShareMin: 0.8,
      maxQualitySessions: Math.max(
        1,
        coachingBrief.intensityPolicy.maxQualitySessions,
      ),
    },
    targetSource: fitness,
    allocatedDistanceKm: anchor.distanceKm,
  });
  const parameters: SessionParameterFields = {
    ...provisional,
    // Absolute protection means a committed club distance never passes through
    // volume/quality downgrades. The semantic flags make that exception visible.
    type: input.isLongRunMerge ? "longRun" : anchor.sessionTypeHint,
    phase,
    distanceKm: anchor.distanceKm,
    targetZone: zone,
    workoutTarget: workoutTargetForZone(fitness, zone),
  };
  const metadata = clubRunMetadataForAnchor(anchor);
  return createCanonicalSession({
    date: anchor.date,
    weekNumber: anchor.weekNumber,
    phase,
    raceType,
    slot,
    parameters,
    metadata,
    clubRun: { isProtected: true, effort: anchor.effort },
    idSuffix: `club-${anchor.commitmentIndex}`,
    sameDayOrder: input.isLegStrengthDay ? input.sameDayOrder : undefined,
    changeReason: input.changeReason,
  });
}

function createRestSession(input: {
  day: CalendarDay;
  phase: CanonicalPhase;
  raceType: StandardRaceType;
  fitness: FitnessModel;
  coachingBrief: CoachingBrief;
  sameDayOrder: SameDayOrder;
  isLegStrengthDay: boolean;
  changeReason: SessionChangeReason;
}): GeneratedSession {
  const parameters = buildSessionParameters({
    raceType: input.raceType,
    phase: input.phase,
    slot: "rest",
    weeklyTargetKm: Math.max(
      0.5,
      weeklyTargetFor(input.coachingBrief, input.day.weekNumber),
    ),
    longRunCeilingKm: input.coachingBrief.longRunCeilingKm,
    longRunShareMax: input.coachingBrief.longRunShareMax,
    intensityPolicy: input.coachingBrief.intensityPolicy,
    targetSource: input.fitness,
  });
  return createCanonicalSession({
    date: input.day.date,
    weekNumber: input.day.weekNumber,
    phase: input.phase,
    raceType: input.raceType,
    slot: "rest",
    parameters,
    sameDayOrder: input.isLegStrengthDay ? input.sameDayOrder : undefined,
    changeReason: input.changeReason,
  });
}

function createCanonicalSession(input: {
  date: string;
  weekNumber: number;
  phase: CanonicalPhase;
  raceType: StandardRaceType;
  slot: SessionSlotKind;
  parameters: SessionParameterFields;
  metadata?: {
    isClubRun: boolean;
    isProtectedClubRun: boolean;
    isClubWorkout: boolean;
    countsTowardMaxStressDays: boolean;
  };
  clubRun?: {
    isProtected: boolean;
    effort: "easy_social" | "steady" | "workout" | "varies";
  };
  idSuffix?: string;
  sameDayOrder?: SameDayOrder;
  changeReason?: SessionChangeReason;
}): GeneratedSession {
  const parameters = { ...input.parameters, phase: input.phase };
  const copy = coachCopyForSession({
    raceType: input.raceType,
    phase: input.phase,
    slot: input.slot,
    session: parameters,
    clubRun: input.clubRun,
  });
  const id = [
    `w${input.weekNumber}`,
    input.date,
    parameters.type,
    input.idSuffix,
  ].filter((value): value is string => value != null && value.length > 0).join(
    "-",
  );

  return {
    ...parameters,
    id,
    date: input.date,
    weekNumber: input.weekNumber,
    coachNote: null,
    coachNoteKey: copy.cueKey,
    coachNoteArgs: { ...copy.args },
    ...(input.sameDayOrder == null ? {} : { sameDayOrder: input.sameDayOrder }),
    ...(input.changeReason == null ? {} : {
      changeReasonKey: input.changeReason.key,
      changeReasonArgs: { ...input.changeReason.args },
    }),
    ...(input.metadata ?? {}),
  };
}

function ensureFirstSessionIsSafe(
  sessions: GeneratedSession[],
  input: {
    weekNumber: number;
    phase: CanonicalPhase;
    raceType: StandardRaceType;
    fitness: FitnessModel;
    coachingBrief: CoachingBrief;
  },
): GeneratedSession[] {
  const sorted = [...sessions].sort(compareSessions);
  const firstRunning = sorted.find((session) => isRunningSession(session));
  if (
    firstRunning == null ||
    !isQualitySessionType(firstRunning.type) && firstRunning.type !== "longRun"
  ) {
    return sorted;
  }
  if (firstRunning.isProtectedClubRun === true) return sorted;
  const index = sorted.findIndex((session) => session.id === firstRunning.id);
  const fallback = createCanonicalSession({
    date: firstRunning.date,
    weekNumber: input.weekNumber,
    phase: input.phase,
    raceType: input.raceType,
    slot: "easy",
    parameters: buildSessionParameters({
      raceType: input.raceType,
      phase: input.phase,
      slot: "easy",
      weeklyTargetKm: Math.max(
        0.5,
        weeklyTargetFor(input.coachingBrief, input.weekNumber),
      ),
      longRunCeilingKm: input.coachingBrief.longRunCeilingKm,
      longRunShareMax: input.coachingBrief.longRunShareMax,
      intensityPolicy: input.coachingBrief.intensityPolicy,
      targetSource: input.fitness,
      allocatedDistanceKm: firstRunning.distanceKm ?? 0.5,
    }),
    sameDayOrder: firstRunning.sameDayOrder ?? undefined,
    changeReason: {
      key: "changeReasonRecoveryGuardrail",
      args: {},
    },
  });
  sorted[index] = fallback;
  return sorted;
}

function applyFlexibleClubPreferences(input: {
  clubRuns: readonly ClubRunAnchor[];
  weekDays: readonly CalendarDay[];
  occupiedDates: Set<string>;
  targetRegularRunDays: number;
  plans: RegularSessionPlan[];
  raceDate: string | null;
}): void {
  const preferences = input.clubRuns.filter((club) => !club.isProtected);
  for (const preference of preferences) {
    const compatiblePlan = input.plans.find((plan) =>
      !plan.isLongRun &&
      plan.clubRun == null &&
      preference.days.includes(plan.dayKey) &&
      plan.date !== input.raceDate &&
      (preference.effort === "workout"
        ? isQualitySlot(plan.slot)
        : !isQualitySlot(plan.slot))
    );
    if (compatiblePlan != null) {
      compatiblePlan.clubRun = {
        effort: preference.effort,
        preferredDistanceKm: preference.distanceKm,
      };
      continue;
    }

    if (input.plans.length >= input.targetRegularRunDays) continue;
    for (const day of input.weekDays) {
      if (input.plans.length >= input.targetRegularRunDays) return;
      if (
        !preference.days.includes(day.dayKey) ||
        input.occupiedDates.has(day.date)
      ) {
        continue;
      }
      if (input.raceDate === day.date) continue;
      input.occupiedDates.add(day.date);
      input.plans.push({
        dayIndex: day.dayIndex,
        date: day.date,
        dayKey: day.dayKey,
        slot: "easy",
        originalKind: "easy",
        isLongRun: false,
        clubRun: {
          effort: preference.effort,
          preferredDistanceKm: preference.distanceKm,
        },
      });
      break;
    }
  }
}

function selectLongRunDay(input: {
  weekDays: readonly CalendarDay[];
  preferredDay: ClubRunDayKey;
  occupiedDates: ReadonlySet<string>;
  legStrengthDays: ReadonlySet<ClubRunDayKey>;
  raceDate: string | null;
  raceType: StandardRaceType;
}): CalendarDay | null {
  return [...input.weekDays]
    .filter((day) =>
      !input.occupiedDates.has(day.date) &&
      !input.legStrengthDays.has(day.dayKey) &&
      day.date !== input.raceDate &&
      !isWithinRaceSafetyWindow(day.date, input.raceDate, input.raceType)
    )
    .sort((left, right) => {
      const leftDistance = dayDistance(left.dayKey, input.preferredDay);
      const rightDistance = dayDistance(right.dayKey, input.preferredDay);
      return leftDistance - rightDistance || left.dayIndex - right.dayIndex;
    })[0] ?? null;
}

function selectRegularDay(input: {
  preferredDayIndex: number;
  weekDays: readonly CalendarDay[];
  occupiedDates: ReadonlySet<string>;
  legStrengthDays: ReadonlySet<ClubRunDayKey>;
  stressDates: ReadonlySet<string>;
  preferredTimeOfDay: PreferredTimeOfDay;
  sameDayOrder: SameDayOrder;
  isQuality: boolean;
  raceDate: string | null;
  raceType: StandardRaceType;
}): CalendarDay | null {
  return [...input.weekDays]
    .filter((day) => {
      if (input.occupiedDates.has(day.date) || day.date === input.raceDate) {
        return false;
      }
      if (!input.isQuality) return true;
      if (
        isWithinRaceSafetyWindow(day.date, input.raceDate, input.raceType)
      ) return false;
      if (
        input.legStrengthDays.has(day.dayKey) &&
        input.sameDayOrder !== "run_first"
      ) return false;

      const timing: RecoveryTiming = {
        preferredTimeOfDay: input.preferredTimeOfDay,
        sameDayOrder: input.sameDayOrder,
      };
      const followsLegStrengthTooClosely = input.weekDays.some((strengthDay) =>
        strengthDay.date < day.date &&
        input.legStrengthDays.has(strengthDay.dayKey) &&
        recoveryHoursBetweenSessions(
            strengthDay.date,
            day.date,
            timing,
            "legStrength",
          ) < MINIMUM_POST_LEG_STRENGTH_RECOVERY_HOURS
      );
      if (followsLegStrengthTooClosely) return false;

      return ![...input.stressDates].some((date) => {
        const dateIsEarlier = date < day.date;
        const previousDate = dateIsEarlier ? date : day.date;
        const nextDate = dateIsEarlier ? day.date : date;
        const previousDayKey = dateIsEarlier ? dayKeyForDate(date) : null;
        const previousIsLegStrength = previousDayKey != null &&
          input.legStrengthDays.has(previousDayKey);
        const minimumHours = previousIsLegStrength
          ? MINIMUM_POST_LEG_STRENGTH_RECOVERY_HOURS
          : MINIMUM_STRESS_RECOVERY_HOURS;
        return recoveryHoursBetweenSessions(
          previousDate,
          nextDate,
          timing,
          previousIsLegStrength ? "legStrength" : "run",
        ) < minimumHours;
      });
    })
    .sort((left, right) => {
      const leftDistance = Math.abs(left.dayIndex - input.preferredDayIndex);
      const rightDistance = Math.abs(right.dayIndex - input.preferredDayIndex);
      return leftDistance - rightDistance || left.dayIndex - right.dayIndex;
    })[0] ?? null;
}

function flattenRaceGuidance(
  guidance: CanonicalRaceGuidance,
): GeneratedPlan["raceGuidance"] {
  const flattened: Record<string, unknown> = {
    schemaVersion: guidance.schemaVersion,
    primaryTargetSec: guidance.primaryTargetSec,
    stretchTargetSec: guidance.stretchTargetSec,
  };
  for (
    const concept of [
      "raceDayExecution",
      "warmup",
      "target",
      "splitPlan",
      "whenToPress",
      "whatToAvoid",
      "coachingNotes",
      "sleepNotes",
      "fuelingNotes",
      "hydrationNotes",
      "taperReminders",
      "weatherCourseNotes",
    ] as const
  ) {
    const item = guidance[concept];
    flattened[`${concept}Key`] = item.cueKey;
    flattened[`${concept}Args`] = { ...item.args };
  }
  return flattened as GeneratedPlan["raceGuidance"];
}

function scheduleFacts(
  profileData: Record<string, unknown>,
  coachingBrief: CoachingBrief,
): ScheduleFacts {
  const schedule = recordAt(profileData, ["schedule"]);
  const strength = recordAt(profileData, ["strengthPreferences"]);
  const rawTrainingDays = numberValue(schedule?.trainingDays);
  const trainingDays = Math.max(
    1,
    Math.min(7, Math.round(rawTrainingDays ?? coachingBrief.weeklyRunDays)),
  );
  const longRunDay = dayKeyOrDefault(schedule?.longRunDay, "day_sun");
  const clubRuns = parseClubRunAnchors(profileData);
  const selectedRunningDays = selectedRunningDaysForSchedule({
    rawRunningDays: schedule?.runningDays,
    trainingDays,
    longRunDay,
    clubRuns,
  });
  const preferredDays = Array.isArray(strength?.preferredDays)
    ? strength.preferredDays.filter(isDayKey)
    : [];
  const hasLegStrength = strength?.lifts === true &&
    Array.isArray(strength?.categories) &&
    strength.categories.some((category) =>
      category === "lower_body" || category === "full_body"
    );
  const preferredTimeOfDay = preferredTimeOfDayOrDefault(
    schedule?.preferredTimeOfDay,
  );
  const sameDayOrder = sameDayOrderOrDefault(strength?.sameDayOrder);
  const terrainValue = stringAt(profileData, ["raceCourseTerrain"]);
  return {
    trainingDays,
    selectedRunningDays,
    longRunDay,
    legStrengthDays: new Set(hasLegStrength ? preferredDays : []),
    preferredTimeOfDay,
    sameDayOrder,
    raceDate: dateOnlyOrNull(stringAt(profileData, ["goal", "raceDate"])),
    terrain: terrainValue === "flat" || terrainValue === "rolling" ||
        terrainValue === "hilly"
      ? terrainValue
      : "notSure",
  };
}

function preferredTimeOfDayOrDefault(value: unknown): PreferredTimeOfDay {
  switch (value) {
    case "time_of_day_early_morning":
    case "time_of_day_morning":
    case "time_of_day_afternoon":
    case "time_of_day_evening":
    case "time_of_day_no_preference":
      return value;
    default:
      return "time_of_day_no_preference";
  }
}

function sameDayOrderOrDefault(value: unknown): SameDayOrder {
  switch (value) {
    case "run_first":
    case "lift_first":
    case "separate_sessions":
    case "it_depends":
      return value;
    default:
      return "it_depends";
  }
}

function selectedRunningDaysForSchedule(input: {
  rawRunningDays: unknown;
  trainingDays: number;
  longRunDay: ClubRunDayKey;
  clubRuns: readonly ClubRunAnchor[];
}): Set<ClubRunDayKey> {
  const protectedClubDays = new Set(
    input.clubRuns
      .filter((clubRun) => clubRun.isProtected)
      .flatMap((clubRun) => clubRun.days),
  );
  const raw = input.rawRunningDays;

  if (raw != null && !(Array.isArray(raw) && raw.length === 0)) {
    if (!Array.isArray(raw) || raw.some((day) => !isDayKey(day))) {
      throw new Error(
        "schedule.runningDays must contain only canonical weekday keys.",
      );
    }
    const selected = new Set(raw as ClubRunDayKey[]);
    if (selected.size !== raw.length) {
      throw new Error("schedule.runningDays must not contain duplicates.");
    }
    if (selected.size !== input.trainingDays) {
      throw new Error(
        "schedule.runningDays must contain exactly schedule.trainingDays weekdays.",
      );
    }
    if (!selected.has(input.longRunDay)) {
      throw new Error(
        "schedule.longRunDay must be included in schedule.runningDays.",
      );
    }
    for (const day of protectedClubDays) {
      if (!selected.has(day)) {
        throw new Error(
          "Protected club-run days must be included in schedule.runningDays.",
        );
      }
    }
    return selected;
  }

  // Legacy profiles did not persist the exact set. Derive a stable set that
  // always reserves the long-run day and protected commitments, then fill in
  // Monday-first order to retain the historical calendar shape.
  const required = new Set<ClubRunDayKey>([
    input.longRunDay,
    ...protectedClubDays,
  ]);
  if (required.size > input.trainingDays) {
    throw new Error(
      "Legacy schedule commitments exceed schedule.trainingDays.",
    );
  }
  for (const day of DAY_KEYS_MONDAY_FIRST) {
    if (required.size >= input.trainingDays) break;
    required.add(day);
  }
  return required;
}

function buildCalendar(
  planStartDate: string,
  totalWeeks: number,
): CalendarDay[] {
  const start = parseDateOnly(planStartDate);
  if (start == null) throw new Error("planStartDate must be a valid date.");
  const days: CalendarDay[] = [];
  for (let weekOffset = 0; weekOffset < totalWeeks; weekOffset += 1) {
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + weekOffset * 7 + dayIndex);
      days.push({
        date: date.toISOString().slice(0, 10),
        dayKey: DAY_KEYS_MONDAY_FIRST[dayIndex],
        dayIndex,
        weekNumber: weekOffset + 1,
      });
    }
  }
  return days;
}

function canonicalPhaseForWeek(
  weekNumber: number,
  totalWeeks: number,
  profileData: Record<string, unknown>,
  coachingBrief: CoachingBrief,
): CanonicalPhase {
  return phaseForWeekFromCoachingBrief(
    weekNumber,
    totalWeeks,
    profileData,
    coachingBrief,
  );
}

function weeklyTargetFor(brief: CoachingBrief, weekNumber: number): number {
  const target = brief.volumeCurve[weekNumber - 1] ?? brief.maxWeeklyVolumeKm;
  return Math.max(
    0.5,
    roundDownHalf(Math.min(brief.maxWeeklyVolumeKm, target)),
  );
}

/**
 * The coaching brief owns the progression curve. Keep this final arithmetic
 * guard because manual fitness stores a volume bucket, not an exact value:
 * `acwrBaselineKm` intentionally uses that bucket's conservative low-end
 * anchor, which can be below the brief's inferred current volume. The builder
 * must protect that distinct baseline after half-kilometer normalization
 * without becoming a second owner of the progression curve.
 */
function acwrBoundedVolumeTargets(
  brief: CoachingBrief,
  profileData: Record<string, unknown>,
): number[] {
  const targets: number[] = [];
  const baseline = acwrBaselineKm(brief, profileData);
  const history = baseline > 0 ? [baseline, baseline, baseline, baseline] : [];
  for (let index = 0; index < brief.planLengthWeeks; index += 1) {
    const desired = weeklyTargetFor(brief, index + 1);
    const chronic = history.length === 0
      ? null
      : history.reduce((sum, value) => sum + value, 0) / history.length;
    const capped = chronic == null || chronic <= 0
      ? desired
      : Math.min(desired, chronic * 1.3);
    const resolved = Math.max(0.5, roundDownHalf(capped));
    targets.push(resolved);
    history.push(resolved);
    if (history.length > 4) history.shift();
  }
  return targets;
}

function acwrBaselineKm(
  brief: CoachingBrief,
  profileData: Record<string, unknown>,
): number {
  const manualFitness = recordAt(profileData, ["manualFitness"]);
  const bucket = typeof manualFitness?.weeklyVolume === "string"
    ? manualWeeklyVolumeAnchorKm(manualFitness.weeklyVolume)
    : null;
  if (bucket == null) return Math.max(0, brief.currentVolumeKmPerWeek);
  if (brief.currentVolumeKmPerWeek <= 0) return bucket;
  // Input buckets are intentionally broad. Use their conservative anchor at
  // the low end so an inferred manual value cannot create an unsafe first-week
  // jump just because the runner selected a range instead of an exact number.
  return Math.min(brief.currentVolumeKmPerWeek, bucket);
}

function manualWeeklyVolumeAnchorKm(value: string): number | null {
  switch (value) {
    case "weekly_volume_0":
      return 3;
    case "weekly_volume_1":
      return 5;
    case "weekly_volume_2":
      return 10;
    case "weekly_volume_3":
      return 16;
    case "weekly_volume_4":
      return 24;
    case "weekly_volume_5":
      return 34;
    case "weekly_volume_6":
      return 48;
    default:
      return null;
  }
}

function templateReadiness(readiness: ReadinessLevel): ReadinessLevel {
  return readiness;
}

function experienceForPlan(coachingBrief: CoachingBrief): ExperienceLevel {
  return coachingBrief.experience ?? experienceForReadinessFallback(
    coachingBrief.readinessLevel,
  );
}

function experienceForReadinessFallback(
  readiness: ReadinessLevel,
): ExperienceLevel {
  switch (readiness) {
    case "raceReady":
      return "experience_experienced";
    case "prepared":
      return "experience_intermediate";
    case "developing":
      return "experience_beginner";
    case "underprepared":
    case "unsupported":
      return "experience_brand_new";
  }
}

function raceKeyFor(raceType: StandardRaceType): string {
  switch (raceType) {
    case "fiveK":
      return "race_5k";
    case "tenK":
      return "race_10k";
    case "halfMarathon":
      return "race_half_marathon";
    case "marathon":
      return "race_marathon";
  }
}

function acceptedTargetFor(profileData: Record<string, unknown>): {
  primaryTimeMs?: number;
  stretchTimeMs?: number;
} | undefined {
  const target = recordAt(profileData, ["acceptedRaceTarget"]);
  const primaryTimeMs = numberValue(target?.primaryTimeMs);
  const stretchTimeMs = numberValue(target?.stretchTimeMs);
  if (primaryTimeMs == null && stretchTimeMs == null) return undefined;
  return {
    ...(primaryTimeMs == null ? {} : { primaryTimeMs }),
    ...(stretchTimeMs == null ? {} : { stretchTimeMs }),
  };
}

function requireStandardRace(
  raceType: CoachingBrief["raceType"],
): StandardRaceType {
  if (raceType === "other") {
    throw new Error(
      "Deterministic plan builder does not support race type other.",
    );
  }
  return raceType;
}

function resolveMondayPlanStart(value: unknown): string {
  const parsed = dateOnlyOrNull(value);
  if (parsed == null) {
    throw new Error(
      "A valid plan start date is required for deterministic generation.",
    );
  }
  const date = parseDateOnly(parsed)!;
  const day = date.getUTCDay();
  const daysUntilMonday = day === 1 ? 0 : (8 - day) % 7;
  date.setUTCDate(date.getUTCDate() + daysUntilMonday);
  return date.toISOString().slice(0, 10);
}

function groupAnchorsByDate(
  anchors: readonly ProtectedClubRunAnchor[],
): Map<string, ProtectedClubRunAnchor[]> {
  const result = new Map<string, ProtectedClubRunAnchor[]>();
  for (const anchor of anchors) {
    const existing = result.get(anchor.date) ?? [];
    existing.push(anchor);
    result.set(anchor.date, existing);
  }
  return result;
}

function isQualitySlot(slot: SessionSlotKind): boolean {
  return [
    "progression",
    "threshold",
    "tempo",
    "intervals",
    "hillRepeats",
    "fartlek",
    "racePace",
    "sharpener",
  ].includes(slot);
}

function isRunningSession(session: GeneratedSession): boolean {
  return RUNNING_TYPES.has(session.type);
}

function deloadWeekFor(
  coachingBrief: CoachingBrief,
  weekNumber: number,
): boolean {
  const taperStartWeek = Math.max(
    1,
    coachingBrief.planLengthWeeks - coachingBrief.taper.weeks + 1,
  );
  if (weekNumber >= taperStartWeek) return false;

  const loadingWeeks = coachingBrief.readinessLevel === "underprepared"
    ? 2
    : Math.max(1, (coachingBrief.trainingIntent?.deloadEveryWeeks ?? 4) - 1);
  return weekNumber % (loadingWeeks + 1) === 0;
}

function healthGuardrailFor(coachingBrief: CoachingBrief): boolean {
  return coachingBrief.trainingIntent?.qualityCappedByHealth === true ||
    coachingBrief.trainingIntent?.downgradeReason === "health_current_pain" ||
    coachingBrief.trainingIntent?.downgradeReason ===
      "health_multiple_injuries" ||
    coachingBrief.trainingIntent?.downgradeReason ===
      "health_condition_reported";
}

function recoveryGuardrailFor(coachingBrief: CoachingBrief): boolean {
  return coachingBrief.trainingIntent?.downgradeReason ===
    "strava_recovery_guardrail";
}

function changeReasonForRestDay(input: {
  day: CalendarDay;
  phase: CanonicalPhase;
  isRaceWeek: boolean;
  isDeloadWeek: boolean;
  isUnselected: boolean;
  isBeforeLongRun: boolean;
  isInfeasibleWeek: boolean;
  hasHealthGuardrail: boolean;
  hasRecoveryGuardrail: boolean;
}): SessionChangeReason {
  if (input.isRaceWeek) {
    return {
      key: "changeReasonRaceWeek",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.phase === "taperRace") {
    return {
      key: "changeReasonTaper",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.isDeloadWeek) {
    return {
      key: "changeReasonDeload",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.isUnselected) {
    return {
      key: "changeReasonUnselectedWeekday",
      args: { day: input.day.dayKey },
    };
  }
  if (input.isBeforeLongRun) {
    return {
      key: "changeReasonBeforeLongRun",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.hasHealthGuardrail) {
    return {
      key: "changeReasonHealthGuardrail",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.hasRecoveryGuardrail) {
    return {
      key: "changeReasonRecoveryGuardrail",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  if (input.isInfeasibleWeek) {
    return {
      key: "changeReasonInfeasibleWeek",
      args: { weekNumber: input.day.weekNumber },
    };
  }
  return {
    key: "changeReasonScheduledRest",
    args: { weekNumber: input.day.weekNumber },
  };
}

function changeReasonForRegularSession(input: {
  phase: CanonicalPhase;
  isRaceWeek: boolean;
  isDeloadWeek: boolean;
  hasHealthGuardrail: boolean;
  hasRecoveryGuardrail: boolean;
  isReduced: boolean;
  isQuality: boolean;
  isBeforeLongRun: boolean;
}): SessionChangeReason | undefined {
  if (input.isRaceWeek && input.isReduced) {
    return { key: "changeReasonRaceWeek", args: {} };
  }
  if (input.phase === "taperRace") {
    return { key: "changeReasonTaper", args: {} };
  }
  if (input.isDeloadWeek && (input.isReduced || input.isQuality)) {
    return { key: "changeReasonDeload", args: {} };
  }
  if (input.hasHealthGuardrail && (input.isReduced || input.isQuality)) {
    return { key: "changeReasonHealthGuardrail", args: {} };
  }
  if (input.hasRecoveryGuardrail && (input.isReduced || input.isQuality)) {
    return { key: "changeReasonRecoveryGuardrail", args: {} };
  }
  if (input.isReduced) {
    return { key: "changeReasonInfeasibleWeek", args: {} };
  }
  if (input.isBeforeLongRun) {
    return { key: "changeReasonBeforeLongRun", args: {} };
  }
  return undefined;
}

function boundedCurrentWeek(value: number | null | undefined): number {
  return value != null && Number.isInteger(value) && value >= 1 ? value : 1;
}

function positiveInteger(value: number, fallback: number): number {
  return Number.isInteger(value) && value >= 1 ? value : fallback;
}

function compareSessions(
  left: GeneratedSession,
  right: GeneratedSession,
): number {
  return left.date.localeCompare(right.date) || left.id.localeCompare(right.id);
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.toISOString().slice(0, 10) === value ? parsed : null;
}

function dateOnlyOrNull(value: unknown): string | null {
  return typeof value === "string" && parseDateOnly(value) != null
    ? value
    : null;
}

function dateDistanceDays(left: string, right: string): number {
  const leftDate = parseDateOnly(left);
  const rightDate = parseDateOnly(right);
  if (leftDate == null || rightDate == null) return Number.POSITIVE_INFINITY;
  return Math.abs(leftDate.getTime() - rightDate.getTime()) / 86_400_000;
}

function dayKeyForDate(date: string): ClubRunDayKey | null {
  const parsed = parseDateOnly(date);
  if (parsed == null) return null;
  return DAY_KEYS_MONDAY_FIRST[
    parsed.getUTCDay() === 0 ? 6 : parsed.getUTCDay() - 1
  ] ?? null;
}

/**
 * No planner-owned quality or long run in the race-specific quiet window.
 * This deliberately matches `validateGeneratedSchedule`: 5K/10K use two
 * days, while half-marathon/marathon plans use three. Protected club anchors
 * are handled separately as absolute commitments.
 */
function isWithinRaceSafetyWindow(
  date: string,
  raceDate: string | null,
  raceType: StandardRaceType,
): boolean {
  if (raceDate == null) return false;
  const sessionDate = parseDateOnly(date);
  const race = parseDateOnly(raceDate);
  if (sessionDate == null || race == null) return false;
  const daysBeforeRace = (race.getTime() - sessionDate.getTime()) / 86_400_000;
  const quietWindowDays = raceType === "halfMarathon" ||
      raceType === "marathon"
    ? 3
    : 2;
  return daysBeforeRace >= 1 && daysBeforeRace <= quietWindowDays;
}

function dayDistance(left: ClubRunDayKey, right: ClubRunDayKey): number {
  return Math.abs(
    DAY_KEYS_MONDAY_FIRST.indexOf(left) - DAY_KEYS_MONDAY_FIRST.indexOf(right),
  );
}

function isDayKey(value: unknown): value is ClubRunDayKey {
  return typeof value === "string" &&
    DAY_KEYS_MONDAY_FIRST.includes(value as ClubRunDayKey);
}

function dayKeyOrDefault(
  value: unknown,
  fallback: ClubRunDayKey,
): ClubRunDayKey {
  return isDayKey(value) ? value : fallback;
}

function recordAt(
  value: Record<string, unknown>,
  path: readonly string[],
): Record<string, unknown> | null {
  let cursor: unknown = value;
  for (const key of path) {
    if (cursor == null || typeof cursor !== "object" || Array.isArray(cursor)) {
      return null;
    }
    cursor = (cursor as Record<string, unknown>)[key];
  }
  return cursor != null && typeof cursor === "object" && !Array.isArray(cursor)
    ? cursor as Record<string, unknown>
    : null;
}

function stringAt(
  value: Record<string, unknown>,
  path: readonly string[],
): string | null {
  let cursor: unknown = value;
  for (const key of path) {
    if (cursor == null || typeof cursor !== "object" || Array.isArray(cursor)) {
      return null;
    }
    cursor = (cursor as Record<string, unknown>)[key];
  }
  return typeof cursor === "string" ? cursor : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function roundDownHalf(value: number): number {
  return Math.floor(Math.max(0, value) * 2) / 2;
}
