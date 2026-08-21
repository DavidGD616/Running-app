import {
  type TrainingIntentHealth,
  type TrainingIntentPolicy,
  trainingIntentPolicyFor,
} from "./training-intent.ts";

export type StandardRaceType =
  | "fiveK"
  | "tenK"
  | "halfMarathon"
  | "marathon";

export type CoachingRaceType = StandardRaceType | "other";

export type ReadinessLevel =
  | "raceReady"
  | "prepared"
  | "developing"
  | "underprepared"
  | "unsupported";

export type ExperienceLevel =
  | "experience_brand_new"
  | "experience_beginner"
  | "experience_intermediate"
  | "experience_experienced";

export type CoachingConfidence = "high" | "medium" | "limited";

export type CoachingSource = "strava" | "manual" | "mixed" | "unknown";

export type CoachingPhase =
  | "base"
  | "build"
  | "specific"
  | "peak"
  | "taperRace"
  | "safeBuild"
  | "unsupportedFallback";

export type PhaseStrategy = {
  phase: CoachingPhase;
  weeks: number;
  focus: string;
};

export type CoachingTarget = {
  distanceKm: number | null;
  timeSec: number | null;
  paceSecPerKm: number | null;
  confidence: CoachingConfidence;
  source: CoachingSource;
  supported: boolean;
  reason: string;
};

export type CoachingTaperFocusKey =
  | "taperFinalWeekFocusShortPlan"
  | "taperFinalWeekFocusFiveK"
  | "taperFinalWeekFocusTenK"
  | "taperFinalWeekFocusHalfMarathon"
  | "taperFinalWeekFocusMarathon"
  | "taperFinalWeekFocusUnsupported";

export type CoachingTaper = {
  weeks: number;
  volumeReductionPercent: number;
  finalWeekFocusKey?: CoachingTaperFocusKey;
  finalWeekFocusArgs?: Readonly<
    Record<string, string | number | boolean | null>
  >;
  /** Legacy generated prose accepted only for older stored plan snapshots. */
  finalWeekFocus?: string;
};

export type FeasibilityVerdict =
  | "reachable"
  | "stretch"
  | "completionOnly"
  | "notReachable";

export type FeasibilityReason =
  | "feasibility_reachable"
  | "feasibility_stretch"
  | "feasibility_completion_only"
  | "feasibility_not_reachable";

export type FeasibilityAlternative =
  | "shorter_race"
  | "later_race_date"
  | "completion_goal";

export type CoachingFeasibility = {
  verdict: FeasibilityVerdict;
  reason: FeasibilityReason;
  alternatives: FeasibilityAlternative[];
};

export type CoachingIntensityPolicy = {
  easyVolumeShareMin: number;
  maxQualitySessions: number;
};

type PlanIntensity = "conservative" | "balanced" | "ambitious";

export type CoachingBrief = {
  raceType: CoachingRaceType;
  readinessLevel: ReadinessLevel;
  confidence: CoachingConfidence;
  experience: ExperienceLevel;
  source: CoachingSource;
  currentVolumeKmPerWeek: number;
  currentRunsPerWeek: number;
  recentLongRunKm: number;
  planLengthWeeks: number;
  phaseStrategy: PhaseStrategy[];
  maxWeeklyVolumeKm: number;
  volumeCurve: number[];
  longRunCeilingKm: number;
  longRunShareMax: number;
  intensityPolicy: CoachingIntensityPolicy;
  trainingIntent: TrainingIntentPolicy;
  feasibility: CoachingFeasibility;
  weeklyRunDays: number;
  taper: CoachingTaper;
  workoutEmphasis: string[];
  evidenceTarget: CoachingTarget;
  ambitiousTarget: CoachingTarget;
  constraints: string[];
  rationale: string[];
};

export type BuildCoachingBriefInput = {
  profileData: Record<string, unknown>;
  startDate: Date;
  raceDate: Date | null;
  requestedRaceType?: string | null;
};

type EvidencePoint = {
  metric: string;
  value: number;
  unit?: string;
  date?: string;
};

type ExtractedEvidence = {
  source: CoachingSource;
  confidence: CoachingConfidence;
  hasUsableRunHistory: boolean;
  hasPaceEvidence: boolean;
  volumeKmPerWeek: number | null;
  runsPerWeek: number | null;
  longRunKm: number | null;
  historicLongRunCeilingKm: number | null;
  daysSinceLastRun: number | null;
  recentVolumeToBaseRatio: number | null;
  target: CoachingTarget | null;
  rationale: string[];
};

const RACE_DISTANCE_KM: Record<StandardRaceType, number> = {
  fiveK: 5,
  tenK: 10,
  halfMarathon: 21.097,
  marathon: 42.195,
};

const DEFAULT_PLAN_WEEKS: Record<StandardRaceType, number> = {
  fiveK: 8,
  tenK: 10,
  halfMarathon: 14,
  marathon: 18,
};

const READINESS_BASELINES: Record<
  StandardRaceType,
  {
    readyVolume: number;
    preparedVolume: number;
    readyRuns: number;
    preparedRuns: number;
    readyLongRun: number;
    preparedLongRun: number;
    maxVolume: number;
    longRunCeiling: number;
  }
> = {
  fiveK: {
    readyVolume: 18,
    preparedVolume: 10,
    readyRuns: 3,
    preparedRuns: 2,
    readyLongRun: 6,
    preparedLongRun: 4,
    maxVolume: 42,
    longRunCeiling: 12,
  },
  tenK: {
    readyVolume: 28,
    preparedVolume: 18,
    readyRuns: 3,
    preparedRuns: 3,
    readyLongRun: 10,
    preparedLongRun: 7,
    maxVolume: 58,
    longRunCeiling: 18,
  },
  halfMarathon: {
    readyVolume: 38,
    preparedVolume: 26,
    readyRuns: 4,
    preparedRuns: 3,
    readyLongRun: 16,
    preparedLongRun: 12,
    maxVolume: 76,
    longRunCeiling: 24,
  },
  marathon: {
    readyVolume: 58,
    preparedVolume: 38,
    readyRuns: 4,
    preparedRuns: 4,
    readyLongRun: 26,
    preparedLongRun: 20,
    maxVolume: 96,
    longRunCeiling: 34,
  },
};

const WEEKLY_VOLUME_FALLBACK_KM: Record<string, number> = {
  weekly_volume_0: 0,
  weekly_volume_1: 7,
  weekly_volume_2: 13,
  weekly_volume_3: 20.5,
  weekly_volume_4: 28.5,
  weekly_volume_5: 40.5,
  weekly_volume_6: 55,
};

const LONG_RUN_FALLBACK_KM: Record<string, number> = {
  longest_run_0: 0,
  longest_run_1: 3,
  longest_run_2: 6.5,
  longest_run_3: 11,
  longest_run_4: 15,
  longest_run_5: 19,
  longest_run_6: 23,
};

const MIN_PROGRESSION_VOLUME_KM: Record<
  StandardRaceType,
  Partial<Record<ReadinessLevel, number>>
> = {
  fiveK: { underprepared: 8 },
  tenK: { underprepared: 10 },
  halfMarathon: { underprepared: 12 },
  marathon: { underprepared: 14 },
};

// A runner with no weekly-volume evidence still needs a safe, non-zero first
// target. This is a bootstrap anchor for the ACWR calculation, not a claim
// about their current fitness.
const ZERO_VOLUME_START_ANCHOR_KM: Record<StandardRaceType, number> = {
  fiveK: 4,
  tenK: 6,
  halfMarathon: 8,
  marathon: 10,
};

const COMPLETION_FEASIBILITY_PEAK_RATIO: Record<StandardRaceType, number> = {
  fiveK: 0.45,
  tenK: 0.5,
  halfMarathon: 0.55,
  marathon: 0.65,
};

export function buildCoachingBrief(
  input: BuildCoachingBriefInput,
): CoachingBrief {
  const raceType = normalizeRaceType(
    input.requestedRaceType ?? raceFromProfile(input.profileData),
  );
  const planIntensity = planIntensityFor(input.profileData);
  const weeksUntilRace = weeksBetween(input.startDate, input.raceDate);

  const extracted = extractEvidence(input.profileData, raceType);
  const manual = extractManualSnapshot(input.profileData, raceType);
  const canUseManualFallback = extracted.source !== "strava";
  const source = resolveSource(
    extracted.source,
    canUseManualFallback ? manual.source : "unknown",
  );
  const confidence = resolveConfidence(extracted, manual);

  const currentVolumeKmPerWeek = round1(
    extracted.volumeKmPerWeek ??
      (canUseManualFallback ? manual.volumeKmPerWeek : null) ??
      0,
  );
  const currentRunsPerWeek = clampInt(
    Math.round(
      extracted.runsPerWeek ??
        (canUseManualFallback ? manual.runsPerWeek : null) ??
        3,
    ),
    1,
    7,
  );
  const recentLongRunKm = round1(
    extracted.longRunKm ??
      (canUseManualFallback ? manual.longRunKm : null) ??
      0,
  );
  const weeklyRunDays = clampInt(
    numberFromPath(input.profileData, ["schedule", "trainingDays"]) ??
      currentRunsPerWeek,
    1,
    7,
  );

  if (raceType === "other") {
    return unsupportedBrief({
      source,
      confidence,
      currentVolumeKmPerWeek,
      currentRunsPerWeek,
      recentLongRunKm,
      weeklyRunDays,
      planLengthWeeks: planLengthFor("fiveK", weeksUntilRace),
      planIntensity,
      rationale: [
        ...extracted.rationale,
        ...(canUseManualFallback ? manual.rationale : []),
        "Race type is not one of the standard supported distances.",
      ],
    });
  }

  const planLengthWeeks = planLengthFor(raceType, weeksUntilRace);
  const readinessLevel = readinessFor({
    raceType,
    currentVolumeKmPerWeek,
    currentRunsPerWeek,
    recentLongRunKm,
    weeksUntilRace,
  });
  const recoveryGuardrails = recoveryGuardrailsFor(input.profileData);
  const trainingIntent = trainingIntentPolicyFor({
    planIntensity,
    raceType,
    readinessLevel,
    recoveryGuardrails,
    health: healthFor(input.profileData),
    planLengthWeeks: planLengthFor(raceType, weeksUntilRace),
    weeklyRunDays,
  });
  const experience = experienceForCoachingBrief({
    profileData: input.profileData,
    readinessLevel,
    currentVolumeKmPerWeek,
    currentRunsPerWeek,
    recentLongRunKm,
    hasPaceEvidence: extracted.hasPaceEvidence,
    trainingIntent,
  });
  const taper = taperFor(raceType, planLengthWeeks);
  const phaseStrategy = phaseStrategyFor({
    raceType,
    readinessLevel,
    planLengthWeeks,
    taperWeeks: taper.weeks,
  });
  const constraints = constraintsFor({
    raceType,
    readinessLevel,
    currentVolumeKmPerWeek,
    currentRunsPerWeek,
    recentLongRunKm,
    weeksUntilRace,
  });
  const baseMaxWeeklyVolumeKm = maxWeeklyVolumeFor({
    raceType,
    planLengthWeeks,
    currentVolumeKmPerWeek,
    readinessLevel,
    trainingIntent,
  });
  const recentRecoveryNeedsConservatism = recoveryGuardrails.length > 0 ||
    extracted.source === "strava" &&
      ((extracted.daysSinceLastRun ?? 0) >= 14 ||
        (extracted.recentVolumeToBaseRatio != null &&
          extracted.recentVolumeToBaseRatio < 0.5));
  const maxWeeklyVolumeKm = recentRecoveryNeedsConservatism
    ? round1(
      Math.min(
        baseMaxWeeklyVolumeKm,
        Math.max(currentVolumeKmPerWeek, currentVolumeKmPerWeek * 1.1),
      ),
    )
    : baseMaxWeeklyVolumeKm;
  const longRunCeilingKm = longRunCeilingFor({
    raceType,
    planLengthWeeks,
    recentLongRunKm,
    readinessLevel,
    trainingIntent,
  });
  const volumeCurve = volumeCurveFor({
    raceType,
    readinessLevel,
    currentVolumeKmPerWeek,
    planLengthWeeks,
    maxWeeklyVolumeKm,
    taper,
    trainingIntent,
  });
  const intensityPolicy = intensityPolicyFor({
    readinessLevel,
    weeklyRunDays,
    trainingIntent,
  });
  const feasibility = feasibilityFor({
    raceType,
    currentVolumeKmPerWeek,
    volumeCurve,
    planLengthWeeks,
  });
  const evidenceTarget = extracted.target ??
    (canUseManualFallback ? manual.target : null) ??
    noTarget(raceType, confidence, source);
  const ambitiousTarget = ambitiousTargetFor(
    input.profileData,
    raceType,
    evidenceTarget,
    source,
    confidence,
    readinessLevel,
  );

  const rationale = [
    ...extracted.rationale,
    ...(canUseManualFallback ? manual.rationale : []),
    `Readiness is ${readinessLevel} from ${currentVolumeKmPerWeek} km/week, ${currentRunsPerWeek} runs/week, and a ${recentLongRunKm} km recent long run.`,
    raceDateRationale(planLengthWeeks, weeksUntilRace, readinessLevel),
  ].filter((value, index, values) =>
    value.length > 0 && values.indexOf(value) === index
  );

  return {
    raceType,
    readinessLevel,
    confidence,
    experience,
    source,
    currentVolumeKmPerWeek,
    currentRunsPerWeek,
    recentLongRunKm,
    planLengthWeeks,
    phaseStrategy,
    maxWeeklyVolumeKm,
    volumeCurve,
    longRunCeilingKm,
    longRunShareMax: longRunShareMaxFor(raceType),
    intensityPolicy,
    trainingIntent,
    feasibility,
    weeklyRunDays,
    taper,
    workoutEmphasis: [
      ...workoutEmphasisFor(raceType, readinessLevel),
      ...(!extracted.hasPaceEvidence && extracted.source === "strava"
        ? ["effort-first workout cues"]
        : []),
    ],
    evidenceTarget,
    ambitiousTarget,
    constraints: [
      ...constraints,
      ...(recentRecoveryNeedsConservatism
        ? [
          "Recent Strava state is below the durable base, so the first block stays conservative.",
        ]
        : []),
      ...(!extracted.hasPaceEvidence && extracted.source === "strava"
        ? [
          "Pace samples are unavailable, so workouts should use effort and duration cues rather than precise pace targets.",
        ]
        : []),
    ],
    rationale,
  };
}

/**
 * History establishes the first long-run rung; it does not cap the eventual
 * race-specific target. Recent evidence wins when it is higher than an older
 * historic maximum.
 */
export function longRunHistorySeedKmFor(
  profileData: Record<string, unknown>,
  recentLongRunKm: number,
): number {
  const profile = stravaProfile(profileData);
  const evidencePoints = [
    ...evidenceFromProfile(profile),
    ...evidenceFromFutureFields(profileData),
  ];
  const historicLongRunCeilingKm = pickEvidenceValue(evidencePoints, [
    "experience_historic_long_run_ceiling_km",
  ], ["km"]);
  return round1(
    Math.max(0, recentLongRunKm, historicLongRunCeilingKm ?? 0),
  );
}

function unsupportedBrief(options: {
  source: CoachingSource;
  confidence: CoachingConfidence;
  currentVolumeKmPerWeek: number;
  currentRunsPerWeek: number;
  recentLongRunKm: number;
  weeklyRunDays: number;
  planLengthWeeks: number;
  planIntensity: PlanIntensity;
  rationale: string[];
}): CoachingBrief {
  const trainingIntent = trainingIntentPolicyFor({
    planIntensity: options.planIntensity,
    raceType: "fiveK",
    readinessLevel: "unsupported",
    planLengthWeeks: options.planLengthWeeks,
    weeklyRunDays: options.weeklyRunDays,
  });
  const evidenceTarget: CoachingTarget = {
    distanceKm: null,
    timeSec: null,
    paceSecPerKm: null,
    confidence: "limited",
    source: options.source,
    supported: false,
    reason: "Custom race distances are not supported by this brief engine.",
  };

  const maxWeeklyVolumeKm = round1(
    Math.max(options.currentVolumeKmPerWeek, 20),
  );
  const taper: CoachingTaper = {
    weeks: 1,
    volumeReductionPercent: 25,
    finalWeekFocusKey: "taperFinalWeekFocusUnsupported",
    finalWeekFocusArgs: {},
  };

  return {
    raceType: "other",
    readinessLevel: "unsupported",
    confidence: options.confidence,
    experience: "experience_brand_new",
    source: options.source,
    currentVolumeKmPerWeek: options.currentVolumeKmPerWeek,
    currentRunsPerWeek: options.currentRunsPerWeek,
    recentLongRunKm: options.recentLongRunKm,
    planLengthWeeks: options.planLengthWeeks,
    phaseStrategy: [{
      phase: "unsupportedFallback",
      weeks: options.planLengthWeeks,
      focus:
        "Keep training conservative until a standard race distance is selected.",
    }],
    maxWeeklyVolumeKm,
    volumeCurve: volumeCurveFor({
      // Unsupported races receive a generic conservative curve only. The
      // race-specific engine is still blocked by the unsupported brief.
      raceType: "fiveK",
      readinessLevel: "underprepared",
      currentVolumeKmPerWeek: options.currentVolumeKmPerWeek,
      planLengthWeeks: options.planLengthWeeks,
      maxWeeklyVolumeKm,
      taper,
      trainingIntent,
    }),
    longRunCeilingKm: round1(Math.max(options.recentLongRunKm, 8)),
    longRunShareMax: 0.3,
    intensityPolicy: intensityPolicyFor({
      readinessLevel: "unsupported",
      weeklyRunDays: options.weeklyRunDays,
      trainingIntent,
    }),
    trainingIntent,
    feasibility: {
      verdict: "notReachable",
      reason: "feasibility_not_reachable",
      alternatives: [
        "shorter_race",
        "later_race_date",
        "completion_goal",
      ],
    },
    weeklyRunDays: options.weeklyRunDays,
    taper,
    workoutEmphasis: [
      "easy aerobic running",
      "strides only if already tolerated",
    ],
    evidenceTarget,
    ambitiousTarget: evidenceTarget,
    constraints: [
      "Unsupported race type: use a standard 5K, 10K, half marathon, or marathon brief before prescribing race-specific workouts.",
    ],
    rationale: options.rationale,
  };
}

function normalizeRaceType(value: unknown): CoachingRaceType {
  if (typeof value !== "string") return "other";
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (
    normalized === "5k" ||
    normalized === "fivek" ||
    normalized === "five_k" ||
    normalized === "race_5k"
  ) return "fiveK";
  if (
    normalized === "10k" ||
    normalized === "tenk" ||
    normalized === "ten_k" ||
    normalized === "race_10k"
  ) return "tenK";
  if (
    normalized === "halfmarathon" ||
    normalized === "half_marathon" ||
    normalized === "half" ||
    normalized === "race_half_marathon"
  ) return "halfMarathon";
  if (normalized === "marathon" || normalized === "race_marathon") {
    return "marathon";
  }

  return "other";
}

function planIntensityFor(profileData: Record<string, unknown>): PlanIntensity {
  const planIntensity = stringFromPath(profileData, ["planIntensity"]);
  switch (planIntensity) {
    case "conservative":
    case "ambitious":
      return planIntensity;
    case "balanced":
    default:
      return "balanced";
  }
}

function healthFor(
  profileData: Record<string, unknown>,
): TrainingIntentHealth | null {
  const health = objectFromPath(profileData, ["health"]);
  if (health == null) return null;
  return {
    painLevel: stringFromRecord(health, "painLevel"),
    injuryHistory: stringFromRecord(health, "injuryHistory"),
    hasHealthConditions: stringFromRecord(health, "hasHealthConditions"),
  };
}

function recoveryGuardrailsFor(
  profileData: Record<string, unknown>,
): readonly unknown[] {
  const profile = objectFromPath(profileData, ["stravaCoachingProfile"]);
  return Array.isArray(profile?.recoveryGuardrails)
    ? profile.recoveryGuardrails
    : [];
}

function raceFromProfile(profileData: Record<string, unknown>): unknown {
  return valueFromPath(profileData, ["goal", "race"]) ??
    valueFromPath(profileData, ["raceType"]) ??
    valueFromPath(profileData, ["race"]);
}

function extractEvidence(
  profileData: Record<string, unknown>,
  raceType: CoachingRaceType,
): ExtractedEvidence {
  const profile = stravaProfile(profileData);
  const evidencePoints = [
    ...evidenceFromProfile(profile),
    ...evidenceFromFutureFields(profileData),
  ];
  const hasUsableRunHistory = profileHasUsableRunHistory(
    profile,
    evidencePoints,
  );
  const hasPaceEvidence = profile?.hasPaceEvidence === true ||
    (profile?.hasPaceEvidence == null &&
      evidencePoints.some((point) =>
        normalizeMetricName(point.metric).includes("pace") ||
        normalizeMetricName(point.metric).includes("speed")
      ));
  const hasStravaProfile = profile != null || evidencePoints.length > 0;

  const volumeKmPerWeek = pickPreferredPositiveEvidenceValue(evidencePoints, [
    "current_base_median_weekly_km",
    "training_base_weekly_km",
    "recent_state_volume_last_7_days_km",
    "weekly_volume_km",
    "weekly_volume",
    "current_volume_km_per_week",
    "currentvolumekmperweek",
  ], ["km_per_week", "km/week"]);
  const runsPerWeek = pickPreferredPositiveEvidenceValue(evidencePoints, [
    "current_base_median_runs_per_week",
    "training_base_runs_per_week",
    "runs_per_week",
    "current_runs_per_week",
    "currentrunsperweek",
  ], ["runs_per_week", "runs/week"]);
  const longRunKm = pickPreferredPositiveEvidenceValue(evidencePoints, [
    "current_base_typical_long_run_km",
    "endurance_long_run_km",
    "longest_recent_run_km",
    "recent_long_run_km",
    "recentlongrunkm",
    "recent_state_most_recent_run_km",
  ], ["km"]);
  const historicLongRunCeilingKm = pickEvidenceValue(evidencePoints, [
    "experience_historic_long_run_ceiling_km",
  ], ["km"]);
  const daysSinceLastRun = pickEvidenceValue(evidencePoints, [
    "recent_state_days_since_last_run",
  ], ["days"]);
  const recentVolumeToBaseRatio = pickEvidenceValue(evidencePoints, [
    "recent_state_volume_to_base_ratio",
  ], ["ratio"]);

  // Direct fields predate the Strava-led contract and may have originated
  // from manual buckets. They remain a fallback only when usable Strava data
  // does not exist.
  const directVolume = firstNumber([
    numberFromPath(profileData, ["currentVolumeKmPerWeek"]),
    numberFromPath(profileData, ["fitness", "currentVolumeKmPerWeek"]),
    numberFromPath(profileData, [
      "fitness",
      "athleteSummary",
      "weeklyVolumeKm",
    ]),
  ]);
  const directRuns = firstNumber([
    numberFromPath(profileData, ["currentRunsPerWeek"]),
    numberFromPath(profileData, ["fitness", "currentRunsPerWeek"]),
    numberFromPath(profileData, ["fitness", "athleteSummary", "runsPerWeek"]),
  ]);
  const directLongRun = firstNumber([
    numberFromPath(profileData, ["recentLongRunKm"]),
    numberFromPath(profileData, ["fitness", "recentLongRunKm"]),
    numberFromPath(profileData, [
      "fitness",
      "athleteSummary",
      "longestRecentRunKm",
    ]),
  ]);

  const target = raceType === "other" ? null : stravaTarget(profile, raceType);
  const measuredCount = [
    volumeKmPerWeek ?? (hasUsableRunHistory ? null : directVolume),
    runsPerWeek ?? (hasUsableRunHistory ? null : directRuns),
    longRunKm ?? (hasUsableRunHistory ? null : directLongRun),
  ]
    .filter((value) => value != null && value > 0).length;
  const hasMeasuredEvidence = measuredCount > 0;
  const hasStravaTarget = target != null;
  const source: CoachingSource = hasUsableRunHistory || hasMeasuredEvidence ||
      hasStravaTarget
    ? "strava"
    : "unknown";
  const resolvedConfidence: CoachingConfidence = !hasUsableRunHistory
    ? "limited"
    : measuredCount >= 3 && hasPaceEvidence
    ? "high"
    : measuredCount >= 1
    ? "medium"
    : "limited";

  return {
    source,
    confidence: resolvedConfidence,
    hasUsableRunHistory,
    hasPaceEvidence,
    volumeKmPerWeek: volumeKmPerWeek ??
      (hasUsableRunHistory ? null : directVolume),
    runsPerWeek: runsPerWeek ?? (hasUsableRunHistory ? null : directRuns),
    longRunKm: longRunKm ?? (hasUsableRunHistory ? null : directLongRun),
    historicLongRunCeilingKm,
    daysSinceLastRun,
    recentVolumeToBaseRatio,
    target,
    rationale: source === "strava"
      ? [
        `Used Strava-led athlete evidence from ${measuredCount} measured training metric${
          measuredCount === 1 ? "" : "s"
        }${hasUsableRunHistory ? " with verified run history" : ""}.`,
      ]
      : hasStravaProfile
      ? [
        "No usable Strava running activity was available for plan evidence.",
      ]
      : [],
  };
}

function extractManualSnapshot(
  profileData: Record<string, unknown>,
  raceType: CoachingRaceType,
): ExtractedEvidence {
  const manual = objectFromPath(profileData, ["manualFitness"]) ??
    objectFromPath(profileData, ["fitness"]);
  const weeklyVolumeKey = stringFromRecord(manual, "weeklyVolume");
  const longestRunKey = stringFromRecord(manual, "longestRun");
  const volumeKmPerWeek = weeklyVolumeKey == null
    ? null
    : WEEKLY_VOLUME_FALLBACK_KM[weeklyVolumeKey] ?? null;
  const longRunKm = longestRunKey == null
    ? null
    : LONG_RUN_FALLBACK_KM[longestRunKey] ?? null;
  const runsPerWeek = numberFromPath(profileData, ["schedule", "trainingDays"]);
  const target = raceType === "other" ? null : manualTarget(manual, raceType);
  const hasManual = manual != null &&
    (volumeKmPerWeek != null || longRunKm != null || target != null);
  const confidence: CoachingConfidence = target?.confidence === "medium"
    ? "medium"
    : hasManual
    ? "limited"
    : "limited";

  return {
    source: hasManual ? "manual" : "unknown",
    confidence,
    hasUsableRunHistory: false,
    hasPaceEvidence: false,
    volumeKmPerWeek,
    runsPerWeek,
    longRunKm,
    historicLongRunCeilingKm: null,
    daysSinceLastRun: null,
    recentVolumeToBaseRatio: null,
    target,
    rationale: hasManual
      ? [
        target == null
          ? "Used manual training snapshot; no corroborated benchmark was available."
          : "Used manual training snapshot with benchmark-derived target.",
      ]
      : [],
  };
}

function stravaProfile(
  profileData: Record<string, unknown>,
): Record<string, unknown> | null {
  return objectFromPath(profileData, ["stravaCoachingProfile"]) ??
    objectFromPath(profileData, ["fitness", "stravaCoachingProfile"]);
}

function profileHasUsableRunHistory(
  profile: Record<string, unknown> | null,
  evidencePoints: EvidencePoint[],
): boolean {
  if (profile?.hasUsableRunHistory === true) return true;
  if (profile?.hasUsableRunHistory === false) return false;

  const provenance = objectFromPath(profile ?? {}, ["provenance"]);
  const runActivityCount = numberFromRecord(provenance, "runActivityCount");
  if (runActivityCount != null && runActivityCount > 0) return true;

  // Older snapshots did not persist the explicit flag. Factual evidence keeps
  // those snapshots usable without falling back to dataConfidence.
  return evidencePoints.some((point) => point.value > 0);
}

function evidenceFromProfile(
  profile: Record<string, unknown> | null,
): EvidencePoint[] {
  if (profile == null) return [];
  return [
    ...evidenceArray(profile.trainingBase),
    ...evidenceArray(profile.endurance),
    ...evidenceArray(profile.speedMarkers),
    ...evidenceArray(profile.currentBase),
    ...evidenceArray(profile.recentState),
    ...evidenceArray(profile.experience),
  ];
}

function evidenceFromFutureFields(
  profileData: Record<string, unknown>,
): EvidencePoint[] {
  return [
    ...evidenceArray(profileData.trainingEvidence),
    ...evidenceArray(profileData.coachingEvidence),
    ...evidenceArray(profileData.backendEvidence),
    ...evidenceArray(profileData.evidence),
    ...evidenceArray(valueFromPath(profileData, ["fitness", "evidence"])),
  ];
}

function evidenceArray(value: unknown): EvidencePoint[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const metric = stringFromRecord(entry, "metric") ??
      stringFromRecord(entry, "name") ??
      stringFromRecord(entry, "key");
    const value = numberFromRecord(entry, "value");
    if (metric == null || value == null) return [];
    return [{
      metric,
      value,
      unit: stringFromRecord(entry, "unit") ?? undefined,
      date: stringFromRecord(entry, "date") ?? undefined,
    }];
  });
}

function pickEvidenceValue(
  points: EvidencePoint[],
  metricNames: string[],
  units: string[],
): number | null {
  const metricSet = new Set(metricNames.map(normalizeMetricName));
  const unitSet = new Set(units.map((unit) => unit.toLowerCase()));
  const candidates = points.filter((point) => {
    const metricMatches = metricSet.has(normalizeMetricName(point.metric));
    const unitMatches = point.unit == null ||
      unitSet.has(point.unit.toLowerCase());
    return metricMatches && unitMatches && point.value >= 0;
  });
  candidates.sort((a, b) => dateMs(b.date) - dateMs(a.date));
  return candidates[0]?.value ?? null;
}

function pickPreferredPositiveEvidenceValue(
  points: EvidencePoint[],
  metricNames: string[],
  units: string[],
): number | null {
  const unitSet = new Set(units.map((unit) => unit.toLowerCase()));

  // The ordered metric list encodes the evidence horizon. A zero from a
  // completed-week median means there is no durable base yet; it should not
  // outrank a non-zero rolling or recent-run fact from the same Strava history.
  for (const metricName of metricNames) {
    const normalizedMetric = normalizeMetricName(metricName);
    const candidates = points.filter((point) => {
      const unitMatches = point.unit == null ||
        unitSet.has(point.unit.toLowerCase());
      return normalizeMetricName(point.metric) === normalizedMetric &&
        unitMatches && point.value > 0;
    }).sort((a, b) => dateMs(b.date) - dateMs(a.date));
    if (candidates[0] != null) return candidates[0].value;
  }

  return null;
}

function stravaTarget(
  profile: Record<string, unknown> | null,
  raceType: StandardRaceType,
): CoachingTarget | null {
  if (profile == null || !Array.isArray(profile.raceTargets)) return null;
  const distanceKm = RACE_DISTANCE_KM[raceType];
  const candidates = profile.raceTargets.filter((entry) => {
    if (!isRecord(entry)) return false;
    const candidateDistance = numberFromRecord(entry, "distanceKm");
    return candidateDistance != null &&
      Math.abs(candidateDistance - distanceKm) <= distanceTolerance(distanceKm);
  });
  if (candidates.length === 0) return null;
  const target = candidates[0] as Record<string, unknown>;
  const timeSec = numberFromRecord(target, "primaryTimeSec");
  if (timeSec == null || timeSec <= 0) return null;
  const confidence = normalizeConfidence(
    stringFromRecord(target, "confidence"),
  );
  return {
    distanceKm,
    timeSec,
    paceSecPerKm: Math.round(timeSec / distanceKm),
    confidence,
    source: "strava",
    supported: true,
    reason: "Race target is backed by Strava-style race-target evidence.",
  };
}

function manualTarget(
  manual: Record<string, unknown> | null,
  raceType: StandardRaceType,
): CoachingTarget | null {
  if (manual == null) return null;
  const benchmark = stringFromRecord(manual, "benchmark");
  const benchmarkTimeMs = numberFromRecord(manual, "benchmarkTimeMs");
  if (
    benchmark == null ||
    benchmark === "benchmark_skip" ||
    benchmarkTimeMs == null ||
    benchmarkTimeMs <= 0
  ) return null;

  const benchmarkDistanceKm = benchmarkDistance(benchmark);
  if (benchmarkDistanceKm == null) return null;
  const raceDistanceKm = RACE_DISTANCE_KM[raceType];
  const timeSec = Math.round(
    riegelSeconds(benchmarkTimeMs / 1000, benchmarkDistanceKm, raceDistanceKm),
  );

  return {
    distanceKm: raceDistanceKm,
    timeSec,
    paceSecPerKm: Math.round(timeSec / raceDistanceKm),
    confidence: "medium",
    source: "manual",
    supported: true,
    reason: benchmarkDistanceKm === raceDistanceKm
      ? "Manual benchmark matches the race distance."
      : "Manual benchmark was converted conservatively to the race distance.",
  };
}

function ambitiousTargetFor(
  profileData: Record<string, unknown>,
  raceType: StandardRaceType,
  evidenceTarget: CoachingTarget,
  source: CoachingSource,
  confidence: CoachingConfidence,
  readinessLevel: ReadinessLevel,
): CoachingTarget {
  const distanceKm = RACE_DISTANCE_KM[raceType];
  const accepted = objectFromPath(profileData, ["acceptedRaceTarget"]);
  const acceptedDistanceKm = numberFromRecord(accepted, "distanceKm");
  const acceptedDistanceMismatched = acceptedDistanceKm != null &&
    Math.abs(acceptedDistanceKm - distanceKm) > distanceTolerance(distanceKm);
  const stretchTimeSec = msOrSecToSec(
    numberFromRecord(accepted, "stretchTimeMs") ??
      numberFromRecord(accepted, "stretchTimeSec"),
  );
  const primaryTimeSec = msOrSecToSec(
    numberFromRecord(accepted, "primaryTimeMs") ??
      numberFromRecord(accepted, "primaryTimeSec"),
  );
  const acceptedTimeSec = acceptedDistanceMismatched
    ? null
    : stretchTimeSec ?? primaryTimeSec;
  const requestedTimeSec = acceptedTimeSec ??
    evidenceTarget.timeSec;

  if (requestedTimeSec == null || requestedTimeSec <= 0) {
    return {
      distanceKm,
      timeSec: null,
      paceSecPerKm: null,
      confidence,
      source,
      supported: false,
      reason: acceptedDistanceMismatched
        ? "Accepted race target distance does not match the requested race distance."
        : "No ambitious race target was provided.",
    };
  }

  const hasEvidence = evidenceTarget.supported &&
    evidenceTarget.timeSec != null;
  const supportedByEvidence = hasEvidence &&
    requestedTimeSec >= evidenceTarget.timeSec! * 0.97 &&
    readinessLevel !== "underprepared";

  return {
    distanceKm,
    timeSec: requestedTimeSec,
    paceSecPerKm: Math.round(requestedTimeSec / distanceKm),
    confidence: supportedByEvidence ? evidenceTarget.confidence : "limited",
    source,
    supported: supportedByEvidence,
    reason: acceptedDistanceMismatched
      ? "Accepted race target distance does not match the requested race; using the evidence target instead."
      : supportedByEvidence
      ? "Ambitious target is within the evidence-supported range."
      : "Ambitious target is not supported by current readiness evidence and should not drive workouts.",
  };
}

function noTarget(
  raceType: StandardRaceType,
  confidence: CoachingConfidence,
  source: CoachingSource,
): CoachingTarget {
  return {
    distanceKm: RACE_DISTANCE_KM[raceType],
    timeSec: null,
    paceSecPerKm: null,
    confidence,
    source,
    supported: false,
    reason: "No corroborated race target evidence was available.",
  };
}

function readinessFor(input: {
  raceType: StandardRaceType;
  currentVolumeKmPerWeek: number;
  currentRunsPerWeek: number;
  recentLongRunKm: number;
  weeksUntilRace: number | null;
}): ReadinessLevel {
  const baseline = READINESS_BASELINES[input.raceType];
  const raceIsNear = input.weeksUntilRace != null && input.weeksUntilRace <= 4;
  const raceIsVeryNear = input.weeksUntilRace != null &&
    input.weeksUntilRace <= 2;

  const ready = input.currentVolumeKmPerWeek >= baseline.readyVolume &&
    input.currentRunsPerWeek >= baseline.readyRuns &&
    input.recentLongRunKm >= baseline.readyLongRun;
  if (ready) return "raceReady";

  const prepared = input.currentVolumeKmPerWeek >= baseline.preparedVolume &&
    input.currentRunsPerWeek >= baseline.preparedRuns &&
    input.recentLongRunKm >= baseline.preparedLongRun;
  if (prepared) return raceIsVeryNear ? "developing" : "prepared";

  const hasSomeBase =
    input.currentVolumeKmPerWeek >= baseline.preparedVolume * 0.5 &&
    input.currentRunsPerWeek >= 2 &&
    input.recentLongRunKm >= baseline.preparedLongRun * 0.5;
  if (hasSomeBase && !raceIsNear) return "developing";

  return "underprepared";
}

type ExperienceDerivationInput = {
  profileData: Record<string, unknown>;
  readinessLevel: ReadinessLevel;
  currentVolumeKmPerWeek: number;
  currentRunsPerWeek: number;
  recentLongRunKm: number;
  hasPaceEvidence: boolean;
  trainingIntent: TrainingIntentPolicy;
};

/**
 * Experience controls workout complexity; readiness controls how much load a
 * runner can absorb. The evidence score is deliberately conservative and the
 * self-reported answer is only allowed to move it by one tier.
 */
export function experienceForCoachingBrief(
  input: ExperienceDerivationInput,
): ExperienceLevel {
  if (input.readinessLevel === "unsupported") {
    return "experience_brand_new";
  }

  const evidencePoints = [
    ...evidenceFromProfile(stravaProfile(input.profileData)),
    ...evidenceFromFutureFields(input.profileData),
  ];
  const strava = stravaProfile(input.profileData);
  const provenance = objectFromPath(strava ?? {}, ["provenance"]);
  const runActivityCount = numberFromRecord(provenance, "runActivityCount") ??
    0;
  const activeWeeks = activeEvidenceWeeks(evidencePoints);
  const dataWindowDays = dataWindowDaysFor(provenance);
  const historyWeeks = Math.max(activeWeeks, Math.floor(dataWindowDays / 7));
  const hasAnyHistory = input.currentVolumeKmPerWeek > 0 ||
    input.currentRunsPerWeek > 0 || input.recentLongRunKm > 0 ||
    runActivityCount > 0;
  const sparse = !hasAnyHistory ||
    input.currentVolumeKmPerWeek <= 8 &&
      input.recentLongRunKm <= 3 &&
      runActivityCount <= 8 &&
      historyWeeks < 4;

  let evidenceRank = 0;
  if (!sparse) {
    const experiencedEvidence = input.currentRunsPerWeek >= 4 &&
      input.currentVolumeKmPerWeek >= 28 &&
      input.recentLongRunKm >= 10 &&
      (runActivityCount >= 30 || historyWeeks >= 12);
    const intermediateEvidence = input.currentRunsPerWeek >= 3 &&
      input.currentVolumeKmPerWeek >= 15 &&
      input.recentLongRunKm >= 8;

    if (experiencedEvidence) {
      evidenceRank = 3;
    } else if (
      intermediateEvidence ||
      input.hasPaceEvidence && input.currentRunsPerWeek >= 3 &&
        input.recentLongRunKm >= 6
    ) {
      evidenceRank = 2;
    } else {
      evidenceRank = 1;
    }
  }

  const selfReportedRank = selfReportedExperienceRank(input.profileData);
  let resolvedRank = sparse || selfReportedRank == null
    ? evidenceRank
    : clampInt(
      selfReportedRank,
      Math.max(0, evidenceRank - 1),
      Math.min(3, evidenceRank + 1),
    );

  if (
    input.trainingIntent.qualityCappedByHealth ||
    input.trainingIntent.downgradeReason === "strava_recovery_guardrail" ||
    input.trainingIntent.downgradeReason === "health_current_pain" ||
    input.trainingIntent.downgradeReason === "health_multiple_injuries" ||
    input.trainingIntent.downgradeReason === "health_condition_reported"
  ) {
    resolvedRank = Math.max(0, resolvedRank - 1);
  }

  return experienceLevelForRank(resolvedRank);
}

function selfReportedExperienceRank(
  profileData: Record<string, unknown>,
): number | null {
  const manual = objectFromPath(profileData, ["manualFitness"]) ??
    objectFromPath(profileData, ["fitness"]);
  const value = stringFromRecord(manual, "experience");
  switch (value) {
    case "experience_brand_new":
      return 0;
    case "experience_beginner":
      return 1;
    case "experience_intermediate":
      return 2;
    case "experience_experienced":
      return 3;
    default:
      return null;
  }
}

function activeEvidenceWeeks(points: readonly EvidencePoint[]): number {
  const weekKeys = new Set<string>();
  for (const point of points) {
    const date = point.date == null ? null : new Date(point.date);
    if (date == null || Number.isNaN(date.getTime())) continue;
    weekKeys.add(String(Math.floor(date.getTime() / (7 * 86_400_000))));
  }
  return weekKeys.size;
}

function dataWindowDaysFor(provenance: Record<string, unknown> | null): number {
  const dataWindow = stringFromRecord(provenance, "dataWindow");
  if (dataWindow == null) return 0;
  const match = dataWindow.match(/(\d+)\s*d/i);
  return match == null ? 0 : Number.parseInt(match[1], 10);
}

function experienceLevelForRank(rank: number): ExperienceLevel {
  switch (clampInt(rank, 0, 3)) {
    case 3:
      return "experience_experienced";
    case 2:
      return "experience_intermediate";
    case 1:
      return "experience_beginner";
    default:
      return "experience_brand_new";
  }
}

function constraintsFor(input: {
  raceType: StandardRaceType;
  readinessLevel: ReadinessLevel;
  currentVolumeKmPerWeek: number;
  currentRunsPerWeek: number;
  recentLongRunKm: number;
  weeksUntilRace: number | null;
}): string[] {
  const constraints: string[] = [];
  const raceDistance = RACE_DISTANCE_KM[input.raceType];
  const nearRace = input.weeksUntilRace != null && input.weeksUntilRace <= 4;

  if (input.readinessLevel === "underprepared") {
    constraints.push(
      "Prioritize completion and safe consistency over the ambitious finish target.",
    );
    constraints.push(
      "Do not prescribe workouts from an unsupported ambitious target.",
    );
  }
  if (nearRace && input.readinessLevel !== "raceReady") {
    constraints.push(
      "Race is too soon for a full build; avoid aggressive volume or long-run jumps.",
    );
  }
  if (input.recentLongRunKm < raceDistance * 0.45) {
    constraints.push(
      "Long-run history is low for the race distance; use run-walk or completion guidance if needed.",
    );
  }
  if (input.currentRunsPerWeek < 3) {
    constraints.push(
      "Keep weekly run frequency conservative until durability improves.",
    );
  }

  return constraints;
}

function planLengthFor(
  raceType: StandardRaceType,
  weeksUntilRace: number | null,
): number {
  if (weeksUntilRace == null) return DEFAULT_PLAN_WEEKS[raceType];
  if (weeksUntilRace <= 0) return 1;
  return clampInt(Math.ceil(weeksUntilRace), 1, DEFAULT_PLAN_WEEKS[raceType]);
}

function phaseStrategyFor(input: {
  raceType: StandardRaceType;
  readinessLevel: ReadinessLevel;
  planLengthWeeks: number;
  taperWeeks: number;
}): PhaseStrategy[] {
  const workingWeeks = Math.max(0, input.planLengthWeeks - input.taperWeeks);
  if (input.readinessLevel === "underprepared") {
    return compactPhases([
      {
        phase: "safeBuild",
        weeks: workingWeeks,
        focus:
          "Build consistency with easy running and conservative long-run progression.",
      },
      taperPhase(input.taperWeeks),
    ]);
  }

  if (input.planLengthWeeks <= 3) {
    return compactPhases([
      {
        phase: "specific",
        weeks: workingWeeks,
        focus: shortSpecificFocus(input.raceType),
      },
      taperPhase(input.taperWeeks),
    ]);
  }

  if (input.planLengthWeeks <= 6) {
    return compactPhases([
      {
        phase: "build",
        weeks: Math.max(1, Math.floor(workingWeeks / 2)),
        focus:
          "Maintain current base while adding one controlled quality stimulus.",
      },
      {
        phase: "specific",
        weeks: Math.max(1, workingWeeks - Math.floor(workingWeeks / 2)),
        focus: specificFocus(input.raceType),
      },
      taperPhase(input.taperWeeks),
    ]);
  }

  const baseWeeks = Math.max(1, Math.floor(input.planLengthWeeks * 0.25));
  const buildWeeks = Math.max(1, Math.floor(input.planLengthWeeks * 0.25));
  const peakWeeks = input.planLengthWeeks >= 10 ? 1 : 0;
  const specificWeeks = Math.max(
    1,
    input.planLengthWeeks - baseWeeks - buildWeeks - peakWeeks -
      input.taperWeeks,
  );

  return compactPhases([
    {
      phase: "base",
      weeks: baseWeeks,
      focus: "Establish durable aerobic volume and relaxed running frequency.",
    },
    {
      phase: "build",
      weeks: buildWeeks,
      focus:
        "Progress volume gradually and introduce controlled threshold work.",
    },
    {
      phase: "specific",
      weeks: specificWeeks,
      focus: specificFocus(input.raceType),
    },
    {
      phase: "peak",
      weeks: peakWeeks,
      focus: "Practice race-specific rhythm while keeping recovery protected.",
    },
    taperPhase(input.taperWeeks),
  ]);
}

function compactPhases(phases: PhaseStrategy[]): PhaseStrategy[] {
  return phases.filter((phase) => phase.weeks > 0);
}

function taperPhase(weeks: number): PhaseStrategy {
  return {
    phase: "taperRace",
    weeks,
    focus: "Reduce volume while keeping light race-specific rhythm.",
  };
}

function taperFor(
  raceType: StandardRaceType,
  planLengthWeeks: number,
): CoachingTaper {
  if (planLengthWeeks <= 1) {
    return {
      weeks: 1,
      volumeReductionPercent: 50,
      finalWeekFocusKey: "taperFinalWeekFocusShortPlan",
      finalWeekFocusArgs: {},
    };
  }

  switch (raceType) {
    case "fiveK":
      return {
        weeks: 1,
        volumeReductionPercent: 50,
        finalWeekFocusKey: "taperFinalWeekFocusFiveK",
        finalWeekFocusArgs: {},
      };
    case "tenK":
      return {
        weeks: planLengthWeeks >= 10 ? 2 : 1,
        volumeReductionPercent: 50,
        finalWeekFocusKey: "taperFinalWeekFocusTenK",
        finalWeekFocusArgs: {},
      };
    case "halfMarathon":
      return {
        weeks: planLengthWeeks >= 8 ? 2 : 1,
        volumeReductionPercent: 50,
        finalWeekFocusKey: "taperFinalWeekFocusHalfMarathon",
        finalWeekFocusArgs: {},
      };
    case "marathon":
      return {
        weeks: planLengthWeeks >= 12 ? 3 : planLengthWeeks >= 6 ? 2 : 1,
        volumeReductionPercent: 50,
        finalWeekFocusKey: "taperFinalWeekFocusMarathon",
        finalWeekFocusArgs: {},
      };
  }
}

function maxWeeklyVolumeFor(input: {
  raceType: StandardRaceType;
  planLengthWeeks: number;
  currentVolumeKmPerWeek: number;
  readinessLevel: ReadinessLevel;
  trainingIntent: TrainingIntentPolicy;
}): number {
  const baseline = READINESS_BASELINES[input.raceType];
  const growthFactor = totalGrowthMultiplierForWeeks(
    input.trainingIntent.totalGrowthMultiplier18Weeks,
    input.planLengthWeeks,
  );
  const cap = input.readinessLevel === "underprepared"
    ? Math.min(baseline.maxVolume, baseline.preparedVolume * 1.05)
    : baseline.maxVolume;
  const floor = MIN_PROGRESSION_VOLUME_KM[input.raceType][
    input.readinessLevel
  ] ?? 0;

  return round1(
    Math.max(
      input.currentVolumeKmPerWeek,
      Math.min(cap, floor),
      Math.min(cap, input.currentVolumeKmPerWeek * growthFactor),
    ),
  );
}

function totalGrowthMultiplierForWeeks(
  multiplierAtEighteenWeeks: number,
  planLengthWeeks: number,
): number {
  const weeks = Math.max(1, Math.min(18, Math.floor(planLengthWeeks)));
  return Math.pow(multiplierAtEighteenWeeks, weeks / 18);
}

function volumeCurveFor(input: {
  raceType: StandardRaceType;
  readinessLevel: ReadinessLevel;
  currentVolumeKmPerWeek: number;
  planLengthWeeks: number;
  maxWeeklyVolumeKm: number;
  taper: CoachingTaper;
  trainingIntent: TrainingIntentPolicy;
}): number[] {
  const totalWeeks = Math.max(1, Math.floor(input.planLengthWeeks));
  const maxWeeklyVolumeKm = Math.max(0, input.maxWeeklyVolumeKm);
  const rampFactor = input.trainingIntent.weeklyRampFactor;
  const bootstrapAnchorKm = initialVolumeCurveAnchorKm(input);
  const trailingVolumes = Array.from(
    { length: 4 },
    () => bootstrapAnchorKm,
  );
  const curve: number[] = [];
  const taperWeeks = clampInt(input.taper.weeks, 1, totalWeeks);
  const taperStartIndex = totalWeeks - taperWeeks;
  const loadingWeeksBeforeDeload = input.readinessLevel === "underprepared"
    ? 2
    : input.trainingIntent.deloadEveryWeeks - 1;
  const cycleLength = loadingWeeksBeforeDeload + 1;

  let previousVolumeKm = bootstrapAnchorKm;
  let cyclePeakKm = bootstrapAnchorKm;
  let previousWeekWasDeload = false;
  let taperAnchorKm: number | null = null;

  for (let weekIndex = 0; weekIndex < totalWeeks; weekIndex += 1) {
    const isTaperWeek = weekIndex >= taperStartIndex;
    const activeWeekNumber = weekIndex + 1;
    // Do not place a recovery dip immediately before taper. The taper itself
    // is the planned reduction and should step down from a recent loading
    // peak rather than flatten after an unrelated deload.
    const isDeloadWeek = !isTaperWeek &&
      weekIndex !== taperStartIndex - 1 &&
      activeWeekNumber % cycleLength === 0;
    let targetVolumeKm: number;

    if (isTaperWeek) {
      taperAnchorKm ??= Math.max(cyclePeakKm, previousVolumeKm);
      const taperWeekNumber = weekIndex - taperStartIndex + 1;
      const steppedReduction = (input.taper.volumeReductionPercent / 100) *
        (taperWeekNumber / taperWeeks);
      targetVolumeKm = Math.min(
        previousVolumeKm,
        taperAnchorKm * Math.max(0, 1 - steppedReduction),
      );
    } else if (isDeloadWeek) {
      targetVolumeKm = cyclePeakKm * 0.75;
    } else if (previousWeekWasDeload) {
      targetVolumeKm = cyclePeakKm * rampFactor;
    } else {
      targetVolumeKm = previousVolumeKm * rampFactor;
    }

    const acwrBoundedVolumeKm = acwrBoundedVolumeKmFor({
      targetVolumeKm,
      maxWeeklyVolumeKm,
      trailingVolumes,
      acwrBound: input.trainingIntent.acwrBound,
      minimumVolumeKm: isDeloadWeek ? targetVolumeKm : null,
    });
    curve.push(acwrBoundedVolumeKm);
    trailingVolumes.push(acwrBoundedVolumeKm);
    previousVolumeKm = acwrBoundedVolumeKm;

    if (!isTaperWeek) {
      if (isDeloadWeek) {
        previousWeekWasDeload = true;
      } else {
        cyclePeakKm = previousWeekWasDeload
          ? acwrBoundedVolumeKm
          : Math.max(cyclePeakKm, acwrBoundedVolumeKm);
        previousWeekWasDeload = false;
      }
    }
  }

  return curve;
}

function initialVolumeCurveAnchorKm(input: {
  raceType: StandardRaceType;
  currentVolumeKmPerWeek: number;
  maxWeeklyVolumeKm: number;
}): number {
  const cap = Math.max(0, input.maxWeeklyVolumeKm);
  if (input.currentVolumeKmPerWeek > 0) {
    return Math.min(input.currentVolumeKmPerWeek, cap);
  }
  return Math.min(ZERO_VOLUME_START_ANCHOR_KM[input.raceType], cap);
}

function acwrBoundedVolumeKmFor(input: {
  targetVolumeKm: number;
  maxWeeklyVolumeKm: number;
  trailingVolumes: number[];
  acwrBound: number;
  minimumVolumeKm?: number | null;
}): number {
  const planCap = Math.max(0, input.maxWeeklyVolumeKm);
  const withinPlanCap = Math.min(
    Math.max(0, input.targetVolumeKm),
    planCap,
  );
  const trailingFourWeeks = input.trailingVolumes.slice(-4);
  const trailingMean = trailingFourWeeks.length === 0
    ? withinPlanCap
    : trailingFourWeeks.reduce((sum, volume) => sum + volume, 0) /
      trailingFourWeeks.length;
  const acwrCap = trailingMean * input.acwrBound;
  const safeUpperBound = input.minimumVolumeKm != null
    ? Math.min(planCap, acwrCap)
    : Math.min(withinPlanCap, acwrCap);

  if (input.minimumVolumeKm != null) {
    // Deloads must retain the lower edge of the 20-25% recovery band after
    // serialization. If a one-decimal ceiling would exceed ACWR, keep the
    // exact deload target instead; it remains inside both safety bounds.
    const serializedMinimum = ceil1(input.minimumVolumeKm);
    return serializedMinimum <= safeUpperBound
      ? serializedMinimum
      : Math.min(safeUpperBound, input.minimumVolumeKm);
  }

  // Floor non-deload values rather than round so serialization cannot turn an
  // ACWR-safe value into one that is fractionally above the guard.
  return floor1(safeUpperBound);
}

function feasibilityFor(input: {
  raceType: StandardRaceType;
  currentVolumeKmPerWeek: number;
  volumeCurve: number[];
  planLengthWeeks: number;
}): CoachingFeasibility {
  const readyVolumeKm = READINESS_BASELINES[input.raceType].readyVolume;
  const safelyReachablePeakKm = Math.max(
    input.currentVolumeKmPerWeek,
    ...input.volumeCurve,
  );
  const currentBaseRatio = readyVolumeKm <= 0
    ? 0
    : input.currentVolumeKmPerWeek / readyVolumeKm;
  const projectedPeakRatio = readyVolumeKm <= 0
    ? 0
    : safelyReachablePeakKm / readyVolumeKm;

  if (currentBaseRatio >= 0.8 && projectedPeakRatio >= 0.95) {
    return {
      verdict: "reachable",
      reason: "feasibility_reachable",
      alternatives: [],
    };
  }
  if (currentBaseRatio >= 0.5 && projectedPeakRatio >= 0.8) {
    return {
      verdict: "stretch",
      reason: "feasibility_stretch",
      alternatives: ["later_race_date", "completion_goal"],
    };
  }
  if (
    currentBaseRatio >= 0.3 ||
    projectedPeakRatio >= COMPLETION_FEASIBILITY_PEAK_RATIO[input.raceType]
  ) {
    return {
      verdict: "completionOnly",
      reason: "feasibility_completion_only",
      alternatives: [
        "shorter_race",
        "later_race_date",
        "completion_goal",
      ],
    };
  }
  return {
    verdict: "notReachable",
    reason: "feasibility_not_reachable",
    alternatives: [
      "shorter_race",
      "later_race_date",
      "completion_goal",
    ],
  };
}

function intensityPolicyFor(input: {
  readinessLevel: ReadinessLevel;
  weeklyRunDays: number;
  trainingIntent: TrainingIntentPolicy;
}): CoachingIntensityPolicy {
  const canSafelySupportQuality = input.readinessLevel !== "underprepared" &&
    input.readinessLevel !== "unsupported";

  return {
    easyVolumeShareMin: 0.8,
    maxQualitySessions: canSafelySupportQuality
      ? Math.min(
        input.trainingIntent.maxQualitySessions,
        input.weeklyRunDays >= 6 ? input.trainingIntent.maxQualitySessions : 2,
      )
      : 1,
  };
}

function longRunShareMaxFor(raceType: StandardRaceType): number {
  return raceType === "marathon" ? 0.35 : 0.3;
}

function longRunCeilingFor(input: {
  raceType: StandardRaceType;
  planLengthWeeks: number;
  recentLongRunKm: number;
  readinessLevel: ReadinessLevel;
  trainingIntent: TrainingIntentPolicy;
}): number {
  const baseline = READINESS_BASELINES[input.raceType];
  if (input.readinessLevel === "underprepared") {
    const growth = Math.min(6, input.planLengthWeeks * 1.5);
    const raceCap = Math.min(
      baseline.longRunCeiling,
      baseline.preparedLongRun * 0.9,
    );
    return round1(
      Math.max(
        input.recentLongRunKm,
        Math.min(raceCap, input.recentLongRunKm + growth),
      ),
    );
  }

  return input.trainingIntent.longRunTargetKm;
}

function workoutEmphasisFor(
  raceType: StandardRaceType,
  readinessLevel: ReadinessLevel,
): string[] {
  if (readinessLevel === "underprepared") {
    return [
      "easy aerobic running",
      "safe long-run progression",
      "completion-oriented race preparation",
    ];
  }

  switch (raceType) {
    case "fiveK":
      return ["easy volume", "strides", "VO2 max intervals", "short tempo"];
    case "tenK":
      return [
        "threshold",
        "10K pace intervals",
        "strides",
        "controlled long run",
      ];
    case "halfMarathon":
      return [
        "aerobic volume",
        "tempo",
        "threshold",
        "long-run progression",
      ];
    case "marathon":
      return [
        "aerobic volume",
        "long-run endurance",
        "marathon-pace blocks",
        "fueling practice",
      ];
  }
}

function shortSpecificFocus(raceType: StandardRaceType): string {
  switch (raceType) {
    case "fiveK":
      return "Sharpen with strides and short fast repetitions already supported by current fitness.";
    case "tenK":
      return "Sharpen threshold and 10K rhythm without adding new volume.";
    case "halfMarathon":
      return "Rehearse threshold rhythm and protect the existing long-run base.";
    case "marathon":
      return "Rehearse marathon effort, fueling, and freshness without chasing new endurance.";
  }
}

function specificFocus(raceType: StandardRaceType): string {
  switch (raceType) {
    case "fiveK":
      return "Blend short intervals, strides, and controlled aerobic support.";
    case "tenK":
      return "Progress threshold work and 10K-rhythm intervals.";
    case "halfMarathon":
      return "Extend tempo durability and long-run stamina.";
    case "marathon":
      return "Build long-run endurance, fueling practice, and marathon-pace control.";
  }
}

function raceDateRationale(
  planLengthWeeks: number,
  weeksUntilRace: number | null,
  readinessLevel: ReadinessLevel,
): string {
  if (weeksUntilRace == null) {
    return `No race date was provided, so the brief uses a ${planLengthWeeks}-week standard preparation window.`;
  }
  if (weeksUntilRace <= 4 && readinessLevel === "raceReady") {
    return `Race is in ${weeksUntilRace} week${
      weeksUntilRace === 1 ? "" : "s"
    }, so the plan is sharpening plus taper rather than a generic build.`;
  }
  if (weeksUntilRace <= 4) {
    return `Race is in ${weeksUntilRace} week${
      weeksUntilRace === 1 ? "" : "s"
    }, so the plan protects safety instead of trying to create missing fitness.`;
  }
  return `Race date allows ${planLengthWeeks} week${
    planLengthWeeks === 1 ? "" : "s"
  } of preparation.`;
}

function resolveSource(
  stravaSource: CoachingSource,
  manualSource: CoachingSource,
): CoachingSource {
  // A verified Strava running history is authoritative. "mixed" remains in
  // the public type solely so older saved snapshots can still be parsed.
  if (stravaSource === "strava") return "strava";
  if (manualSource === "manual") return "manual";
  return "unknown";
}

function resolveConfidence(
  extracted: ExtractedEvidence,
  manual: ExtractedEvidence,
): CoachingConfidence {
  if (extracted.source === "strava") return extracted.confidence;
  if (manual.source === "manual") return manual.confidence;
  return "limited";
}

function weeksBetween(startDate: Date, raceDate: Date | null): number | null {
  if (raceDate == null) return null;
  const start = Date.UTC(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    startDate.getUTCDate(),
  );
  const race = Date.UTC(
    raceDate.getUTCFullYear(),
    raceDate.getUTCMonth(),
    raceDate.getUTCDate(),
  );
  return Math.ceil((race - start) / (7 * 24 * 60 * 60 * 1000));
}

function normalizeConfidence(
  value: string | null | undefined,
): CoachingConfidence {
  if (value === "high" || value === "medium") return value;
  return "limited";
}

function benchmarkDistance(value: string): number | null {
  switch (value) {
    case "benchmark_1km_run":
    case "benchmark_1km_walk":
      return 1;
    case "benchmark_1mi_run":
    case "benchmark_1mi_walk":
      return 1.609;
    case "benchmark_5k":
      return 5;
    case "benchmark_10k":
      return 10;
    case "benchmark_half_marathon":
      return 21.097;
    default:
      return null;
  }
}

function riegelSeconds(
  knownTimeSec: number,
  knownDistanceKm: number,
  targetDistanceKm: number,
): number {
  return knownTimeSec * Math.pow(targetDistanceKm / knownDistanceKm, 1.06);
}

function distanceTolerance(distanceKm: number): number {
  return distanceKm < 15 ? 0.25 : 0.75;
}

function msOrSecToSec(value: number | null): number | null {
  if (value == null) return null;
  return value > 100000 ? Math.round(value / 1000) : Math.round(value);
}

function normalizeMetricName(value: string): string {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function dateMs(value: string | undefined): number {
  if (value == null) return 0;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function firstNumber(values: Array<number | null>): number | null {
  return values.find((value) => value != null && Number.isFinite(value)) ??
    null;
}

function valueFromPath(
  source: Record<string, unknown>,
  path: string[],
): unknown {
  let current: unknown = source;
  for (const segment of path) {
    if (!isRecord(current)) return undefined;
    current = current[segment];
  }
  return current;
}

function objectFromPath(
  source: Record<string, unknown>,
  path: string[],
): Record<string, unknown> | null {
  const value = valueFromPath(source, path);
  return isRecord(value) ? value : null;
}

function stringFromPath(
  source: Record<string, unknown>,
  path: string[],
): string | null {
  const value = valueFromPath(source, path);
  return typeof value === "string" ? value : null;
}

function numberFromPath(
  source: Record<string, unknown>,
  path: string[],
): number | null {
  const value = valueFromPath(source, path);
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringFromRecord(
  source: Record<string, unknown> | null,
  key: string,
): string | null {
  const value = source?.[key];
  return typeof value === "string" ? value : null;
}

function numberFromRecord(
  source: Record<string, unknown> | null,
  key: string,
): number | null {
  const value = source?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function floor1(value: number): number {
  return Math.floor(value * 10) / 10;
}

function ceil1(value: number): number {
  return Math.ceil((value - 1e-9) * 10) / 10;
}
