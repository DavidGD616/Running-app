import type { ProfessionalPlanInput } from "../schema.ts";

/**
 * Input-only fixtures for the deterministic plan-builder test suite.
 *
 * These deliberately contain no generated-plan snapshots and no OpenAI output.
 * A future builder test can pass `fixture.profile` (or `fixture.input`, as its
 * API requires) to the builder and then use `assertGoldenPlanInvariants` on the
 * result.
 */

export const GOLDEN_RACE_KEYS = [
  "race_5k",
  "race_10k",
  "race_half_marathon",
  "race_marathon",
] as const;

export type GoldenRaceKey = (typeof GOLDEN_RACE_KEYS)[number];

export const GOLDEN_FITNESS_SOURCES = ["manual", "strava"] as const;

export type GoldenFitnessSource = (typeof GOLDEN_FITNESS_SOURCES)[number];

export const GOLDEN_READINESS_LEVELS = [
  "raceReady",
  "prepared",
  "developing",
  "underprepared",
] as const;

export type GoldenReadinessLevel = (typeof GOLDEN_READINESS_LEVELS)[number];

export const GOLDEN_TRAINING_DAYS = [3, 4, 5, 6, 7] as const;

export type GoldenTrainingDays = (typeof GOLDEN_TRAINING_DAYS)[number];

export const GOLDEN_CLUB_RUN_VARIANTS = [
  "protected",
  "unprotected",
] as const;

export type GoldenClubRunVariant = (typeof GOLDEN_CLUB_RUN_VARIANTS)[number];

export const GOLDEN_CLUB_RUN_EFFORTS = [
  "easy_social",
  "steady",
  "workout",
  "varies",
] as const;

export type GoldenClubRunEffort = (typeof GOLDEN_CLUB_RUN_EFFORTS)[number];

export type GoldenWeekday =
  | "day_sun"
  | "day_mon"
  | "day_tue"
  | "day_wed"
  | "day_thu"
  | "day_fri"
  | "day_sat";

export type GoldenClubRunCommitment = {
  name: string;
  days: GoldenWeekday[];
  distanceKm: number;
  isProtected: boolean;
  effort: GoldenClubRunEffort;
};

/**
 * Request inputs and stored profiles both carry canonical `clubRuns` under
 * `schedule`. The profile adds `runningDays`, which remains a stored-profile
 * scheduling aid rather than a request-contract field.
 */
export type GoldenPlanProfile = Record<string, unknown> & {
  schedule: ProfessionalPlanInput["schedule"] & {
    runningDays: GoldenWeekday[];
    clubRuns: GoldenClubRunCommitment[];
  };
};

export type WeeklyVolumeAssertionOptions = {
  /** Inclusive lower weekly-distance bound, applied to every represented week. */
  minimumKm?: number;
  /** Inclusive upper weekly-distance bound, applied to every represented week. */
  maximumKm?: number;
  /** Inclusive ratio of the current week to the immediately prior week. */
  maximumWeekOverWeekIncreaseRatio?: number;
};

export type GoldenPlanInvariantThresholds = {
  minimumEasyDistanceShare: number;
  maximumLongRunDistanceShare: number;
  maximumAcuteChronicWorkloadRatio: number;
  /**
   * A known pre-plan weekly volume used to seed the four-week chronic-load
   * window. This makes ACWR assertions meaningful from plan week one.
   */
  acuteChronicBaselineKm: number;
  /** Calendar-day distance between adjacent hard-session dates (48h = 2). */
  minimumHardDaySeparationDays: number;
  weeklyVolume?: WeeklyVolumeAssertionOptions;
};

export const DEFAULT_GOLDEN_PLAN_INVARIANTS = {
  minimumEasyDistanceShare: 0.8,
  maximumLongRunDistanceShare: 0.3,
  maximumAcuteChronicWorkloadRatio: 1.3,
  minimumHardDaySeparationDays: 2,
} as const;

export type GoldenFixtureDimensions = {
  race: GoldenRaceKey;
  fitnessSource: GoldenFitnessSource;
  readiness: GoldenReadinessLevel;
  trainingDays: GoldenTrainingDays;
  planStartDate: string;
  raceDate: string;
  clubRunVariant: GoldenClubRunVariant;
};

export type GoldenPlanFixture = {
  /** Stable, deterministic identifier intended for test names and filters. */
  id: string;
  dimensions: GoldenFixtureDimensions;
  input: ProfessionalPlanInput;
  profile: GoldenPlanProfile;
  expectations: {
    readiness: GoldenReadinessLevel;
    currentVolumeKmPerWeek: number;
    currentRunsPerWeek: number;
    recentLongRunKm: number;
    invariants: GoldenPlanInvariantThresholds;
  };
};

export const GOLDEN_PLAN_EDGE_COVERAGE = [
  "no_race_date",
  "short_notice",
  "club_effort_matrix",
  "protected_long_run_collision",
  "protected_workout_zero_quality_taper",
  "protected_club_volume_above_deload_target",
] as const;

export type GoldenPlanEdgeCoverage = (typeof GOLDEN_PLAN_EDGE_COVERAGE)[number];

export const GOLDEN_SHORT_NOTICE_MAX_DAYS = 28;

export type GoldenRaceDateDimensions =
  | {
    raceDateMode: "none";
    raceDate: null;
    daysUntilRace: null;
  }
  | {
    raceDateMode: "short_notice" | "scheduled";
    raceDate: string;
    daysUntilRace: number;
  };

/**
 * Explicit edge dimensions are intentionally separate from
 * `GoldenFixtureDimensions`: a no-race-date fixture must model the absence of
 * a date without weakening the stable 64-case fixture API.
 */
export type GoldenPlanEdgeFixtureDimensions =
  & {
    race: GoldenRaceKey;
    fitnessSource: GoldenFitnessSource;
    readiness: GoldenReadinessLevel;
    trainingDays: GoldenTrainingDays;
    planStartDate: string;
    clubRunVariant: GoldenClubRunVariant;
    clubRunEffort: GoldenClubRunEffort;
    preferredLongRunDay: GoldenWeekday;
  }
  & GoldenRaceDateDimensions;

export type GoldenClubRunSemanticsExpectation = {
  /** Normal club-session type before any compatible long-run merge. */
  sessionType: "easyRun" | "tempoRun";
  targetZone: "easy" | "steady" | "tempo";
  isClubWorkout: boolean;
  countsTowardMaxStressDays: boolean;
};

export type GoldenPlanEdgeFixtureExpectations = {
  clubRun: GoldenClubRunSemanticsExpectation;
  /** Whether the generic 80/30/1.3 invariant suite is expected to apply. */
  invariantMode: "standard" | "protected_commitment_exception";
  longRunCollision?: {
    weekNumber: number;
    expectedMergedSessionType: "longRun";
    expectedDay: GoldenWeekday;
  };
  zeroQualityTaper?: {
    expectedPhase: "taperRace";
    /** Planner-controlled quality only; the protected club workout persists. */
    maximumRegularQualitySessions: 0;
  };
  protectedClubAboveDeloadTarget?: {
    expectedDeloadWeekNumber: number;
    protectedDistanceKm: number;
    /** Consumers compare this distance with brief.volumeCurve at runtime. */
    mustExceedBriefVolumeCurve: true;
  };
};

/**
 * Purpose-built edge scenarios for future builder/finalizer tests. They do
 * not carry generated-plan snapshots or expected coach copy; only canonical
 * inputs, stored-profile shape, and declarative constraint expectations.
 */
export type GoldenPlanEdgeFixture = {
  id: string;
  coverage: readonly GoldenPlanEdgeCoverage[];
  dimensions: GoldenPlanEdgeFixtureDimensions;
  input: ProfessionalPlanInput;
  profile: GoldenPlanProfile;
  expectations: GoldenPlanEdgeFixtureExpectations;
};

export type GoldenPlanSession = {
  id?: string;
  date: string;
  weekNumber: number;
  type: string;
  distanceKm?: number | null;
  warmUpMinutes?: number | null;
  coolDownMinutes?: number | null;
};

/** Minimal plan surface required by the reusable golden assertions. */
export type GoldenPlanLike = {
  sessions: readonly GoldenPlanSession[];
  totalWeeks?: number;
};

export type DistanceShare = {
  categoryKm: number;
  totalKm: number;
  share: number;
};

export type AcuteChronicWorkloadRatio = {
  weekNumber: number;
  acuteKm: number;
  chronicKm: number;
  ratio: number;
};

export type AcuteChronicWorkloadOptions = {
  chronicWindowWeeks?: number;
  /** Optional pre-plan weekly volume used to fill an incomplete history. */
  baselineWeeklyVolumeKm?: number;
};

export type AcuteChronicWorkloadAssertionOptions =
  & AcuteChronicWorkloadOptions
  & {
    maximumRatio?: number;
  };

export type GoldenPlanInvariantReport = {
  weeklyVolumesKm: ReadonlyMap<number, number>;
  hardTrainingDates: readonly string[];
  easyDistanceShare: DistanceShare;
  longRunDistanceShare: DistanceShare;
  acuteChronicWorkloadRatios: readonly AcuteChronicWorkloadRatio[];
};

export const EASY_SESSION_TYPES: ReadonlySet<string> = new Set([
  "easyRun",
  "recoveryRun",
  // Long runs are normally prescribed at aerobic/easy effort. They are
  // tracked separately by the long-run share assertion, but must still count
  // toward the 80% easy-volume policy rather than being treated as hard work.
  "longRun",
]);

export const HARD_SESSION_TYPES: ReadonlySet<string> = new Set([
  "progressionRun",
  "intervals",
  "hillRepeats",
  "fartlek",
  "tempoRun",
  "thresholdRun",
  "racePaceRun",
  "raceDay",
]);

const NON_RUNNING_SESSION_TYPES: ReadonlySet<string> = new Set([
  "crossTraining",
  "restDay",
]);

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const QUALITY_EASY_PACE_SEC_PER_KM = 420;

type AthleteMetrics = {
  weeklyVolumeKm: number;
  runsPerWeek: number;
  recentLongRunKm: number;
};

type RaceScenario = {
  distanceKm: number;
  preparationWeeks: number;
  targetPaceSecPerKm: number;
  readiness: Record<GoldenReadinessLevel, AthleteMetrics>;
};

const RACE_SCENARIOS: Record<GoldenRaceKey, RaceScenario> = {
  race_5k: {
    distanceKm: 5,
    preparationWeeks: 10,
    targetPaceSecPerKm: 294,
    readiness: {
      raceReady: { weeklyVolumeKm: 24, runsPerWeek: 4, recentLongRunKm: 8 },
      prepared: { weeklyVolumeKm: 13, runsPerWeek: 3, recentLongRunKm: 5 },
      developing: { weeklyVolumeKm: 7, runsPerWeek: 2, recentLongRunKm: 3 },
      underprepared: {
        weeklyVolumeKm: 3,
        runsPerWeek: 1,
        recentLongRunKm: 1.5,
      },
    },
  },
  race_10k: {
    distanceKm: 10,
    preparationWeeks: 12,
    targetPaceSecPerKm: 312,
    readiness: {
      raceReady: { weeklyVolumeKm: 34, runsPerWeek: 4, recentLongRunKm: 12 },
      prepared: { weeklyVolumeKm: 22, runsPerWeek: 3, recentLongRunKm: 8 },
      developing: { weeklyVolumeKm: 11, runsPerWeek: 2, recentLongRunKm: 4 },
      underprepared: { weeklyVolumeKm: 5, runsPerWeek: 1, recentLongRunKm: 2 },
    },
  },
  race_half_marathon: {
    distanceKm: 21.097,
    preparationWeeks: 16,
    targetPaceSecPerKm: 324,
    readiness: {
      raceReady: { weeklyVolumeKm: 45, runsPerWeek: 5, recentLongRunKm: 18 },
      prepared: { weeklyVolumeKm: 30, runsPerWeek: 4, recentLongRunKm: 13 },
      developing: {
        weeklyVolumeKm: 16,
        runsPerWeek: 2,
        recentLongRunKm: 6.5,
      },
      underprepared: { weeklyVolumeKm: 7, runsPerWeek: 1, recentLongRunKm: 3 },
    },
  },
  race_marathon: {
    distanceKm: 42.195,
    preparationWeeks: 20,
    targetPaceSecPerKm: 342,
    readiness: {
      raceReady: { weeklyVolumeKm: 66, runsPerWeek: 5, recentLongRunKm: 28 },
      prepared: { weeklyVolumeKm: 44, runsPerWeek: 4, recentLongRunKm: 22 },
      developing: { weeklyVolumeKm: 22, runsPerWeek: 2, recentLongRunKm: 10 },
      underprepared: { weeklyVolumeKm: 10, runsPerWeek: 1, recentLongRunKm: 4 },
    },
  },
};

const RUNNING_DAYS_IN_ORDER: GoldenWeekday[] = [
  "day_mon",
  "day_tue",
  "day_wed",
  "day_thu",
  "day_fri",
  "day_sat",
  "day_sun",
];

const LONG_RUN_DAY: GoldenWeekday = "day_sun";
const CLUB_RUN_DAY: GoldenWeekday = "day_tue";

/**
 * Builds the fixed 64-case matrix (4 races × 2 sources × 4 readiness levels ×
 * 2 date/club variants). Within every race/source slice, rotating the
 * readiness/date index exercises all training-day counts from three through
 * seven. The two variants in every race/source/readiness cell have different
 * dates and opposite club protection states.
 */
export function createGoldenPlanFixtures(): GoldenPlanFixture[] {
  const fixtures: GoldenPlanFixture[] = [];
  let fixtureOrdinal = 0;

  for (const [raceIndex, race] of GOLDEN_RACE_KEYS.entries()) {
    for (
      const [sourceIndex, fitnessSource] of GOLDEN_FITNESS_SOURCES.entries()
    ) {
      for (
        const [readinessIndex, readiness] of GOLDEN_READINESS_LEVELS.entries()
      ) {
        for (let dateVariant = 0; dateVariant < 2; dateVariant += 1) {
          const trainingDays = GOLDEN_TRAINING_DAYS[
            (raceIndex * 2 + sourceIndex * 3 + readinessIndex + dateVariant) %
            GOLDEN_TRAINING_DAYS.length
          ];
          const clubRunVariant: GoldenClubRunVariant = dateVariant === 0
            ? "protected"
            : "unprotected";
          const planStartDate = planStartDateFor(fixtureOrdinal);
          const scenario = RACE_SCENARIOS[race];
          const raceDate = addDays(
            planStartDate,
            scenario.preparationWeeks * 7,
          );

          fixtures.push(createGoldenPlanFixture({
            race,
            fitnessSource,
            readiness,
            trainingDays,
            clubRunVariant,
            planStartDate,
            raceDate,
            locale: fixtureOrdinal % 2 === 0 ? "en" : "es",
          }));
          fixtureOrdinal += 1;
        }
      }
    }
  }

  return fixtures;
}

/** The stable fixture matrix imported by future deterministic-builder tests. */
export const GOLDEN_PLAN_FIXTURES: readonly GoldenPlanFixture[] =
  createGoldenPlanFixtures();

/**
 * Builds a small, explicit edge collection without changing the stable
 * 64-case `GOLDEN_PLAN_FIXTURES` matrix. Every club effort appears once as a
 * protected commitment and once as an unprotected preference; selected matrix
 * members also cover race-date and load-management boundary conditions.
 */
export function createGoldenPlanEdgeFixtures(): GoldenPlanEdgeFixture[] {
  return [
    createGoldenPlanEdgeFixture({
      id: "edge-no-race-date-10k-manual-easy-social-unprotected",
      coverage: ["no_race_date", "club_effort_matrix"],
      race: "race_10k",
      fitnessSource: "manual",
      readiness: "prepared",
      trainingDays: 4,
      planStartDate: "2026-11-02",
      raceDate: null,
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Social",
        days: ["day_tue"],
        distanceKm: 6,
        isProtected: false,
        effort: "easy_social",
      },
      locale: "en",
      invariantMode: "standard",
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-short-notice-half-strava-steady-protected",
      coverage: ["short_notice", "club_effort_matrix"],
      race: "race_half_marathon",
      fitnessSource: "strava",
      readiness: "raceReady",
      trainingDays: 5,
      planStartDate: "2026-11-02",
      raceDate: "2026-11-30",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Steady",
        days: ["day_tue"],
        distanceKm: 8,
        isProtected: true,
        effort: "steady",
      },
      locale: "es",
      invariantMode: "standard",
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-protected-long-run-collision-5k-manual-easy-social",
      coverage: ["club_effort_matrix", "protected_long_run_collision"],
      race: "race_5k",
      fitnessSource: "manual",
      readiness: "raceReady",
      trainingDays: 3,
      planStartDate: "2026-11-02",
      raceDate: "2027-01-11",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Sunday Long Social",
        days: ["day_sun"],
        distanceKm: 5.5,
        isProtected: true,
        effort: "easy_social",
      },
      locale: "en",
      invariantMode: "standard",
      longRunCollision: {
        weekNumber: 1,
        expectedMergedSessionType: "longRun",
        expectedDay: "day_sun",
      },
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-scheduled-10k-strava-steady-unprotected",
      coverage: ["club_effort_matrix"],
      race: "race_10k",
      fitnessSource: "strava",
      readiness: "prepared",
      trainingDays: 4,
      planStartDate: "2026-11-09",
      raceDate: "2027-01-04",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Steady Preference",
        days: ["day_tue"],
        distanceKm: 6,
        isProtected: false,
        effort: "steady",
      },
      locale: "es",
      invariantMode: "standard",
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-protected-workout-zero-quality-taper-5k-manual",
      coverage: [
        "short_notice",
        "club_effort_matrix",
        "protected_workout_zero_quality_taper",
      ],
      race: "race_5k",
      fitnessSource: "manual",
      readiness: "underprepared",
      trainingDays: 3,
      planStartDate: "2026-12-07",
      raceDate: "2026-12-13",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Club Workout",
        days: ["day_tue"],
        distanceKm: 9,
        isProtected: true,
        effort: "workout",
      },
      locale: "en",
      invariantMode: "protected_commitment_exception",
      zeroQualityTaper: {
        expectedPhase: "taperRace",
        maximumRegularQualitySessions: 0,
      },
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-scheduled-marathon-strava-workout-unprotected",
      coverage: ["club_effort_matrix"],
      race: "race_marathon",
      fitnessSource: "strava",
      readiness: "prepared",
      trainingDays: 5,
      planStartDate: "2026-12-14",
      raceDate: "2027-03-08",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Club Workout Preference",
        days: ["day_tue"],
        distanceKm: 8,
        isProtected: false,
        effort: "workout",
      },
      locale: "es",
      invariantMode: "standard",
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-protected-varies-above-deload-half-manual",
      coverage: [
        "club_effort_matrix",
        "protected_club_volume_above_deload_target",
      ],
      race: "race_half_marathon",
      fitnessSource: "manual",
      readiness: "prepared",
      trainingDays: 4,
      planStartDate: "2026-11-02",
      raceDate: "2027-01-25",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Variable Commitment",
        days: ["day_tue"],
        distanceKm: 40,
        isProtected: true,
        effort: "varies",
      },
      locale: "en",
      invariantMode: "protected_commitment_exception",
      protectedClubAboveDeloadTarget: {
        expectedDeloadWeekNumber: 4,
        protectedDistanceKm: 40,
        mustExceedBriefVolumeCurve: true,
      },
    }),
    createGoldenPlanEdgeFixture({
      id: "edge-scheduled-5k-strava-varies-unprotected",
      coverage: ["club_effort_matrix"],
      race: "race_5k",
      fitnessSource: "strava",
      readiness: "developing",
      trainingDays: 3,
      planStartDate: "2026-11-09",
      raceDate: "2027-01-18",
      preferredLongRunDay: "day_sun",
      clubRun: {
        name: "Tuesday Variable Preference",
        days: ["day_tue"],
        distanceKm: 4,
        isProtected: false,
        effort: "varies",
      },
      locale: "es",
      invariantMode: "standard",
    }),
  ];
}

/** Separate edge API for deterministic builder and candidate-finalizer tests. */
export const GOLDEN_PLAN_EDGE_FIXTURES: readonly GoldenPlanEdgeFixture[] =
  createGoldenPlanEdgeFixtures();

/**
 * Returns total running distance by declared plan week. Cross-training and rest
 * sessions never count toward running volume. If `totalWeeks` is present, rest
 * weeks are represented with zero volume too.
 */
export function weeklyVolumeKmByWeek(
  plan: GoldenPlanLike,
): ReadonlyMap<number, number> {
  const volumes = new Map<number, number>();
  const totalWeeks = plan.totalWeeks;
  if (totalWeeks != null) {
    if (!Number.isInteger(totalWeeks) || totalWeeks < 1) {
      throw new Error(
        `totalWeeks must be a positive integer; received ${totalWeeks}.`,
      );
    }
    for (let weekNumber = 1; weekNumber <= totalWeeks; weekNumber += 1) {
      volumes.set(weekNumber, 0);
    }
  }

  for (const session of plan.sessions) {
    const weekNumber = session.weekNumber;
    if (!Number.isInteger(weekNumber) || weekNumber < 1) {
      throw new Error(
        `Session weekNumber must be a positive integer; received ${weekNumber}.`,
      );
    }

    const distanceKm = runningDistanceKm(session);
    volumes.set(weekNumber, (volumes.get(weekNumber) ?? 0) + distanceKm);
  }

  return new Map(
    [...volumes.entries()].sort(([left], [right]) => left - right),
  );
}

/**
 * Asserts optional weekly-volume bounds and return the computed values for
 * callers that also need to make fixture-specific assertions.
 */
export function assertWeeklyVolume(
  plan: GoldenPlanLike,
  options: WeeklyVolumeAssertionOptions = {},
): ReadonlyMap<number, number> {
  assertFiniteNonNegative(
    options.minimumKm,
    "minimum weekly volume",
  );
  assertFiniteNonNegative(
    options.maximumKm,
    "maximum weekly volume",
  );
  if (
    options.minimumKm != null &&
    options.maximumKm != null &&
    options.minimumKm > options.maximumKm
  ) {
    throw new Error(
      "minimum weekly volume cannot exceed maximum weekly volume.",
    );
  }
  assertFinitePositive(
    options.maximumWeekOverWeekIncreaseRatio,
    "maximum week-over-week increase ratio",
  );

  const volumes = weeklyVolumeKmByWeek(plan);
  if (volumes.size === 0) {
    throw new Error(
      "Weekly volume requires at least one represented plan week.",
    );
  }

  let previous: { weekNumber: number; volumeKm: number } | null = null;
  for (const [weekNumber, volumeKm] of volumes) {
    if (options.minimumKm != null && volumeKm < options.minimumKm) {
      throw new Error(
        `Weekly volume for week ${weekNumber} is ${volumeKm} km; expected at least ${options.minimumKm} km.`,
      );
    }
    if (options.maximumKm != null && volumeKm > options.maximumKm) {
      throw new Error(
        `Weekly volume for week ${weekNumber} is ${volumeKm} km; expected at most ${options.maximumKm} km.`,
      );
    }
    if (
      previous != null &&
      options.maximumWeekOverWeekIncreaseRatio != null &&
      previous.volumeKm > 0
    ) {
      const increaseRatio = volumeKm / previous.volumeKm;
      if (increaseRatio > options.maximumWeekOverWeekIncreaseRatio) {
        throw new Error(
          `Weekly volume increased from ${previous.volumeKm} km in week ${previous.weekNumber} to ${volumeKm} km in week ${weekNumber} (${
            increaseRatio.toFixed(3)
          }×); expected no more than ${options.maximumWeekOverWeekIncreaseRatio}×.`,
        );
      }
    }
    previous = { weekNumber, volumeKm };
  }

  return volumes;
}

/** Returns the unique calendar dates containing a hard running session. */
export function hardTrainingDates(plan: GoldenPlanLike): readonly string[] {
  const dates = new Set<string>();
  for (const session of plan.sessions) {
    if (!HARD_SESSION_TYPES.has(session.type)) continue;
    dates.add(normalizeCalendarDate(session.date));
  }
  return [...dates].sort();
}

/**
 * Requires successive hard training dates to be separated by at least the
 * requested number of calendar days. A value of two permits Tuesday/Thursday
 * quality sessions and rejects consecutive-day quality work.
 */
export function assertHardDaySpacing(
  plan: GoldenPlanLike,
  minimumSeparationDays: number = DEFAULT_GOLDEN_PLAN_INVARIANTS
    .minimumHardDaySeparationDays,
): readonly string[] {
  assertFiniteNonNegative(
    minimumSeparationDays,
    "minimum hard-day separation",
  );
  const dates = hardTrainingDates(plan);
  for (let index = 1; index < dates.length; index += 1) {
    const prior = dates[index - 1];
    const current = dates[index];
    const separationDays = daysBetween(prior, current);
    if (separationDays < minimumSeparationDays) {
      throw new Error(
        `Hard-day spacing violation: ${prior} and ${current} are ${separationDays} calendar day(s) apart; expected at least ${minimumSeparationDays}.`,
      );
    }
  }
  return dates;
}

/** Calculates easy-running distance as a share of total running distance. */
export function easyDistanceShare(plan: GoldenPlanLike): DistanceShare {
  let easyKm = 0;
  let totalKm = 0;
  for (const session of plan.sessions) {
    const distanceKm = runningDistanceKm(session);
    totalKm += distanceKm;
    if (EASY_SESSION_TYPES.has(session.type)) {
      easyKm += distanceKm;
      continue;
    }
    if (!HARD_SESSION_TYPES.has(session.type)) continue;
    easyKm += Math.max(0, distanceKm - qualityWorkDistanceKm(session));
  }

  return {
    categoryKm: easyKm,
    totalKm,
    share: totalKm === 0 ? 0 : easyKm / totalKm,
  };
}

export function assertEasyDistanceShare(
  plan: GoldenPlanLike,
  minimumShare: number = DEFAULT_GOLDEN_PLAN_INVARIANTS
    .minimumEasyDistanceShare,
): DistanceShare {
  assertShare(minimumShare, "minimum easy distance share");
  const result = easyDistanceShare(plan);
  if (result.share < minimumShare) {
    throw new Error(
      `Easy distance share is ${
        (result.share * 100).toFixed(1)
      }%; expected at least ${(minimumShare * 100).toFixed(1)}%.`,
    );
  }
  return result;
}

/** Calculates long-run distance as a share of total running distance. */
export function longRunDistanceShare(plan: GoldenPlanLike): DistanceShare {
  return distanceShareFor(plan, (session) => session.type === "longRun");
}

export function assertLongRunDistanceShare(
  plan: GoldenPlanLike,
  maximumShare: number = DEFAULT_GOLDEN_PLAN_INVARIANTS
    .maximumLongRunDistanceShare,
): DistanceShare {
  assertShare(maximumShare, "maximum long-run distance share");
  const result = longRunDistanceShare(plan);
  if (result.share > maximumShare) {
    throw new Error(
      `Long-run distance share is ${
        (result.share * 100).toFixed(1)
      }%; expected at most ${(maximumShare * 100).toFixed(1)}%.`,
    );
  }
  return result;
}

/**
 * Calculates acute/chronic workload ratios using each week's running volume as
 * acute load and a trailing four-week mean as chronic load. A supplied
 * baseline seeds early plan weeks with known pre-plan training load.
 */
export function acuteChronicWorkloadRatios(
  plan: GoldenPlanLike,
  options: AcuteChronicWorkloadOptions = {},
): readonly AcuteChronicWorkloadRatio[] {
  const chronicWindowWeeks = options.chronicWindowWeeks ?? 4;
  if (!Number.isInteger(chronicWindowWeeks) || chronicWindowWeeks < 1) {
    throw new Error(
      `chronicWindowWeeks must be a positive integer; received ${chronicWindowWeeks}.`,
    );
  }
  assertFinitePositive(
    options.baselineWeeklyVolumeKm,
    "ACWR baseline weekly volume",
  );

  const volumes = weeklyVolumeKmByWeek(plan);
  const historicalVolumes = options.baselineWeeklyVolumeKm == null
    ? []
    : Array<number>(chronicWindowWeeks).fill(options.baselineWeeklyVolumeKm);
  const ratios: AcuteChronicWorkloadRatio[] = [];

  for (const [weekNumber, acuteKm] of volumes) {
    if (historicalVolumes.length >= chronicWindowWeeks) {
      const chronicKm = historicalVolumes.reduce(
        (sum, volumeKm) => sum + volumeKm,
        0,
      ) / chronicWindowWeeks;
      ratios.push({
        weekNumber,
        acuteKm,
        chronicKm,
        ratio: chronicKm === 0
          ? (acuteKm === 0 ? 0 : Infinity)
          : acuteKm / chronicKm,
      });
    }
    historicalVolumes.push(acuteKm);
    if (historicalVolumes.length > chronicWindowWeeks) {
      historicalVolumes.shift();
    }
  }

  return ratios;
}

export function assertAcuteChronicWorkloadRatio(
  plan: GoldenPlanLike,
  options: AcuteChronicWorkloadAssertionOptions = {},
): readonly AcuteChronicWorkloadRatio[] {
  const maximumRatio = options.maximumRatio ??
    DEFAULT_GOLDEN_PLAN_INVARIANTS.maximumAcuteChronicWorkloadRatio;
  assertFinitePositive(maximumRatio, "maximum ACWR");
  const ratios = acuteChronicWorkloadRatios(plan, options);
  if (ratios.length === 0) {
    throw new Error(
      "ACWR requires a baseline weekly volume or at least one complete chronic-load window.",
    );
  }
  for (const result of ratios) {
    if (result.ratio > maximumRatio) {
      throw new Error(
        `ACWR for week ${result.weekNumber} is ${
          formatRatio(result.ratio)
        } (acute ${result.acuteKm} km, chronic ${
          result.chronicKm.toFixed(2)
        } km); expected at most ${maximumRatio}.`,
      );
    }
  }
  return ratios;
}

/** Runs the standard invariant suite used by future deterministic-builder tests. */
export function assertGoldenPlanInvariants(
  plan: GoldenPlanLike,
  thresholds: GoldenPlanInvariantThresholds,
): GoldenPlanInvariantReport {
  const weeklyVolumesKm = assertWeeklyVolume(plan, thresholds.weeklyVolume);
  const hardDates = assertHardDaySpacing(
    plan,
    thresholds.minimumHardDaySeparationDays,
  );
  const easyShare = assertEasyDistanceShare(
    plan,
    thresholds.minimumEasyDistanceShare,
  );
  const longRunShare = assertLongRunDistanceShare(
    plan,
    thresholds.maximumLongRunDistanceShare,
  );
  const acwr = assertAcuteChronicWorkloadRatio(plan, {
    maximumRatio: thresholds.maximumAcuteChronicWorkloadRatio,
    baselineWeeklyVolumeKm: thresholds.acuteChronicBaselineKm,
  });

  return {
    weeklyVolumesKm,
    hardTrainingDates: hardDates,
    easyDistanceShare: easyShare,
    longRunDistanceShare: longRunShare,
    acuteChronicWorkloadRatios: acwr,
  };
}

type GoldenPlanEdgeFixtureOptions = {
  id: string;
  coverage: GoldenPlanEdgeCoverage[];
  race: GoldenRaceKey;
  fitnessSource: GoldenFitnessSource;
  readiness: GoldenReadinessLevel;
  trainingDays: GoldenTrainingDays;
  planStartDate: string;
  raceDate: string | null;
  preferredLongRunDay: GoldenWeekday;
  clubRun: GoldenClubRunCommitment;
  locale: "en" | "es";
  invariantMode: GoldenPlanEdgeFixtureExpectations["invariantMode"];
  longRunCollision?: GoldenPlanEdgeFixtureExpectations["longRunCollision"];
  zeroQualityTaper?: GoldenPlanEdgeFixtureExpectations["zeroQualityTaper"];
  protectedClubAboveDeloadTarget?:
    GoldenPlanEdgeFixtureExpectations["protectedClubAboveDeloadTarget"];
};

function createGoldenPlanEdgeFixture(
  options: GoldenPlanEdgeFixtureOptions,
): GoldenPlanEdgeFixture {
  const fallbackRaceDate = addDays(
    options.planStartDate,
    RACE_SCENARIOS[options.race].preparationWeeks * 7,
  );
  const base = createGoldenPlanFixture({
    race: options.race,
    fitnessSource: options.fitnessSource,
    readiness: options.readiness,
    trainingDays: options.trainingDays,
    clubRunVariant: options.clubRun.isProtected ? "protected" : "unprotected",
    planStartDate: options.planStartDate,
    raceDate: options.raceDate ?? fallbackRaceDate,
    locale: options.locale,
  });
  const input = structuredClone(base.input);
  const profile = structuredClone(base.profile);
  const requestClubRun = cloneGoldenClubRun(options.clubRun);
  const profileClubRun = cloneGoldenClubRun(options.clubRun);

  input.goal = options.raceDate == null
    ? { race: options.race, hasRaceDate: false }
    : {
      ...input.goal,
      hasRaceDate: true,
      raceDate: options.raceDate,
    };
  input.schedule = {
    ...input.schedule,
    longRunDay: options.preferredLongRunDay,
    clubRuns: [requestClubRun],
  };
  profile.goal = { ...input.goal };
  profile.schedule = {
    ...input.schedule,
    runningDays: runningDaysFor(options.trainingDays),
    clubRuns: [profileClubRun],
  };

  const dateDimensions: GoldenRaceDateDimensions = options.raceDate == null
    ? {
      raceDateMode: "none",
      raceDate: null,
      daysUntilRace: null,
    }
    : raceDateDimensionsFor(options.planStartDate, options.raceDate);

  return {
    id: options.id,
    coverage: [...options.coverage],
    dimensions: {
      race: options.race,
      fitnessSource: options.fitnessSource,
      readiness: options.readiness,
      trainingDays: options.trainingDays,
      planStartDate: options.planStartDate,
      clubRunVariant: options.clubRun.isProtected ? "protected" : "unprotected",
      clubRunEffort: options.clubRun.effort,
      preferredLongRunDay: options.preferredLongRunDay,
      ...dateDimensions,
    },
    input,
    profile,
    expectations: {
      clubRun: clubRunSemanticsExpectationFor(options.clubRun.effort),
      invariantMode: options.invariantMode,
      ...(options.longRunCollision == null ? {} : {
        longRunCollision: { ...options.longRunCollision },
      }),
      ...(options.zeroQualityTaper == null ? {} : {
        zeroQualityTaper: { ...options.zeroQualityTaper },
      }),
      ...(options.protectedClubAboveDeloadTarget == null ? {} : {
        protectedClubAboveDeloadTarget: {
          ...options.protectedClubAboveDeloadTarget,
        },
      }),
    },
  };
}

function cloneGoldenClubRun(
  clubRun: GoldenClubRunCommitment,
): GoldenClubRunCommitment {
  return {
    ...clubRun,
    days: [...clubRun.days],
  };
}

function raceDateDimensionsFor(
  planStartDate: string,
  raceDate: string,
): GoldenRaceDateDimensions {
  const daysUntilRace = daysBetween(planStartDate, raceDate);
  if (daysUntilRace < 1) {
    throw new Error(
      `Edge fixture raceDate must follow planStartDate; received ${planStartDate} and ${raceDate}.`,
    );
  }
  return {
    raceDateMode: daysUntilRace <= GOLDEN_SHORT_NOTICE_MAX_DAYS
      ? "short_notice"
      : "scheduled",
    raceDate,
    daysUntilRace,
  };
}

function clubRunSemanticsExpectationFor(
  effort: GoldenClubRunEffort,
): GoldenClubRunSemanticsExpectation {
  switch (effort) {
    case "easy_social":
      return {
        sessionType: "easyRun",
        targetZone: "easy",
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      };
    case "steady":
      // `varies` intentionally follows steady semantics rather than easy.
    case "varies":
      return {
        sessionType: "easyRun",
        targetZone: "steady",
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      };
    case "workout":
      return {
        sessionType: "tempoRun",
        targetZone: "tempo",
        isClubWorkout: true,
        countsTowardMaxStressDays: true,
      };
  }
}

function createGoldenPlanFixture(options: {
  race: GoldenRaceKey;
  fitnessSource: GoldenFitnessSource;
  readiness: GoldenReadinessLevel;
  trainingDays: GoldenTrainingDays;
  clubRunVariant: GoldenClubRunVariant;
  planStartDate: string;
  raceDate: string;
  locale: "en" | "es";
}): GoldenPlanFixture {
  const scenario = RACE_SCENARIOS[options.race];
  const metrics = scenario.readiness[options.readiness];
  const runningDays = runningDaysFor(options.trainingDays);
  const clubRun: GoldenClubRunCommitment = {
    name: "Synthetic Club Run",
    days: [CLUB_RUN_DAY],
    distanceKm: Math.min(10, Math.max(3, round1(metrics.weeklyVolumeKm * 0.2))),
    isProtected: options.clubRunVariant === "protected",
    effort: options.clubRunVariant === "protected" ? "steady" : "easy_social",
  };
  const acceptedRaceTarget = raceTargetFor(scenario);
  const schedule = {
    trainingDays: options.trainingDays,
    longRunDay: LONG_RUN_DAY,
    weekdayTime: "time_60_min" as const,
    weekendTime: "time_2_plus_hours" as const,
    clubRuns: [cloneGoldenClubRun(clubRun)],
    preferredTimeOfDay: "time_of_day_morning" as const,
    planStartDate: options.planStartDate,
  };
  const sharedInput = {
    goal: {
      race: options.race,
      hasRaceDate: true,
      raceDate: options.raceDate,
    },
    acceptedRaceTarget,
    schedule,
    health: {
      painLevel: "pain_no" as const,
      injuryHistory: "injury_no" as const,
      hasHealthConditions: "no" as const,
    },
    strengthPreferences: {
      lifts: false,
      categories: [],
      preferredDays: [],
    },
    planIntensity: "balanced" as const,
    unitPreference: "metric",
    locale: options.locale,
    raceCourseTerrain: "rolling" as const,
  };

  const input: ProfessionalPlanInput = options.fitnessSource === "manual"
    ? {
      ...sharedInput,
      fitnessSource: "manual",
      manualFitness: manualFitnessFor(options.readiness, metrics),
    }
    : {
      ...sharedInput,
      fitnessSource: "strava",
      stravaCoachingProfile: stravaProfileFor({
        scenario,
        metrics,
        readiness: options.readiness,
        planStartDate: options.planStartDate,
      }),
    };

  const profile: GoldenPlanProfile = {
    goal: input.goal,
    schedule: {
      ...input.schedule,
      runningDays,
      clubRuns: [cloneGoldenClubRun(clubRun)],
    },
    health: input.health,
    strengthPreferences: input.strengthPreferences,
    planIntensity: input.planIntensity,
    acceptedRaceTarget: input.acceptedRaceTarget,
    unitPreference: input.unitPreference,
    locale: input.locale,
    raceCourseTerrain: input.raceCourseTerrain,
    fitnessSource: input.fitnessSource,
    currentWeekNumber: 1,
  };
  if (input.fitnessSource === "manual") {
    profile.manualFitness = input.manualFitness;
    profile.fitness = {
      fitnessSource: "manual",
      ...input.manualFitness,
    };
  } else {
    profile.stravaCoachingProfile = input.stravaCoachingProfile;
    profile.fitness = {
      fitnessSource: "strava",
      stravaCoachingProfile: input.stravaCoachingProfile,
    };
  }

  const dimensions: GoldenFixtureDimensions = {
    race: options.race,
    fitnessSource: options.fitnessSource,
    readiness: options.readiness,
    trainingDays: options.trainingDays,
    planStartDate: options.planStartDate,
    raceDate: options.raceDate,
    clubRunVariant: options.clubRunVariant,
  };
  const id = [
    options.race.replace("race_", ""),
    options.fitnessSource,
    options.readiness,
    `${options.trainingDays}d`,
    options.clubRunVariant,
    options.planStartDate.replaceAll("-", ""),
  ].join("-");

  return {
    id,
    dimensions,
    input,
    profile,
    expectations: {
      readiness: options.readiness,
      currentVolumeKmPerWeek: metrics.weeklyVolumeKm,
      currentRunsPerWeek: metrics.runsPerWeek,
      recentLongRunKm: metrics.recentLongRunKm,
      invariants: {
        ...DEFAULT_GOLDEN_PLAN_INVARIANTS,
        maximumLongRunDistanceShare: options.race === "race_marathon"
          ? 0.35
          : DEFAULT_GOLDEN_PLAN_INVARIANTS.maximumLongRunDistanceShare,
        acuteChronicBaselineKm: metrics.weeklyVolumeKm,
      },
    },
  };
}

function manualFitnessFor(
  readiness: GoldenReadinessLevel,
  metrics: AthleteMetrics,
): NonNullable<ProfessionalPlanInput["manualFitness"]> {
  return {
    experience: readiness === "raceReady"
      ? "experience_experienced"
      : readiness === "prepared"
      ? "experience_intermediate"
      : "experience_beginner",
    weeklyVolume: weeklyVolumeBucketFor(metrics.weeklyVolumeKm),
    longestRun: longestRunBucketFor(metrics.recentLongRunKm),
    canCompleteGoalDistance: readiness === "underprepared" ? "no" : "not_sure",
    raceDistanceBefore: readiness === "raceReady"
      ? "race_distance_4_plus"
      : readiness === "prepared"
      ? "race_distance_2_to_3"
      : "race_distance_never",
    benchmark: "benchmark_skip",
  };
}

function stravaProfileFor(options: {
  scenario: RaceScenario;
  metrics: AthleteMetrics;
  readiness: GoldenReadinessLevel;
  planStartDate: string;
}): NonNullable<ProfessionalPlanInput["stravaCoachingProfile"]> {
  const date = `${options.planStartDate}T12:00:00.000Z`;
  const confidence = options.readiness === "raceReady" ||
      options.readiness === "prepared"
    ? "high" as const
    : options.readiness === "developing"
    ? "medium" as const
    : "limited" as const;
  const targetSeconds = Math.round(
    options.scenario.distanceKm * options.scenario.targetPaceSecPerKm,
  );

  return {
    dataConfidence: confidence,
    hasUsableRunHistory: true,
    terrain: "rolling",
    provenance: {
      source: "synthetic_fixture",
      syncedAt: date,
      dataWindow: "56d",
      dataFromDate: addDays(options.planStartDate, -56),
      dataThroughDate: options.planStartDate,
      activityCount: 48,
      runActivityCount: 36,
      confidence,
    },
    trainingBase: [
      evidencePoint(
        "training_base_weekly_km",
        options.metrics.weeklyVolumeKm,
        "km_per_week",
        date,
      ),
      evidencePoint(
        "training_base_runs_per_week",
        options.metrics.runsPerWeek,
        "runs_per_week",
        date,
      ),
    ],
    endurance: [
      evidencePoint(
        "endurance_long_run_km",
        options.metrics.recentLongRunKm,
        "km",
        date,
      ),
    ],
    speedMarkers: [
      evidencePoint(
        "speed_marker_pace_sec_per_km",
        options.scenario.targetPaceSecPerKm,
        "sec_per_km",
        date,
      ),
    ],
    currentBase: [
      evidencePoint(
        "current_base_median_weekly_km",
        options.metrics.weeklyVolumeKm,
        "km_per_week",
        date,
      ),
      evidencePoint(
        "current_base_typical_long_run_km",
        options.metrics.recentLongRunKm,
        "km",
        date,
      ),
    ],
    recentState: [
      evidencePoint("recent_state_days_since_last_run", 1, "days", date),
    ],
    experience: [
      evidencePoint(
        "experience_historic_long_run_ceiling_km",
        round1(options.metrics.recentLongRunKm * 1.1),
        "km",
        date,
      ),
    ],
    hasPaceEvidence: true,
    recoveryGuardrails: [],
    raceTargets: [{
      distanceKm: options.scenario.distanceKm,
      primaryTimeSec: targetSeconds,
      stretchTimeSec: Math.max(1, Math.round(targetSeconds * 0.97)),
      confidence,
      evidence: [],
    }],
    paceZones: {},
  };
}

function raceTargetFor(scenario: RaceScenario) {
  const primaryTimeMs = Math.round(
    scenario.distanceKm * scenario.targetPaceSecPerKm * 1000,
  );
  return {
    distanceKm: scenario.distanceKm,
    primaryTimeMs,
    stretchTimeMs: Math.max(1, Math.round(primaryTimeMs * 0.97)),
    confidence: "medium" as const,
    evidence: [],
  };
}

function evidencePoint(
  metric: string,
  value: number,
  unit: string,
  date: string,
) {
  return { metric, value, unit, date };
}

function runningDaysFor(trainingDays: GoldenTrainingDays): GoldenWeekday[] {
  const selected = RUNNING_DAYS_IN_ORDER.slice(0, trainingDays - 1);
  if (!selected.includes(CLUB_RUN_DAY)) {
    selected[0] = CLUB_RUN_DAY;
  }
  if (!selected.includes(LONG_RUN_DAY)) {
    selected.push(LONG_RUN_DAY);
  }
  return [...new Set(selected)];
}

function weeklyVolumeBucketFor(
  weeklyVolumeKm: number,
): NonNullable<ProfessionalPlanInput["manualFitness"]>["weeklyVolume"] {
  if (weeklyVolumeKm <= 3) return "weekly_volume_0";
  if (weeklyVolumeKm <= 10) return "weekly_volume_1";
  if (weeklyVolumeKm <= 16) return "weekly_volume_2";
  if (weeklyVolumeKm <= 24) return "weekly_volume_3";
  if (weeklyVolumeKm <= 34) return "weekly_volume_4";
  if (weeklyVolumeKm <= 48) return "weekly_volume_5";
  return "weekly_volume_6";
}

function longestRunBucketFor(
  longestRunKm: number,
): NonNullable<ProfessionalPlanInput["manualFitness"]>["longestRun"] {
  if (longestRunKm <= 1.5) return "longest_run_0";
  if (longestRunKm <= 4) return "longest_run_1";
  if (longestRunKm <= 8) return "longest_run_2";
  if (longestRunKm <= 12) return "longest_run_3";
  if (longestRunKm <= 16) return "longest_run_4";
  if (longestRunKm <= 21) return "longest_run_5";
  return "longest_run_6";
}

function planStartDateFor(fixtureOrdinal: number): string {
  const weekdayOffset = [0, 2, 4, 6][fixtureOrdinal % 4];
  return addDays("2026-09-07", fixtureOrdinal * 7 + weekdayOffset);
}

function addDays(date: string, days: number): string {
  const parsed = parseCalendarDate(date);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function distanceShareFor(
  plan: GoldenPlanLike,
  includesCategory: (session: GoldenPlanSession) => boolean,
): DistanceShare {
  let categoryKm = 0;
  let totalKm = 0;
  for (const session of plan.sessions) {
    const distanceKm = runningDistanceKm(session);
    totalKm += distanceKm;
    if (includesCategory(session)) categoryKm += distanceKm;
  }
  if (totalKm <= 0) {
    throw new Error(
      "Distance-share assertions require positive running distance.",
    );
  }
  return { categoryKm, totalKm, share: categoryKm / totalKm };
}

function qualityWorkDistanceKm(session: GoldenPlanSession): number {
  const distanceKm = runningDistanceKm(session);
  if (
    session.warmUpMinutes == null ||
    session.coolDownMinutes == null
  ) {
    return distanceKm;
  }
  const warmCoolKm = (session.warmUpMinutes + session.coolDownMinutes) * 60 /
    QUALITY_EASY_PACE_SEC_PER_KM;
  return Math.max(0, distanceKm - warmCoolKm);
}

function runningDistanceKm(session: GoldenPlanSession): number {
  const distanceKm = session.distanceKm ?? 0;
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    throw new Error(
      `Session distanceKm must be a finite non-negative number; received ${distanceKm}.`,
    );
  }
  return NON_RUNNING_SESSION_TYPES.has(session.type) ? 0 : distanceKm;
}

function normalizeCalendarDate(value: string): string {
  return parseCalendarDate(value.slice(0, 10)).toISOString().slice(0, 10);
}

function parseCalendarDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match == null) {
    throw new Error(`Expected a YYYY-MM-DD session date; received ${value}.`);
  }
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error(`Expected a calendar date; received ${value}.`);
  }
  return parsed;
}

function daysBetween(left: string, right: string): number {
  return Math.round(
    (parseCalendarDate(right).getTime() - parseCalendarDate(left).getTime()) /
      MS_PER_DAY,
  );
}

function assertFiniteNonNegative(
  value: number | undefined,
  label: string,
): void {
  if (value != null && (!Number.isFinite(value) || value < 0)) {
    throw new Error(
      `${label} must be a finite non-negative number; received ${value}.`,
    );
  }
}

function assertFinitePositive(
  value: number | undefined,
  label: string,
): void {
  if (value != null && (!Number.isFinite(value) || value <= 0)) {
    throw new Error(
      `${label} must be a finite positive number; received ${value}.`,
    );
  }
}

function assertShare(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${label} must be between 0 and 1; received ${value}.`);
  }
}

function formatRatio(value: number): string {
  return Number.isFinite(value) ? value.toFixed(3) : "Infinity";
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
