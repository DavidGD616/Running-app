import type { GeneratePlanRequest, ProfessionalPlanInput } from "../schema.ts";
import type {
  GoldenPlanProfile,
  GoldenWeekday,
} from "../fixtures/golden-plan-fixtures.ts";

const PLAN_START_DATE = "2026-08-17";
const TRAINING_DAYS = [3, 4, 5] as const;

type ScenarioRaceKey = ProfessionalPlanInput["goal"]["race"];
type ScenarioTrainingDays = (typeof TRAINING_DAYS)[number];

type ScenarioDefinition = {
  race: Exclude<ScenarioRaceKey, "race_other">;
  raceType: "fiveK" | "tenK" | "halfMarathon" | "marathon";
  planLengthWeeks: number;
  distanceKm: number;
  targetTimeSec: number;
  baseVolumesKm: readonly number[];
};

export type ScenarioFixture = {
  id: string;
  dimensions: {
    race: ScenarioDefinition["race"];
    raceType: ScenarioDefinition["raceType"];
    planLengthWeeks: number;
    currentBaseKmPerWeek: number;
    trainingDays: ScenarioTrainingDays;
    planStartDate: string;
    raceDate: string;
  };
  request: GeneratePlanRequest & {
    professionalPlanInput: ProfessionalPlanInput;
  };
  profile: GoldenPlanProfile;
};

const SCENARIO_DEFINITIONS: readonly ScenarioDefinition[] = [
  {
    race: "race_marathon",
    raceType: "marathon",
    planLengthWeeks: 18,
    distanceKm: 42.195,
    targetTimeSec: 15_000,
    baseVolumesKm: [50, 35, 20],
  },
  {
    race: "race_half_marathon",
    raceType: "halfMarathon",
    planLengthWeeks: 14,
    distanceKm: 21.097,
    targetTimeSec: 7_200,
    baseVolumesKm: [30],
  },
  {
    race: "race_10k",
    raceType: "tenK",
    planLengthWeeks: 10,
    distanceKm: 10,
    targetTimeSec: 3_300,
    baseVolumesKm: [25],
  },
  {
    race: "race_5k",
    raceType: "fiveK",
    planLengthWeeks: 8,
    distanceKm: 5,
    targetTimeSec: 1_500,
    baseVolumesKm: [16],
  },
];

const RUNNING_DAYS_IN_ORDER: readonly GoldenWeekday[] = [
  "day_mon",
  "day_tue",
  "day_wed",
  "day_thu",
  "day_fri",
  "day_sat",
  "day_sun",
];

/** Builds the fixed race and training-day characterization matrix. */
function createScenarioFixtures(): ScenarioFixture[] {
  const fixtures: ScenarioFixture[] = [];

  for (const definition of SCENARIO_DEFINITIONS) {
    for (const currentBaseKmPerWeek of definition.baseVolumesKm) {
      for (const trainingDays of TRAINING_DAYS) {
        fixtures.push(
          createScenarioFixture({
            definition,
            currentBaseKmPerWeek,
            trainingDays,
          }),
        );
      }
    }
  }

  return fixtures;
}

function createScenarioFixture({
  definition,
  currentBaseKmPerWeek,
  trainingDays,
}: {
  definition: ScenarioDefinition;
  currentBaseKmPerWeek: number;
  trainingDays: ScenarioTrainingDays;
}): ScenarioFixture {
  const raceDate = addDays(
    PLAN_START_DATE,
    definition.planLengthWeeks * 7 - 1,
  );
  const input = professionalPlanInputFor({
    definition,
    currentBaseKmPerWeek,
    trainingDays,
    raceDate,
  });
  const profile = profileFor({ input, trainingDays });
  const id = `${
    definition.race.replace("race_", "")
  }-${currentBaseKmPerWeek}km-${trainingDays}d`;

  return {
    id,
    dimensions: {
      race: definition.race,
      raceType: definition.raceType,
      planLengthWeeks: definition.planLengthWeeks,
      currentBaseKmPerWeek,
      trainingDays,
      planStartDate: PLAN_START_DATE,
      raceDate,
    },
    request: {
      requestedBy: "scenario_fixture",
      locale: "en",
      professionalPlanInput: input,
    },
    profile,
  };
}

function professionalPlanInputFor({
  definition,
  currentBaseKmPerWeek,
  trainingDays,
  raceDate,
}: {
  definition: ScenarioDefinition;
  currentBaseKmPerWeek: number;
  trainingDays: ScenarioTrainingDays;
  raceDate: string;
}): ProfessionalPlanInput {
  const targetTimeMs = definition.targetTimeSec * 1_000;
  const stravaCoachingProfile = stravaCoachingProfileFor({
    definition,
    currentBaseKmPerWeek,
    trainingDays,
  });

  return {
    goal: {
      race: definition.race,
      hasRaceDate: true,
      raceDate,
    },
    fitnessSource: "strava",
    stravaCoachingProfile,
    acceptedRaceTarget: {
      distanceKm: definition.distanceKm,
      primaryTimeMs: targetTimeMs,
      stretchTimeMs: Math.round(targetTimeMs * 0.97),
      confidence: "medium",
      evidence: [],
    },
    schedule: {
      trainingDays,
      longRunDay: "day_sun",
      weekdayTime: "time_60_min",
      weekendTime: "time_2_plus_hours",
      clubRuns: [],
      preferredTimeOfDay: "time_of_day_morning",
      planStartDate: PLAN_START_DATE,
    },
    health: {
      painLevel: "pain_no",
      injuryHistory: "injury_no",
      hasHealthConditions: "no",
    },
    strengthPreferences: {
      lifts: false,
      categories: [],
      preferredDays: [],
    },
    planIntensity: "balanced",
    unitPreference: "metric",
    locale: "en",
    raceCourseTerrain: "flat",
  };
}

function stravaCoachingProfileFor({
  definition,
  currentBaseKmPerWeek,
  trainingDays,
}: {
  definition: ScenarioDefinition;
  currentBaseKmPerWeek: number;
  trainingDays: ScenarioTrainingDays;
}): NonNullable<ProfessionalPlanInput["stravaCoachingProfile"]> {
  const evidenceDate = `${PLAN_START_DATE}T00:00:00.000Z`;
  const targetTimeSec = definition.targetTimeSec;

  return {
    dataConfidence: "high",
    hasUsableRunHistory: true,
    trainingBase: [],
    endurance: [],
    speedMarkers: [],
    currentBase: [
      {
        metric: "current_base_median_weekly_km",
        date: evidenceDate,
        value: currentBaseKmPerWeek,
        unit: "km_per_week",
      },
      {
        metric: "current_base_median_runs_per_week",
        date: evidenceDate,
        value: trainingDays,
        unit: "runs_per_week",
      },
      {
        metric: "current_base_typical_long_run_km",
        date: evidenceDate,
        value: longRunKmFor(definition.raceType, currentBaseKmPerWeek),
        unit: "km",
      },
    ],
    recentState: [],
    experience: [],
    hasPaceEvidence: true,
    recoveryGuardrails: [],
    raceTargets: [{
      distanceKm: definition.distanceKm,
      primaryTimeSec: targetTimeSec,
      confidence: "medium",
      evidence: [],
    }],
    paceZones: {},
  };
}

function profileFor({
  input,
  trainingDays,
}: {
  input: ProfessionalPlanInput;
  trainingDays: ScenarioTrainingDays;
}): GoldenPlanProfile {
  const stravaCoachingProfile = input.stravaCoachingProfile;
  return {
    goal: input.goal,
    schedule: {
      ...input.schedule,
      runningDays: runningDaysFor(trainingDays),
      clubRuns: [],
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
    stravaCoachingProfile,
    fitness: {
      fitnessSource: "strava",
      stravaCoachingProfile,
    },
  };
}

function runningDaysFor(trainingDays: ScenarioTrainingDays): GoldenWeekday[] {
  return [
    ...RUNNING_DAYS_IN_ORDER.slice(0, trainingDays - 1),
    "day_sun",
  ];
}

function longRunKmFor(
  raceType: ScenarioDefinition["raceType"],
  currentBaseKmPerWeek: number,
): number {
  switch (raceType) {
    case "marathon":
      return currentBaseKmPerWeek === 50
        ? 16
        : currentBaseKmPerWeek === 35
        ? 12
        : 8;
    case "halfMarathon":
      return 13;
    case "tenK":
      return 9;
    case "fiveK":
      // An eligible 5K base can safely reach the 11 km Standard target in
      // the pre-race window, including the planned deload.
      return 10;
  }
}

function addDays(dateOnly: string, days: number): string {
  const date = new Date(`${dateOnly}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (Object.isFrozen(value)) return value;

  Object.freeze(value);
  for (const child of Object.values(value)) {
    deepFreeze(child);
  }
  return value;
}

export const SCENARIO_FIXTURES: readonly ScenarioFixture[] = deepFreeze(
  createScenarioFixtures(),
);
