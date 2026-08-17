import { strict as assert } from "node:assert";
import { buildFitnessModel } from "./fitness-model.ts";
import { GeneratedSessionSchema } from "./schema.ts";
import {
  buildSessionParameters,
  type BuildSessionParametersInput,
  estimatedPaceSecPerKm,
  minimumUsefulDistanceKmForSession,
  qualityVolumeKmForSession,
} from "./session-params.ts";

function paceTargetSource() {
  return buildFitnessModel({
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 2_700_000,
    },
  });
}

function effortTargetSource() {
  return buildFitnessModel({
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
}

function baseInput(
  overrides: Partial<BuildSessionParametersInput> = {},
): BuildSessionParametersInput {
  return {
    raceType: "halfMarathon",
    phase: "specific",
    slot: "easy",
    weeklyTargetKm: 50,
    longRunCeilingKm: 22,
    longRunShareMax: 0.3,
    intensityPolicy: {
      easyVolumeShareMin: 0.8,
      maxQualitySessions: 2,
    },
    targetSource: paceTargetSource(),
    runDays: 4,
    ...overrides,
  };
}

function schemaSession(
  fields: ReturnType<typeof buildSessionParameters>,
) {
  return {
    id: "generated-session",
    date: "2026-09-14",
    weekNumber: 1,
    coachNote: null,
    ...fields,
  };
}

Deno.test("quality parameters use concrete structure and remain schema-valid", () => {
  const session = buildSessionParameters(baseInput({
    slot: "quality",
    qualityIntent: "intervals",
    allocatedDistanceKm: 8,
  }));

  assert.equal(session.type, "intervals");
  assert.equal(session.targetZone, "interval");
  assert.equal(session.distanceKm, 8);
  assert.equal(session.warmUpMinutes, 12);
  assert.equal(session.coolDownMinutes, 8);
  assert.ok((session.intervalReps ?? 0) >= 2);
  assert.ok((session.intervalRepDistanceMeters ?? 0) >= 100);
  assert.equal(session.intervalRecoverySeconds, 90);
  assert.equal(session.workoutTarget?.type, "pace");
  assert.ok(session.workoutTarget?.paceMinSecPerKm != null);
  assert.ok(session.workoutTarget?.paceMaxSecPerKm != null);
  const easyPaceSecPerKm = estimatedPaceSecPerKm(
    { raceType: "halfMarathon", targetSource: paceTargetSource() },
    "easy",
  );
  assert.equal(
    qualityVolumeKmForSession(session, easyPaceSecPerKm),
    8 - (session.warmUpMinutes! + session.coolDownMinutes!) * 60 /
        easyPaceSecPerKm,
  );
  assert.deepEqual(
    GeneratedSessionSchema.parse(schemaSession(session)),
    schemaSession(session),
  );
});

Deno.test("quality budget is cumulative and the final unsafe slot becomes easy", () => {
  const capped = buildSessionParameters(baseInput({
    slot: "threshold",
    allocatedDistanceKm: 10,
    qualityVolumeUsedKm: 3,
  }));

  assert.equal(capped.type, "thresholdRun");
  assert.equal(capped.distanceKm, 10);
  const easyPaceSecPerKm = estimatedPaceSecPerKm(
    { raceType: "halfMarathon", targetSource: paceTargetSource() },
    "easy",
  );
  assert.ok(
    3 + qualityVolumeKmForSession(capped, easyPaceSecPerKm) <= 50 * 0.2,
    "cumulative quality volume must not exceed 20% of the week",
  );

  const downgraded = buildSessionParameters(baseInput({
    slot: "tempo",
    allocatedDistanceKm: 8,
    qualityVolumeUsedKm: 9,
  }));
  assert.equal(downgraded.type, "easyRun");
  assert.equal(downgraded.targetZone, "easy");
  assert.equal(downgraded.distanceKm, 8);
  assert.equal(qualityVolumeKmForSession(downgraded), 0);
  assert.equal(downgraded.warmUpMinutes, null);
  assert.equal(downgraded.coolDownMinutes, null);

  const countDowngraded = buildSessionParameters(baseInput({
    slot: "quality",
    qualityIntent: "racePace",
    allocatedDistanceKm: 8,
    qualitySessionsUsed: 2,
  }));
  assert.equal(countDowngraded.type, "easyRun");
});

Deno.test("two quality sessions fit a 45 km week by charging work only", () => {
  const first = buildSessionParameters(baseInput({
    weeklyTargetKm: 45,
    slot: "tempo",
    allocatedDistanceKm: 7,
  }));
  const easyPaceSecPerKm = estimatedPaceSecPerKm(
    { raceType: "halfMarathon", targetSource: paceTargetSource() },
    "easy",
  );
  const firstWorkKm = qualityVolumeKmForSession(first, easyPaceSecPerKm);
  const second = buildSessionParameters(baseInput({
    weeklyTargetKm: 45,
    slot: "threshold",
    allocatedDistanceKm: 7,
    qualityVolumeUsedKm: firstWorkKm,
    qualitySessionsUsed: 1,
  }));

  assert.equal(first.type, "tempoRun");
  assert.equal(second.type, "thresholdRun");
  assert.ok(
    firstWorkKm + qualityVolumeKmForSession(second, easyPaceSecPerKm) <=
      45 * 0.2,
  );
  assert.ok((first.distanceKm ?? 0) > firstWorkKm);
  assert.ok(
    (second.distanceKm ?? 0) > qualityVolumeKmForSession(
      second,
      easyPaceSecPerKm,
    ),
  );
});

Deno.test("quality shells scale with allocated distance", () => {
  const cases = [
    {
      distanceKm: 6,
      weeklyTargetKm: 50,
      warmUpMinutes: 10,
      coolDownMinutes: 5,
    },
    {
      distanceKm: 8,
      weeklyTargetKm: 50,
      warmUpMinutes: 12,
      coolDownMinutes: 8,
    },
    {
      distanceKm: 10,
      weeklyTargetKm: 50,
      warmUpMinutes: 12,
      coolDownMinutes: 8,
    },
    {
      distanceKm: 12,
      weeklyTargetKm: 60,
      warmUpMinutes: 15,
      coolDownMinutes: 10,
    },
  ];

  for (const expected of cases) {
    const session = buildSessionParameters(baseInput({
      slot: "tempo",
      weeklyTargetKm: expected.weeklyTargetKm,
      allocatedDistanceKm: expected.distanceKm,
    }));
    assert.equal(session.type, "tempoRun");
    assert.equal(session.warmUpMinutes, expected.warmUpMinutes);
    assert.equal(session.coolDownMinutes, expected.coolDownMinutes);
    assert.ok(
      (session.durationMinutes ?? 0) >=
        expected.warmUpMinutes + expected.coolDownMinutes + 1,
    );
  }
});

Deno.test("small quality allocations remain real workouts at low weekly volume", () => {
  const session = buildSessionParameters(baseInput({
    weeklyTargetKm: 20,
    slot: "tempo",
    allocatedDistanceKm: 3.2,
  }));

  assert.equal(session.type, "tempoRun");
  assert.ok((session.distanceKm ?? 0) > 0);
  assert.ok((session.distanceKm ?? 0) <= 20 * 0.16);
});

Deno.test("minimum useful distance follows pace and race session profile", () => {
  const fiveKQuality = minimumUsefulDistanceKmForSession({
    raceType: "fiveK",
    slot: "tempo",
    targetSource: paceTargetSource(),
  });
  const marathonEasy = minimumUsefulDistanceKmForSession({
    raceType: "marathon",
    slot: "easy",
    targetSource: paceTargetSource(),
  });
  const slowRunner = buildFitnessModel({
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 3_600_000,
    },
  });
  const slowEasy = minimumUsefulDistanceKmForSession({
    raceType: "fiveK",
    slot: "easy",
    targetSource: slowRunner,
  });

  assert.ok(fiveKQuality > marathonEasy / 2);
  assert.ok(
    slowEasy < minimumUsefulDistanceKmForSession({
      raceType: "fiveK",
      slot: "easy",
      targetSource: paceTargetSource(),
    }),
  );
  assert.equal(
    minimumUsefulDistanceKmForSession({
      raceType: "fiveK",
      slot: "longRun",
      targetSource: paceTargetSource(),
    }),
    0,
  );
});

Deno.test("effort fallback keeps both workout-target pace endpoints null", () => {
  const session = buildSessionParameters(baseInput({
    slot: "easy",
    allocatedDistanceKm: 7,
    targetSource: effortTargetSource(),
  }));

  assert.equal(session.workoutTarget?.type, "effort");
  assert.equal(session.workoutTarget?.paceMinSecPerKm, null);
  assert.equal(session.workoutTarget?.paceMaxSecPerKm, null);
  assert.deepEqual(
    GeneratedSessionSchema.parse(schemaSession(session)),
    schemaSession(session),
  );
});

Deno.test("long runs preserve the ladder value instead of applying a weekly share clamp", () => {
  const half = buildSessionParameters(baseInput({
    slot: "longRun",
    weeklyTargetKm: 60,
    longRunCeilingKm: 16,
    longRunShareMax: 0.3,
    allocatedDistanceKm: 30,
  }));
  assert.equal(half.type, "longRun");
  assert.equal(half.distanceKm, 16);
  assert.equal(half.distanceKm, 16);

  const marathon = buildSessionParameters(baseInput({
    raceType: "marathon",
    slot: "longRun",
    weeklyTargetKm: 60,
    longRunCeilingKm: 30,
    longRunShareMax: 0.35,
    allocatedDistanceKm: 30,
  }));
  assert.equal(marathon.distanceKm, 30);
});

Deno.test("marathon long-run share is advisory in direct session generation", () => {
  const thirtyPercent = buildSessionParameters(baseInput({
    raceType: "marathon",
    slot: "longRun",
    weeklyTargetKm: 50,
    longRunCeilingKm: 32,
    longRunShareMax: 0.3,
  }));
  const thirtyFivePercent = buildSessionParameters(baseInput({
    raceType: "marathon",
    slot: "longRun",
    weeklyTargetKm: 50,
    longRunCeilingKm: 32,
    longRunShareMax: 0.35,
  }));

  assert.equal(thirtyPercent.distanceKm, 32);
  assert.equal(thirtyFivePercent.distanceKm, 32);
  assert.equal(thirtyPercent.distanceKm, thirtyFivePercent.distanceKm);
});

Deno.test("marathon peak long-run race-pace work counts without shell distance", () => {
  const easyOnly = buildSessionParameters(baseInput({
    raceType: "marathon",
    phase: "peak",
    slot: "longRun",
    longRunCeilingKm: 32,
    allocatedDistanceKm: 28,
  }));
  const session = buildSessionParameters(baseInput({
    raceType: "marathon",
    phase: "peak",
    slot: "longRun",
    longRunCeilingKm: 32,
    allocatedDistanceKm: 28,
    racePaceSegmentKm: 7,
  }));

  assert.equal(session.type, "longRun");
  assert.equal(session.racePaceSegmentKm, 7);
  assert.equal(qualityVolumeKmForSession(session), 7);
  assert.ok(
    (session.durationMinutes ?? 0) < (easyOnly.durationMinutes ?? 0),
  );
  GeneratedSessionSchema.parse(schemaSession(session));

  const nextQuality = buildSessionParameters(baseInput({
    raceType: "marathon",
    phase: "peak",
    slot: "quality",
    qualityIntent: "racePace",
    weeklyTargetKm: 35,
    allocatedDistanceKm: 8,
    qualityVolumeUsedKm: 7,
  }));
  assert.equal(nextQuality.type, "easyRun");
});

Deno.test("week-template aliases yield concrete stride and quality sessions", () => {
  const strides = buildSessionParameters(baseInput({
    slot: "strides",
    allocatedDistanceKm: 6,
  }));
  assert.equal(strides.type, "easyRun");
  assert.equal(strides.strideReps, 4);
  assert.equal(strides.strideSeconds, 20);
  assert.equal(strides.strideRecoverySeconds, 90);

  const threshold = buildSessionParameters(baseInput({
    slot: "quality",
    qualityIntent: "threshold",
    allocatedDistanceKm: 8,
  }));
  assert.equal(threshold.type, "thresholdRun");
  assert.equal(threshold.targetZone, "threshold");
});

Deno.test("zero allocated volume and explicit rest produce non-running sessions", () => {
  const zeroAllocation = buildSessionParameters(baseInput({
    slot: "easy",
    allocatedDistanceKm: 0,
  }));
  assert.equal(zeroAllocation.type, "restDay");
  assert.equal(zeroAllocation.workoutTarget, null);

  const rest = buildSessionParameters(baseInput({ slot: "rest" }));
  assert.deepEqual(rest, {
    type: "restDay",
    phase: null,
    distanceKm: null,
    durationMinutes: null,
    targetZone: null,
    warmUpMinutes: null,
    coolDownMinutes: null,
    intervalReps: null,
    intervalRepDistanceMeters: null,
    intervalRecoverySeconds: null,
    strideReps: null,
    strideSeconds: null,
    strideRecoverySeconds: null,
    workoutTarget: null,
  });
});

Deno.test("invalid safety inputs fail before parameter generation", () => {
  assert.throws(
    () => buildSessionParameters(baseInput({ weeklyTargetKm: 0 })),
    RangeError,
  );
  assert.throws(
    () => buildSessionParameters(baseInput({ longRunShareMax: 1.1 })),
    RangeError,
  );
  assert.throws(
    () => buildSessionParameters(baseInput({ runDays: 8 })),
    RangeError,
  );
});
