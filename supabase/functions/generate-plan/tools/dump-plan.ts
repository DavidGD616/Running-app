import { buildCoachingBrief } from "../coaching-brief.ts";
import { buildPlanFromBrief } from "../plan-builder.ts";
import { type PlanSummary, summarizePlan } from "../plan-report.ts";
import {
  SCENARIO_FIXTURES,
  type ScenarioFixture,
} from "../test-fixtures/scenarios.ts";

const RACE_CONFIG = {
  marathon: {
    fixtureRace: "race_marathon",
  },
  half: {
    fixtureRace: "race_half_marathon",
  },
  "10k": {
    fixtureRace: "race_10k",
  },
  "5k": {
    fixtureRace: "race_5k",
  },
} as const;

type CliRace = keyof typeof RACE_CONFIG;
type ArgumentName = "race" | "weeks" | "days" | "volume";

type CliOptions = {
  race: CliRace;
  weeks: number;
  days: number;
  volume: number;
};

const ARGUMENT_NAMES: readonly ArgumentName[] = [
  "race",
  "weeks",
  "days",
  "volume",
];
const SUPPORTED_TRAINING_DAYS = [3, 4, 5] as const;
const RACE_ALIASES: Readonly<Record<string, CliRace>> = {
  marathon: "marathon",
  race_marathon: "marathon",
  half: "half",
  half_marathon: "half",
  "half-marathon": "half",
  race_half_marathon: "half",
  "10k": "10k",
  race_10k: "10k",
  "5k": "5k",
  race_5k: "5k",
};

const USAGE =
  "Usage: deno run --allow-read tools/dump-plan.ts --race=<marathon|half|10k|5k> --weeks=<weeks> --days=<3|4|5> --volume=<km>";

function main(): void {
  try {
    const options = parseArgs(Deno.args);
    const fixture = selectFixture(options);
    const input = fixture.request.professionalPlanInput;
    const coachingBrief = buildCoachingBrief({
      profileData: fixture.profile,
      startDate: utcDate(fixture.dimensions.planStartDate),
      raceDate: utcDate(fixture.dimensions.raceDate),
      requestedRaceType: input.goal.race,
    });
    const draft = buildPlanFromBrief({
      profileData: fixture.profile,
      coachingBrief,
      planStartDate: fixture.dimensions.planStartDate,
    });
    const summary = summarizePlan(draft);

    console.log(renderPlan(options, fixture, summary));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`dump-plan: ${message}`);
    console.error(USAGE);
    Deno.exit(1);
  }
}

function parseArgs(args: readonly string[]): CliOptions {
  const values = new Map<ArgumentName, string>();

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument == null || !argument.startsWith("--")) {
      throw new Error(
        `Invalid argument "${argument ?? ""}"; expected --name=value flags.`,
      );
    }

    const equalsIndex = argument.indexOf("=");
    const name = equalsIndex === -1
      ? argument.slice(2)
      : argument.slice(2, equalsIndex);
    let value = equalsIndex === -1
      ? undefined
      : argument.slice(equalsIndex + 1);

    if (!isArgumentName(name)) {
      throw new Error(`Unknown argument "--${name}".`);
    }
    if (values.has(name)) {
      throw new Error(`Argument "--${name}" was provided more than once.`);
    }
    if (value == null) {
      value = args[index + 1];
      index += 1;
    }
    if (value == null || value.length === 0 || value.startsWith("--")) {
      throw new Error(`Missing value for "--${name}".`);
    }

    values.set(name, value);
  }

  const missing = ARGUMENT_NAMES.filter((name) => !values.has(name));
  if (missing.length > 0) {
    throw new Error(`Missing required argument(s): ${missing.join(", ")}.`);
  }

  const race = raceFor(values.get("race")!);
  const weeks = positiveIntegerFor(values.get("weeks")!, "weeks");
  const days = positiveIntegerFor(values.get("days")!, "days");
  const volume = positiveNumberFor(values.get("volume")!, "volume");

  if (
    !SUPPORTED_TRAINING_DAYS.includes(
      days as (typeof SUPPORTED_TRAINING_DAYS)[number],
    )
  ) {
    throw new Error(
      `Unsupported training-day count ${days}; expected one of ${
        SUPPORTED_TRAINING_DAYS.join(
          ", ",
        )
      }.`,
    );
  }

  return { race, weeks, days, volume };
}

function isArgumentName(value: string): value is ArgumentName {
  return ARGUMENT_NAMES.includes(value as ArgumentName);
}

function raceFor(value: string): CliRace {
  const race = RACE_ALIASES[value.trim().toLowerCase()];
  if (race == null) {
    throw new Error(
      `Unsupported race "${value}"; expected one of ${
        Object.keys(RACE_CONFIG).join(
          ", ",
        )
      }.`,
    );
  }
  return race;
}

function positiveIntegerFor(value: string, name: string): number {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error(`Invalid ${name} "${value}"; expected a positive integer.`);
  }
  return Number(value);
}

function positiveNumberFor(value: string, name: string): number {
  if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) {
    throw new Error(`Invalid ${name} "${value}"; expected a positive number.`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${name} "${value}"; expected a positive number.`);
  }
  return parsed;
}

function selectFixture(options: CliOptions): ScenarioFixture {
  const fixtureRace = RACE_CONFIG[options.race].fixtureRace;
  const matchingDimensions = SCENARIO_FIXTURES.filter((fixture) =>
    fixture.dimensions.race === fixtureRace &&
    fixture.dimensions.planLengthWeeks === options.weeks &&
    fixture.dimensions.trainingDays === options.days
  );

  if (matchingDimensions.length === 0) {
    const supported = SCENARIO_FIXTURES.filter((fixture) =>
      fixture.dimensions.race === fixtureRace
    ).map((fixture) =>
      `${fixture.dimensions.planLengthWeeks}w/${fixture.dimensions.trainingDays}d`
    ).filter((value, index, values) => values.indexOf(value) === index);
    throw new Error(
      `No deterministic fixture for race=${options.race}, weeks=${options.weeks}, days=${options.days}; supported combinations: ${
        supported.join(", ")
      }.`,
    );
  }

  const exactVolume = matchingDimensions.find((fixture) =>
    fixture.dimensions.currentBaseKmPerWeek === options.volume
  );
  if (exactVolume != null) return exactVolume;

  return fixtureWithVolume(matchingDimensions[0]!, options.volume);
}

function fixtureWithVolume(
  fixture: ScenarioFixture,
  volume: number,
): ScenarioFixture {
  const stravaProfile = recordValue(
    fixture.profile.stravaCoachingProfile,
    "fixture Strava profile",
  );
  const updatedStravaProfile = {
    ...stravaProfile,
    currentBase: replaceWeeklyVolume(stravaProfile.currentBase, volume),
  };
  const fitness = isRecord(fixture.profile.fitness)
    ? {
      ...fixture.profile.fitness,
      stravaCoachingProfile: updatedStravaProfile,
    }
    : fixture.profile.fitness;

  return {
    ...fixture,
    id: `${fixture.dimensions.raceType}-${
      formatNumber(volume)
    }km-${fixture.dimensions.trainingDays}d`,
    dimensions: {
      ...fixture.dimensions,
      currentBaseKmPerWeek: volume,
    },
    profile: {
      ...fixture.profile,
      stravaCoachingProfile: updatedStravaProfile,
      fitness,
    },
  };
}

function replaceWeeklyVolume(value: unknown, volume: number): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error("Fixture Strava profile has no current-base evidence.");
  }

  let replaced = false;
  const currentBase = value.map((point) => {
    if (
      isRecord(point) &&
      point.metric === "current_base_median_weekly_km"
    ) {
      replaced = true;
      return { ...point, value: volume };
    }
    return point;
  });

  if (!replaced) {
    throw new Error(
      "Fixture Strava profile has no current_base_median_weekly_km evidence.",
    );
  }
  return currentBase;
}

function recordValue(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${label} is not an object.`);
  }
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function utcDate(dateOnly: string): Date {
  return new Date(`${dateOnly}T00:00:00.000Z`);
}

function renderPlan(
  options: CliOptions,
  fixture: ScenarioFixture,
  summary: PlanSummary,
): string {
  const lines = [
    `Deterministic plan: race=${options.race} weeks=${options.weeks} days=${options.days} volume=${
      formatKm(options.volume)
    } km/week`,
    `Plan start: ${fixture.dimensions.planStartDate}`,
    `Race date: ${fixture.dimensions.raceDate}`,
    "",
    "WEEK  PHASE          RUNS  TOTAL_KM  LONG_KM  LONG_SHARE  QUALITY_KM  QUALITY_SESSIONS  SESSION_TYPES",
    "----  -------------  ----  --------  -------  ----------  ----------  -----------------  -------------",
    ...summary.weeks.map(renderWeek),
    "",
    "Plan rollups:",
    `peakWeeklyKm: ${formatKm(summary.peakWeeklyKm)}`,
    `peakWeekNumber: ${summary.peakWeekNumber}`,
    `peakLongRunKm: ${formatKm(summary.peakLongRunKm)}`,
    `peakLongRunWeekNumber: ${summary.peakLongRunWeekNumber}`,
  ];
  return lines.join("\n");
}

function renderWeek(week: PlanSummary["weeks"][number]): string {
  return [
    String(week.weekNumber).padStart(4),
    (week.phase ?? "-").padEnd(13),
    String(week.runCount).padStart(4),
    formatKm(week.totalKm).padStart(8),
    formatKm(week.longRunKm).padStart(7),
    formatShare(week.longRunShare).padStart(10),
    formatKm(week.qualityKm).padStart(10),
    String(week.qualitySessionCount).padStart(17),
    week.sessionTypes.join(","),
  ].join("  ");
}

function formatKm(value: number): string {
  return value.toFixed(1);
}

function formatShare(value: number): string {
  return value.toFixed(3);
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(3);
}

if (import.meta.main) {
  main();
}
