/**
 * Deterministic session parameter selection for the plan builder.
 *
 * This module owns arithmetic only. Calendar placement, session identifiers,
 * and localized coach copy intentionally belong to the caller. The returned
 * value can be combined with those fields to satisfy `GeneratedSessionSchema`.
 */
import type { CoachingIntensityPolicy } from "./coaching-brief.ts";
import {
  type FitnessModel,
  workoutTargetForZone,
  type WorkoutTargetZone,
} from "./fitness-model.ts";
import type { GeneratedSession } from "./schema.ts";

export type DeterministicRaceType =
  | "fiveK"
  | "tenK"
  | "halfMarathon"
  | "marathon"
  | "other";

export type SessionParameterPhase =
  | "base"
  | "build"
  | "specific"
  | "peak"
  | "taperRace"
  | "safeBuild"
  | "unsupportedFallback";

/**
 * Canonical slot names accepted by this primitive. `easyStrides` is retained
 * as an alias so template authors can use either readable spelling without
 * introducing a second behaviour.
 */
export type SessionSlotKind =
  | "easy"
  | "easyWithStrides"
  | "easyStrides"
  /** Week-template alias for an easy run carrying strides. */
  | "strides"
  /** Week-template quality slot; `qualityIntent` selects its concrete type. */
  | "quality"
  | "recovery"
  | "longRun"
  | "shortLongRun"
  | "progression"
  | "threshold"
  | "tempo"
  | "intervals"
  | "hillRepeats"
  | "fartlek"
  | "racePace"
  | "sharpener"
  | "rest"
  | "crossTraining";

export type SessionQualityIntent =
  | "steady"
  | "tempo"
  | "threshold"
  | "hillRepeats"
  | "intervals"
  | "racePace"
  | "sharpener";

export type FitnessTargetSource = Pick<
  FitnessModel,
  "targetType" | "paceZones"
>;

/**
 * All persisted session fields this module owns. The builder must add
 * `id`, `date`, `weekNumber`, and a canonical coach-copy representation.
 */
export type SessionParameterFields = Pick<
  GeneratedSession,
  | "type"
  | "phase"
  | "distanceKm"
  | "durationMinutes"
  | "targetZone"
  | "warmUpMinutes"
  | "coolDownMinutes"
  | "intervalReps"
  | "intervalRepDistanceMeters"
  | "intervalRecoverySeconds"
  | "strideReps"
  | "strideSeconds"
  | "strideRecoverySeconds"
  | "racePaceSegmentKm"
  | "workoutTarget"
>;

export type BuildSessionParametersInput = {
  raceType: DeterministicRaceType;
  phase: SessionParameterPhase;
  slot: SessionSlotKind;
  qualityIntent?: SessionQualityIntent;
  weeklyTargetKm: number;
  longRunCeilingKm: number;
  longRunShareMax: number;
  intensityPolicy: Pick<
    CoachingIntensityPolicy,
    "easyVolumeShareMin" | "maxQualitySessions"
  >;
  targetSource: FitnessTargetSource;
  /** Number of planned running days, used only when no exact allocation exists. */
  runDays?: number;
  /**
   * Exact distance allocated by the weekly assembler. This may be zero when
   * protected club volume consumes the entire remaining template budget.
   */
  allocatedDistanceKm?: number;
  /** Cumulative distance already allocated to quality sessions this week. */
  qualityVolumeUsedKm?: number;
  /** Number of quality sessions already allocated this week. */
  qualitySessionsUsed?: number;
  /** Optional race-pace work inside a marathon peak long run. */
  racePaceSegmentKm?: number | null;
};

type PersistedSessionPhase = NonNullable<GeneratedSession["phase"]>;

type SessionDefinition = {
  type: GeneratedSession["type"];
  targetZone: WorkoutTargetZone | null;
  isQuality: boolean;
  hasStrides: boolean;
  isShortLongRun: boolean;
};

const MAX_QUALITY_VOLUME_SHARE = 0.2;
const DEFAULT_QUALITY_EASY_PACE_SEC_PER_KM = 420;
const DEFAULT_RUN_DAYS = 4;
const MIN_RUNNING_DISTANCE_KM = 0.5;
const MIN_QUALITY_WORK_KM = 0.4;
const STRIDE_REPS = 4;
const STRIDE_SECONDS = 20;
const STRIDE_RECOVERY_SECONDS = 90;

const FALLBACK_EASY_PACE_SEC_PER_KM: Readonly<
  Record<DeterministicRaceType, number>
> = {
  fiveK: 390,
  tenK: 405,
  halfMarathon: 420,
  marathon: 435,
  other: 420,
};

const FALLBACK_ZONE_OFFSET_SECONDS: Readonly<
  Record<WorkoutTargetZone, number>
> = {
  recovery: 30,
  easy: 0,
  longRun: 10,
  steady: -15,
  tempo: -30,
  threshold: -40,
  interval: -55,
  racePace: -20,
};

const MINIMUM_USEFUL_MINUTES: Readonly<
  Record<
    DeterministicRaceType,
    { easy: number; recovery: number; quality: number }
  >
> = {
  fiveK: { easy: 18, recovery: 15, quality: 25 },
  tenK: { easy: 20, recovery: 15, quality: 30 },
  halfMarathon: { easy: 22, recovery: 18, quality: 32 },
  marathon: { easy: 25, recovery: 20, quality: 35 },
  other: { easy: 20, recovery: 15, quality: 30 },
};

const SESSION_DEFINITIONS: Readonly<
  Record<SessionSlotKind, SessionDefinition>
> = {
  easy: easyDefinition(false),
  easyWithStrides: easyDefinition(true),
  easyStrides: easyDefinition(true),
  strides: easyDefinition(true),
  quality: qualityDefinition("progressionRun", "steady"),
  recovery: {
    type: "recoveryRun",
    targetZone: "recovery",
    isQuality: false,
    hasStrides: false,
    isShortLongRun: false,
  },
  longRun: {
    type: "longRun",
    targetZone: "longRun",
    isQuality: false,
    hasStrides: false,
    isShortLongRun: false,
  },
  shortLongRun: {
    type: "longRun",
    targetZone: "longRun",
    isQuality: false,
    hasStrides: false,
    isShortLongRun: true,
  },
  progression: {
    type: "progressionRun",
    targetZone: "steady",
    isQuality: true,
    hasStrides: false,
    isShortLongRun: false,
  },
  threshold: qualityDefinition("thresholdRun", "threshold"),
  tempo: qualityDefinition("tempoRun", "tempo"),
  intervals: qualityDefinition("intervals", "interval"),
  hillRepeats: qualityDefinition("hillRepeats", "threshold"),
  fartlek: qualityDefinition("fartlek", "tempo"),
  racePace: qualityDefinition("racePaceRun", "racePace"),
  sharpener: qualityDefinition("intervals", "interval"),
  rest: {
    type: "restDay",
    targetZone: null,
    isQuality: false,
    hasStrides: false,
    isShortLongRun: false,
  },
  crossTraining: {
    type: "crossTraining",
    targetZone: null,
    isQuality: false,
    hasStrides: false,
    isShortLongRun: false,
  },
};

/**
 * Produce deterministic, schema-compatible fields for one template slot.
 *
 * The quality cap is enforced against `qualityVolumeUsedKm`, so callers that
 * assemble more than one quality slot cannot accidentally bypass the 80/20
 * policy by calling this function repeatedly. A slot that cannot fit inside
 * the remaining quality budget becomes an easy run instead.
 */
export function buildSessionParameters(
  input: BuildSessionParametersInput,
): SessionParameterFields {
  assertFinitePositive(input.weeklyTargetKm, "weeklyTargetKm");
  assertFiniteNonNegative(input.longRunCeilingKm, "longRunCeilingKm");
  assertShare(input.longRunShareMax, "longRunShareMax");
  assertShare(input.intensityPolicy.easyVolumeShareMin, "easyVolumeShareMin");
  assertNonNegativeInteger(
    input.intensityPolicy.maxQualitySessions,
    "maxQualitySessions",
  );
  assertOptionalFiniteNonNegative(
    input.allocatedDistanceKm,
    "allocatedDistanceKm",
  );
  assertOptionalFiniteNonNegative(
    input.qualityVolumeUsedKm,
    "qualityVolumeUsedKm",
  );
  assertOptionalNonNegativeInteger(
    input.qualitySessionsUsed,
    "qualitySessionsUsed",
  );
  assertOptionalFiniteNonNegative(
    input.racePaceSegmentKm ?? undefined,
    "racePaceSegmentKm",
  );

  const resolvedSlot = resolveSessionSlot(input.slot, input.qualityIntent);
  const normalizedInput = { ...input, slot: resolvedSlot };
  const definition = SESSION_DEFINITIONS[resolvedSlot];
  if (definition == null) {
    throw new RangeError(`Unsupported session slot: ${input.slot}.`);
  }
  if (definition.type === "restDay" || definition.type === "crossTraining") {
    return nonRunningSession(definition.type);
  }

  let effectiveDefinition = definition;
  let distanceKm = distanceForDefinition(normalizedInput, definition);

  if (definition.isQuality) {
    const qualityBudgetKm = remainingQualityBudgetKm(normalizedInput);
    const minimumQualityDistance = minimumQualityDistanceKm(normalizedInput);
    const qualitySessionAllowed = (normalizedInput.qualitySessionsUsed ?? 0) <
      normalizedInput.intensityPolicy.maxQualitySessions;
    distanceKm = qualityDistanceWithinBudget(
      normalizedInput,
      distanceKm,
      qualityBudgetKm,
    );

    if (!qualitySessionAllowed || distanceKm < minimumQualityDistance) {
      effectiveDefinition = easyDefinition(false);
      distanceKm = fallbackEasyDistanceKm(normalizedInput);
    }
  }

  if (distanceKm < MIN_RUNNING_DISTANCE_KM) {
    return nonRunningSession("restDay");
  }

  return runningSession(normalizedInput, effectiveDefinition, distanceKm);
}

/** True for persisted types that consume the weekly quality-volume budget. */
export function isQualitySessionType(type: GeneratedSession["type"]): boolean {
  return type === "progressionRun" || type === "intervals" ||
    type === "hillRepeats" || type === "fartlek" || type === "tempoRun" ||
    type === "thresholdRun" || type === "racePaceRun";
}

/**
 * Return the smallest useful ordinary run for the runner's pace and race
 * profile. The calendar allocator uses this before distributing leftover
 * weekly distance so rounding cannot manufacture a meaningless micro-run.
 * Long runs and protected clubs are intentionally handled by their callers.
 */
export function minimumUsefulDistanceKmForSession(
  input: Pick<
    BuildSessionParametersInput,
    "raceType" | "slot" | "qualityIntent" | "targetSource"
  >,
): number {
  const resolvedSlot = resolveSessionSlot(input.slot, input.qualityIntent);
  const definition = SESSION_DEFINITIONS[resolvedSlot];
  if (
    definition == null ||
    definition.type === "longRun" ||
    definition.type === "restDay" ||
    definition.type === "crossTraining"
  ) {
    return 0;
  }

  const category = definition.isQuality
    ? "quality"
    : definition.type === "recoveryRun"
    ? "recovery"
    : "easy";
  const minutes = MINIMUM_USEFUL_MINUTES[input.raceType][category];
  const easyPaceSecPerKm = estimatedPaceSecPerKm(input, "easy");
  return roundUpToHalf(
    Math.max(
      MIN_RUNNING_DISTANCE_KM,
      minutes * 60 / easyPaceSecPerKm,
    ),
  );
}

/**
 * Quality volume as persisted on a generated session. This is intentionally
 * exported so the weekly assembler can feed the exact cumulative amount back
 * through `qualityVolumeUsedKm` on the next slot.
 */
export function qualityVolumeKmForSession(
  session: Pick<
    GeneratedSession,
    | "type"
    | "distanceKm"
    | "warmUpMinutes"
    | "coolDownMinutes"
    | "targetZone"
    | "racePaceSegmentKm"
  >,
  easyPaceSecPerKm = DEFAULT_QUALITY_EASY_PACE_SEC_PER_KM,
): number {
  if (
    session.type === "longRun" &&
    typeof session.distanceKm === "number" &&
    session.distanceKm > 0
  ) {
    if (
      typeof session.racePaceSegmentKm === "number" &&
      session.racePaceSegmentKm > 0
    ) {
      return Math.min(session.distanceKm, session.racePaceSegmentKm);
    }
    // Keep future race-pace long-run representations safe if they omit the
    // explicit segment field.
    return session.targetZone === "racePace" ? session.distanceKm : 0;
  }
  if (
    !isQualitySessionType(session.type) ||
    typeof session.distanceKm !== "number" ||
    session.distanceKm <= 0
  ) {
    return 0;
  }
  if (
    session.warmUpMinutes == null ||
    session.coolDownMinutes == null ||
    !Number.isFinite(easyPaceSecPerKm) ||
    easyPaceSecPerKm <= 0
  ) {
    return session.distanceKm;
  }

  const warmCoolKm = (session.warmUpMinutes + session.coolDownMinutes) * 60 /
    easyPaceSecPerKm;
  return Math.max(0, session.distanceKm - warmCoolKm);
}

function easyDefinition(hasStrides: boolean): SessionDefinition {
  return {
    type: "easyRun",
    targetZone: "easy",
    isQuality: false,
    hasStrides,
    isShortLongRun: false,
  };
}

function resolveSessionSlot(
  slot: SessionSlotKind,
  qualityIntent: SessionQualityIntent | undefined,
): SessionSlotKind {
  if (slot !== "quality") return slot;

  switch (qualityIntent) {
    case "tempo":
      return "tempo";
    case "threshold":
      return "threshold";
    case "hillRepeats":
      return "hillRepeats";
    case "intervals":
      return "intervals";
    case "racePace":
      return "racePace";
    case "sharpener":
      return "sharpener";
    case "steady":
    default:
      return "progression";
  }
}

function qualityDefinition(
  type: Extract<
    GeneratedSession["type"],
    | "intervals"
    | "progressionRun"
    | "hillRepeats"
    | "fartlek"
    | "tempoRun"
    | "thresholdRun"
    | "racePaceRun"
  >,
  targetZone: WorkoutTargetZone,
): SessionDefinition {
  return {
    type,
    targetZone,
    isQuality: true,
    hasStrides: false,
    isShortLongRun: false,
  };
}

function nonRunningSession(
  type: Extract<GeneratedSession["type"], "restDay" | "crossTraining">,
): SessionParameterFields {
  return {
    type,
    phase: null,
    distanceKm: null,
    durationMinutes: null,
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
  };
}

function runningSession(
  input: BuildSessionParametersInput,
  definition: SessionDefinition,
  distanceKm: number,
): SessionParameterFields {
  const targetZone = definition.targetZone!;
  const hasQualityStructure = definition.isQuality;
  const warmCool = hasQualityStructure
    ? warmCoolMinutesForDistance(distanceKm)
    : null;
  const interval = intervalStructureFor(input, definition, distanceKm);
  const warmUpMinutes = warmCool?.warmUpMinutes ?? null;
  const coolDownMinutes = warmCool?.coolDownMinutes ?? null;
  const strideReps = definition.hasStrides ? STRIDE_REPS : null;
  const strideSeconds = definition.hasStrides ? STRIDE_SECONDS : null;
  const strideRecoverySeconds = definition.hasStrides
    ? STRIDE_RECOVERY_SECONDS
    : null;
  const racePaceSegmentKm = definition.type === "longRun"
    ? boundedRacePaceSegmentKm(input.racePaceSegmentKm, distanceKm)
    : null;

  return {
    type: definition.type,
    phase: persistedPhase(input.phase),
    distanceKm,
    durationMinutes: durationForSession({
      input,
      targetZone,
      distanceKm,
      warmUpMinutes,
      coolDownMinutes,
      strideReps,
      strideSeconds,
      strideRecoverySeconds,
      racePaceSegmentKm,
    }),
    targetZone,
    warmUpMinutes,
    coolDownMinutes,
    intervalReps: interval?.reps ?? null,
    intervalRepDistanceMeters: interval?.repDistanceMeters ?? null,
    intervalRecoverySeconds: interval?.recoverySeconds ?? null,
    strideReps,
    strideSeconds,
    strideRecoverySeconds,
    racePaceSegmentKm,
    workoutTarget: workoutTargetForZone(input.targetSource, targetZone),
  };
}

function boundedRacePaceSegmentKm(
  requested: number | null | undefined,
  distanceKm: number,
): number | null {
  if (requested == null || requested <= 0) return null;
  return roundDownToHalf(Math.min(requested, distanceKm));
}

function distanceForDefinition(
  input: BuildSessionParametersInput,
  definition: SessionDefinition,
): number {
  const allocated = input.allocatedDistanceKm;
  if (definition.type === "longRun") {
    // The long-run ladder already owns target, history, and ramp bounds. The
    // weekly share is advisory only; applying it here would re-clamp the
    // approved ladder against a provisional weekly target.
    const requested = allocated ?? input.longRunCeilingKm;
    return roundDownToHalf(Math.min(requested, input.longRunCeilingKm));
  }

  if (definition.isQuality) {
    const requested = allocated ?? Math.max(
      minimumQualityDistanceKm(input),
      input.weeklyTargetKm * qualityShareForSlot(input.slot),
    );
    return roundDownToHalf(requested);
  }

  if (allocated != null) return roundToHalf(allocated);

  const runDays = boundedRunDays(input.runDays);
  const share = definition.type === "recoveryRun" ? 0.15 : 1 / runDays;
  return roundToHalf(input.weeklyTargetKm * share);
}

function fallbackEasyDistanceKm(input: BuildSessionParametersInput): number {
  if (input.allocatedDistanceKm != null) {
    return roundToHalf(input.allocatedDistanceKm);
  }
  return roundToHalf(input.weeklyTargetKm / boundedRunDays(input.runDays));
}

function remainingQualityBudgetKm(input: BuildSessionParametersInput): number {
  // A malformed permissive policy must never make the primitive exceed 20%.
  const maximumShare = Math.min(
    MAX_QUALITY_VOLUME_SHARE,
    Math.max(0, 1 - input.intensityPolicy.easyVolumeShareMin),
  );
  return Math.max(
    0,
    input.weeklyTargetKm * maximumShare - (input.qualityVolumeUsedKm ?? 0),
  );
}

function qualityDistanceWithinBudget(
  input: BuildSessionParametersInput,
  requestedDistanceKm: number,
  remainingQualityWorkKm: number,
): number {
  if (remainingQualityWorkKm <= 0) return 0;

  let allowedDistanceKm = Math.min(
    requestedDistanceKm,
    remainingQualityWorkKm + qualityWarmCoolDistanceKm(
      input,
      requestedDistanceKm,
    ),
  );

  // Warm-up/cool-down length changes at 6 km and 10 km. Re-evaluate after
  // each bound so a large requested shell cannot overstate the work budget
  // after the result crosses one of those thresholds.
  for (let iteration = 0; iteration < 3; iteration += 1) {
    allowedDistanceKm = Math.min(
      requestedDistanceKm,
      remainingQualityWorkKm + qualityWarmCoolDistanceKm(
        input,
        allowedDistanceKm,
      ),
    );
  }

  return roundDownToHalf(Math.max(0, allowedDistanceKm));
}

function qualityWarmCoolDistanceKm(
  input: BuildSessionParametersInput,
  distanceKm: number,
): number {
  const { warmUpMinutes, coolDownMinutes } = warmCoolMinutesForDistance(
    Math.max(0, distanceKm),
  );
  return (warmUpMinutes + coolDownMinutes) * 60 /
    estimatedPaceSecPerKm(input, "easy");
}

function minimumQualityDistanceKm(input: BuildSessionParametersInput): number {
  const allocatedDistanceKm = input.allocatedDistanceKm ??
    input.weeklyTargetKm * qualityShareForSlot(input.slot);
  const { warmUpMinutes, coolDownMinutes } = warmCoolMinutesForDistance(
    Math.max(0, allocatedDistanceKm),
  );
  const warmCoolKm = (warmUpMinutes + coolDownMinutes) * 60 /
    estimatedPaceSecPerKm(input, "easy");
  return roundUpToHalf(warmCoolKm + MIN_QUALITY_WORK_KM);
}

function warmCoolMinutesForDistance(distanceKm: number): {
  warmUpMinutes: number;
  coolDownMinutes: number;
} {
  if (distanceKm <= 6) return { warmUpMinutes: 10, coolDownMinutes: 5 };
  if (distanceKm <= 10) return { warmUpMinutes: 12, coolDownMinutes: 8 };
  return { warmUpMinutes: 15, coolDownMinutes: 10 };
}

function qualityShareForSlot(slot: SessionSlotKind): number {
  switch (slot) {
    case "sharpener":
      return 0.11;
    case "racePace":
      return 0.17;
    case "threshold":
    case "tempo":
    case "progression":
      return 0.16;
    default:
      return 0.15;
  }
}

function intervalStructureFor(
  input: BuildSessionParametersInput,
  definition: SessionDefinition,
  distanceKm: number,
): {
  reps: number;
  repDistanceMeters: number;
  recoverySeconds: number;
} | null {
  if (
    definition.type !== "intervals" && definition.type !== "hillRepeats"
  ) {
    return null;
  }

  const desiredRepDistanceMeters = definition.type === "hillRepeats"
    ? 250
    : input.slot === "sharpener"
    ? 200
    : intervalRepDistanceForRace(input.raceType);
  const { warmUpMinutes, coolDownMinutes } = warmCoolMinutesForDistance(
    distanceKm,
  );
  const easyWarmCoolMeters = Math.round(
    (warmUpMinutes + coolDownMinutes) * 60 /
      estimatedPaceSecPerKm(input, "easy") * 1_000,
  );
  const availableWorkMeters = Math.max(
    400,
    Math.round(distanceKm * 1_000 - easyWarmCoolMeters),
  );
  const maximumReps = input.slot === "sharpener" ? 6 : 8;
  const reps = Math.max(
    2,
    Math.min(
      maximumReps,
      Math.floor(availableWorkMeters / desiredRepDistanceMeters),
    ),
  );
  const repDistanceMeters = Math.max(
    100,
    Math.floor(availableWorkMeters / reps / 100) * 100,
  );

  return {
    reps,
    repDistanceMeters,
    recoverySeconds: input.slot === "sharpener" ? 75 : 90,
  };
}

function intervalRepDistanceForRace(raceType: DeterministicRaceType): number {
  switch (raceType) {
    case "fiveK":
      return 400;
    case "tenK":
      return 600;
    case "halfMarathon":
      return 800;
    case "marathon":
      return 1_000;
    default:
      return 600;
  }
}

function durationForSession(input: {
  input: BuildSessionParametersInput;
  targetZone: WorkoutTargetZone;
  distanceKm: number;
  warmUpMinutes: number | null;
  coolDownMinutes: number | null;
  strideReps: number | null;
  strideSeconds: number | null;
  strideRecoverySeconds: number | null;
  racePaceSegmentKm: number | null;
}): number {
  const paceSecPerKm = estimatedPaceSecPerKm(input.input, input.targetZone);
  const racePaceSegmentKm = Math.min(
    input.distanceKm,
    Math.max(0, input.racePaceSegmentKm ?? 0),
  );
  const baseMinutes = input.targetZone === "longRun" && racePaceSegmentKm > 0
    ? (input.distanceKm - racePaceSegmentKm) * paceSecPerKm / 60 +
      racePaceSegmentKm * estimatedPaceSecPerKm(input.input, "racePace") / 60
    : input.distanceKm * paceSecPerKm / 60;

  if (input.warmUpMinutes != null && input.coolDownMinutes != null) {
    const warmCoolMinutes = input.warmUpMinutes + input.coolDownMinutes;
    const warmCoolKm = warmCoolMinutes * 60 /
      estimatedPaceSecPerKm(input.input, "easy");
    const qualityWorkKm = Math.max(0, input.distanceKm - warmCoolKm);
    const qualityMinutes = warmCoolMinutes + qualityWorkKm * paceSecPerKm / 60;
    return Math.max(warmCoolMinutes + 1, Math.round(qualityMinutes));
  }

  const strideMinutes =
    input.strideReps != null && input.strideSeconds != null &&
      input.strideRecoverySeconds != null
      ? input.strideReps * (input.strideSeconds + input.strideRecoverySeconds) /
        60
      : 0;
  return Math.max(1, Math.round(baseMinutes + strideMinutes));
}

export function estimatedPaceSecPerKm(
  input: Pick<BuildSessionParametersInput, "raceType" | "targetSource">,
  targetZone: WorkoutTargetZone,
): number {
  const paceZoneName = targetZone === "interval" ? "intervals" : targetZone;
  const paceRange = input.targetSource.paceZones[paceZoneName];
  if (
    input.targetSource.targetType === "pace" &&
    paceRange?.paceMinSecPerKm != null &&
    paceRange.paceMaxSecPerKm != null
  ) {
    return (paceRange.paceMinSecPerKm + paceRange.paceMaxSecPerKm) / 2;
  }

  return Math.max(
    180,
    FALLBACK_EASY_PACE_SEC_PER_KM[input.raceType] +
      FALLBACK_ZONE_OFFSET_SECONDS[targetZone],
  );
}

function persistedPhase(phase: SessionParameterPhase): PersistedSessionPhase {
  return phase === "safeBuild" || phase === "unsupportedFallback"
    ? "base"
    : phase;
}

function boundedRunDays(value: number | undefined): number {
  if (value == null) return DEFAULT_RUN_DAYS;
  assertNonNegativeInteger(value, "runDays");
  if (value < 1 || value > 7) {
    throw new RangeError("runDays must be between 1 and 7.");
  }
  return value;
}

function roundToHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function roundDownToHalf(value: number): number {
  // Decimal safety-policy values such as 0.8 produce 0.199999… when
  // subtracted from one. A small fixed tolerance prevents that representation
  // artifact from silently removing a half kilometre of valid allocation.
  return Math.floor(value * 2 + 1e-9) / 2;
}

function roundUpToHalf(value: number): number {
  return Math.ceil(value * 2 - 1e-9) / 2;
}

function assertFinitePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite positive number.`);
  }
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number.`);
  }
}

function assertOptionalFiniteNonNegative(
  value: number | undefined,
  name: string,
): void {
  if (value != null) assertFiniteNonNegative(value, name);
}

function assertShare(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0 || value > 1) {
    throw new RangeError(`${name} must be greater than 0 and at most 1.`);
  }
}

function assertNonNegativeInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer.`);
  }
}

function assertOptionalNonNegativeInteger(
  value: number | undefined,
  name: string,
): void {
  if (value != null) assertNonNegativeInteger(value, name);
}
