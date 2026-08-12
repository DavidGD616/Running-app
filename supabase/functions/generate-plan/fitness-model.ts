/**
 * Deterministic Daniels VDOT fitness and pace model.
 *
 * This module deliberately consumes only canonical profile data and returns
 * data, never presentation copy. Callers can use `paceZones` directly for a
 * generated plan, and `workoutTargetForZone` for individual run sessions.
 */

export type FitnessEvidenceSource =
  | "acceptedRaceTarget"
  | "manualBenchmark"
  | "stravaBestEffort"
  | "none";

export type PaceTargetType = "pace" | "effort";

export type PlanPaceZoneName =
  | "recovery"
  | "easy"
  | "longRun"
  | "steady"
  | "tempo"
  | "threshold"
  | "racePace"
  | "intervals"
  | "strides";

export type WorkoutTargetZone =
  | "recovery"
  | "easy"
  | "steady"
  | "tempo"
  | "threshold"
  | "interval"
  | "racePace"
  | "longRun";

export type PaceRange = {
  /** Fast end of the range, in whole seconds per kilometre. */
  paceMinSecPerKm: number | null;
  /** Slow end of the range, in whole seconds per kilometre. */
  paceMaxSecPerKm: number | null;
};

export type NumericPaceRange = {
  paceMinSecPerKm: number;
  paceMaxSecPerKm: number;
};

export type DanielsPaces = {
  easy: NumericPaceRange;
  marathon: NumericPaceRange;
  threshold: NumericPaceRange;
  interval: NumericPaceRange;
  repetition: NumericPaceRange;
};

/**
 * Complete generated-plan pace-zone shape. Numeric results are directly
 * compatible with the existing `StravaPaceZonesSchema`; effort-only results
 * retain the same keys with null pace values for the session target layer.
 */
export type FitnessPaceZones = Record<PlanPaceZoneName, PaceRange>;

export type ObservedPaceZone = {
  paceMinSecPerKm?: number | null;
  paceMaxSecPerKm?: number | null;
};

export type ObservedPaceZones = Partial<
  Record<PlanPaceZoneName, ObservedPaceZone | null | undefined>
>;

export type ResolvedFitnessPerformance = {
  source: Exclude<FitnessEvidenceSource, "none">;
  /** Distance used to calculate VDOT, in kilometres. */
  distanceKm: number;
  /** Time used to calculate VDOT, in seconds. */
  timeSec: number;
  /** Original evidence distance before a manual Riegel projection, if any. */
  inputDistanceKm: number;
  /** Original evidence duration before a manual Riegel projection, if any. */
  inputTimeSec: number;
  wasProjectedToGoalDistance: boolean;
};

export type FitnessModel = {
  source: FitnessEvidenceSource;
  performance: ResolvedFitnessPerformance | null;
  vdot: number | null;
  /**
   * `false` means an explicit Strava no-pace-evidence signal, or no usable
   * performance at all. Consumers must issue effort targets in that state.
   */
  hasPaceEvidence: boolean;
  targetType: PaceTargetType;
  /** Standard Daniels five-zone paces when performance evidence exists. */
  paces: DanielsPaces | null;
  /** Full generated-plan zone shape, numeric for pace output and null for effort. */
  paceZones: FitnessPaceZones;
  /** Partial observed Strava ranges that were available to clamp against. */
  observedPaceZones: ObservedPaceZones;
};

export type FitnessWorkoutTarget = {
  schemaVersion: 1;
  type: PaceTargetType;
  zone: WorkoutTargetZone;
  paceMinSecPerKm: number | null;
  paceMaxSecPerKm: number | null;
};

export type BuildFitnessModelInput = {
  profileData: Record<string, unknown>;
  /** Defaults to true when observed Strava pace ranges are available. */
  clampObservedPaceZones?: boolean;
};

type DanielsPaceName = keyof DanielsPaces;

const RIEGEL_EXPONENT = 1.06;
const METRES_PER_KILOMETRE = 1_000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_KILOMETRE_AT_ONE_METRE_PER_MINUTE = 60_000;

const OXYGEN_COST_QUADRATIC = 0.000104;
const OXYGEN_COST_LINEAR = 0.182258;
const OXYGEN_COST_OFFSET = -4.6;

const PERCENT_VO2MAX = {
  base: 0.8,
  slowComponent: 0.1894393,
  slowDecay: -0.012778,
  fastComponent: 0.2989558,
  fastDecay: -0.1932605,
} as const;

/** Daniels training-intensity bands expressed as fractions of VDOT. */
export const DANIELS_PACE_INTENSITIES: Readonly<
  Record<DanielsPaceName, { minFraction: number; maxFraction: number }>
> = {
  easy: { minFraction: 0.59, maxFraction: 0.74 },
  marathon: { minFraction: 0.75, maxFraction: 0.84 },
  threshold: { minFraction: 0.83, maxFraction: 0.88 },
  interval: { minFraction: 0.95, maxFraction: 1 },
  repetition: { minFraction: 1.05, maxFraction: 1.1 },
};

const PLAN_PACE_ZONE_NAMES: readonly PlanPaceZoneName[] = [
  "recovery",
  "easy",
  "longRun",
  "steady",
  "tempo",
  "threshold",
  "racePace",
  "intervals",
  "strides",
];

const BENCHMARK_DISTANCE_KM: Readonly<Record<string, number>> = {
  benchmark_1km_run: 1,
  benchmark_1km_walk: 1,
  benchmark_1mi_run: 1.609,
  benchmark_1mi_walk: 1.609,
  benchmark_5k: 5,
  benchmark_10k: 10,
  benchmark_half_marathon: 21.097,
  "1km": 1,
  "1mi": 1.609,
  "5k": 5,
  "10k": 10,
  halfmarathon: 21.097,
};

const RACE_DISTANCE_KM: Readonly<Record<string, number>> = {
  race_5k: 5,
  fivek: 5,
  "5k": 5,
  race_10k: 10,
  tenk: 10,
  "10k": 10,
  race_half_marathon: 21.097,
  halfmarathon: 21.097,
  half_marathon: 21.097,
  race_marathon: 42.195,
  marathon: 42.195,
};

/**
 * Derive a Daniels VDOT from a measured race performance.
 *
 * `velocity` is metres/minute and `timeMinutes` is race duration in minutes,
 * following the published Daniels oxygen-cost and duration equations.
 */
export function vdotFromPerformance(
  distanceKm: number,
  timeSec: number,
): number {
  assertPositiveFinite(distanceKm, "distanceKm");
  assertPositiveFinite(timeSec, "timeSec");

  const timeMinutes = timeSec / SECONDS_PER_MINUTE;
  const velocityMetresPerMinute = distanceKm * METRES_PER_KILOMETRE /
    timeMinutes;
  const oxygenCost = oxygenCostAtVelocity(velocityMetresPerMinute);
  const percentVo2Max = percentVo2MaxForDuration(timeMinutes);

  if (!Number.isFinite(percentVo2Max) || percentVo2Max <= 0) {
    throw new RangeError("Unable to derive a positive percent VO2 max.");
  }

  const vdot = oxygenCost / percentVo2Max;
  if (!Number.isFinite(vdot) || vdot <= 0) {
    throw new RangeError("Performance does not yield a positive VDOT.");
  }

  return vdot;
}

/**
 * Build the five standard Daniels pace bands from VDOT.
 *
 * All ranges use whole seconds/km. `paceMinSecPerKm` is always the faster
 * (smaller) endpoint and `paceMaxSecPerKm` the slower endpoint.
 */
export function pacesFromVdot(vdot: number): DanielsPaces {
  assertPositiveFinite(vdot, "vdot");

  return {
    easy: paceRangeForVdot(vdot, DANIELS_PACE_INTENSITIES.easy),
    marathon: paceRangeForVdot(vdot, DANIELS_PACE_INTENSITIES.marathon),
    threshold: paceRangeForVdot(vdot, DANIELS_PACE_INTENSITIES.threshold),
    interval: paceRangeForVdot(vdot, DANIELS_PACE_INTENSITIES.interval),
    repetition: paceRangeForVdot(vdot, DANIELS_PACE_INTENSITIES.repetition),
  };
}

/**
 * Expand the five Daniels bands into the complete pace-zone shape required by
 * generated plans. The existing plan contract has more presentation zones
 * than Daniels' core five, so nearest-equivalent bands are intentionally
 * shared: recovery/long-run use easy, steady/race pace use marathon,
 * tempo/threshold use threshold, and strides use repetition.
 */
export function paceZonesFromVdot(vdot: number): FitnessPaceZones {
  return paceZonesFromDanielsPaces(pacesFromVdot(vdot));
}

/**
 * Clamp calculated plan paces into partial observed Strava zone ranges.
 * Missing observed endpoints impose no bound; invalid observed zones are
 * ignored rather than allowing malformed history to corrupt plan output.
 */
export function clampPaceZonesToObserved(
  paceZones: FitnessPaceZones,
  observedPaceZones: ObservedPaceZones | null | undefined,
): FitnessPaceZones {
  if (observedPaceZones == null) return copyPaceZones(paceZones);

  return Object.fromEntries(
    PLAN_PACE_ZONE_NAMES.map((zoneName) => [
      zoneName,
      clampPaceRangeToObserved(
        paceZones[zoneName],
        observedPaceZones[zoneName],
      ),
    ]),
  ) as FitnessPaceZones;
}

/**
 * Resolve the best available performance in the documented precedence order:
 * accepted target, manual benchmark, then Strava target/best effort.
 */
export function resolveFitnessPerformance(
  profileData: Record<string, unknown>,
): ResolvedFitnessPerformance | null {
  return resolveAcceptedRaceTargetPerformance(profileData) ??
    resolveManualBenchmarkPerformance(profileData) ??
    resolveStravaBestEffortPerformance(profileData);
}

/**
 * Resolve a top-level accepted race target only when it is backed by a
 * canonical evidence point. An arbitrary target time is a goal preference,
 * not a fitness performance, so it must fall through to measured manual or
 * Strava evidence instead.
 */
export function resolveAcceptedRaceTargetPerformance(
  profileData: Record<string, unknown>,
): ResolvedFitnessPerformance | null {
  const target = recordAtPath(profileData, ["acceptedRaceTarget"]);
  if (target == null || !hasMeaningfulEvidence(target.evidence)) return null;

  const distanceKm = positiveNumber(target.distanceKm);
  const timeSec = secondsFromRecord(target, {
    milliseconds: ["primaryTimeMs"],
    seconds: ["primaryTimeSec"],
  });
  if (distanceKm == null || timeSec == null) return null;

  return {
    source: "acceptedRaceTarget",
    distanceKm,
    timeSec,
    inputDistanceKm: distanceKm,
    inputTimeSec: timeSec,
    wasProjectedToGoalDistance: false,
  };
}

/**
 * Resolve a manual benchmark. When the profile declares a supported goal
 * distance, project that benchmark with the same Riegel 1.06 exponent used by
 * onboarding before calculating VDOT; otherwise use the benchmark as run.
 */
export function resolveManualBenchmarkPerformance(
  profileData: Record<string, unknown>,
): ResolvedFitnessPerformance | null {
  const manualFitness = recordAtPath(profileData, ["manualFitness"]) ??
    recordAtPath(profileData, ["fitness"]);
  if (manualFitness == null) return null;

  const benchmark = normalizedKey(manualFitness.benchmark);
  const inputDistanceKm = benchmark == null
    ? null
    : BENCHMARK_DISTANCE_KM[benchmark] ?? null;
  const inputTimeSec = secondsFromRecord(manualFitness, {
    milliseconds: ["benchmarkTimeMs"],
    seconds: ["benchmarkTimeSec"],
  });
  if (inputDistanceKm == null || inputTimeSec == null) return null;

  const goalDistanceKm = goalDistanceFromProfile(profileData);
  const shouldProject = goalDistanceKm != null &&
    Math.abs(goalDistanceKm - inputDistanceKm) > 0.001;
  const distanceKm = shouldProject ? goalDistanceKm : inputDistanceKm;
  const timeSec = shouldProject
    ? riegelProjectTimeSec(inputTimeSec, inputDistanceKm, distanceKm)
    : inputTimeSec;

  return {
    source: "manualBenchmark",
    distanceKm,
    timeSec,
    inputDistanceKm,
    inputTimeSec,
    wasProjectedToGoalDistance: shouldProject,
  };
}

/**
 * Resolve Strava's own race targets first, then raw best-effort records when
 * available. Current persisted profiles expose `raceTargets`; raw best effort
 * support keeps this pure module forward-compatible with richer imports.
 */
export function resolveStravaBestEffortPerformance(
  profileData: Record<string, unknown>,
): ResolvedFitnessPerformance | null {
  const stravaProfile = stravaProfileFrom(profileData);
  if (stravaProfile == null) return null;

  const goalDistanceKm = goalDistanceFromProfile(profileData);
  const raceTargets = performancesFromRecords(
    arrayFromRecord(stravaProfile, "raceTargets"),
    "raceTarget",
  );
  const preferredRaceTarget = selectStravaPerformance(
    raceTargets,
    goalDistanceKm,
  );
  if (preferredRaceTarget != null) return preferredRaceTarget;

  const rawBestEfforts = [
    ...arrayFromRecord(stravaProfile, "bestEfforts"),
    ...arrayFromRecord(stravaProfile, "best_efforts"),
    ...arrayFromRecord(stravaProfile, "efforts"),
    ...arrayFromRecord(profileData, "bestEfforts"),
  ];
  return selectStravaPerformance(
    performancesFromRecords(rawBestEfforts, "bestEffort"),
    goalDistanceKm,
  );
}

/**
 * Riegel's endurance projection, shared by manual fallback selection and
 * exposed for callers that need a deterministic benchmark conversion.
 */
export function riegelProjectTimeSec(
  knownTimeSec: number,
  knownDistanceKm: number,
  targetDistanceKm: number,
): number {
  assertPositiveFinite(knownTimeSec, "knownTimeSec");
  assertPositiveFinite(knownDistanceKm, "knownDistanceKm");
  assertPositiveFinite(targetDistanceKm, "targetDistanceKm");

  return knownTimeSec * Math.pow(
    targetDistanceKm / knownDistanceKm,
    RIEGEL_EXPONENT,
  );
}

/**
 * Build a deterministic fitness model. Accepts either the profile itself or
 * `{ profileData, clampObservedPaceZones }` for convenient integration.
 */
export function buildFitnessModel(
  input: BuildFitnessModelInput | Record<string, unknown>,
): FitnessModel {
  const { profileData, clampObservedPaceZones } = normalizeBuildInput(input);
  const performance = resolveFitnessPerformance(profileData);
  const source: FitnessEvidenceSource = performance?.source ?? "none";
  const vdot = performance == null
    ? null
    : vdotFromPerformance(performance.distanceKm, performance.timeSec);
  const paces = vdot == null ? null : pacesFromVdot(vdot);
  const observedPaceZones = observedPaceZonesFromProfile(profileData);
  const hasPaceEvidence = hasPaceEvidenceFor(profileData, performance);
  const targetType: PaceTargetType = hasPaceEvidence && paces != null
    ? "pace"
    : "effort";

  const calculatedPaceZones = paces == null
    ? effortPaceZones()
    : paceZonesFromDanielsPaces(paces);
  const paceZones = targetType === "effort"
    ? effortPaceZones()
    : clampObservedPaceZones
    ? clampPaceZonesToObserved(calculatedPaceZones, observedPaceZones)
    : calculatedPaceZones;

  return {
    source,
    performance,
    vdot,
    hasPaceEvidence,
    targetType,
    paces,
    paceZones,
    observedPaceZones,
  };
}

/**
 * Convert a model zone into the existing generated-session workout-target
 * shape. `interval` maps to the persisted `intervals` pace-zone key.
 */
export function workoutTargetForZone(
  fitnessModel: Pick<FitnessModel, "targetType" | "paceZones">,
  zone: WorkoutTargetZone,
): FitnessWorkoutTarget {
  const paceZoneName = zone === "interval" ? "intervals" : zone;
  const paceRange = fitnessModel.paceZones[paceZoneName];
  const isPaceTarget = fitnessModel.targetType === "pace" &&
    paceRange.paceMinSecPerKm != null &&
    paceRange.paceMaxSecPerKm != null;

  return {
    schemaVersion: 1,
    type: isPaceTarget ? "pace" : "effort",
    zone,
    paceMinSecPerKm: isPaceTarget ? paceRange.paceMinSecPerKm : null,
    paceMaxSecPerKm: isPaceTarget ? paceRange.paceMaxSecPerKm : null,
  };
}

function paceRangeForVdot(
  vdot: number,
  intensity: { minFraction: number; maxFraction: number },
): NumericPaceRange {
  const fastPace = paceSecPerKmAtVdotFraction(vdot, intensity.maxFraction);
  const slowPace = paceSecPerKmAtVdotFraction(vdot, intensity.minFraction);

  return {
    paceMinSecPerKm: Math.min(fastPace, slowPace),
    paceMaxSecPerKm: Math.max(fastPace, slowPace),
  };
}

function paceSecPerKmAtVdotFraction(
  vdot: number,
  fraction: number,
): number {
  const targetOxygenCost = vdot * fraction;
  const discriminant = OXYGEN_COST_LINEAR ** 2 -
    4 * OXYGEN_COST_QUADRATIC * (OXYGEN_COST_OFFSET - targetOxygenCost);
  if (!Number.isFinite(discriminant) || discriminant <= 0) {
    throw new RangeError("Unable to solve a positive running velocity.");
  }

  const velocityMetresPerMinute =
    (-OXYGEN_COST_LINEAR + Math.sqrt(discriminant)) /
    (2 * OXYGEN_COST_QUADRATIC);
  if (
    !Number.isFinite(velocityMetresPerMinute) ||
    velocityMetresPerMinute <= 0
  ) {
    throw new RangeError("Unable to solve a positive running velocity.");
  }

  return Math.max(
    1,
    Math.round(
      SECONDS_PER_KILOMETRE_AT_ONE_METRE_PER_MINUTE /
        velocityMetresPerMinute,
    ),
  );
}

function oxygenCostAtVelocity(velocityMetresPerMinute: number): number {
  return OXYGEN_COST_OFFSET +
    OXYGEN_COST_LINEAR * velocityMetresPerMinute +
    OXYGEN_COST_QUADRATIC * velocityMetresPerMinute ** 2;
}

function percentVo2MaxForDuration(timeMinutes: number): number {
  return PERCENT_VO2MAX.base +
    PERCENT_VO2MAX.slowComponent *
      Math.exp(PERCENT_VO2MAX.slowDecay * timeMinutes) +
    PERCENT_VO2MAX.fastComponent *
      Math.exp(PERCENT_VO2MAX.fastDecay * timeMinutes);
}

function paceZonesFromDanielsPaces(paces: DanielsPaces): FitnessPaceZones {
  return {
    recovery: copyNumericPaceRange(paces.easy),
    easy: copyNumericPaceRange(paces.easy),
    longRun: copyNumericPaceRange(paces.easy),
    steady: copyNumericPaceRange(paces.marathon),
    tempo: copyNumericPaceRange(paces.threshold),
    threshold: copyNumericPaceRange(paces.threshold),
    racePace: copyNumericPaceRange(paces.marathon),
    intervals: copyNumericPaceRange(paces.interval),
    strides: copyNumericPaceRange(paces.repetition),
  };
}

function effortPaceZones(): FitnessPaceZones {
  return Object.fromEntries(
    PLAN_PACE_ZONE_NAMES.map((zoneName) => [
      zoneName,
      { paceMinSecPerKm: null, paceMaxSecPerKm: null },
    ]),
  ) as FitnessPaceZones;
}

function copyPaceZones(paceZones: FitnessPaceZones): FitnessPaceZones {
  return Object.fromEntries(
    PLAN_PACE_ZONE_NAMES.map((zoneName) => [
      zoneName,
      { ...paceZones[zoneName] },
    ]),
  ) as FitnessPaceZones;
}

function copyNumericPaceRange(paceRange: NumericPaceRange): NumericPaceRange {
  return {
    paceMinSecPerKm: paceRange.paceMinSecPerKm,
    paceMaxSecPerKm: paceRange.paceMaxSecPerKm,
  };
}

function clampPaceRangeToObserved(
  paceRange: PaceRange,
  observed: ObservedPaceZone | null | undefined,
): PaceRange {
  if (
    paceRange.paceMinSecPerKm == null ||
    paceRange.paceMaxSecPerKm == null
  ) {
    return { ...paceRange };
  }

  const normalizedObserved = normalizeObservedPaceZone(observed);
  if (normalizedObserved == null) return { ...paceRange };

  const paceMinSecPerKm = clamp(
    paceRange.paceMinSecPerKm,
    normalizedObserved.paceMinSecPerKm,
    normalizedObserved.paceMaxSecPerKm,
  );
  const paceMaxSecPerKm = clamp(
    paceRange.paceMaxSecPerKm,
    normalizedObserved.paceMinSecPerKm,
    normalizedObserved.paceMaxSecPerKm,
  );

  return {
    paceMinSecPerKm: Math.min(paceMinSecPerKm, paceMaxSecPerKm),
    paceMaxSecPerKm: Math.max(paceMinSecPerKm, paceMaxSecPerKm),
  };
}

function normalizeObservedPaceZone(
  observed: ObservedPaceZone | null | undefined,
): {
  paceMinSecPerKm: number | null;
  paceMaxSecPerKm: number | null;
} | null {
  if (observed == null) return null;

  const paceMinSecPerKm = positiveInteger(observed.paceMinSecPerKm);
  const paceMaxSecPerKm = positiveInteger(observed.paceMaxSecPerKm);
  if (paceMinSecPerKm == null && paceMaxSecPerKm == null) return null;
  if (
    paceMinSecPerKm != null && paceMaxSecPerKm != null &&
    paceMinSecPerKm > paceMaxSecPerKm
  ) return null;

  return { paceMinSecPerKm, paceMaxSecPerKm };
}

function normalizeBuildInput(
  input: BuildFitnessModelInput | Record<string, unknown>,
): Required<BuildFitnessModelInput> {
  if (isRecord(input.profileData)) {
    return {
      profileData: input.profileData,
      clampObservedPaceZones: input.clampObservedPaceZones !== false,
    };
  }

  return {
    profileData: input,
    clampObservedPaceZones: true,
  };
}

function observedPaceZonesFromProfile(
  profileData: Record<string, unknown>,
): ObservedPaceZones {
  const stravaProfile = stravaProfileFrom(profileData);
  const rawPaceZones = recordAtPath(stravaProfile ?? {}, ["paceZones"]);
  if (rawPaceZones == null) return {};

  const observed: ObservedPaceZones = {};
  for (const zoneName of PLAN_PACE_ZONE_NAMES) {
    const rawZone = rawPaceZones[zoneName];
    if (!isRecord(rawZone)) continue;

    const normalized = normalizeObservedPaceZone(rawZone);
    if (normalized == null) continue;
    observed[zoneName] = normalized;
  }
  return observed;
}

function hasPaceEvidenceFor(
  profileData: Record<string, unknown>,
  performance: ResolvedFitnessPerformance | null,
): boolean {
  const stravaProfile = stravaProfileFrom(profileData);
  if (stravaProfile?.hasPaceEvidence === false) return false;
  return performance != null;
}

function stravaProfileFrom(
  profileData: Record<string, unknown>,
): Record<string, unknown> | null {
  return recordAtPath(profileData, ["stravaCoachingProfile"]) ??
    recordAtPath(profileData, ["fitness", "stravaCoachingProfile"]);
}

function goalDistanceFromProfile(
  profileData: Record<string, unknown>,
): number | null {
  const rawRace = stringAtPath(profileData, ["goal", "race"]) ??
    stringAtPath(profileData, ["raceType"]) ??
    stringAtPath(profileData, ["race"]);
  if (rawRace == null) return null;
  const raceKey = normalizedKey(rawRace);
  return raceKey == null ? null : RACE_DISTANCE_KM[raceKey] ?? null;
}

function performancesFromRecords(
  rawRecords: unknown[],
  kind: "raceTarget" | "bestEffort",
): ResolvedFitnessPerformance[] {
  return rawRecords.flatMap((rawRecord) => {
    if (!isRecord(rawRecord)) return [];

    const distanceKm = positiveNumber(rawRecord.distanceKm) ??
      positiveNumber(rawRecord.distance_km) ??
      metresToKilometres(rawRecord.distanceMeters) ??
      metresToKilometres(rawRecord.distance_meters);
    const timeSec = kind === "raceTarget"
      ? secondsFromRecord(rawRecord, {
        milliseconds: ["primaryTimeMs"],
        seconds: ["primaryTimeSec", "timeSec"],
      })
      : secondsFromRecord(rawRecord, {
        milliseconds: ["timeMs", "movingTimeMs", "moving_time_ms"],
        seconds: [
          "timeSec",
          "movingTimeSec",
          "moving_time_seconds",
          "durationSeconds",
        ],
      });
    if (distanceKm == null || timeSec == null) return [];

    return [{
      source: "stravaBestEffort" as const,
      distanceKm,
      timeSec,
      inputDistanceKm: distanceKm,
      inputTimeSec: timeSec,
      wasProjectedToGoalDistance: false,
    }];
  });
}

function selectStravaPerformance(
  candidates: readonly ResolvedFitnessPerformance[],
  goalDistanceKm: number | null,
): ResolvedFitnessPerformance | null {
  if (candidates.length === 0) return null;

  return [...candidates].sort((left, right) => {
    if (goalDistanceKm != null) {
      const leftDistanceGap = Math.abs(left.distanceKm - goalDistanceKm);
      const rightDistanceGap = Math.abs(right.distanceKm - goalDistanceKm);
      if (leftDistanceGap !== rightDistanceGap) {
        return leftDistanceGap - rightDistanceGap;
      }
    }

    const vdotDifference =
      vdotFromPerformance(right.distanceKm, right.timeSec) -
      vdotFromPerformance(left.distanceKm, left.timeSec);
    if (vdotDifference !== 0) return vdotDifference;

    return right.distanceKm - left.distanceKm;
  })[0] ?? null;
}

function secondsFromRecord(
  record: Record<string, unknown>,
  keys: { milliseconds: readonly string[]; seconds: readonly string[] },
): number | null {
  for (const key of keys.milliseconds) {
    const milliseconds = positiveNumber(record[key]);
    if (milliseconds != null) return milliseconds / 1_000;
  }
  for (const key of keys.seconds) {
    const seconds = positiveNumber(record[key]);
    if (seconds != null) return seconds;
  }
  return null;
}

function arrayFromRecord(
  record: Record<string, unknown>,
  key: string,
): unknown[] {
  return Array.isArray(record[key]) ? record[key] : [];
}

function recordAtPath(
  value: Record<string, unknown>,
  path: readonly string[],
): Record<string, unknown> | null {
  let current: unknown = value;
  for (const key of path) {
    if (!isRecord(current)) return null;
    current = current[key];
  }
  return isRecord(current) ? current : null;
}

function stringAtPath(
  value: Record<string, unknown>,
  path: readonly string[],
): string | null {
  let current: unknown = value;
  for (const key of path) {
    if (!isRecord(current)) return null;
    current = current[key];
  }
  return typeof current === "string" ? current : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function positiveNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function positiveInteger(value: unknown): number | null {
  const numeric = positiveNumber(value);
  return numeric == null ? null : Math.max(1, Math.round(numeric));
}

function metresToKilometres(value: unknown): number | null {
  const metres = positiveNumber(value);
  return metres == null ? null : metres / METRES_PER_KILOMETRE;
}

function normalizedKey(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value.trim().toLowerCase().replace(/[\s-]/gu, "_");
}

function hasMeaningfulEvidence(value: unknown): boolean {
  if (!Array.isArray(value)) return false;

  return value.some((entry) => {
    if (!isRecord(entry)) return false;

    const metric = typeof entry.metric === "string" ? entry.metric.trim() : "";
    const date = typeof entry.date === "string" ? entry.date.trim() : "";
    const unit = typeof entry.unit === "string" ? entry.unit.trim() : "";
    return metric.length > 0 && date.length > 0 && unit.length > 0 &&
      positiveNumber(entry.value) != null;
  });
}

function clamp(
  value: number,
  minimum: number | null,
  maximum: number | null,
): number {
  const lowerBound = minimum ?? Number.NEGATIVE_INFINITY;
  const upperBound = maximum ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(value, lowerBound), upperBound);
}

function assertPositiveFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number greater than zero.`);
  }
}
