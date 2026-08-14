import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import { normalizeWeeklyVolumeRamp } from "./plan-rules.ts";
import type { CoachingBrief } from "./coaching-brief.ts";
import type { GeneratedSession } from "./schema.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";

const VOLUME_INVARIANT_EPSILON = 0.000001;

function session(
  overrides: Partial<GeneratedSession> & Pick<GeneratedSession, "id" | "date">,
): GeneratedSession {
  return {
    id: overrides.id,
    date: overrides.date,
    weekNumber: overrides.weekNumber ?? 1,
    type: overrides.type ?? "easyRun",
    distanceKm: overrides.distanceKm ?? 5,
    durationMinutes: overrides.durationMinutes ?? 35,
    coachNote: overrides.coachNote ?? null,
    targetZone: overrides.targetZone ?? "easy",
    warmUpMinutes: overrides.warmUpMinutes ?? null,
    coolDownMinutes: overrides.coolDownMinutes ?? null,
    intervalReps: overrides.intervalReps ?? null,
    intervalRepDistanceMeters: overrides.intervalRepDistanceMeters ?? null,
    intervalRecoverySeconds: overrides.intervalRecoverySeconds ?? null,
    strideReps: overrides.strideReps ?? null,
    strideSeconds: overrides.strideSeconds ?? null,
    strideRecoverySeconds: overrides.strideRecoverySeconds ?? null,
  };
}

// Two training sessions per week: one easy + one long. Distances chosen so the
// per-week total is easy to reason about.
function week(
  weekNumber: number,
  easyKm: number,
  longKm: number,
): GeneratedSession[] {
  const baseDate = new Date(Date.UTC(2026, 0, 5)); // Monday 2026-01-05.
  baseDate.setUTCDate(baseDate.getUTCDate() + (weekNumber - 1) * 7);
  const monday = baseDate.toISOString().slice(0, 10);
  const saturdayDate = new Date(baseDate);
  saturdayDate.setUTCDate(baseDate.getUTCDate() + 5);
  const saturday = saturdayDate.toISOString().slice(0, 10);
  return [
    session({
      id: `w${weekNumber}-easy`,
      date: monday,
      weekNumber,
      type: "easyRun",
      distanceKm: easyKm,
    }),
    session({
      id: `w${weekNumber}-long`,
      date: saturday,
      weekNumber,
      type: "longRun",
      distanceKm: longKm,
      targetZone: "longRun",
    }),
  ];
}

function weekVolume(
  sessions: GeneratedSession[],
  weekNumber: number,
): number {
  return sessions
    .filter((s) => s.weekNumber === weekNumber && s.type !== "restDay")
    .reduce((sum, s) => sum + (s.distanceKm ?? 0), 0);
}

function profileWithSummary(weeklyVolumeKm: number): Record<string, unknown> {
  return {
    goal: { race: "race_half_marathon", raceDate: null },
    fitness: {
      experience: "experience_intermediate",
      athleteSummary: {
        weeklyVolumeKm,
        acuteChronicRatio: 1.0,
        longestRecentRunKm: 12,
      },
    },
    schedule: { longRunDay: null, trainingDays: 2 },
  };
}

function profileWithStravaWeeklyVolume(
  weeklyVolumeKm: number,
  options: {
    confidence?: "high" | "medium" | "limited";
    guardrails?: Array<{ category: string }>;
    fallbackSummaryKm?: number | null;
  } = {},
): Record<string, unknown> {
  const confidence = options.confidence ?? "high";
  const fallbackSummaryKm = options.fallbackSummaryKm;

  return {
    goal: { race: "race_half_marathon", raceDate: null },
    fitness: {
      experience: "experience_intermediate",
      ...(fallbackSummaryKm == null ? {} : {
        athleteSummary: {
          weeklyVolumeKm: fallbackSummaryKm,
        },
      }),
    },
    stravaCoachingProfile: {
      dataConfidence: confidence,
      trainingBase: [
        {
          metric: "training_base_weekly_km",
          value: weeklyVolumeKm,
          unit: "km_per_week",
          date: "2026-05-01T00:00:00Z",
        },
      ],
      recoveryGuardrails: options.guardrails,
    },
    schedule: { longRunDay: null, trainingDays: 2 },
  };
}

function coachingBriefFixture(
  overrides: Partial<CoachingBrief> = {},
): CoachingBrief {
  const defaultEvidenceTarget = {
    distanceKm: null,
    timeSec: null,
    paceSecPerKm: null,
    confidence: "limited" as const,
    source: "manual" as const,
    supported: false,
    reason: "No evidence.",
  };

  return {
    raceType: "halfMarathon",
    readinessLevel: "prepared",
    confidence: "high",
    source: "strava",
    currentVolumeKmPerWeek: 20,
    currentRunsPerWeek: 4,
    recentLongRunKm: 12,
    planLengthWeeks: 8,
    phaseStrategy: [
      { phase: "base", weeks: 2, focus: "Aerobic foundation." },
      { phase: "build", weeks: 4, focus: "Build load." },
      { phase: "taperRace", weeks: 2, focus: "Freshen up." },
    ],
    maxWeeklyVolumeKm: 56,
    volumeCurve: [20, 23, 26, 29, 23, 33, 39, 28],
    longRunCeilingKm: 24,
    longRunShareMax: 0.3,
    intensityPolicy: {
      easyVolumeShareMin: 0.8,
      maxQualitySessions: 2,
    },
    feasibility: {
      verdict: "reachable",
      reason: "feasibility_reachable",
      alternatives: [],
    },
    weeklyRunDays: 4,
    taper: {
      weeks: 2,
      volumeReductionPercent: 30,
      finalWeekFocus: "Sharp and fresh.",
    },
    workoutEmphasis: [],
    evidenceTarget: { ...defaultEvidenceTarget },
    ambitiousTarget: {
      ...defaultEvidenceTarget,
      source: "manual",
      confidence: "limited",
    },
    constraints: [],
    rationale: [],
    ...overrides,
  };
}

function briefForScenarioFixture(
  fixture: (typeof SCENARIO_FIXTURES)[number],
): ReturnType<typeof buildCoachingBrief> {
  const input = fixture.request.professionalPlanInput;
  return buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: input.goal.race,
  });
}

type LoadingWeek = {
  weekNumber: number;
  volumeKm: number;
};

type LoadingCycle = {
  loadingWeekNumbers: number[];
  peakKm: number;
  peakWeekNumber: number;
  deloadKm: number | null;
  deloadWeekNumber: number | null;
};

type LoadingCadence = {
  loadingWeeksBeforeDeload: number;
  label: string;
  expectedDeloadWeekNumbers: number[];
};

// The documented raw cadence positions are normal 3:1 weeks 4, 8, 12, 16
// and underprepared 2:1 weeks 3, 6, 9, 12, 15. The entries below retain those
// positions only when they are before the taper for each supported plan length.
const DOCUMENTED_DELOAD_WEEK_NUMBERS: Readonly<
  Record<
    number,
    Readonly<{
      normal: readonly number[];
      underprepared: readonly number[];
    }>
  >
> = {
  8: { normal: [4], underprepared: [3, 6] },
  10: { normal: [4, 8], underprepared: [3, 6] },
  14: { normal: [4, 8], underprepared: [3, 6, 9] },
  18: { normal: [4, 8, 12], underprepared: [3, 6, 9, 12] },
};

function loadingCadenceForBrief(
  brief: ReturnType<typeof buildCoachingBrief>,
): LoadingCadence {
  const loadingWeeksBeforeDeload = brief.readinessLevel === "underprepared"
    ? 2
    : 3;
  const cycleLength = loadingWeeksBeforeDeload + 1;
  const taperStartWeekNumber = brief.planLengthWeeks - brief.taper.weeks + 1;
  const lastDeloadWeekNumber = taperStartWeekNumber - 2;
  const expectedDeloadWeekNumbers: number[] = [];

  // The documented cadence is 3:1 for normal readiness and 2:1 for
  // underprepared readiness. The loading week immediately before taper is
  // intentionally not a deload, so it is excluded from the expected positions.
  for (
    let weekNumber = cycleLength;
    weekNumber <= lastDeloadWeekNumber;
    weekNumber += cycleLength
  ) {
    expectedDeloadWeekNumbers.push(weekNumber);
  }

  return {
    loadingWeeksBeforeDeload,
    label: brief.readinessLevel === "underprepared"
      ? "underprepared 2:1"
      : "normal 3:1",
    expectedDeloadWeekNumbers,
  };
}

function loadingCyclesForBrief(
  fixtureId: string,
  brief: ReturnType<typeof buildCoachingBrief>,
  expectedDeloadWeekNumbers: readonly number[],
): LoadingCycle[] {
  const taperStartIndex = brief.volumeCurve.length - brief.taper.weeks;
  const cycles: LoadingCycle[] = [];
  let loadingStartIndex = 0;

  const addCycle = (
    loadingWeeks: LoadingWeek[],
    deloadWeekNumber: number | null,
  ): void => {
    assert.ok(
      loadingWeeks.length > 0,
      `${fixtureId}: every loading cycle must contain at least one loading week`,
    );
    const peakKm = Math.max(...loadingWeeks.map((week) => week.volumeKm));
    const peakWeek = loadingWeeks.find((week) => week.volumeKm === peakKm);
    assert.ok(
      peakWeek,
      `${fixtureId}: every loading cycle must have a finite loading peak`,
    );
    cycles.push({
      loadingWeekNumbers: loadingWeeks.map((week) => week.weekNumber),
      peakKm,
      peakWeekNumber: peakWeek.weekNumber,
      deloadKm: deloadWeekNumber == null
        ? null
        : brief.volumeCurve[deloadWeekNumber - 1],
      deloadWeekNumber,
    });
  };

  for (const deloadWeekNumber of expectedDeloadWeekNumbers) {
    const deloadIndex = deloadWeekNumber - 1;
    const loadingWeeks = brief.volumeCurve
      .slice(loadingStartIndex, deloadIndex)
      .map((volumeKm, index) => ({
        weekNumber: loadingStartIndex + index + 1,
        volumeKm,
      }));
    addCycle(loadingWeeks, deloadWeekNumber);
    loadingStartIndex = deloadIndex + 1;
  }

  if (loadingStartIndex < taperStartIndex) {
    const loadingWeeks = brief.volumeCurve
      .slice(loadingStartIndex, taperStartIndex)
      .map((volumeKm, index) => ({
        weekNumber: loadingStartIndex + index + 1,
        volumeKm,
      }));
    addCycle(loadingWeeks, null);
  }

  return cycles;
}

function assertSerializedAcwrBounded(
  fixtureId: string,
  brief: ReturnType<typeof buildCoachingBrief>,
): void {
  // The generator bootstraps the trailing window with four copies of the
  // current volume, clamped by the plan cap, before serializing week 1.
  const bootstrapVolumeKm = Math.min(
    brief.currentVolumeKmPerWeek,
    brief.maxWeeklyVolumeKm,
  );
  const trailingVolumes = Array.from({ length: 4 }, () => bootstrapVolumeKm);

  for (const [index, volume] of brief.volumeCurve.entries()) {
    const trailingFourWeeks = trailingVolumes.slice(-4);
    const trailingMean = trailingFourWeeks.reduce(
      (sum, trailingVolume) => sum + trailingVolume,
      0,
    ) / trailingFourWeeks.length;
    const acwrCap = trailingMean * 1.3;
    const weekNumber = index + 1;

    assert.ok(
      volume <= acwrCap + VOLUME_INVARIANT_EPSILON,
      `${fixtureId}: week ${weekNumber} serialized volume ${volume} exceeds ` +
        `ACWR cap ${acwrCap} from trailing mean ${trailingMean}`,
    );
    trailingVolumes.push(volume);
  }
}

Deno.test("normalizeWeeklyVolumeRamp raises generic low first week with high-confidence brief", () => {
  const sessions = [
    ...week(1, 2, 3), // 5 km low draft week
    ...week(2, 15, 25), // high second-week volume
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "mixed",
      confidence: "high",
      currentVolumeKmPerWeek: 50,
      maxWeeklyVolumeKm: 90,
      longRunCeilingKm: 90,
    }),
  );

  const w1 = weekVolume(result, 1);
  const w2 = weekVolume(result, 2);

  assert.ok(
    w1 >= 42 && w1 <= 55,
    `week 1 should be raised toward 85-100% of current volume; got ${w1}`,
  );
  assert.ok(
    w2 <= w1 * 1.1 + 0.5,
    `week 2 should be clamped by ramp logic; got ${w2}`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp caps non-taper weeks by coaching brief max", () => {
  const sessions = [
    ...week(1, 25, 35), // 60 km
    ...week(2, 30, 40), // 70 km
    ...week(7, 35, 45), // 80 km in taper-like window for safety check
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "mixed",
      confidence: "high",
      currentVolumeKmPerWeek: 60,
      maxWeeklyVolumeKm: 62,
      longRunCeilingKm: 70,
      taper: {
        weeks: 2,
        volumeReductionPercent: 30,
        finalWeekFocus: "Freshen up.",
      },
    }),
  );

  assert.ok(
    weekVolume(result, 1) <= 62.1,
    `week 1 must be capped by max to 62 km, got ${weekVolume(result, 1)}`,
  );
  assert.ok(
    weekVolume(result, 2) <= 62.1,
    `week 2 must also respect brief max cap, got ${weekVolume(result, 2)}`,
  );
  assert.ok(
    weekVolume(result, 1) < 70,
    "ramp cap (68+ with max) should not be used without brief max binding at 62",
  );
});

Deno.test("normalizeWeeklyVolumeRamp strictly enforces brief max without tolerance", () => {
  const sessions = [
    ...week(1, 22, 30), // 52 km
    ...week(2, 20, 25), // 45 km
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "strava",
      confidence: "high",
      currentVolumeKmPerWeek: 0,
      maxWeeklyVolumeKm: 50,
      longRunCeilingKm: 70,
    }),
  );

  assert.ok(
    weekVolume(result, 1) <= 50.1,
    `week 1 should be capped at the brief max even for slight overage, got ${
      weekVolume(result, 1)
    }`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp applies brief max cap even with zero current volume anchor", () => {
  const sessions = [
    ...week(1, 20, 35), // 55 km
    ...week(2, 20, 25), // 45 km
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "strava",
      confidence: "high",
      currentVolumeKmPerWeek: 0,
      maxWeeklyVolumeKm: 50,
      longRunCeilingKm: 70,
    }),
  );

  assert.equal(
    weekVolume(result, 1),
    50,
    `week 1 should be capped by max volume even with zero anchor, got ${
      weekVolume(result, 1)
    }`,
  );
  assert.equal(
    weekVolume(result, 2),
    45,
    "week 2 should stay within brief max cap and avoid aggressive week-1 anchoring",
  );
});

Deno.test("normalizeWeeklyVolumeRamp caps week-1 long runs at coaching brief long-run ceiling when upscaled", () => {
  const sessions = [
    ...week(1, 5, 8), // 13 km
    ...week(2, 12, 14), // baseline week 2
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "mixed",
      confidence: "high",
      currentVolumeKmPerWeek: 50,
      maxWeeklyVolumeKm: 80,
      longRunCeilingKm: 18,
      readinessLevel: "raceReady",
    }),
  );

  const w1Long = result.find((session) =>
    session.weekNumber === 1 && session.type === "longRun"
  );
  assert.ok(w1Long, "week 1 long run should exist");
  assert.ok(
    (w1Long!.distanceKm ?? 0) <= 18,
    `week 1 long run must be capped at briefing long-run ceiling, got ${
      w1Long!.distanceKm
    }`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp applies conservative manual brief anchoring without athleteSummary", () => {
  const sessions = [
    ...week(1, 2, 3), // very low week 1 draft
    ...week(2, 12, 14),
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    coachingBriefFixture({
      source: "manual",
      confidence: "limited",
      currentVolumeKmPerWeek: 12,
      readinessLevel: "underprepared",
      maxWeeklyVolumeKm: 24,
    }),
  );

  const w1 = weekVolume(result, 1);
  assert.ok(
    w1 >= 6 && w1 <= 9,
    `manual brief with limited data should lift week 1 conservatively; got ${w1}`,
  );
  const w2 = weekVolume(result, 2);
  assert.ok(
    w2 >= w1,
    `later weeks should remain at least as progressive as first week, got ${w2} vs ${w1}`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp does not scale taper weeks toward anchors", () => {
  const sessions = [
    ...week(1, 10, 20), // 30 km
    ...week(2, 10, 20), // 30 km
    ...week(7, 30, 40), // 70 km taper week
    ...week(8, 25, 35), // 60 km taper week
  ];

  const brief = coachingBriefFixture({
    source: "mixed",
    confidence: "high",
    currentVolumeKmPerWeek: 45,
    maxWeeklyVolumeKm: 50,
    taper: {
      weeks: 2,
      volumeReductionPercent: 30,
      finalWeekFocus: "Freshen up.",
    },
  });

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      fitness: { experience: "experience_intermediate" },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
    brief,
  );

  assert.equal(
    weekVolume(result, 7),
    70,
    "taper week 7 must remain unchanged by volume anchoring",
  );
  assert.equal(
    weekVolume(result, 8),
    60,
    "taper week 8 must remain unchanged by volume anchoring",
  );
});

Deno.test("normalizeWeeklyVolumeRamp clamps a too-aggressive week-over-week ramp", () => {
  // Anchor history ~20 km/week. Week 1 = 20 km (within ~10% of anchor).
  // Week 2 jumps to 40 km (a 100% ramp) which must be clamped to ~22 km.
  const sessions = [
    ...week(1, 8, 12), // 20 km
    ...week(2, 16, 24), // 40 km — far above the ~10% ceiling
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    profileWithSummary(20),
    8,
    "en",
  );

  const w1 = weekVolume(result, 1);
  const w2 = weekVolume(result, 2);

  // Week 1 left at its already-within-budget volume.
  assert.equal(Math.round(w1), 20);

  // Week 2 clamped to ~10% over week 1.
  assert.ok(
    w2 <= w1 * 1.1 + 0.5,
    `week 2 should be clamped to ~10% over week 1 (<= ${w1 * 1.1}), got ${w2}`,
  );
  assert.ok(
    w2 > w1,
    `week 2 should still progress above week 1, got ${w2} vs ${w1}`,
  );

  // Distances were scaled proportionally and durations recomputed.
  const w2Long = result.find((s) => s.id === "w2-long");
  assert.ok(w2Long, "week 2 long run should exist");
  assert.ok(
    (w2Long!.distanceKm ?? 0) < 24,
    "week 2 long run distance should be reduced",
  );
  assert.ok(
    (w2Long!.durationMinutes ?? 0) > 0,
    "week 2 long run duration should be recomputed",
  );
});

Deno.test("normalizeWeeklyVolumeRamp clamps using strong Strava weekly-volume evidence", () => {
  const sessions = [
    ...week(1, 8, 12),
    ...week(2, 16, 24),
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    profileWithStravaWeeklyVolume(20, { confidence: "high" }),
    8,
    "en",
  );

  const w1 = weekVolume(result, 1);
  const w2 = weekVolume(result, 2);

  assert.ok(
    w1 <= 20 + 0.5,
    `anchor week should stay close to Strava weekly volume, got ${w1}`,
  );
  assert.ok(
    w2 <= w1 * 1.1 + 0.5,
    `week 2 should be clamped by Strava safety, got ${w2}`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp ignores acceptedRaceTarget for volume baseline", () => {
  const sessions = [
    ...week(1, 8, 12),
    ...week(2, 25, 45),
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    {
      goal: { race: "race_half_marathon", raceDate: null },
      acceptedRaceTarget: {
        distanceKm: 42.2,
        primaryTimeMs: 1200000,
        stretchTimeMs: 1180000,
      },
      fitness: {
        experience: "experience_intermediate",
        athleteSummary: {
          weeklyVolumeKm: 20,
          longestRecentRunKm: 14,
          acuteChronicRatio: 1.0,
        },
      },
      schedule: { longRunDay: null, trainingDays: 2 },
    },
    8,
    "en",
  );

  const w1 = weekVolume(result, 1);
  const w2 = weekVolume(result, 2);

  assert.ok(
    w1 >= 20,
    `week 1 should remain around athleteSummary, got ${w1}`,
  );
  assert.ok(
    w2 <= 22 + 0.5,
    `acceptedRaceTarget must not raise weekly volume above safety cap, got ${w2}`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp falls back when Strava weekly-volume has high-risk guardrails", () => {
  const sessions = [
    ...week(1, 8, 12),
    ...week(2, 16, 24),
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    profileWithStravaWeeklyVolume(20, {
      confidence: "high",
      guardrails: [{ category: "recovery_sparse_data" }],
      fallbackSummaryKm: 20,
    }),
    8,
    "en",
  );

  assert.ok(
    weekVolume(result, 2) <= 22 + 0.01,
    `guardrailed inputs must still cap near athlete summary, got ${
      weekVolume(result, 2)
    }`,
  );
});

Deno.test("normalizeWeeklyVolumeRamp leaves down/taper weeks untouched", () => {
  // Week 3 deliberately drops volume (down week) — it is already under budget
  // and must not be raised.
  const sessions = [
    ...week(1, 8, 12), // 20 km
    ...week(2, 9, 13), // 22 km (~10% ramp, within budget)
    ...week(3, 5, 8), // 13 km down week
  ];

  const result = normalizeWeeklyVolumeRamp(
    sessions,
    profileWithSummary(20),
    8,
    "en",
  );

  assert.equal(weekVolume(result, 3), 13, "down week must be left unchanged");
  assert.equal(weekVolume(result, 2), 22, "in-budget week must be unchanged");
});

Deno.test("normalizeWeeklyVolumeRamp is a no-op when athleteSummary is absent", () => {
  const sessions = [
    ...week(1, 8, 12),
    ...week(2, 16, 24), // huge ramp, but no Strava history => untouched
  ];
  const manualProfile: Record<string, unknown> = {
    goal: { race: "race_half_marathon", raceDate: null },
    fitness: { experience: "experience_intermediate" },
    schedule: { longRunDay: null, trainingDays: 2 },
  };

  const result = normalizeWeeklyVolumeRamp(sessions, manualProfile, 8, "en");

  assert.deepEqual(
    result.map((s) => ({ id: s.id, distanceKm: s.distanceKm })),
    sessions.map((s) => ({ id: s.id, distanceKm: s.distanceKm })),
    "manual-profile plans must be returned unchanged",
  );
});

Deno.test("normalizeWeeklyVolumeRamp uses factual summary volume despite legacy insufficientData", () => {
  const sessions = [
    ...week(1, 8, 12),
    ...week(2, 16, 24),
  ];
  const profile: Record<string, unknown> = {
    goal: { race: "race_half_marathon", raceDate: null },
    fitness: {
      experience: "experience_intermediate",
      athleteSummary: {
        weeklyVolumeKm: 20,
        insufficientData: true,
      },
    },
    schedule: { longRunDay: null, trainingDays: 2 },
  };

  const result = normalizeWeeklyVolumeRamp(sessions, profile, 8, "en");

  assert.equal(
    weekVolume(result, 2),
    22,
    "factual summary volume should still clamp the ramp",
  );
});

Deno.test(
  "deterministic volume invariants hold across all canonical scenarios",
  () => {
    assert.equal(
      SCENARIO_FIXTURES.length,
      18,
      "the canonical scenario matrix must contain all 18 fixtures",
    );

    for (const fixture of SCENARIO_FIXTURES) {
      const brief = briefForScenarioFixture(fixture);
      const curve = brief.volumeCurve;
      assert.ok(
        curve.length > 0,
        `${fixture.id}: volume curve must not be empty`,
      );
      assert.ok(
        Number.isInteger(brief.planLengthWeeks) && brief.planLengthWeeks > 0,
        `${fixture.id}: plan length must be a positive integer`,
      );
      assert.equal(
        curve.length,
        brief.planLengthWeeks,
        `${fixture.id}: volume curve length must match the plan length`,
      );
      assert.ok(
        Number.isFinite(brief.maxWeeklyVolumeKm) &&
          brief.maxWeeklyVolumeKm >= 0,
        `${fixture.id}: absolute weekly volume cap must be finite and non-negative`,
      );
      assert.ok(
        curve.every((volume) => Number.isFinite(volume) && volume >= 0),
        `${fixture.id}: every serialized volume must be finite and non-negative`,
      );
      assert.ok(
        Number.isInteger(brief.taper.weeks) && brief.taper.weeks >= 1 &&
          brief.taper.weeks <= curve.length,
        `${fixture.id}: taper must contain at least one week and fit within ` +
          `the ${curve.length}-week volume curve`,
      );

      const taperStartIndex = brief.volumeCurve.length - brief.taper.weeks;
      const preTaperVolumes = curve.slice(0, taperStartIndex);
      const cadence = loadingCadenceForBrief(brief);
      const genuinelyShortLoadingPlan = preTaperVolumes.length < 2 &&
        brief.planLengthWeeks <= brief.taper.weeks + 1;

      assert.ok(
        preTaperVolumes.length >= cadence.loadingWeeksBeforeDeload ||
          genuinelyShortLoadingPlan,
        `${fixture.id}: pre-taper block has ${preTaperVolumes.length} loading ` +
          `weeks; expected ${cadence.loadingWeeksBeforeDeload} loading weeks ` +
          `for the ${cadence.label} cadence (only a plan with fewer than two ` +
          "genuine loading weeks is exempt)",
      );

      for (const deloadWeekNumber of cadence.expectedDeloadWeekNumbers) {
        const deloadIndex = deloadWeekNumber - 1;
        assert.ok(
          deloadIndex >= 0 && deloadIndex < curve.length &&
            deloadIndex < taperStartIndex,
          `${fixture.id}: expected ${cadence.label} deload week ` +
            `${deloadWeekNumber} must exist before taper week ` +
            `${taperStartIndex + 1}`,
        );
      }

      const readinessMode = brief.readinessLevel === "underprepared"
        ? "underprepared"
        : "normal";
      const documentedDeloadWeekNumbers =
        DOCUMENTED_DELOAD_WEEK_NUMBERS[brief.planLengthWeeks]?.[readinessMode];
      assert.ok(
        documentedDeloadWeekNumbers,
        `${fixture.id}: ${brief.planLengthWeeks}-week ${readinessMode} plan ` +
          "must have documented deload positions",
      );
      assert.deepEqual(
        cadence.expectedDeloadWeekNumbers,
        documentedDeloadWeekNumbers,
        `${fixture.id}: cadence helper must match documented ${readinessMode} ` +
          "deload positions",
      );

      if (
        brief.readinessLevel === "underprepared" &&
        !genuinelyShortLoadingPlan
      ) {
        assert.equal(
          cadence.loadingWeeksBeforeDeload,
          2,
          `${fixture.id}: underprepared scenarios must use two loading weeks`,
        );
        assert.ok(
          cadence.expectedDeloadWeekNumbers.length > 0,
          `${fixture.id}: underprepared scenario must exercise at least one ` +
            "2:1 deload position",
        );
      }

      const loadingCycles = loadingCyclesForBrief(
        fixture.id,
        brief,
        cadence.expectedDeloadWeekNumbers,
      );

      if (genuinelyShortLoadingPlan) {
        assert.ok(
          loadingCycles.length <= 1,
          `${fixture.id}: a plan with fewer than two loading weeks cannot ` +
            "contain multiple loading cycles",
        );
      } else {
        assert.ok(
          loadingCycles.length >= 2,
          `${fixture.id}: expected at least two loading cycles before taper; ` +
            `found ${loadingCycles.length}`,
        );
      }

      // Use the first global peak when the absolute cap does not bind. For any
      // cap-bound curve, prove that the final loading cycle reaches the cap and
      // has its own late peak instead of selecting a later plateau occurrence.
      if (preTaperVolumes.length > 0) {
        const peakKm = Math.max(...preTaperVolumes);
        const firstPeakIndex = preTaperVolumes.indexOf(peakKm);
        assert.ok(
          firstPeakIndex >= 0,
          `${fixture.id}: global loading peak must have a valid week index`,
        );
        const firstPeakWeekNumber = firstPeakIndex + 1;
        const peakTimingThreshold = preTaperVolumes.length * 0.6;
        const absoluteCapBinds = peakKm >=
          brief.maxWeeklyVolumeKm - VOLUME_INVARIANT_EPSILON;

        if (absoluteCapBinds) {
          const finalLoadingCycle = loadingCycles[loadingCycles.length - 1];
          assert.ok(
            finalLoadingCycle,
            `${fixture.id}: absolute-cap loading peak requires a final ` +
              "loading cycle",
          );
          assert.ok(
            finalLoadingCycle.peakKm >=
              brief.maxWeeklyVolumeKm - VOLUME_INVARIANT_EPSILON,
            `${fixture.id}: final loading cycle peak ` +
              `${finalLoadingCycle.peakKm} must reach absolute cap ` +
              `${brief.maxWeeklyVolumeKm} after a cap hit at week ` +
              `${firstPeakWeekNumber}`,
          );
          assert.ok(
            finalLoadingCycle.peakWeekNumber >= peakTimingThreshold,
            `${fixture.id}: final loading cycle peak week ` +
              `${finalLoadingCycle.peakWeekNumber} must be at or after ` +
              `60% of the ${preTaperVolumes.length}-week pre-taper block ` +
              `(${peakTimingThreshold}); first global capped peak was week ` +
              `${firstPeakWeekNumber}`,
          );
        } else {
          assert.ok(
            firstPeakWeekNumber >= peakTimingThreshold,
            `${fixture.id}: first global loading peak week ` +
              `${firstPeakWeekNumber} (${peakKm} km) must be at or after ` +
              `60% of the ${preTaperVolumes.length}-week pre-taper block ` +
              `(${peakTimingThreshold})`,
          );
        }
      } else {
        assert.ok(
          genuinelyShortLoadingPlan,
          `${fixture.id}: no pre-taper loading weeks are only valid for a ` +
            "genuinely short plan",
        );
      }

      assertSerializedAcwrBounded(fixture.id, brief);

      for (let index = 1; index < loadingCycles.length; index += 1) {
        const previous = loadingCycles[index - 1];
        const current = loadingCycles[index];
        const absoluteCapBinds = previous.peakKm >=
            brief.maxWeeklyVolumeKm - VOLUME_INVARIANT_EPSILON &&
          current.peakKm >= brief.maxWeeklyVolumeKm -
              VOLUME_INVARIANT_EPSILON;
        const peakProgresses = absoluteCapBinds
          ? current.peakKm >= previous.peakKm - VOLUME_INVARIANT_EPSILON
          : current.peakKm > previous.peakKm + VOLUME_INVARIANT_EPSILON;

        assert.ok(
          peakProgresses,
          `${fixture.id}: week ${current.peakWeekNumber} loading peak ` +
            `${current.peakKm} must not regress from week ` +
            `${previous.peakWeekNumber} peak ${previous.peakKm}; ` +
            `equal peaks are allowed only when the absolute max cap binds`,
        );
      }

      const deloadCycles = loadingCycles.filter((cycle) =>
        cycle.deloadWeekNumber != null
      );
      assert.equal(
        deloadCycles.length,
        cadence.expectedDeloadWeekNumbers.length,
        `${fixture.id}: expected every explicit ${cadence.label} deload ` +
          "position to produce a loading cycle",
      );

      for (
        const [index, expectedWeekNumber] of cadence
          .expectedDeloadWeekNumbers.entries()
      ) {
        const cycle = deloadCycles[index];
        assert.ok(
          cycle,
          `${fixture.id}: missing loading cycle for expected deload week ` +
            `${expectedWeekNumber}`,
        );
        assert.equal(
          cycle.deloadWeekNumber,
          expectedWeekNumber,
          `${fixture.id}: deload cycle ${index + 1} must use expected week ` +
            `${expectedWeekNumber}`,
        );
        assert.equal(
          cycle.loadingWeekNumbers.length,
          cadence.loadingWeeksBeforeDeload,
          `${fixture.id}: deload week ${expectedWeekNumber} must follow ` +
            `${cadence.loadingWeeksBeforeDeload} loading weeks`,
        );
        assert.ok(
          cycle.deloadKm != null &&
            cycle.deloadKm < cycle.peakKm - VOLUME_INVARIANT_EPSILON,
          `${fixture.id}: expected deload week ${expectedWeekNumber} volume ` +
            `${cycle.deloadKm} must be below its week ` +
            `${cycle.peakWeekNumber} loading peak ${cycle.peakKm}`,
        );

        const deloadRatio = cycle.deloadKm! / cycle.peakKm;
        const reduction = 1 - deloadRatio;
        assert.ok(
          reduction >= 0.2 - VOLUME_INVARIANT_EPSILON &&
            reduction <= 0.25 + VOLUME_INVARIANT_EPSILON,
          `${fixture.id}: week ${expectedWeekNumber} deload ` +
            `${cycle.deloadKm} must be 20-25% below week ` +
            `${cycle.peakWeekNumber} loading peak ` +
            `${cycle.peakKm}; reduction=${reduction}`,
        );
      }
    }
  },
);
