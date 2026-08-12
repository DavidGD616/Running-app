import { strict as assert } from "node:assert";
import {
  applyDeterministicFitnessTargets,
  buildCandidatePlan,
  type BuildCandidatePlanInput,
  buildPrimaryCandidatePlan,
  type CandidatePlan,
  comparePlanBuilderOutput,
  resolvePlanBuilderMode,
  resolveStravaCoachingProfileSnapshot,
} from "./candidate-builder.ts";
import { buildCoachingBrief } from "./coaching-brief.ts";
import { buildFitnessModel } from "./fitness-model.ts";
import { GOLDEN_PLAN_FIXTURES } from "./fixtures/golden-plan-fixtures.ts";
import { GeneratedPlanSchema, type GeneratedSession } from "./schema.ts";

const evidencePoint = {
  metric: "synthetic_metric",
  date: "2026-06-30",
  value: 42,
  unit: "synthetic_unit",
};

function completeSnapshot(dataThroughDate = "2026-06-30") {
  const snapshotEvidencePoint = { ...evidencePoint, date: dataThroughDate };

  return {
    dataConfidence: "high",
    hasUsableRunHistory: true,
    hasPaceEvidence: true,
    terrain: "rolling",
    provenance: {
      source: "strava",
      syncedAt: `${dataThroughDate}T12:00:00.000Z`,
      dataWindow: "365d",
      dataFromDate: "2025-07-01",
      dataThroughDate,
      activityCount: 48,
      runActivityCount: 42,
      confidence: "high",
    },
    trainingBase: [snapshotEvidencePoint],
    endurance: [snapshotEvidencePoint],
    speedMarkers: [snapshotEvidencePoint],
    currentBase: [
      {
        ...snapshotEvidencePoint,
        metric: "current_base_median_weekly_km",
      },
    ],
    recentState: [
      {
        ...snapshotEvidencePoint,
        metric: "recent_state_days_since_last_run",
      },
    ],
    experience: [
      {
        ...snapshotEvidencePoint,
        metric: "experience_verified_long_run_ceiling_km",
      },
    ],
    recoveryGuardrails: [],
    raceTargets: [],
    planFocus: { category: "endurance", summary: "Build durable endurance." },
    paceZones: {},
  };
}

Deno.test("candidate builder is importable without starting an HTTP server", () => {
  const builder: (
    input: BuildCandidatePlanInput,
  ) => Promise<Response | CandidatePlan> = buildCandidatePlan;

  if (typeof builder !== "function") {
    throw new Error("Expected buildCandidatePlan to be an importable function");
  }
});

Deno.test("candidate builder resolves rollout modes conservatively", () => {
  assert.equal(resolvePlanBuilderMode("shadow"), "shadow");
  assert.equal(resolvePlanBuilderMode("primary"), "primary");
  assert.equal(resolvePlanBuilderMode("legacy"), "legacy");
  assert.equal(resolvePlanBuilderMode("unexpected"), "primary");
});

Deno.test("primary candidate builder finalizes every golden plan without prose or a network call", () => {
  for (const fixture of GOLDEN_PLAN_FIXTURES) {
    const coachingBrief = buildCoachingBrief({
      profileData: fixture.profile,
      startDate: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: fixture.input.goal.race,
    });
    const result = buildPrimaryCandidatePlan({
      generationProfileWithPlanStartDate: fixture.profile,
      sanitizedGenerationProfile: fixture.profile,
      generationStartedAt: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      resolvedPlanStartDate: fixture.dimensions.planStartDate,
      locale: "en",
      coachingBrief,
      expectedWeeks: coachingBrief.planLengthWeeks,
      stravaSnapshotSource: fixture.profile.stravaCoachingProfile,
    });

    assert.equal(result instanceof Response, false, fixture.id);
    if (result instanceof Response) continue;
    assert.equal(result.generatedLocale, undefined, fixture.id);
    assert.ok(result.sessions.some((session) => session.type === "raceDay"));
    for (const session of result.sessions) {
      assert.equal(session.status, "upcoming", fixture.id);
      assert.equal(session.description, null, fixture.id);
      assert.equal(typeof session.coachNoteKey, "string", fixture.id);
      assert.ok(Array.isArray(session.workoutSteps), fixture.id);
    }
    GeneratedPlanSchema.parse({ ...result, id: `test-${fixture.id}` });
  }
});

Deno.test("candidate entry defaults to the deterministic builder", async () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const coachingBrief = buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
  const result = await buildCandidatePlan({
    generationProfileWithPlanStartDate: fixture.profile,
    sanitizedGenerationProfile: fixture.profile,
    generationStartedAt: new Date(
      `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
    ),
    resolvedPlanStartDate: fixture.dimensions.planStartDate,
    locale: "es",
    coachingBrief,
    expectedWeeks: coachingBrief.planLengthWeeks,
    stravaSnapshotSource: undefined,
  });

  assert.equal(result instanceof Response, false);
  if (result instanceof Response) return;
  assert.equal(result.generatedLocale, undefined);
  assert.ok(result.sessions.every((session) => session.description === null));
});

Deno.test("candidate builder summarizes a stable structured shadow diff", () => {
  const diff = comparePlanBuilderOutput(
    {
      totalWeeks: 2,
      sessions: [
        { weekNumber: 1, distanceKm: 4, type: "easyRun" },
        { weekNumber: 2, distanceKm: 6, type: "longRun" },
      ],
    },
    {
      totalWeeks: 2,
      sessions: [
        { weekNumber: 1, distanceKm: 5, type: "easyRun" },
        { weekNumber: 1, distanceKm: 2.5, type: "strides" },
        { weekNumber: 2, distanceKm: 6, type: "longRun" },
      ],
    },
  );

  assert.deepEqual(diff, {
    legacy: {
      totalWeeks: 2,
      sessionCount: 2,
      weeklyVolumesKm: { "1": 4, "2": 6 },
      sessionTypes: { easyRun: 1, longRun: 1 },
    },
    deterministic: {
      totalWeeks: 2,
      sessionCount: 3,
      weeklyVolumesKm: { "1": 7.5, "2": 6 },
      sessionTypes: { easyRun: 1, longRun: 1, strides: 1 },
    },
    totalWeeksDelta: 0,
    sessionCountDelta: 1,
    weeklyVolumeDeltaKm: { "1": 3.5, "2": 0 },
  });
});

Deno.test("candidate builder replaces LLM pace targets with deterministic fitness targets", () => {
  const model = buildFitnessModel({
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 2_700_000,
    },
  });
  const [session] = applyDeterministicFitnessTargets([
    generatedRunSession({
      type: "easyRun",
      targetZone: "interval",
      workoutTarget: {
        schemaVersion: 1,
        type: "pace",
        zone: "interval",
        paceMinSecPerKm: 180,
        paceMaxSecPerKm: 190,
      },
    }),
  ], model);

  assert.equal(session.targetZone, "easy");
  assert.deepEqual(session.workoutTarget, {
    schemaVersion: 1,
    type: "pace",
    zone: "easy",
    paceMinSecPerKm: model.paceZones.easy.paceMinSecPerKm,
    paceMaxSecPerKm: model.paceZones.easy.paceMaxSecPerKm,
  });
});

Deno.test("candidate builder preserves effort-only fitness targets", () => {
  const model = buildFitnessModel({
    manualFitness: {
      benchmark: "benchmark_10k",
      benchmarkTimeMs: 2_700_000,
    },
    stravaCoachingProfile: { hasPaceEvidence: false },
  });
  const [session] = applyDeterministicFitnessTargets([
    generatedRunSession({ type: "thresholdRun" }),
  ], model);

  assert.deepEqual(session.workoutTarget, {
    schemaVersion: 1,
    type: "effort",
    zone: "threshold",
    paceMinSecPerKm: null,
    paceMaxSecPerKm: null,
  });
});

Deno.test(
  "candidate builder preserves a complete model snapshot over a legacy partial source",
  () => {
    const modelSnapshot = completeSnapshot();
    const legacySourceSnapshot = {
      dataConfidence: "limited",
      terrain: "flat",
      trainingBase: [{ ...evidencePoint, value: 4 }],
    };

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      legacySourceSnapshot,
    );

    assert.deepEqual(resolved, modelSnapshot);
  },
);

function generatedRunSession(
  overrides: Partial<GeneratedSession> = {},
): GeneratedSession {
  return {
    id: "w1-2026-06-01-easyRun",
    date: "2026-06-01",
    weekNumber: 1,
    type: "easyRun",
    phase: "base",
    distanceKm: 5,
    durationMinutes: 30,
    coachNote: "Legacy draft note.",
    targetZone: "easy",
    warmUpMinutes: null,
    coolDownMinutes: null,
    intervalReps: null,
    intervalRepDistanceMeters: null,
    intervalRecoverySeconds: null,
    strideReps: null,
    strideSeconds: null,
    strideRecoverySeconds: null,
    workoutTarget: {
      schemaVersion: 1,
      type: "pace",
      zone: "easy",
      paceMinSecPerKm: 300,
      paceMaxSecPerKm: 330,
    },
    ...overrides,
  };
}

Deno.test(
  "candidate builder keeps the newer complete model snapshot over an older complete source",
  () => {
    const modelSnapshot = completeSnapshot("2026-06-30");
    const olderSourceSnapshot = completeSnapshot("2026-05-31");

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      olderSourceSnapshot,
    );

    assert.deepEqual(resolved, modelSnapshot);
  },
);

Deno.test(
  "candidate builder adopts a newer complete source over an older complete model snapshot",
  () => {
    const modelSnapshot = completeSnapshot("2026-05-31");
    const sourceSnapshot = completeSnapshot("2026-06-30");

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      sourceSnapshot,
    );

    assert.deepEqual(resolved, sourceSnapshot);
  },
);

Deno.test(
  "candidate builder migrates a legacy model snapshot from a complete source",
  () => {
    const legacyModelSnapshot = {
      dataConfidence: "limited",
      terrain: "notSure",
    };
    const sourceSnapshot = completeSnapshot();

    const resolved = resolveStravaCoachingProfileSnapshot(
      legacyModelSnapshot,
      sourceSnapshot,
    );

    assert.deepEqual(resolved, sourceSnapshot);
  },
);
