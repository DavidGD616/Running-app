/**
 * Deterministic, localization-ready race guidance.
 *
 * This replaces stored English/Spanish prose with stable cue keys and
 * canonical arguments. Formatting target times and rendering the guidance are
 * intentionally client responsibilities.
 */
import type { DeterministicRaceType } from "./session-params.ts";

export const RACE_GUIDANCE_CONCEPTS = [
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
] as const;

export type RaceGuidanceConcept = (typeof RACE_GUIDANCE_CONCEPTS)[number];

export type RaceGuidanceTerrain =
  | "flat"
  | "rolling"
  | "hilly"
  | "notSure"
  | "not_sure";

export type CanonicalRaceGuidanceTerrain = Exclude<
  RaceGuidanceTerrain,
  "not_sure"
>;

export type RaceGuidanceTargetInput = {
  /** Normalized seconds, supported for backend evidence snapshots. */
  primaryTimeSec?: number | null;
  stretchTimeSec?: number | null;
  /** Accepted race targets arrive from the request contract in milliseconds. */
  primaryTimeMs?: number | null;
  stretchTimeMs?: number | null;
};

export type CanonicalRaceGuidanceArgs = Readonly<
  Record<string, string | number>
>;

export type CanonicalRaceGuidanceItem = {
  cueKey: string;
  args: CanonicalRaceGuidanceArgs;
};

/**
 * Twelve renderable concepts, plus the target seconds currently held as
 * numeric fields in `RaceGuidanceSchema`. `target` represents that paired
 * target concept so all current guidance content has a localization key.
 */
export type CanonicalRaceGuidance = {
  schemaVersion: 1;
  raceDayExecution: CanonicalRaceGuidanceItem;
  warmup: CanonicalRaceGuidanceItem;
  target: CanonicalRaceGuidanceItem;
  primaryTargetSec: number | null;
  stretchTargetSec: number | null;
  splitPlan: CanonicalRaceGuidanceItem;
  whenToPress: CanonicalRaceGuidanceItem;
  whatToAvoid: CanonicalRaceGuidanceItem;
  coachingNotes: CanonicalRaceGuidanceItem;
  sleepNotes: CanonicalRaceGuidanceItem;
  fuelingNotes: CanonicalRaceGuidanceItem;
  hydrationNotes: CanonicalRaceGuidanceItem;
  taperReminders: CanonicalRaceGuidanceItem;
  weatherCourseNotes: CanonicalRaceGuidanceItem;
};

export type BuildRaceGuidanceInput = {
  raceType: DeterministicRaceType;
  acceptedTarget?: RaceGuidanceTargetInput | null;
  evidenceTarget?: RaceGuidanceTargetInput | null;
  terrain?: RaceGuidanceTerrain | null;
};

type TargetSource = "accepted" | "evidence" | "none";

const RACE_DISTANCE_KM: Readonly<Record<DeterministicRaceType, number | null>> =
  {
    fiveK: 5,
    tenK: 10,
    halfMarathon: 21.097,
    marathon: 42.195,
    other: null,
  };

const WARMUP_MINUTES: Readonly<Record<DeterministicRaceType, number>> = {
  fiveK: 18,
  tenK: 16,
  halfMarathon: 14,
  marathon: 10,
  other: 12,
};

const FUELING_INTERVAL_MINUTES: Readonly<
  Record<DeterministicRaceType, number | null>
> = {
  fiveK: null,
  tenK: null,
  halfMarathon: 30,
  marathon: 25,
  other: 30,
};

/**
 * Build every race-guidance concept from canonical input. No inference uses
 * locale-sensitive text; target values retain their original accepted/evidence
 * priority and are never regenerated from pace zones.
 */
export function buildRaceGuidance(
  input: BuildRaceGuidanceInput,
): CanonicalRaceGuidance {
  const terrain = canonicalTerrain(input.terrain);
  const target = resolveTargets(input.acceptedTarget, input.evidenceTarget);
  const commonArgs = commonArguments(input.raceType, terrain, target.source);
  const primaryTargetSec = target.primaryTargetSec;
  const stretchTargetSec = target.stretchTargetSec;

  return {
    schemaVersion: 1,
    raceDayExecution: item(
      `raceGuidanceRaceDayExecution${raceSuffix(input.raceType)}`,
      commonArgs,
    ),
    warmup: item(
      `raceGuidanceWarmup${raceSuffix(input.raceType)}`,
      { ...commonArgs, warmupMinutes: WARMUP_MINUTES[input.raceType] },
    ),
    target: item(
      primaryTargetSec == null
        ? "raceGuidanceTargetByEffort"
        : "raceGuidanceTargetTime",
      {
        ...commonArgs,
        ...(primaryTargetSec == null ? {} : { primaryTargetSec }),
        ...(stretchTargetSec == null ? {} : { stretchTargetSec }),
      },
    ),
    primaryTargetSec,
    stretchTargetSec,
    splitPlan: item(splitPlanKey(terrain), commonArgs),
    whenToPress: item(
      `raceGuidanceWhenToPress${raceSuffix(input.raceType)}`,
      commonArgs,
    ),
    whatToAvoid: item(
      `raceGuidanceWhatToAvoid${raceSuffix(input.raceType)}`,
      commonArgs,
    ),
    coachingNotes: item(
      `raceGuidanceCoachingNotes${raceSuffix(input.raceType)}`,
      commonArgs,
    ),
    sleepNotes: item("raceGuidanceSleepNotes", commonArgs),
    fuelingNotes: item(
      `raceGuidanceFueling${raceSuffix(input.raceType)}`,
      {
        ...commonArgs,
        ...(FUELING_INTERVAL_MINUTES[input.raceType] == null ? {} : {
          fuelingIntervalMinutes: FUELING_INTERVAL_MINUTES[input.raceType]!,
        }),
      },
    ),
    hydrationNotes: item(
      `raceGuidanceHydration${terrainSuffix(terrain)}`,
      commonArgs,
    ),
    taperReminders: item(
      `raceGuidanceTaper${raceSuffix(input.raceType)}`,
      commonArgs,
    ),
    weatherCourseNotes: item(
      `raceGuidanceWeatherCourse${terrainSuffix(terrain)}`,
      commonArgs,
    ),
  };
}

function resolveTargets(
  acceptedTarget: RaceGuidanceTargetInput | null | undefined,
  evidenceTarget: RaceGuidanceTargetInput | null | undefined,
): {
  primaryTargetSec: number | null;
  stretchTargetSec: number | null;
  source: TargetSource;
} {
  const accepted = targetSeconds(acceptedTarget);
  const evidence = targetSeconds(evidenceTarget);
  const source: TargetSource = accepted.primaryTargetSec != null ||
      accepted.stretchTargetSec != null
    ? "accepted"
    : evidence.primaryTargetSec != null || evidence.stretchTargetSec != null
    ? "evidence"
    : "none";

  return {
    primaryTargetSec: accepted.primaryTargetSec ?? evidence.primaryTargetSec,
    stretchTargetSec: accepted.stretchTargetSec ?? evidence.stretchTargetSec,
    source,
  };
}

function targetSeconds(
  target: RaceGuidanceTargetInput | null | undefined,
): { primaryTargetSec: number | null; stretchTargetSec: number | null } {
  return {
    primaryTargetSec: positiveSeconds(target?.primaryTimeSec) ??
      millisecondsToSeconds(target?.primaryTimeMs),
    stretchTargetSec: positiveSeconds(target?.stretchTimeSec) ??
      millisecondsToSeconds(target?.stretchTimeMs),
  };
}

function positiveSeconds(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.round(value)
    : null;
}

function millisecondsToSeconds(
  value: number | null | undefined,
): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.round(value / 1_000)
    : null;
}

function canonicalTerrain(
  terrain: RaceGuidanceTerrain | null | undefined,
): CanonicalRaceGuidanceTerrain {
  return terrain === "not_sure" || terrain == null ? "notSure" : terrain;
}

function commonArguments(
  raceType: DeterministicRaceType,
  terrain: CanonicalRaceGuidanceTerrain,
  targetSource: TargetSource,
): Record<string, string | number> {
  const distanceKm = RACE_DISTANCE_KM[raceType];
  return {
    raceType,
    terrain,
    targetSource,
    ...(distanceKm == null ? {} : { distanceKm }),
  };
}

function item(
  cueKey: string,
  args: Record<string, string | number>,
): CanonicalRaceGuidanceItem {
  return { cueKey, args };
}

function raceSuffix(raceType: DeterministicRaceType): string {
  switch (raceType) {
    case "fiveK":
      return "FiveK";
    case "tenK":
      return "TenK";
    case "halfMarathon":
      return "HalfMarathon";
    case "marathon":
      return "Marathon";
    default:
      return "Other";
  }
}

function terrainSuffix(terrain: CanonicalRaceGuidanceTerrain): string {
  switch (terrain) {
    case "flat":
      return "Flat";
    case "rolling":
      return "Rolling";
    case "hilly":
      return "Hilly";
    default:
      return "Unknown";
  }
}

function splitPlanKey(terrain: CanonicalRaceGuidanceTerrain): string {
  switch (terrain) {
    case "flat":
      return "raceGuidanceSplitEven";
    case "rolling":
      return "raceGuidanceSplitRolling";
    case "hilly":
      return "raceGuidanceSplitHilly";
    default:
      return "raceGuidanceSplitByEffort";
  }
}
