import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";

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

function floor1(value: number): number {
  return Math.floor(value * 10) / 10;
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
  assert.ok(
    brief.longRunCeilingKm >= 22,
    `long-run ceiling should respect current long-run base, got ${brief.longRunCeilingKm}`,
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
  // 75% of the prior peak. The final pre-taper week is intentionally exempt.
  assert.equal(
    first.volumeCurve[3],
    floor1(Math.max(...first.volumeCurve.slice(0, 3)) * 0.75),
  );
  assert.equal(
    first.volumeCurve[7],
    floor1(Math.max(...first.volumeCurve.slice(0, 7)) * 0.75),
  );

  for (let index = 4; index < first.volumeCurve.length; index += 1) {
    const trailingFourWeeks = first.volumeCurve.slice(index - 4, index);
    const trailingMean = trailingFourWeeks.reduce(
      (sum, volume) => sum + volume,
      0,
    ) / trailingFourWeeks.length;
    assert.ok(
      first.volumeCurve[index] <= trailingMean * 1.3 + 0.000001,
      `week ${index + 1} exceeds its 1.3 ACWR cap`,
    );
  }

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
    floor1(Math.max(...brief.volumeCurve.slice(0, 2)) * 0.75),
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
  const stretch = manualBrief({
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
    verdict: "reachable",
    reason: "feasibility_reachable",
    alternatives: [],
  });
  assert.deepEqual(stretch.feasibility, {
    verdict: "stretch",
    reason: "feasibility_stretch",
    alternatives: ["later_race_date", "completion_goal"],
  });
  assert.deepEqual(completionOnly.feasibility, {
    verdict: "completionOnly",
    reason: "feasibility_completion_only",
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
