export type TrainingIntentRace =
  | "fiveK"
  | "tenK"
  | "halfMarathon"
  | "marathon";

export type TrainingIntentTier = "steady" | "standard" | "allIn";

export type RequestedPlanIntensity = "conservative" | "balanced" | "ambitious";

export type TrainingIntentDowngradeReason =
  | "readiness_underprepared"
  | "readiness_unsupported"
  | "strava_recovery_guardrail"
  | "health_current_pain"
  | "health_multiple_injuries"
  | "health_condition_reported";

export type TrainingIntentHealth = {
  painLevel?: string | null;
  injuryHistory?: string | null;
  hasHealthConditions?: string | null;
};

export type TrainingIntentPolicy = {
  raceType: TrainingIntentRace;
  requestedTier: TrainingIntentTier;
  appliedTier: TrainingIntentTier;
  downgradeReason: TrainingIntentDowngradeReason | null;
  weeklyRampFactor: number;
  totalGrowthMultiplier18Weeks: number;
  acwrBound: number;
  maxQualitySessions: number;
  longRunTargetKm: number;
  longRunRampPercent: number;
  longRunShareAdvisoryPercent: number;
  deloadEveryWeeks: number;
  qualityCappedByHealth: boolean;
};

export type TrainingIntentPolicyInput = {
  planIntensity?: string | null;
  raceType: TrainingIntentRace;
  readinessLevel: string;
  recoveryGuardrails?: readonly unknown[] | null;
  health?: TrainingIntentHealth | null;
  planLengthWeeks: number;
  weeklyRunDays: number;
};

type TierSettings = Omit<
  TrainingIntentPolicy,
  | "raceType"
  | "requestedTier"
  | "appliedTier"
  | "downgradeReason"
  | "longRunTargetKm"
  | "qualityCappedByHealth"
>;

const TIER_SETTINGS: Record<TrainingIntentTier, TierSettings> = {
  steady: {
    weeklyRampFactor: 1.05,
    totalGrowthMultiplier18Weeks: 1.6,
    acwrBound: 1.15,
    maxQualitySessions: 1,
    longRunRampPercent: 0.08,
    longRunShareAdvisoryPercent: 0.25,
    deloadEveryWeeks: 3,
  },
  standard: {
    weeklyRampFactor: 1.075,
    totalGrowthMultiplier18Weeks: 2.0,
    acwrBound: 1.3,
    maxQualitySessions: 2,
    longRunRampPercent: 0.1,
    longRunShareAdvisoryPercent: 0.3,
    deloadEveryWeeks: 4,
  },
  allIn: {
    weeklyRampFactor: 1.1,
    totalGrowthMultiplier18Weeks: 2.3,
    acwrBound: 1.35,
    maxQualitySessions: 2,
    longRunRampPercent: 0.12,
    longRunShareAdvisoryPercent: 0.35,
    deloadEveryWeeks: 4,
  },
};

export const TRAINING_INTENT_LONG_RUN_TARGETS: Record<
  TrainingIntentRace,
  Record<TrainingIntentTier, number>
> = {
  fiveK: { steady: 10, standard: 11, allIn: 12 },
  tenK: { steady: 14, standard: 15, allIn: 16.5 },
  halfMarathon: { steady: 19.5, standard: 21, allIn: 23 },
  marathon: { steady: 30, standard: 32, allIn: 35 },
};

export function trainingIntentPolicyFor(
  input: TrainingIntentPolicyInput,
): TrainingIntentPolicy {
  const requestedTier = tierFor(input.planIntensity);
  const downgradeReason = downgradeReasonFor(input, requestedTier);
  const appliedTier = downgradeReason == null ? requestedTier : "standard";
  const settings = TIER_SETTINGS[appliedTier];
  const qualityCappedByHealth = hasCurrentPain(input.health);
  const maxQualitySessions = qualityCappedByHealth
    ? 1
    : appliedTier === "allIn" && input.weeklyRunDays >= 6
    ? 3
    : settings.maxQualitySessions;

  return {
    raceType: input.raceType,
    requestedTier,
    appliedTier,
    downgradeReason,
    ...settings,
    maxQualitySessions,
    longRunTargetKm: TRAINING_INTENT_LONG_RUN_TARGETS[input.raceType][
      appliedTier
    ],
    qualityCappedByHealth,
  };
}

export function tierFor(value: string | null | undefined): TrainingIntentTier {
  switch (value) {
    case "conservative":
      return "steady";
    case "ambitious":
      return "allIn";
    case "balanced":
    default:
      return "standard";
  }
}

function downgradeReasonFor(
  input: TrainingIntentPolicyInput,
  requestedTier: TrainingIntentTier,
): TrainingIntentDowngradeReason | null {
  if (requestedTier !== "allIn") return null;
  if (input.readinessLevel === "underprepared") {
    return "readiness_underprepared";
  }
  if (input.readinessLevel === "unsupported") {
    return "readiness_unsupported";
  }
  if (input.recoveryGuardrails != null && input.recoveryGuardrails.length > 0) {
    return "strava_recovery_guardrail";
  }
  if (hasCurrentPain(input.health)) return "health_current_pain";
  if (input.health?.injuryHistory === "injury_multiple") {
    return "health_multiple_injuries";
  }
  if (input.health?.hasHealthConditions === "yes") {
    return "health_condition_reported";
  }
  return null;
}

function hasCurrentPain(health: TrainingIntentHealth | null | undefined): boolean {
  return health?.painLevel != null && health.painLevel !== "pain_no";
}
