import { strict as assert } from "node:assert";
import type { StandardRaceType } from "./coaching-brief.ts";
import { LONG_RUN_TARGETS, longRunCeilingForWeek } from "./long-run-plan.ts";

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
