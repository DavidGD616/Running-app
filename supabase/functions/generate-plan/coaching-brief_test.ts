import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";

function manualBrief({
  requestedRaceType,
  weeklyVolume,
  longestRun,
  trainingDays = 4,
  planIntensity = "balanced",
  raceDate = null,
}: {
  requestedRaceType: string;
  weeklyVolume: string;
  longestRun: string;
  trainingDays?: number;
  planIntensity?: "conservative" | "balanced" | "ambitious";
  raceDate?: Date | null;
}) {
  return buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate,
    requestedRaceType,
    profileData: {
      goal: { race: requestedRaceType },
      schedule: { trainingDays },
      planIntensity,
      manualFitness: {
        weeklyVolume,
        longestRun,
        benchmark: "benchmark_skip",
      },
    },
  });
}

function stravaGrowthBrief({
  requestedRaceType,
  planLengthWeeks,
  weeklyVolumeKm,
  runsPerWeek,
  longRunKm,
}: {
  requestedRaceType: string;
  planLengthWeeks: number;
  weeklyVolumeKm: number;
  runsPerWeek: number;
  longRunKm: number;
}) {
  const startDate = new Date("2026-06-01T00:00:00Z");
  const raceDate = new Date(
    Date.UTC(2026, 5, 1 + planLengthWeeks * 7),
  );

  return buildCoachingBrief({
    startDate,
    raceDate,
    requestedRaceType,
    profileData: {
      goal: { race: requestedRaceType },
      schedule: { trainingDays: runsPerWeek },
      stravaCoachingProfile: {
        hasUsableRunHistory: true,
        hasPaceEvidence: true,
        currentBase: [
          {
            metric: "current_base_median_weekly_km",
            value: weeklyVolumeKm,
            unit: "km_per_week",
          },
          {
            metric: "current_base_median_runs_per_week",
            value: runsPerWeek,
            unit: "runs_per_week",
          },
          {
            metric: "current_base_typical_long_run_km",
            value: longRunKm,
            unit: "km",
          },
        ],
      },
    },
  });
}

function floor1(value: number): number {
  return Math.floor(value * 10) / 10;
}

function ceil1(value: number): number {
  return Math.ceil((value - 1e-9) * 10) / 10;
}

function briefForScenarioFixture(
  fixture: (typeof SCENARIO_FIXTURES)[number],
) {
  const input = fixture.request.professionalPlanInput;
  return buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: input.goal.race,
  });
}

function briefForScenario(id: string) {
  const fixture = SCENARIO_FIXTURES.find((candidate) => candidate.id === id);
  assert.ok(fixture, `missing scenario fixture ${id}`);
  return briefForScenarioFixture(fixture);
}

Deno.test("taper focus is emitted as a canonical localization key", () => {
  const cases = [
    { requestedRaceType: "5K", raceDate: "2026-06-29T00:00:00Z" },
    { requestedRaceType: "10K", raceDate: "2026-09-07T00:00:00Z" },
    {
      requestedRaceType: "half marathon",
      raceDate: "2026-08-03T00:00:00Z",
    },
    { requestedRaceType: "marathon", raceDate: "2026-10-01T00:00:00Z" },
  ] as const;

  for (const testCase of cases) {
    const brief = manualBrief({
      requestedRaceType: testCase.requestedRaceType,
      weeklyVolume: "weekly_volume_3",
      longestRun: "longest_run_3",
      raceDate: new Date(testCase.raceDate),
    });

    assert.ok(brief.taper.finalWeekFocusKey);
    assert.deepEqual(brief.taper.finalWeekFocusArgs, {});
    assert.equal(brief.taper.finalWeekFocus, undefined);
  }
});

function assertAcwrBounded(brief: ReturnType<typeof buildCoachingBrief>): void {
  const trailingVolumes = Array.from(
    { length: 4 },
    () => Math.min(brief.currentVolumeKmPerWeek, brief.maxWeeklyVolumeKm),
  );

  for (const [index, volume] of brief.volumeCurve.entries()) {
    const trailingMean = trailingVolumes.slice(-4).reduce(
      (sum, trailingVolume) => sum + trailingVolume,
      0,
    ) / Math.min(4, trailingVolumes.length);
    assert.ok(
      volume <= trailingMean * brief.trainingIntent.acwrBound + 0.000001,
      `week ${
        index + 1
      } exceeds its ${brief.trainingIntent.acwrBound} ACWR cap`,
    );
    trailingVolumes.push(volume);
  }
}

function loadingCyclePeaks(brief: ReturnType<typeof buildCoachingBrief>) {
  return loadingCycles(brief).map((cycle) => cycle.peakKm);
}

function loadingCycles(brief: ReturnType<typeof buildCoachingBrief>): Array<{
  peakKm: number;
  deloadKm: number | null;
  deloadWeek: number | null;
}> {
  const loadingWeeks = brief.readinessLevel === "underprepared" ? 2 : 3;
  const cycleLength = loadingWeeks + 1;
  const taperStartIndex = brief.volumeCurve.length - brief.taper.weeks;
  const cycles: Array<{
    peakKm: number;
    deloadKm: number | null;
    deloadWeek: number | null;
  }> = [];
  let currentCycleLoadingVolumes: number[] = [];

  for (let index = 0; index < taperStartIndex; index += 1) {
    const activeWeekNumber = index + 1;
    const isDeloadWeek = index !== taperStartIndex - 1 &&
      activeWeekNumber % cycleLength === 0;
    if (isDeloadWeek) {
      cycles.push({
        peakKm: Math.max(...currentCycleLoadingVolumes),
        deloadKm: brief.volumeCurve[index],
        deloadWeek: activeWeekNumber,
      });
      currentCycleLoadingVolumes = [];
    } else {
      currentCycleLoadingVolumes.push(brief.volumeCurve[index]);
    }
  }

  if (currentCycleLoadingVolumes.length > 0) {
    cycles.push({
      peakKm: Math.max(...currentCycleLoadingVolumes),
      deloadKm: null,
      deloadWeek: null,
    });
  }
  return cycles;
}

Deno.test("race-ready 10K with close Strava evidence uses sharpening and taper", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-06-22T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 4 },
      stravaCoachingProfile: {
        dataConfidence: "high",
        hasUsableRunHistory: true,
        hasPaceEvidence: true,
        trainingBase: [
          {
            metric: "training_base_weekly_km",
            value: 45,
            unit: "km_per_week",
            date: "2026-05-24T00:00:00Z",
          },
          {
            metric: "training_base_runs_per_week",
            value: 4,
            unit: "runs_per_week",
            date: "2026-05-24T00:00:00Z",
          },
        ],
        endurance: [
          {
            metric: "endurance_long_run_km",
            value: 22,
            unit: "km",
            date: "2026-05-31T00:00:00Z",
          },
        ],
        raceTargets: [
          {
            distanceKm: 10,
            primaryTimeSec: 2400,
            confidence: "high",
            evidence: [],
          },
        ],
      },
      acceptedRaceTarget: {
        distanceKm: 10,
        primaryTimeMs: 2400000,
        stretchTimeMs: 2340000,
        confidence: "medium",
        evidence: [],
      },
    },
  });

  assert.equal(brief.raceType, "tenK");
  assert.equal(brief.readinessLevel, "raceReady");
  assert.equal(brief.confidence, "high");
  assert.equal(brief.source, "strava");
  assert.equal(brief.currentVolumeKmPerWeek, 45);
  assert.equal(brief.currentRunsPerWeek, 4);
  assert.equal(brief.recentLongRunKm, 22);
  assert.equal(brief.planLengthWeeks, 3);
  assert.deepEqual(
    brief.phaseStrategy.map((phase) => phase.phase),
    ["specific", "taperRace"],
  );
  assert.equal(brief.phaseStrategy[0].weeks, 2);
  assert.ok(
    !brief.phaseStrategy.some((phase) => phase.phase === "base"),
    "near race-ready 10K should not receive a generic base phase",
  );
  assert.ok(
    brief.maxWeeklyVolumeKm >= 45,
    `max volume should not be below current base, got ${brief.maxWeeklyVolumeKm}`,
  );
  assert.equal(
    brief.longRunCeilingKm,
    15,
    "the validator ceiling should use the race-appropriate 10K target",
  );
  assert.equal(brief.taper.weeks, 1);
  assert.ok(brief.workoutEmphasis.includes("threshold"));
  assert.equal(brief.evidenceTarget.supported, true);
  assert.equal(brief.ambitiousTarget.supported, true);
});

Deno.test("underprepared near marathon downgrades ambitious target and caps load", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-06-29T00:00:00Z"),
    requestedRaceType: "marathon",
    profileData: {
      goal: { race: "race_marathon" },
      schedule: { trainingDays: 2 },
      stravaCoachingProfile: {
        dataConfidence: "medium",
        trainingBase: [
          {
            metric: "training_base_weekly_km",
            value: 16,
            unit: "km_per_week",
            date: "2026-05-24T00:00:00Z",
          },
          {
            metric: "training_base_runs_per_week",
            value: 2,
            unit: "runs_per_week",
            date: "2026-05-24T00:00:00Z",
          },
        ],
        endurance: [
          {
            metric: "endurance_long_run_km",
            value: 8,
            unit: "km",
            date: "2026-05-31T00:00:00Z",
          },
        ],
        raceTargets: [
          {
            distanceKm: 42.195,
            primaryTimeSec: 18000,
            confidence: "medium",
            evidence: [],
          },
        ],
      },
      acceptedRaceTarget: {
        distanceKm: 42.195,
        primaryTimeMs: 14400000,
        stretchTimeMs: 13500000,
        confidence: "medium",
        evidence: [],
      },
    },
  });

  assert.equal(brief.raceType, "marathon");
  assert.equal(brief.readinessLevel, "underprepared");
  assert.deepEqual(
    brief.phaseStrategy.map((phase) => phase.phase),
    ["safeBuild", "taperRace"],
  );
  assert.ok(
    brief.constraints.some((constraint) =>
      constraint.includes("completion and safe consistency")
    ),
  );
  assert.ok(
    brief.constraints.some((constraint) =>
      constraint.includes("unsupported ambitious target")
    ),
  );
  assert.equal(brief.ambitiousTarget.supported, false);
  assert.ok(
    brief.maxWeeklyVolumeKm <= 20,
    `near underprepared marathon should keep volume conservative, got ${brief.maxWeeklyVolumeKm}`,
  );
  assert.ok(
    brief.longRunCeilingKm <= 14,
    `near underprepared marathon should not chase marathon long-run norms, got ${brief.longRunCeilingKm}`,
  );
  assert.ok(
    brief.workoutEmphasis.includes("completion-oriented race preparation"),
  );
});

Deno.test("manual non-Strava snapshot produces usable medium confidence brief", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-08-10T00:00:00Z"),
    requestedRaceType: "half_marathon",
    profileData: {
      goal: { race: "race_half_marathon" },
      schedule: { trainingDays: 3 },
      manualFitness: {
        experience: "experience_intermediate",
        weeklyVolume: "weekly_volume_4",
        longestRun: "longest_run_4",
        benchmark: "benchmark_10k",
        benchmarkTimeMs: 3000000,
      },
      acceptedRaceTarget: {
        distanceKm: 21.097,
        primaryTimeMs: 6900000,
        confidence: "medium",
        evidence: [],
      },
    },
  });

  assert.equal(brief.raceType, "halfMarathon");
  assert.equal(brief.source, "manual");
  assert.equal(brief.confidence, "medium");
  assert.equal(brief.currentVolumeKmPerWeek, 28.5);
  assert.equal(brief.currentRunsPerWeek, 3);
  assert.equal(brief.recentLongRunKm, 15);
  assert.notEqual(brief.readinessLevel, "unsupported");
  assert.equal(brief.evidenceTarget.supported, true);
  assert.equal(brief.evidenceTarget.source, "manual");
  assert.ok((brief.evidenceTarget.timeSec ?? 0) > 0);
});

Deno.test("mismatched accepted race target distance is not supported for requested race", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-08-10T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 4 },
      stravaCoachingProfile: {
        dataConfidence: "high",
        trainingBase: [
          {
            metric: "training_base_weekly_km",
            value: 32,
            unit: "km_per_week",
          },
          {
            metric: "training_base_runs_per_week",
            value: 4,
            unit: "runs_per_week",
          },
        ],
        endurance: [
          {
            metric: "endurance_long_run_km",
            value: 11,
            unit: "km",
          },
        ],
      },
      acceptedRaceTarget: {
        distanceKm: 21.097,
        primaryTimeMs: 7200000,
        stretchTimeMs: 6900000,
        confidence: "medium",
        evidence: [],
      },
    },
  });

  assert.equal(brief.raceType, "tenK");
  assert.equal(brief.evidenceTarget.supported, false);
  assert.equal(brief.ambitiousTarget.supported, false);
  assert.equal(brief.ambitiousTarget.timeSec, null);
  assert.match(brief.ambitiousTarget.reason, /distance does not match/);
});

Deno.test("zero-volume manual beginner 5K gets safe nonzero max weekly volume", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-07-27T00:00:00Z"),
    requestedRaceType: "5K",
    profileData: {
      goal: { race: "race_5k" },
      schedule: { trainingDays: 3 },
      manualFitness: {
        experience: "experience_beginner",
        weeklyVolume: "weekly_volume_0",
        longestRun: "longest_run_0",
        benchmark: "benchmark_skip",
      },
    },
  });

  assert.equal(brief.raceType, "fiveK");
  assert.equal(brief.readinessLevel, "underprepared");
  assert.equal(brief.currentVolumeKmPerWeek, 0);
  assert.ok(
    brief.maxWeeklyVolumeKm > 0,
    `zero-volume 5K should still get a usable progression cap, got ${brief.maxWeeklyVolumeKm}`,
  );
  assert.ok(
    brief.maxWeeklyVolumeKm <= 10.5,
    `zero-volume 5K floor should remain conservative, got ${brief.maxWeeklyVolumeKm}`,
  );
});

Deno.test("experience is independently derived and bounded by sparse evidence", () => {
  const developingExperienced = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-10-12T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 3 },
      manualFitness: {
        experience: "experience_experienced",
        weeklyVolume: "weekly_volume_2",
        longestRun: "longest_run_2",
        benchmark: "benchmark_skip",
      },
    },
  });
  assert.equal(developingExperienced.readinessLevel, "developing");
  assert.equal(
    developingExperienced.experience,
    "experience_intermediate",
    "self-report may move developing load evidence up one complexity tier",
  );

  const sparseClaim = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-10-12T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 5 },
      manualFitness: {
        experience: "experience_experienced",
        weeklyVolume: "weekly_volume_1",
        longestRun: "longest_run_1",
        benchmark: "benchmark_skip",
      },
    },
  });
  assert.equal(
    sparseClaim.experience,
    "experience_brand_new",
    "a sparse base must not unlock advanced workouts through self-report",
  );
});

Deno.test("health and Strava recovery guardrails reduce workout complexity", () => {
  const withoutGuardrail = stravaGrowthBrief({
    requestedRaceType: "10K",
    planLengthWeeks: 12,
    weeklyVolumeKm: 22,
    runsPerWeek: 3,
    longRunKm: 8,
  });
  const withGuardrail = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-08-24T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 3 },
      planIntensity: "ambitious",
      stravaCoachingProfile: {
        hasUsableRunHistory: true,
        hasPaceEvidence: true,
        currentBase: [
          {
            metric: "current_base_median_weekly_km",
            value: 22,
            unit: "km_per_week",
          },
          {
            metric: "current_base_median_runs_per_week",
            value: 3,
            unit: "runs_per_week",
          },
          {
            metric: "current_base_typical_long_run_km",
            value: 8,
            unit: "km",
          },
        ],
        recoveryGuardrails: [{
          priority: 1,
          category: "recovery_load_spike",
          message: "Recent load is elevated.",
        }],
      },
    },
  });

  assert.equal(withoutGuardrail.experience, "experience_intermediate");
  assert.equal(
    withGuardrail.trainingIntent.downgradeReason,
    "strava_recovery_guardrail",
  );
  assert.equal(withGuardrail.experience, "experience_beginner");
});

Deno.test("empty high-confidence Strava profile falls back to manual confidence", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-08-10T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 3 },
      stravaCoachingProfile: {
        dataConfidence: "high",
        trainingBase: [],
        endurance: [],
        speedMarkers: [],
      },
      manualFitness: {
        weeklyVolume: "weekly_volume_2",
        longestRun: "longest_run_2",
        benchmark: "benchmark_skip",
      },
    },
  });

  assert.equal(brief.source, "manual");
  assert.equal(brief.confidence, "limited");
  assert.notEqual(brief.source, "strava");
  assert.notEqual(brief.confidence, "high");
});

Deno.test("usable sparse Strava evidence remains authoritative over manual buckets", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-01T00:00:00Z"),
    raceDate: new Date("2026-08-10T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 3 },
      stravaCoachingProfile: {
        dataConfidence: "limited",
        hasUsableRunHistory: true,
        hasPaceEvidence: false,
        currentBase: [
          {
            metric: "current_base_median_weekly_km",
            value: 8,
            unit: "km_per_week",
            date: "2026-05-31",
          },
          {
            metric: "current_base_median_runs_per_week",
            value: 1,
            unit: "runs_per_week",
            date: "2026-05-31",
          },
          {
            metric: "current_base_typical_long_run_km",
            value: 8,
            unit: "km",
            date: "2026-05-31",
          },
        ],
        recentState: [
          {
            metric: "recent_state_volume_to_base_ratio",
            value: 0.25,
            unit: "ratio",
            date: "2026-06-01",
          },
        ],
      },
      manualFitness: {
        weeklyVolume: "weekly_volume_6",
        longestRun: "longest_run_6",
        benchmark: "benchmark_skip",
      },
    },
  });

  assert.equal(brief.source, "strava");
  assert.equal(brief.currentVolumeKmPerWeek, 8);
  assert.equal(brief.currentRunsPerWeek, 1);
  assert.equal(brief.recentLongRunKm, 8);
  assert.ok(
    brief.constraints.some((constraint) =>
      /effort and duration/i.test(constraint)
    ),
  );
  assert.ok(
    brief.constraints.some((constraint) =>
      /first block stays conservative/i.test(constraint)
    ),
  );
});

Deno.test("a zero completed-week base falls back to sparse recent Strava facts", () => {
  const brief = buildCoachingBrief({
    startDate: new Date("2026-06-08T00:00:00Z"),
    raceDate: new Date("2026-08-10T00:00:00Z"),
    requestedRaceType: "10K",
    profileData: {
      goal: { race: "race_10k" },
      schedule: { trainingDays: 3 },
      stravaCoachingProfile: {
        hasUsableRunHistory: true,
        hasPaceEvidence: false,
        currentBase: [
          {
            metric: "current_base_median_weekly_km",
            value: 0,
            unit: "km_per_week",
            date: "2026-06-07",
          },
          {
            metric: "current_base_median_runs_per_week",
            value: 0,
            unit: "runs_per_week",
            date: "2026-06-07",
          },
          {
            metric: "current_base_typical_long_run_km",
            value: 0,
            unit: "km",
            date: "2026-06-07",
          },
        ],
        trainingBase: [
          {
            metric: "training_base_weekly_km",
            value: 2,
            unit: "km_per_week",
            date: "2026-06-08",
          },
          {
            metric: "training_base_runs_per_week",
            value: 0.3,
            unit: "runs_per_week",
            date: "2026-06-08",
          },
        ],
        endurance: [
          {
            metric: "endurance_long_run_km",
            value: 8,
            unit: "km",
            date: "2026-06-08",
          },
        ],
        recentState: [
          {
            metric: "recent_state_most_recent_run_km",
            value: 8,
            unit: "km",
            date: "2026-06-08",
          },
        ],
      },
      manualFitness: {
        weeklyVolume: "weekly_volume_6",
        longestRun: "longest_run_6",
        benchmark: "benchmark_skip",
      },
    },
  });

  assert.equal(brief.source, "strava");
  assert.equal(brief.currentVolumeKmPerWeek, 2);
  assert.equal(brief.currentRunsPerWeek, 1);
  assert.equal(brief.recentLongRunKm, 8);
});

Deno.test("normalizes standard races and marks custom races unsupported", () => {
  const startDate = new Date("2026-06-01T00:00:00Z");
  const raceDate = new Date("2026-08-01T00:00:00Z");
  const baseProfile = {
    schedule: { trainingDays: 3 },
    manualFitness: {
      weeklyVolume: "weekly_volume_3",
      longestRun: "longest_run_3",
    },
  };

  assert.equal(
    buildCoachingBrief({
      profileData: baseProfile,
      startDate,
      raceDate,
      requestedRaceType: "race_5k",
    }).raceType,
    "fiveK",
  );
  assert.equal(
    buildCoachingBrief({
      profileData: baseProfile,
      startDate,
      raceDate,
      requestedRaceType: "10k",
    }).raceType,
    "tenK",
  );
  assert.equal(
    buildCoachingBrief({
      profileData: baseProfile,
      startDate,
      raceDate,
      requestedRaceType: "halfMarathon",
    }).raceType,
    "halfMarathon",
  );
  assert.equal(
    buildCoachingBrief({
      profileData: baseProfile,
      startDate,
      raceDate,
      requestedRaceType: "race_marathon",
    }).raceType,
    "marathon",
  );

  const custom = buildCoachingBrief({
    profileData: baseProfile,
    startDate,
    raceDate,
    requestedRaceType: "50K trail",
  });
  assert.equal(custom.raceType, "other");
  assert.equal(custom.readinessLevel, "unsupported");
  assert.equal(custom.evidenceTarget.supported, false);
  assert.equal(custom.volumeCurve.length, custom.planLengthWeeks);
  assert.deepEqual(custom.feasibility, {
    verdict: "notReachable",
    reason: "feasibility_not_reachable",
    alternatives: [
      "shorter_race",
      "later_race_date",
      "completion_goal",
    ],
  });
  assert.ok(
    custom.constraints.some((constraint) =>
      constraint.includes("Unsupported race type")
    ),
  );
});

Deno.test("phase strategy differs for 5K, 10K, half marathon, and marathon", () => {
  const startDate = new Date("2026-06-01T00:00:00Z");
  const profileData = {
    schedule: { trainingDays: 4 },
    stravaCoachingProfile: {
      dataConfidence: "high",
      trainingBase: [
        {
          metric: "training_base_weekly_km",
          value: 45,
          unit: "km_per_week",
        },
        {
          metric: "training_base_runs_per_week",
          value: 4,
          unit: "runs_per_week",
        },
      ],
      endurance: [
        {
          metric: "endurance_long_run_km",
          value: 22,
          unit: "km",
        },
      ],
    },
  };

  const fiveK = buildCoachingBrief({
    profileData,
    startDate,
    raceDate: null,
    requestedRaceType: "5K",
  });
  const tenK = buildCoachingBrief({
    profileData,
    startDate,
    raceDate: null,
    requestedRaceType: "10K",
  });
  const half = buildCoachingBrief({
    profileData,
    startDate,
    raceDate: null,
    requestedRaceType: "half_marathon",
  });
  const marathon = buildCoachingBrief({
    profileData,
    startDate,
    raceDate: null,
    requestedRaceType: "marathon",
  });

  assert.equal(fiveK.planLengthWeeks, 8);
  assert.equal(tenK.planLengthWeeks, 10);
  assert.equal(half.planLengthWeeks, 14);
  assert.equal(marathon.planLengthWeeks, 18);
  assert.ok(fiveK.workoutEmphasis.includes("VO2 max intervals"));
  assert.ok(tenK.workoutEmphasis.includes("10K pace intervals"));
  assert.ok(half.workoutEmphasis.includes("long-run progression"));
  assert.ok(marathon.workoutEmphasis.includes("fueling practice"));
  assert.notDeepEqual(fiveK.phaseStrategy, tenK.phaseStrategy);
  assert.notDeepEqual(half.phaseStrategy, marathon.phaseStrategy);
});

Deno.test("volume curve is deterministic, step-cycled, ACWR-bounded, and tapered", () => {
  const first = manualBrief({
    requestedRaceType: "half_marathon",
    weeklyVolume: "weekly_volume_4",
    longestRun: "longest_run_4",
    trainingDays: 4,
  });
  const second = manualBrief({
    requestedRaceType: "half_marathon",
    weeklyVolume: "weekly_volume_4",
    longestRun: "longest_run_4",
    trainingDays: 4,
  });

  assert.deepEqual(first.volumeCurve, second.volumeCurve);
  assert.equal(first.volumeCurve.length, first.planLengthWeeks);
  assert.ok(
    first.volumeCurve.every((volume) =>
      Number.isFinite(volume) && volume >= 0 &&
      volume <= first.maxWeeklyVolumeKm
    ),
  );

  // Prepared runners use a 3:1 loading cycle, so weeks 4 and 8 deload to
  // 75% of their own cycle peak. The final pre-taper week is intentionally
  // exempt.
  assert.equal(
    first.volumeCurve[3],
    ceil1(Math.max(...first.volumeCurve.slice(0, 3)) * 0.75),
  );
  assert.equal(
    first.volumeCurve[7],
    ceil1(Math.max(...first.volumeCurve.slice(4, 7)) * 0.75),
  );

  assertAcwrBounded(first);

  const peaks = loadingCyclePeaks(first);
  assert.ok(peaks[1] > peaks[0], "loading peaks must progress after a deload");
  assert.ok(
    peaks.every((peak, index) => index === 0 || peak >= peaks[index - 1]),
    `loading peaks must not regress across mesocycles: ${peaks.join(", ")}`,
  );

  const taperWeeks = first.taper.weeks;
  const peakBeforeTaper = Math.max(...first.volumeCurve.slice(0, -taperWeeks));
  const firstTaperTarget = floor1(
    peakBeforeTaper *
      (1 - first.taper.volumeReductionPercent / 100 / taperWeeks),
  );
  const finalTaperTarget = floor1(
    peakBeforeTaper * (1 - first.taper.volumeReductionPercent / 100),
  );
  assert.equal(first.volumeCurve.at(-taperWeeks), firstTaperTarget);
  assert.equal(first.volumeCurve.at(-1), finalTaperTarget);
  assert.ok(first.volumeCurve.at(-1)! < first.volumeCurve.at(-taperWeeks)!);
});

Deno.test("volume curve carries mesocycle peaks into the marathon cap", () => {
  const brief = briefForScenario("marathon-50km-5d");
  const taperStartIndex = brief.volumeCurve.length - brief.taper.weeks;
  const preTaperVolumes = brief.volumeCurve.slice(0, taperStartIndex);
  const peaks = loadingCyclePeaks(brief);

  assert.notEqual(brief.readinessLevel, "underprepared");
  assert.ok(
    peaks[1] > peaks[0],
    "the second loading block must exceed the first",
  );
  assert.ok(
    peaks.every((peak, index) => index === 0 || peak >= peaks[index - 1]),
    `loading peaks must not regress across mesocycles: ${peaks.join(", ")}`,
  );

  for (const [index, volume] of brief.volumeCurve.entries()) {
    const activeWeekNumber = index + 1;
    const isDeloadWeek = index < taperStartIndex &&
      index !== taperStartIndex - 1 &&
      activeWeekNumber % 4 === 0;
    if (!isDeloadWeek) continue;

    const cyclePeak = Math.max(...brief.volumeCurve.slice(index - 3, index));
    const reduction = 1 - volume / cyclePeak;
    assert.ok(
      reduction >= 0.2 - 0.000001 && reduction <= 0.25 + 0.000001,
      `week ${activeWeekNumber} deload should be 20-25% below its cycle peak; ` +
        `peak=${cyclePeak}, deload=${volume}`,
    );
  }

  const peakVolume = Math.max(...preTaperVolumes);
  assert.equal(brief.maxWeeklyVolumeKm, 96);
  assert.ok(
    peakVolume >= brief.maxWeeklyVolumeKm * 0.95,
    `marathon peak should approach the brief max of ${brief.maxWeeklyVolumeKm}; ` +
      `got ${peakVolume}`,
  );
  assert.equal(preTaperVolumes.indexOf(peakVolume) + 1, 13);
  assertAcwrBounded(brief);
});

Deno.test("marathon taper steps reduce volume by evidence-based bands", () => {
  const brief = briefForScenario("marathon-50km-5d");
  const taperStartIndex = brief.volumeCurve.length - brief.taper.weeks;
  const peakBeforeTaper = Math.max(
    ...brief.volumeCurve.slice(0, taperStartIndex),
  );
  const reductions = brief.volumeCurve.slice(taperStartIndex).map((volume) =>
    1 - volume / peakBeforeTaper
  );

  assert.equal(brief.taper.weeks, 3);
  assert.ok(reductions[0] >= 0.1 && reductions[0] <= 0.25);
  assert.ok(reductions[1] >= 0.25 && reductions[1] <= 0.4);
  assert.ok(reductions[2] >= 0.41 && reductions[2] <= 0.6);
});

Deno.test("long-plan growth ceiling follows readiness and preserves ACWR safety", () => {
  const growthTable = [
    {
      readinessLevel: "raceReady",
      weeklyVolumeKm: 58,
      runsPerWeek: 4,
      longRunKm: 26,
      rows: [[4, 67.7], [8, 78.9], [12, 92.1], [18, 96]],
    },
    {
      readinessLevel: "prepared",
      weeklyVolumeKm: 38,
      runsPerWeek: 4,
      longRunKm: 20,
      rows: [[4, 44.3], [8, 51.7], [12, 60.3], [18, 76]],
    },
    {
      readinessLevel: "developing",
      weeklyVolumeKm: 20,
      runsPerWeek: 3,
      longRunKm: 10,
      rows: [[8, 27.2], [12, 31.7], [18, 40]],
    },
    {
      readinessLevel: "underprepared",
      weeklyVolumeKm: 20,
      runsPerWeek: 2,
      longRunKm: 8,
      rows: [[4, 23.3], [8, 27.2], [12, 31.7], [18, 39.9]],
    },
  ] as const;

  for (const tier of growthTable) {
    for (const [planLengthWeeks, expectedMax] of tier.rows) {
      const brief = stravaGrowthBrief({
        requestedRaceType: "marathon",
        planLengthWeeks,
        weeklyVolumeKm: tier.weeklyVolumeKm,
        runsPerWeek: tier.runsPerWeek,
        longRunKm: tier.longRunKm,
      });

      assert.equal(
        brief.readinessLevel,
        tier.readinessLevel,
        `${tier.readinessLevel} ${planLengthWeeks}-week row must keep its tier`,
      );
      assert.equal(
        brief.maxWeeklyVolumeKm,
        expectedMax,
        `${tier.readinessLevel} ${planLengthWeeks}-week growth row`,
      );
      assert.ok(
        brief.volumeCurve.every((volume) => volume <= brief.maxWeeklyVolumeKm),
        `${tier.readinessLevel} ${planLengthWeeks}-week curve must respect ` +
          "the absolute ceiling",
      );
      assertAcwrBounded(brief);
    }
  }

  const lowVolumeMarathon = stravaGrowthBrief({
    requestedRaceType: "marathon",
    planLengthWeeks: 18,
    weeklyVolumeKm: 20,
    runsPerWeek: 3,
    longRunKm: 10,
  });
  const preTaperPeak = Math.max(
    ...lowVolumeMarathon.volumeCurve.slice(0, -lowVolumeMarathon.taper.weeks),
  );
  assert.equal(lowVolumeMarathon.maxWeeklyVolumeKm, 40);
  assert.ok(
    preTaperPeak >= 39.5,
    `20 km/week marathon should reach about 40 km, got ${preTaperPeak}`,
  );
});

Deno.test("short non-underprepared plans retain their legacy growth factors", () => {
  const expected = [
    [1, 60.3],
    [3, 65.1],
    [4, 67.7],
    [6, 73.1],
  ] as const;

  for (const [planLengthWeeks, expectedMax] of expected) {
    const brief = stravaGrowthBrief({
      requestedRaceType: "marathon",
      planLengthWeeks,
      weeklyVolumeKm: 58,
      runsPerWeek: 4,
      longRunKm: 26,
    });

    assert.equal(brief.readinessLevel, "raceReady");
    assert.equal(
      brief.maxWeeklyVolumeKm,
      expectedMax,
      `${planLengthWeeks}-week non-underprepared plan changed unexpectedly`,
    );
  }
});

Deno.test("per-race absolute max volume caps still bind", () => {
  const cases = [
    {
      requestedRaceType: "5K",
      planLengthWeeks: 8,
      weeklyVolumeKm: 30,
      runsPerWeek: 3,
      longRunKm: 6,
      expectedMax: 40.8,
    },
    {
      requestedRaceType: "10K",
      planLengthWeeks: 10,
      weeklyVolumeKm: 40,
      runsPerWeek: 3,
      longRunKm: 10,
      expectedMax: 58,
    },
    {
      requestedRaceType: "half_marathon",
      planLengthWeeks: 14,
      weeklyVolumeKm: 50,
      runsPerWeek: 4,
      longRunKm: 18,
      expectedMax: 76,
    },
    {
      requestedRaceType: "marathon",
      planLengthWeeks: 18,
      weeklyVolumeKm: 50,
      runsPerWeek: 4,
      longRunKm: 26,
      expectedMax: 96,
    },
  ] as const;

  for (const testCase of cases) {
    const brief = stravaGrowthBrief(testCase);
    assert.notEqual(brief.readinessLevel, "underprepared");
    assert.equal(
      brief.maxWeeklyVolumeKm,
      testCase.expectedMax,
      `${testCase.requestedRaceType} absolute max volume cap`,
    );
    assertAcwrBounded(brief);
  }
});

Deno.test("volume curve invariants hold across the full scenario matrix", () => {
  for (const fixture of SCENARIO_FIXTURES) {
    const brief = briefForScenarioFixture(fixture);
    const cycles = loadingCycles(brief);
    const peaks = cycles.map((cycle) => cycle.peakKm);
    const deloadWeeks = cycles.flatMap((cycle) =>
      cycle.deloadWeek == null ? [] : [cycle.deloadWeek]
    );
    const loadingWeeks = brief.readinessLevel === "underprepared" ? 2 : 3;
    const cycleLength = loadingWeeks + 1;
    const taperStartWeek = brief.volumeCurve.length - brief.taper.weeks + 1;
    const expectedDeloadWeeks = Array.from(
      { length: taperStartWeek - 1 },
      (_, index) => index + 1,
    ).filter((weekNumber) =>
      weekNumber !== taperStartWeek - 1 && weekNumber % cycleLength === 0
    );

    assertAcwrBounded(brief);
    assert.ok(
      peaks.every((peak, index) => index === 0 || peak >= peaks[index - 1]),
      `${fixture.id}: loading peaks must not regress: ${peaks.join(", ")}`,
    );
    assert.ok(
      peaks.length < 2 || peaks[1] > peaks[0],
      `${fixture.id}: the first post-deload loading peak must progress`,
    );
    assert.deepEqual(deloadWeeks, expectedDeloadWeeks, fixture.id);

    for (const cycle of cycles) {
      if (cycle.deloadKm == null) continue;
      const deloadRatio = cycle.deloadKm / cycle.peakKm;
      assert.ok(
        deloadRatio >= 0.75 - 0.000001 &&
          deloadRatio <= 0.8 + 0.000001,
        `${fixture.id}: week ${cycle.deloadWeek} deload ratio must stay in ` +
          `the 20-25% band; peak=${cycle.peakKm}, deload=${cycle.deloadKm}`,
      );
    }

    if (brief.readinessLevel === "underprepared") {
      assert.equal(loadingWeeks, 2, `${fixture.id}: underprepared cadence`);
      assert.ok(
        deloadWeeks.every((weekNumber) => weekNumber % 3 === 0),
        `${fixture.id}: underprepared deloads must use a 2:1 cadence`,
      );
    }
  }
});

Deno.test("deload serialization preserves the 75% lower band at the edge", () => {
  const brief = manualBrief({
    requestedRaceType: "5K",
    weeklyVolume: "weekly_volume_1",
    longestRun: "longest_run_1",
    trainingDays: 4,
  });
  const cyclePeak = Math.max(...brief.volumeCurve.slice(0, 3));

  assert.equal(cyclePeak, 8.6);
  assert.equal(brief.volumeCurve[3], 6.5);
  assert.ok(brief.volumeCurve[3] >= cyclePeak * 0.75);
  assertAcwrBounded(brief);
});

Deno.test("volume curve applies a 2:1 deload cycle for underprepared runners", () => {
  const brief = manualBrief({
    requestedRaceType: "5K",
    weeklyVolume: "weekly_volume_0",
    longestRun: "longest_run_0",
    trainingDays: 3,
    planIntensity: "ambitious",
  });

  assert.equal(brief.readinessLevel, "underprepared");
  assert.equal(
    brief.volumeCurve[2],
    ceil1(Math.max(...brief.volumeCurve.slice(0, 2)) * 0.75),
  );
  assert.equal(brief.intensityPolicy.easyVolumeShareMin, 0.8);
  assert.equal(brief.intensityPolicy.maxQualitySessions, 1);

  const conservative = manualBrief({
    requestedRaceType: "5K",
    weeklyVolume: "weekly_volume_0",
    longestRun: "longest_run_0",
    trainingDays: 3,
    planIntensity: "conservative",
  });
  assert.ok(
    brief.volumeCurve[0] > conservative.volumeCurve[0],
    "ambitious intensity should select the upper safe weekly ramp",
  );
});

Deno.test("feasibility emits stable canonical verdict, reason, and alternative keys", () => {
  const reachable = manualBrief({
    requestedRaceType: "half_marathon",
    weeklyVolume: "weekly_volume_4",
    longestRun: "longest_run_4",
  });
  const lowVolumeTenK = manualBrief({
    requestedRaceType: "10K",
    weeklyVolume: "weekly_volume_2",
    longestRun: "longest_run_2",
    trainingDays: 3,
  });
  const completionOnly = manualBrief({
    requestedRaceType: "5K",
    weeklyVolume: "weekly_volume_0",
    longestRun: "longest_run_0",
    trainingDays: 3,
  });
  const notReachable = manualBrief({
    requestedRaceType: "marathon",
    weeklyVolume: "weekly_volume_2",
    longestRun: "longest_run_2",
    trainingDays: 2,
    raceDate: new Date("2026-06-29T00:00:00Z"),
  });

  assert.deepEqual(reachable.feasibility, {
    verdict: "stretch",
    reason: "feasibility_stretch",
    alternatives: ["later_race_date", "completion_goal"],
  });
  assert.deepEqual(lowVolumeTenK.feasibility, {
    verdict: "completionOnly",
    reason: "feasibility_completion_only",
    alternatives: ["shorter_race", "later_race_date", "completion_goal"],
  });
  assert.deepEqual(completionOnly.feasibility, {
    verdict: "notReachable",
    reason: "feasibility_not_reachable",
    alternatives: [
      "shorter_race",
      "later_race_date",
      "completion_goal",
    ],
  });
  assert.deepEqual(notReachable.feasibility, {
    verdict: "notReachable",
    reason: "feasibility_not_reachable",
    alternatives: [
      "shorter_race",
      "later_race_date",
      "completion_goal",
    ],
  });
  assert.equal(reachable.longRunShareMax, 0.3);
  assert.equal(notReachable.longRunShareMax, 0.35);
  assert.deepEqual(reachable.intensityPolicy, {
    easyVolumeShareMin: 0.8,
    maxQualitySessions: 2,
  });
});
