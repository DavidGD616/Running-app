import { strict as assert } from "node:assert";
import {
  buildFitnessModel,
  clampPaceZonesToObserved,
  type FitnessPaceZones,
  pacesFromVdot,
  paceZonesFromVdot,
  resolveFitnessPerformance,
  riegelProjectTimeSec,
  vdotFromPerformance,
  workoutTargetForZone,
} from "./fitness-model.ts";
import { StravaPaceZonesSchema, WorkoutTargetSchema } from "./schema.ts";

function assertClose(
  actual: number,
  expected: number,
  tolerance = 0.001,
): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}.`,
  );
}

function numericPaceZones(): FitnessPaceZones {
  return paceZonesFromVdot(45.26300308121324);
}

Deno.test("vdotFromPerformance implements the published Daniels equations", () => {
  // Public Daniels/VDOT calculator equivalencies: 10K 45:00 is about 45.26
  // VDOT; 5K 21:43 is about 45.23. The assertions use raw equation output so
  // whole-second display rounding cannot hide a formula regression.
  assertClose(vdotFromPerformance(10, 45 * 60), 45.2630030812);
  assertClose(vdotFromPerformance(5, 21 * 60 + 43), 45.2260523606);
  assertClose(vdotFromPerformance(5, 20 * 60), 49.8062334281);
  assertClose(vdotFromPerformance(10, 40 * 60), 51.9440826680);
});

Deno.test("vdotFromPerformance rejects invalid performances explicitly", () => {
  for (
    const [distanceKm, timeSec] of [
      [0, 2_400],
      [-5, 2_400],
      [10, 0],
      [10, Number.POSITIVE_INFINITY],
    ]
  ) {
    assert.throws(
      () => vdotFromPerformance(distanceKm, timeSec),
      RangeError,
    );
  }
});

Deno.test("pacesFromVdot uses the prescribed Daniels intensity bands", () => {
  const paces = pacesFromVdot(49.806233428066335); // 5K in 20:00.

  assert.deepEqual(paces, {
    easy: { paceMinSecPerKm: 294, paceMaxSecPerKm: 353 },
    marathon: { paceMinSecPerKm: 266, paceMaxSecPerKm: 291 },
    threshold: { paceMinSecPerKm: 256, paceMaxSecPerKm: 268 },
    interval: { paceMinSecPerKm: 231, paceMaxSecPerKm: 241 },
    repetition: { paceMinSecPerKm: 214, paceMaxSecPerKm: 222 },
  });
});

Deno.test("pace zones are valid and strictly faster as Daniels intensity increases", () => {
  for (const vdot of [25, 35, 45, 55, 65]) {
    const paces = pacesFromVdot(vdot);
    const ordered = [
      paces.easy,
      paces.marathon,
      paces.threshold,
      paces.interval,
      paces.repetition,
    ];

    for (const range of ordered) {
      assert.ok(Number.isInteger(range.paceMinSecPerKm));
      assert.ok(Number.isInteger(range.paceMaxSecPerKm));
      assert.ok(range.paceMinSecPerKm > 0);
      assert.ok(range.paceMinSecPerKm <= range.paceMaxSecPerKm);
    }

    for (let index = 0; index < ordered.length - 1; index++) {
      const current = ordered[index];
      const next = ordered[index + 1];
      assert.ok(
        next.paceMinSecPerKm < current.paceMinSecPerKm &&
          next.paceMaxSecPerKm < current.paceMaxSecPerKm,
        `VDOT ${vdot} should make ${index + 1} faster than ${index}.`,
      );
    }
  }
});

Deno.test("higher VDOT yields faster pace endpoints in every Daniels zone", () => {
  const lower = pacesFromVdot(35);
  const higher = pacesFromVdot(55);

  for (
    const zone of [
      "easy",
      "marathon",
      "threshold",
      "interval",
      "repetition",
    ] as const
  ) {
    assert.ok(higher[zone].paceMinSecPerKm < lower[zone].paceMinSecPerKm);
    assert.ok(higher[zone].paceMaxSecPerKm < lower[zone].paceMaxSecPerKm);
  }
});

Deno.test("paceZonesFromVdot expands core Daniels paces into every plan zone", () => {
  const planZones = paceZonesFromVdot(45.26300308121324);

  assert.deepEqual(Object.keys(planZones).sort(), [
    "easy",
    "intervals",
    "longRun",
    "racePace",
    "recovery",
    "steady",
    "strides",
    "tempo",
    "threshold",
  ]);
  assert.deepEqual(planZones.recovery, planZones.easy);
  assert.deepEqual(planZones.longRun, planZones.easy);
  assert.deepEqual(planZones.steady, planZones.racePace);
  assert.deepEqual(planZones.tempo, planZones.threshold);
  assert.ok(
    planZones.strides.paceMaxSecPerKm! <
      planZones.intervals.paceMinSecPerKm!,
  );
  assert.deepEqual(StravaPaceZonesSchema.parse(planZones), planZones);
});

Deno.test("source resolution always prefers accepted target over manual and Strava evidence", () => {
  const performance = resolveFitnessPerformance({
    goal: { race: "race_half_marathon" },
    acceptedRaceTarget: {
      distanceKm: 10,
      primaryTimeMs: 2_400_000,
      evidence: [{
        metric: "race_target_observed_performance",
        date: "2026-06-01",
        value: 1,
        unit: "performance",
      }],
    },
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 3_000_000,
    },
    stravaCoachingProfile: {
      raceTargets: [{ distanceKm: 21.097, primaryTimeSec: 7_200 }],
    },
  });

  assert.deepEqual(performance, {
    source: "acceptedRaceTarget",
    distanceKm: 10,
    timeSec: 2_400,
    inputDistanceKm: 10,
    inputTimeSec: 2_400,
    wasProjectedToGoalDistance: false,
  });
});

Deno.test("unsupported accepted targets fall through to manual then Strava evidence", () => {
  const manualFallback = resolveFitnessPerformance({
    goal: { race: "race_10k" },
    acceptedRaceTarget: {
      distanceKm: 10,
      primaryTimeMs: 2_100_000,
      evidence: [],
    },
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 2_700_000,
    },
    stravaCoachingProfile: {
      raceTargets: [{ distanceKm: 10, primaryTimeSec: 2_400 }],
    },
  });

  assert.ok(manualFallback != null);
  assert.equal(manualFallback.source, "manualBenchmark");
  assert.equal(manualFallback.timeSec, 2_700);

  const stravaFallback = resolveFitnessPerformance({
    goal: { race: "race_10k" },
    acceptedRaceTarget: {
      distanceKm: 10,
      primaryTimeMs: 2_100_000,
      evidence: [{ metric: "", date: "", value: 0, unit: "" }],
    },
    stravaCoachingProfile: {
      raceTargets: [{ distanceKm: 10, primaryTimeSec: 2_400 }],
    },
  });

  assert.ok(stravaFallback != null);
  assert.equal(stravaFallback.source, "stravaBestEffort");
  assert.equal(stravaFallback.timeSec, 2_400);
});

Deno.test("manual fallback projects a benchmark to the declared goal with Riegel 1.06", () => {
  const projectedTimeSec = riegelProjectTimeSec(3_000, 10, 21.097);
  const performance = resolveFitnessPerformance({
    goal: { race: "race_half_marathon" },
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 3_000_000,
    },
  });

  assert.ok(performance != null);
  assert.equal(performance.source, "manualBenchmark");
  assert.equal(performance.inputDistanceKm, 10);
  assert.equal(performance.inputTimeSec, 3_000);
  assert.equal(performance.distanceKm, 21.097);
  assertClose(performance.timeSec, projectedTimeSec);
  assert.equal(performance.wasProjectedToGoalDistance, true);
  assertClose(projectedTimeSec, 6_619.0429591243);
});

Deno.test("Strava race targets and raw best efforts are deterministic final fallbacks", () => {
  const stravaRaceTarget = resolveFitnessPerformance({
    goal: { race: "race_half_marathon" },
    stravaCoachingProfile: {
      raceTargets: [
        { distanceKm: 10, primaryTimeSec: 2_700 },
        { distanceKm: 21.097, primaryTimeSec: 6_300 },
      ],
    },
  });
  assert.ok(stravaRaceTarget != null);
  assert.equal(stravaRaceTarget.source, "stravaBestEffort");
  assert.equal(stravaRaceTarget.distanceKm, 21.097);
  assert.equal(stravaRaceTarget.timeSec, 6_300);

  const rawBestEffort = resolveFitnessPerformance({
    stravaCoachingProfile: {
      bestEfforts: [{ distanceMeters: 10_000, movingTimeSec: 2_700 }],
    },
  });
  assert.ok(rawBestEffort != null);
  assert.equal(rawBestEffort.source, "stravaBestEffort");
  assert.equal(rawBestEffort.distanceKm, 10);
  assert.equal(rawBestEffort.timeSec, 2_700);
});

Deno.test("an explicit no-pace-evidence signal emits effort-only pace zones", () => {
  const model = buildFitnessModel({
    acceptedRaceTarget: {
      distanceKm: 10,
      primaryTimeMs: 2_700_000,
      evidence: [{
        metric: "race_target_observed_performance",
        date: "2026-06-01",
        value: 1,
        unit: "performance",
      }],
    },
    stravaCoachingProfile: { hasPaceEvidence: false },
  });

  assert.equal(model.source, "acceptedRaceTarget");
  assert.ok(model.vdot != null);
  assert.ok(model.paces != null);
  assert.equal(model.hasPaceEvidence, false);
  assert.equal(model.targetType, "effort");
  for (const zone of Object.values(model.paceZones)) {
    assert.equal(zone.paceMinSecPerKm, null);
    assert.equal(zone.paceMaxSecPerKm, null);
  }

  const target = workoutTargetForZone(model, "interval");
  assert.deepEqual(target, {
    schemaVersion: 1,
    type: "effort",
    zone: "interval",
    paceMinSecPerKm: null,
    paceMaxSecPerKm: null,
  });
  assert.deepEqual(WorkoutTargetSchema.parse(target), target);
});

Deno.test("manual benchmark evidence emits schema-compatible pace targets", () => {
  const model = buildFitnessModel({
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 2_700_000,
    },
  });

  assert.equal(model.source, "manualBenchmark");
  assert.equal(model.targetType, "pace");
  for (const zone of Object.values(model.paceZones)) {
    assert.ok(Number.isInteger(zone.paceMinSecPerKm));
    assert.ok(Number.isInteger(zone.paceMaxSecPerKm));
    assert.ok(zone.paceMinSecPerKm! <= zone.paceMaxSecPerKm!);
  }

  const target = workoutTargetForZone(model, "threshold");
  assert.equal(target.type, "pace");
  assert.equal(target.zone, "threshold");
  assert.ok(target.paceMinSecPerKm != null);
  assert.ok(target.paceMaxSecPerKm != null);
  assert.deepEqual(WorkoutTargetSchema.parse(target), target);
});

Deno.test("observed Strava zones clamp VDOT ranges without mutating input", () => {
  const baseZones = numericPaceZones();
  const originalZones = structuredClone(baseZones);
  const clamped = clampPaceZonesToObserved(baseZones, {
    easy: { paceMinSecPerKm: 330, paceMaxSecPerKm: 340 },
    threshold: { paceMinSecPerKm: 280 },
    intervals: { paceMinSecPerKm: 200, paceMaxSecPerKm: 205 },
  });

  assert.deepEqual(baseZones, originalZones);
  assert.deepEqual(clamped.easy, {
    paceMinSecPerKm: 330,
    paceMaxSecPerKm: 340,
  });
  assert.equal(clamped.threshold.paceMinSecPerKm, 280);
  assert.equal(
    clamped.threshold.paceMaxSecPerKm,
    baseZones.threshold.paceMaxSecPerKm,
  );
  assert.deepEqual(clamped.intervals, {
    paceMinSecPerKm: 205,
    paceMaxSecPerKm: 205,
  });
});

Deno.test("buildFitnessModel clamps observed zones by default and can opt out", () => {
  const profileData = {
    acceptedRaceTarget: {
      distanceKm: 10,
      primaryTimeMs: 2_700_000,
      evidence: [{
        metric: "race_target_observed_performance",
        date: "2026-06-01",
        value: 1,
        unit: "performance",
      }],
    },
    stravaCoachingProfile: {
      hasPaceEvidence: true,
      paceZones: {
        easy: { paceMinSecPerKm: 330, paceMaxSecPerKm: 340 },
      },
    },
  };
  const defaultModel = buildFitnessModel(profileData);
  const unclampedModel = buildFitnessModel({
    profileData,
    clampObservedPaceZones: false,
  });

  assert.deepEqual(defaultModel.paceZones.easy, {
    paceMinSecPerKm: 330,
    paceMaxSecPerKm: 340,
  });
  assert.ok(unclampedModel.paceZones.easy.paceMinSecPerKm! < 330);
  assert.ok(unclampedModel.paceZones.easy.paceMaxSecPerKm! > 340);
});

Deno.test("invalid observed ranges are ignored and missing evidence remains effort-only", () => {
  const model = buildFitnessModel({
    stravaCoachingProfile: {
      hasPaceEvidence: true,
      paceZones: {
        easy: { paceMinSecPerKm: 500, paceMaxSecPerKm: 300 },
      },
    },
  });

  assert.equal(model.source, "none");
  assert.equal(model.vdot, null);
  assert.equal(model.targetType, "effort");
  assert.deepEqual(model.observedPaceZones, {});
});
