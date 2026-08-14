import { strict as assert } from "node:assert";
import {
  type CoachingPhase,
  longRunHistorySeedKmFor,
  type StandardRaceType,
} from "./coaching-brief.ts";
import {
  LONG_RUN_TARGETS,
  longRunCeilingForWeek,
  longRunCurveFor,
  longRunPeakWindowPolicyFor,
} from "./long-run-plan.ts";

type LongRunCeilingInput = Parameters<typeof longRunCeilingForWeek>[0];

const RACE_TYPES: readonly StandardRaceType[] = [
  "marathon",
  "halfMarathon",
  "tenK",
  "fiveK",
];

function input(
  overrides: Partial<LongRunCeilingInput> = {},
): LongRunCeilingInput {
  return {
    raceType: "marathon",
    weeklyTargetKm: 100,
    phase: "specific",
    longRunShareMax: 1,
    paceSecPerKm: 300,
    evidenceCeilingKm: 100,
    ...overrides,
  };
}

Deno.test("LONG_RUN_TARGETS contains the canonical race caps", () => {
  assert.deepEqual(LONG_RUN_TARGETS, {
    marathon: { targetKm: 32, maxMinutes: 180 },
    halfMarathon: { targetKm: 20, maxMinutes: 150 },
    tenK: { targetKm: 15, maxMinutes: 105 },
    fiveK: { targetKm: 11, maxMinutes: 90 },
  });
});

Deno.test("fast and slow pace ceilings cover every standard race type", () => {
  const expected = {
    marathon: { fast: 32, slow: 24 },
    halfMarathon: { fast: 20, slow: 20 },
    tenK: { fast: 15, slow: 14 },
    fiveK: { fast: 11, slow: 11 },
  } satisfies Record<StandardRaceType, { fast: number; slow: number }>;

  for (const raceType of RACE_TYPES) {
    const fast = longRunCeilingForWeek(input({ raceType }));
    const slow = longRunCeilingForWeek(
      input({ raceType, paceSecPerKm: 450 }),
    );

    assert.equal(fast, expected[raceType].fast, `${raceType} fast pace`);
    assert.equal(slow, expected[raceType].slow, `${raceType} slow pace`);
  }
});

Deno.test("slow marathon pace binds duration while fast pace binds distance", () => {
  const fast = longRunCeilingForWeek(input({
    raceType: "marathon",
    paceSecPerKm: 300,
  }));
  const slow = longRunCeilingForWeek(input({
    raceType: "marathon",
    paceSecPerKm: 450,
  }));

  assert.equal(fast, 32);
  assert.ok(
    32 < LONG_RUN_TARGETS.marathon.maxMinutes * 60 / 300,
    "the fast marathon result must be distance-bound",
  );
  assert.equal(slow, 24);
  assert.equal(
    slow,
    LONG_RUN_TARGETS.marathon.maxMinutes * 60 / 450,
    "the slow marathon result must be duration-bound",
  );
});

Deno.test("deliberately slow pace binds duration for every standard race type", () => {
  const paceSecPerKm = 600;

  for (const raceType of RACE_TYPES) {
    const target = LONG_RUN_TARGETS[raceType];
    const durationCeilingKm = target.maxMinutes * 60 / paceSecPerKm;
    const roundedDurationCeilingKm = Math.floor(durationCeilingKm * 2) / 2;
    const result = longRunCeilingForWeek(input({
      raceType,
      weeklyTargetKm: 100,
      longRunShareMax: 1,
      paceSecPerKm,
      evidenceCeilingKm: 100,
    }));

    assert.ok(
      result < target.targetKm,
      `${raceType} result must remain below the distance target`,
    );
    assert.ok(
      result <= roundedDurationCeilingKm,
      `${raceType} result must remain within the rounded duration ceiling`,
    );
    assert.equal(
      result,
      roundedDurationCeilingKm,
      `${raceType} duration ceiling should be the active binding cap`,
    );
  }
});

Deno.test("weekly share is an independent long-run ceiling", () => {
  const result = longRunCeilingForWeek(input({
    weeklyTargetKm: 60,
    longRunShareMax: 0.25,
  }));

  assert.equal(result, 15);
});

Deno.test("evidence ceiling binds and remains safe after half-kilometre rounding", () => {
  const result = longRunCeilingForWeek(input({
    evidenceCeilingKm: 13.7,
  }));

  assert.equal(result, 13.5);
  assert.ok(result <= 13.7);
});

Deno.test("ceilings round down to deterministic half-kilometre increments", () => {
  const result = longRunCeilingForWeek(input({
    weeklyTargetKm: 50,
    longRunShareMax: 0.375,
  }));

  assert.equal(result, 18.5);
  assert.equal(result * 2, Math.trunc(result * 2));
});

Deno.test("invalid pace and volume inputs are rejected", () => {
  for (
    const overrides of [
      { weeklyTargetKm: 0 },
      { weeklyTargetKm: Number.NaN },
      { longRunShareMax: 0 },
      { longRunShareMax: 1.1 },
      { paceSecPerKm: 0 },
      { paceSecPerKm: Number.POSITIVE_INFINITY },
      { evidenceCeilingKm: -1 },
      { evidenceCeilingKm: Number.NaN },
    ]
  ) {
    assert.throws(
      () => longRunCeilingForWeek(input(overrides)),
      RangeError,
    );
  }
});

type LongRunCurveInput = Parameters<typeof longRunCurveFor>[0];

function curveInput(
  overrides: Partial<LongRunCurveInput> = {},
): LongRunCurveInput {
  return {
    raceType: "marathon",
    planLengthWeeks: 18,
    recentLongRunKm: 14,
    volumeCurve: Array.from({ length: 18 }, (_, index) => 50 + index * 3),
    phaseForWeek: phaseForThreeWeekTaper,
    ceilingForWeek: ceilingFor({ paceSecPerKm: 300 }),
    ...overrides,
  };
}

function phaseForThreeWeekTaper(
  weekNumber: number,
  planLengthWeeks: number,
): CoachingPhase {
  const taperStart = planLengthWeeks - 2;
  if (weekNumber >= taperStart) return "taperRace";
  if (weekNumber >= taperStart - 3) return "peak";
  if (weekNumber >= taperStart - 7) return "specific";
  if (weekNumber >= taperStart - 11) return "build";
  return "base";
}

function ceilingFor({
  paceSecPerKm,
  longRunShareMax = 0.35,
}: {
  paceSecPerKm: number;
  longRunShareMax?: number;
}): LongRunCurveInput["ceilingForWeek"] {
  return ({
    raceType,
    weeklyTargetKm,
    phase,
  }) =>
    longRunCeilingForWeek({
      raceType,
      weeklyTargetKm: Math.max(weeklyTargetKm, 0.5),
      phase,
      longRunShareMax,
      paceSecPerKm,
      evidenceCeilingKm: 100,
    });
}

function assertHalfKilometreCurve(curve: readonly number[]): void {
  assert.ok(
    curve.every((value) =>
      Number.isFinite(value) && value >= 0 &&
      Number.isInteger(value * 2)
    ),
    `invalid curve: ${curve.join(", ")}`,
  );
}

Deno.test("marathon 18-week ladder reaches race distance before taper", () => {
  const curve = longRunCurveFor(curveInput());
  const peakKm = Math.max(...curve);
  const peakWeeks = curve
    .map((value, index) => value === peakKm ? index + 1 : null)
    .filter((week): week is number => week != null);

  assert.ok(peakKm >= 28, `marathon peak was only ${peakKm} km`);
  assert.ok(
    peakWeeks.some((week) => week >= 14 && week <= 16),
    `marathon peak weeks were ${peakWeeks.join(", ")}`,
  );
  assertHalfKilometreCurve(curve);
});

Deno.test("half-marathon ladder reaches at least 17 km", () => {
  const curve = longRunCurveFor(curveInput({
    raceType: "halfMarathon",
    planLengthWeeks: 14,
    recentLongRunKm: 10,
    volumeCurve: Array.from({ length: 14 }, (_, index) => 40 + index * 2.5),
    ceilingForWeek: ceilingFor({
      paceSecPerKm: 300,
      longRunShareMax: 0.3,
    }),
  }));

  assert.ok(
    Math.max(...curve) >= 17,
    `half peak was only ${Math.max(...curve)}`,
  );
  assertHalfKilometreCurve(curve);
});

Deno.test("slow pace produces a lower race ladder than fast pace", () => {
  const fast = longRunCurveFor(curveInput({
    ceilingForWeek: ceilingFor({ paceSecPerKm: 300 }),
  }));
  const slow = longRunCurveFor(curveInput({
    ceilingForWeek: ceilingFor({ paceSecPerKm: 450 }),
  }));

  assert.ok(
    Math.max(...slow) < Math.max(...fast),
    `slow=${Math.max(...slow)} fast=${Math.max(...fast)}`,
  );
});

Deno.test("upward ladder steps stay within the 2 km and 10% bounds", () => {
  const curve = longRunCurveFor(curveInput({
    recentLongRunKm: 12,
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: ceilingFor({
      paceSecPerKm: 300,
      longRunShareMax: 1,
    }),
  }));

  for (let index = 1; index < curve.length; index += 1) {
    const increase = Math.max(0, curve[index] - curve[index - 1]);
    const maximumStep = Math.min(2, curve[index - 1] * 0.1);
    assert.ok(
      increase <= maximumStep + 0.000001,
      `week ${index + 1} rose from ${curve[index - 1]} to ${curve[index]}`,
    );
  }
});

Deno.test("low-history ladders hold when no half-kilometre rung fits the 10% bound", () => {
  for (const raceType of ["marathon", "halfMarathon"] as const) {
    const curve = longRunCurveFor(curveInput({
      raceType,
      recentLongRunKm: 3,
      ceilingForWeek: () => LONG_RUN_TARGETS[raceType].targetKm,
    }));

    assert.deepEqual(
      curve.slice(0, 4),
      [3, 3, 3, 3],
      `${raceType} low-history opening ladder exceeded the stated 10% bound`,
    );
    assert.ok(
      Math.max(...curve) === curve[0],
      `${raceType} low-history ladder should hold its last legal rung`,
    );
    assertHalfKilometreCurve(curve);
  }
});

Deno.test("a half-kilometre increase is not allowed below the exact 10% threshold", () => {
  const curve = longRunCurveFor(curveInput({
    recentLongRunKm: 4,
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: () => LONG_RUN_TARGETS.marathon.targetKm,
  }));

  assert.ok(curve.slice(0, 15).every((value) => value === 4));
  for (let index = 1; index < curve.length; index += 1) {
    assert.ok(
      Math.max(0, curve[index] - curve[index - 1]) <=
        Math.min(2, curve[index - 1] * 0.1) + 0.000001,
      `week ${index + 1} rose from ${curve[index - 1]} to ${curve[index]}`,
    );
  }
});

Deno.test("zero-history ladders do not inject a half-kilometre jump from zero", () => {
  const curve = longRunCurveFor(curveInput({
    recentLongRunKm: 0,
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: ({ weekNumber }) => weekNumber === 1 ? 0 : 32,
    enforcePeakWindow: false,
  }));

  assert.ok(curve.every((value) => value === 0));
});

Deno.test("historic long-run evidence seeds a later race-target arrival", () => {
  const profile = {
    stravaCoachingProfile: {
      experience: [{
        metric: "experience_historic_long_run_ceiling_km",
        value: 14,
        unit: "km",
      }],
    },
  };
  const phaseForWeek = (weekNumber: number, planLengthWeeks: number) =>
    weekNumber > planLengthWeeks - 2 ? "taperRace" : "specific" as const;
  const ladderFor = (recentLongRunKm: number) =>
    longRunCurveFor({
      raceType: "marathon",
      planLengthWeeks: 14,
      recentLongRunKm: longRunHistorySeedKmFor(profile, recentLongRunKm),
      volumeCurve: Array.from({ length: 14 }, () => 100),
      phaseForWeek,
      ceilingForWeek: () => 32,
    });

  const history14 = ladderFor(10);
  const start22 = ladderFor(22);
  const history14TargetWeek = history14.findIndex((value) => value === 32) + 1;
  const start22TargetWeek = start22.findIndex((value) => value === 32) + 1;

  assert.equal(history14[0], 14);
  assert.equal(start22[0], 22);
  assert.equal(history14TargetWeek, 12);
  assert.equal(start22TargetWeek, 11);
  assert.ok(history14TargetWeek > start22TargetWeek);
  for (const curve of [history14, start22]) {
    for (let index = 1; index < curve.length; index += 1) {
      if (curve[index] <= curve[index - 1]) continue;
      assert.ok(
        curve[index] - curve[index - 1] <=
          Math.min(2, curve[index - 1] * 0.1) + 0.000001,
        `week ${index + 1} rose from ${curve[index - 1]} to ${curve[index]}`,
      );
    }
  }
});

Deno.test("deloads recover at roughly 70% and later cycle peaks do not regress", () => {
  const curve = longRunCurveFor(curveInput({
    planLengthWeeks: 12,
    recentLongRunKm: 16,
    volumeCurve: [50, 55, 60, 42, 55, 60, 65, 70, 75, 80, 85, 90],
    phaseForWeek: (weekNumber, planLengthWeeks) =>
      weekNumber > planLengthWeeks - 2
        ? "taperRace"
        : weekNumber > planLengthWeeks - 5
        ? "peak"
        : weekNumber > 4
        ? "specific"
        : "build",
    ceilingForWeek: ceilingFor({ paceSecPerKm: 300, longRunShareMax: 1 }),
  }));
  const firstCyclePeak = Math.max(...curve.slice(0, 3));
  const deloadKm = curve[3];
  const secondCyclePeak = Math.max(...curve.slice(4, 10));

  assert.ok(
    deloadKm / firstCyclePeak >= 0.65 &&
      deloadKm / firstCyclePeak <= 0.75,
    `deload ratio was ${deloadKm / firstCyclePeak}`,
  );
  assert.ok(
    secondCyclePeak >= firstCyclePeak,
    `cycle peaks regressed: ${firstCyclePeak} -> ${secondCyclePeak}`,
  );
  assert.ok(
    curve[9] >= curve[8],
    "specific/peak should continue toward the future ceiling rather than freeze early",
  );
});

Deno.test("low-history three-loading-week cycles hold until a legal rung exists", () => {
  const volumeCurve = [
    50,
    60,
    70,
    52.5,
    60,
    70,
    80,
    60,
    70,
    80,
    90,
    90,
    95,
    100,
  ];
  const curve = longRunCurveFor(curveInput({
    planLengthWeeks: volumeCurve.length,
    recentLongRunKm: 5,
    volumeCurve,
    ceilingForWeek: () => 24,
    // The 24 km callback ceiling cannot reach the marathon target; keep this
    // cycle-recovery characterization focused on its safe low-volume ladder.
    enforcePeakWindow: false,
  }));
  const cyclePeaks = [
    Math.max(...curve.slice(0, 3)),
    Math.max(...curve.slice(4, 7)),
    Math.max(...curve.slice(8, 11)),
  ];
  const firstDeloadRatio = curve[3] / cyclePeaks[0];

  assert.ok(
    firstDeloadRatio >= 0.65 && firstDeloadRatio <= 0.75,
    `deload ratio was ${firstDeloadRatio}`,
  );
  assert.ok(
    cyclePeaks[1] <= cyclePeaks[0] && cyclePeaks[2] <= 24,
    `low-history recovery exceeded its safe ceiling: ${
      cyclePeaks.join(" -> ")
    }`,
  );
  assertHalfKilometreCurve(curve);
  for (let index = 1; index < curve.length; index += 1) {
    assert.ok(
      Math.max(0, curve[index] - curve[index - 1]) <=
        Math.min(2, curve[index - 1] * 0.1) + 0.000001,
      `week ${index + 1} rose from ${curve[index - 1]} to ${curve[index]}`,
    );
  }
});

Deno.test("multiple deloads include a floating-point 75% drop", () => {
  const volumeCurve = [
    50,
    55,
    60,
    65,
    70,
    52.50000000000001,
    55,
    60,
    65,
    70,
    75,
    80,
    60,
    62,
    66,
    70,
    74,
    78,
    82,
    86,
    90,
    95,
    100,
    105,
  ];
  const curve = longRunCurveFor(curveInput({
    planLengthWeeks: 24,
    volumeCurve,
    ceilingForWeek: ({ weeklyTargetKm }) => Math.min(32, weeklyTargetKm),
  }));
  const cyclePeaks = [
    Math.max(...curve.slice(0, 5)),
    Math.max(...curve.slice(6, 12)),
    Math.max(...curve.slice(13, 21)),
  ];
  const deloadRatios = [
    curve[5] / cyclePeaks[0],
    curve[12] / cyclePeaks[1],
  ];

  assert.ok(
    deloadRatios.every((ratio) => ratio >= 0.65 && ratio <= 0.75),
    `deload ratios were ${deloadRatios.join(", ")}`,
  );
  assert.ok(cyclePeaks[1] >= cyclePeaks[0], `cycle peaks: ${cyclePeaks}`);
  assert.ok(cyclePeaks[2] >= cyclePeaks[1], `cycle peaks: ${cyclePeaks}`);
  assertHalfKilometreCurve(curve);
});

Deno.test("a valid deload is not skipped when taper leaves no recovery block", () => {
  const planLengthWeeks = 12;
  const curve = longRunCurveFor(curveInput({
    planLengthWeeks,
    volumeCurve: [
      50,
      55,
      60,
      65,
      70,
      75,
      80,
      85,
      90,
      67.50000000000001,
      100,
      100,
    ],
    phaseForWeek: (weekNumber) =>
      weekNumber >= 11 ? "taperRace" : weekNumber >= 8 ? "peak" : "specific",
    ceilingForWeek: ({ weeklyTargetKm }) => Math.min(32, weeklyTargetKm),
  }));
  const priorPeak = Math.max(...curve.slice(0, 9));
  const deloadRatio = curve[9] / priorPeak;

  assert.ok(
    deloadRatio >= 0.65 && deloadRatio <= 0.75,
    `deload ratio was ${deloadRatio}`,
  );
  assert.ok(curve[9] < curve[8], `curve was ${curve.join(", ")}`);
});

Deno.test("a lower later loading ceiling fails the peak invariant explicitly", () => {
  assert.throws(
    () =>
      longRunCurveFor(curveInput({
        planLengthWeeks: 12,
        volumeCurve: [50, 55, 60, 42, 55, 60, 65, 70, 75, 80, 85, 90],
        phaseForWeek: (weekNumber, planLengthWeeks) =>
          weekNumber >= planLengthWeeks - 1
            ? "taperRace"
            : weekNumber >= planLengthWeeks - 4
            ? "peak"
            : "specific",
        ceilingForWeek: ({ weekNumber }) => weekNumber <= 4 ? 32 : 12,
      })),
    (error: unknown) =>
      error instanceof RangeError &&
      /callback ceiling.*below the prior cycle peak/.test(error.message),
  );
});

Deno.test("specific and peak phases progress to and hold the future peak ceiling", () => {
  const planLengthWeeks = 18;
  const curve = longRunCurveFor(curveInput({
    planLengthWeeks,
    recentLongRunKm: 14,
    volumeCurve: Array.from({ length: planLengthWeeks }, () => 100),
    phaseForWeek: (weekNumber) =>
      weekNumber >= 16
        ? "taperRace"
        : weekNumber >= 11
        ? "peak"
        : weekNumber >= 6
        ? "specific"
        : "build",
    ceilingForWeek: ({ phase }) =>
      phase === "specific" ? 20 : phase === "peak" ? 28 : 32,
  }));
  const specificPeak = Math.max(...curve.slice(5, 10));
  const peakPhaseValues = curve.slice(10, 15);

  assert.ok(specificPeak <= 20, `specific peak was ${specificPeak}`);
  assert.equal(Math.max(...peakPhaseValues), 28);
  assert.equal(curve[13], 28);
  assert.equal(curve[14], 28, `peak hold was ${curve.slice(13, 15)}`);
  assert.ok(curve[10] > curve[9], `curve was ${curve.join(", ")}`);
});

Deno.test("loading peak stays in the explicit window despite a five-week taper callback", () => {
  const planLengthWeeks = 18;
  const peakWeeksFor = (taperWeeks: number) => {
    const taperStart = planLengthWeeks - taperWeeks + 1;
    return (weekNumber: number): CoachingPhase =>
      weekNumber >= taperStart
        ? "taperRace"
        : weekNumber >= planLengthWeeks - 5
        ? "peak"
        : "specific";
  };

  for (const taperWeeks of [3, 5]) {
    const curve = longRunCurveFor(curveInput({
      planLengthWeeks,
      volumeCurve: Array.from({ length: planLengthWeeks }, () => 100),
      phaseForWeek: peakWeeksFor(taperWeeks),
      ceilingForWeek: () => 32,
    }));
    const peakKm = Math.max(...curve);
    const peakWeeks = curve
      .map((value, index) => value === peakKm ? index + 1 : null)
      .filter((week): week is number => week != null);

    assert.ok(
      peakWeeks.every((week) => week >= 14 && week <= 16),
      `taper=${taperWeeks} peak weeks were ${peakWeeks.join(", ")}`,
    );
    assert.ok(curve[15] < curve[14], `taper=${taperWeeks} curve=${curve}`);
    assert.ok(curve[16] < curve[15], `taper=${taperWeeks} curve=${curve}`);
    assert.ok(curve[17] < curve[16], `taper=${taperWeeks} curve=${curve}`);
  }
});

Deno.test("peak-window validation distinguishes reachable and low-volume ceilings", () => {
  const feasibleInput = curveInput({
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: () => 32,
  });
  const feasiblePolicy = longRunPeakWindowPolicyFor(feasibleInput);

  assert.equal(feasiblePolicy.enforcePeakWindow, true);
  assert.equal(feasiblePolicy.reason, "target_reachable");
  assert.doesNotThrow(() =>
    longRunCurveFor({
      ...feasibleInput,
      enforcePeakWindow: feasiblePolicy.enforcePeakWindow,
    })
  );

  const shiftedFeasiblePeak = curveInput({
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: ({ weekNumber }) =>
      weekNumber < 11 || weekNumber === 16 ? 32 : 20,
  });
  const shiftedPolicy = longRunPeakWindowPolicyFor(shiftedFeasiblePeak);

  assert.equal(shiftedPolicy.enforcePeakWindow, false);
  assert.equal(shiftedPolicy.reason, "ladder_cannot_reach_window");
  assert.throws(
    () =>
      longRunCurveFor({
        ...shiftedFeasiblePeak,
        enforcePeakWindow: true,
      }),
    (error: unknown) =>
      error instanceof RangeError &&
      /cannot be placed in the/.test(error.message),
  );

  const lowVolumePeak = curveInput({
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: ({ weekNumber }) => weekNumber < 11 ? 32 : 20,
  });
  const lowVolumePolicy = longRunPeakWindowPolicyFor(lowVolumePeak);

  assert.equal(lowVolumePolicy.enforcePeakWindow, false);
  assert.equal(lowVolumePolicy.reason, "ceiling_below_target");
  assert.doesNotThrow(() =>
    longRunCurveFor({
      ...lowVolumePeak,
      enforcePeakWindow: lowVolumePolicy.enforcePeakWindow,
    })
  );
});

Deno.test("phase and ceiling callbacks receive the complete weekly contract", () => {
  const planLengthWeeks = 10;
  const volumeCurve = Array.from(
    { length: planLengthWeeks },
    (_, index) => 50 + index,
  );
  const phaseCalls: Array<{
    weekNumber: number;
    planLengthWeeks: number;
    phase: CoachingPhase;
  }> = [];
  const ceilingCalls: Array<{
    raceType: StandardRaceType;
    weekNumber: number;
    planLengthWeeks: number;
    phase: CoachingPhase;
    weeklyTargetKm: number;
  }> = [];
  const phaseForWeek = (
    weekNumber: number,
    totalWeeks: number,
  ): CoachingPhase => {
    const phase = weekNumber >= 9
      ? "taperRace"
      : weekNumber >= 7
      ? "peak"
      : weekNumber >= 4
      ? "specific"
      : "build";
    phaseCalls.push({ weekNumber, planLengthWeeks: totalWeeks, phase });
    return phase;
  };
  const phaseCeilingFor = (phase: CoachingPhase): number =>
    phase === "build" ? 20 : phase === "specific" ? 24 : 30;
  const ceilingForWeek = (
    input: Parameters<LongRunCurveInput["ceilingForWeek"]>[0],
  ) => {
    ceilingCalls.push(input);
    return phaseCeilingFor(input.phase) + input.weekNumber * 0.5;
  };
  const curve = longRunCurveFor({
    raceType: "marathon",
    planLengthWeeks,
    recentLongRunKm: 10,
    volumeCurve,
    phaseForWeek,
    ceilingForWeek,
  });

  assert.equal(phaseCalls.length, planLengthWeeks);
  assert.equal(ceilingCalls.length, planLengthWeeks);
  const expectedPhases: readonly CoachingPhase[] = [
    "build",
    "build",
    "build",
    "specific",
    "specific",
    "specific",
    "peak",
    "peak",
    "taperRace",
    "taperRace",
  ];
  assert.deepEqual(
    phaseCalls,
    expectedPhases.map((phase, index) => ({
      weekNumber: index + 1,
      planLengthWeeks,
      phase,
    })),
  );
  assert.deepEqual(
    ceilingCalls,
    expectedPhases.map((phase, index) => ({
      raceType: "marathon",
      weekNumber: index + 1,
      planLengthWeeks,
      phase,
      weeklyTargetKm: volumeCurve[index],
    })),
  );
  const callbackCeilings = ceilingCalls.map(({ phase, weekNumber }) =>
    phaseCeilingFor(phase) + weekNumber * 0.5
  );
  assert.ok(
    curve.every((value, index) => value <= callbackCeilings[index] + 0.000001),
    `curve exceeded phase-varying callback ceilings: ${curve.join(", ")}`,
  );
  assertHalfKilometreCurve(curve);
});

Deno.test("taper follows phase reductions and remains deterministic", () => {
  const input = curveInput({
    volumeCurve: Array.from({ length: 18 }, () => 100),
    ceilingForWeek: ceilingFor({
      paceSecPerKm: 300,
      longRunShareMax: 1,
    }),
  });
  const first = longRunCurveFor(input);
  const second = longRunCurveFor(input);
  const taperStart = 15;

  assert.deepEqual(first, second);
  assert.ok(first[taperStart] < first[taperStart - 1]);
  assert.ok(first[taperStart + 1] < first[taperStart]);
  assert.ok(first[taperStart + 2] < first[taperStart + 1]);
  assertHalfKilometreCurve(first);
});

Deno.test("short plans produce safe finite output", () => {
  const oneWeek = longRunCurveFor(curveInput({
    planLengthWeeks: 1,
    recentLongRunKm: 0,
    volumeCurve: [10],
    phaseForWeek: () => "taperRace",
    ceilingForWeek: ceilingFor({ paceSecPerKm: 300, longRunShareMax: 1 }),
  }));
  const threeWeeks = longRunCurveFor(curveInput({
    planLengthWeeks: 3,
    volumeCurve: [20, 22, 24],
    phaseForWeek: (weekNumber) => weekNumber === 3 ? "taperRace" : "specific",
    ceilingForWeek: ceilingFor({ paceSecPerKm: 300, longRunShareMax: 1 }),
  }));

  assert.deepEqual(oneWeek, [0.5]);
  assert.equal(threeWeeks.length, 3);
  assertHalfKilometreCurve(oneWeek);
  assertHalfKilometreCurve(threeWeeks);
});
