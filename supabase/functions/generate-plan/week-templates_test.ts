import { strict as assert } from "node:assert";
import {
  selectWeekSlotTemplates,
  selectWeekTemplate,
  type TemplatePhase,
  type TemplateRaceType,
  WEEK_SLOT_TEMPLATES,
  type WeekSlotKind,
} from "./week-templates.ts";

const races: readonly TemplateRaceType[] = [
  "fiveK",
  "tenK",
  "halfMarathon",
  "marathon",
];

const phases: readonly TemplatePhase[] = [
  "base",
  "build",
  "specific",
  "peak",
  "taperRace",
];

Deno.test("week templates select deterministic slots for every canonical race", () => {
  for (const raceType of races) {
    for (const phase of phases) {
      const selection = selectWeekTemplate({
        raceType,
        phase,
        runDays: 4,
        readinessLevel: "prepared",
      });
      const repeatedSlots = selectWeekSlotTemplates({
        raceType,
        phase,
        runDays: 4,
        readinessLevel: "prepared",
      });

      assert.equal(selection.matchedRaceType, raceType);
      assert.equal(selection.matchedPhase, phase);
      assert.equal(selection.matchedReadinessLevel, "prepared");
      assert.equal(selection.matchedRunDays, 4);
      assert.equal(selection.slots.length, 7);
      assert.deepEqual(
        selection.slots.map((slot) => slot.day),
        [1, 2, 3, 4, 5, 6, 7],
      );
      assert.ok(selection.slots.some((slot) => slot.kind === "longRun"));
      assert.ok(selection.slots.some((slot) => slot.kind === "rest"));
      if (phase === "base") {
        assert.ok(selection.slots.some((slot) => slot.kind === "strides"));
      } else {
        assert.ok(selection.slots.some((slot) => slot.kind === "quality"));
      }
      assert.deepEqual(repeatedSlots, selection.slots);
    }
  }
});

Deno.test("half-marathon four-day patterns are stable for every phase", () => {
  const expectedKindsByPhase: Record<
    TemplatePhase,
    readonly WeekSlotKind[]
  > = {
    base: ["rest", "easy", "rest", "strides", "rest", "easy", "longRun"],
    build: ["rest", "quality", "rest", "easy", "rest", "strides", "longRun"],
    specific: ["rest", "quality", "rest", "easy", "rest", "strides", "longRun"],
    peak: ["rest", "quality", "rest", "easy", "rest", "easy", "longRun"],
    taperRace: [
      "rest",
      "quality",
      "rest",
      "easy",
      "rest",
      "strides",
      "longRun",
    ],
  };
  const expectedQualityIntentByPhase: Partial<
    Record<TemplatePhase, string>
  > = {
    build: "threshold",
    specific: "tempo",
    peak: "tempo",
    taperRace: "racePace",
  };

  for (const phase of phases) {
    const selection = selectWeekTemplate({
      raceType: "halfMarathon",
      phase,
      runDays: 4,
      readinessLevel: "prepared",
    });

    assert.equal(selection.matchedReadinessLevel, "prepared");
    assert.equal(selection.matchedRunDays, 4);
    assert.deepEqual(
      selection.slots.map((slot) => slot.kind),
      expectedKindsByPhase[phase],
    );
    assert.equal(
      selection.slots.find((slot) => slot.kind === "quality")?.qualityIntent,
      expectedQualityIntentByPhase[phase],
    );
  }
});

Deno.test("race catalogues rotate their primary and secondary emphasis", () => {
  const expected: Record<
    TemplateRaceType,
    Partial<Record<TemplatePhase, readonly string[]>>
  > = {
    fiveK: {
      build: ["intervals", "hillRepeats"],
      specific: ["intervals", "tempo"],
      peak: ["intervals"],
      taperRace: ["racePace"],
    },
    tenK: {
      build: ["threshold", "intervals"],
      specific: ["intervals", "tempo"],
      peak: ["intervals"],
      taperRace: ["racePace"],
    },
    halfMarathon: {
      build: ["threshold", "hillRepeats"],
      specific: ["tempo", "racePace"],
      peak: ["tempo", "racePace"],
      taperRace: ["racePace"],
    },
    marathon: {
      build: ["hillRepeats", "threshold"],
      specific: ["racePace", "tempo"],
      peak: ["racePace"],
      taperRace: ["racePace"],
    },
  };

  for (const [raceType, phasesForRace] of Object.entries(expected)) {
    for (const [phase, intents] of Object.entries(phasesForRace)) {
      const selection = selectWeekTemplate({
        raceType: raceType as TemplateRaceType,
        phase: phase as TemplatePhase,
        runDays: 5,
        readinessLevel: "raceReady",
      });
      assert.deepEqual(
        selection.slots
          .filter((slot) => slot.kind === "quality")
          .map((slot) => slot.qualityIntent),
        intents,
        `${raceType} ${phase}`,
      );
    }
  }
});

Deno.test("race catalogues do not reuse one quality type through every phase", () => {
  for (const raceType of races) {
    const intents = phases.flatMap((phase) =>
      selectWeekTemplate({
        raceType,
        phase,
        runDays: 5,
        readinessLevel: "raceReady",
      }).slots
        .filter((slot) => slot.kind === "quality")
        .map((slot) => slot.qualityIntent)
    );
    assert.ok(new Set(intents).size >= 3, raceType);
  }
});

Deno.test("run-day distance is resolved before readiness fallback", () => {
  const selection = selectWeekTemplate({
    raceType: "halfMarathon",
    phase: "build",
    runDays: 3,
    readinessLevel: "raceReady",
  });

  assert.equal(selection.matchedReadinessLevel, "developing");
  assert.equal(selection.matchedRunDays, 3);
  assert.equal(selection.fallback.readiness, true);
  assert.equal(selection.fallback.runDays, false);
});

Deno.test("readiness fallback precedes run-day fallback when no readiness template exists", () => {
  const selection = selectWeekTemplate({
    raceType: "tenK",
    phase: "base",
    runDays: 7,
    readinessLevel: "unsupported",
  });

  assert.equal(selection.matchedReadinessLevel, "underprepared");
  assert.equal(selection.matchedRunDays, 2);
  assert.equal(selection.fallback.readiness, true);
  assert.equal(selection.fallback.runDays, true);
});

Deno.test("run-day matching covers the readiness and 2-6 day matrix", () => {
  const readinessLevels = [
    "raceReady",
    "prepared",
    "developing",
    "underprepared",
    "unsupported",
  ] as const;
  const expectedReadiness: Record<
    (typeof readinessLevels)[number],
    readonly [string, string, string, string, string]
  > = {
    raceReady: [
      "underprepared",
      "developing",
      "prepared",
      "raceReady",
      "raceReady",
    ],
    prepared: [
      "underprepared",
      "developing",
      "prepared",
      "raceReady",
      "raceReady",
    ],
    developing: [
      "underprepared",
      "developing",
      "prepared",
      "raceReady",
      "raceReady",
    ],
    underprepared: [
      "underprepared",
      "underprepared",
      "underprepared",
      "underprepared",
      "underprepared",
    ],
    unsupported: [
      "underprepared",
      "underprepared",
      "underprepared",
      "underprepared",
      "underprepared",
    ],
  };
  const expectedRunDays: Record<
    (typeof readinessLevels)[number],
    readonly [number, number, number, number, number]
  > = {
    raceReady: [2, 3, 4, 5, 6],
    prepared: [2, 3, 4, 5, 6],
    developing: [2, 3, 4, 5, 6],
    underprepared: [2, 2, 2, 2, 2],
    unsupported: [2, 2, 2, 2, 2],
  };

  for (const readinessLevel of readinessLevels) {
    for (let index = 0; index < 5; index += 1) {
      const runDays = index + 2;
      const selection = selectWeekTemplate({
        raceType: "marathon",
        phase: "peak",
        runDays,
        readinessLevel,
      });

      assert.equal(
        selection.matchedReadinessLevel,
        expectedReadiness[readinessLevel][index],
      );
      assert.equal(
        selection.matchedRunDays,
        expectedRunDays[readinessLevel][index],
      );
      assert.equal(
        selection.fallback.readiness,
        selection.matchedReadinessLevel !== readinessLevel,
      );
      assert.equal(
        selection.fallback.runDays,
        selection.matchedRunDays !== runDays,
      );
    }
  }
});

Deno.test("five- and six-day build phases contain two spaced quality slots", () => {
  for (const phase of ["build", "specific", "peak"] as const) {
    for (const runDays of [5, 6] as const) {
      const selection = selectWeekTemplate({
        raceType: "halfMarathon",
        phase,
        runDays,
        readinessLevel: "raceReady",
      });
      const qualitySlots = selection.slots.filter((slot) =>
        slot.kind === "quality"
      );

      assert.equal(selection.matchedRunDays, runDays);
      assert.equal(qualitySlots.length, 2);
      assert.deepEqual(
        qualitySlots.map((slot) => slot.day),
        [2, 4],
      );
      assert.ok(qualitySlots[1].day - qualitySlots[0].day >= 2);
      assert.ok(qualitySlots.every((slot) => 7 - slot.day >= 2));
    }
  }
});

Deno.test("base five- and six-day templates remain quality-free", () => {
  for (const runDays of [5, 6] as const) {
    const selection = selectWeekTemplate({
      raceType: "marathon",
      phase: "base",
      runDays,
      readinessLevel: "raceReady",
    });

    assert.equal(selection.matchedRunDays, runDays);
    assert.equal(
      selection.slots.some((slot) => slot.kind === "quality"),
      false,
    );
  }
});

Deno.test("returned slots cannot mutate the sparse template catalog", () => {
  const input = {
    raceType: "fiveK" as const,
    phase: "build" as const,
    runDays: 4,
    readinessLevel: "prepared" as const,
  };
  const first = selectWeekSlotTemplates(input);
  first[0].kind = "quality";

  const second = selectWeekSlotTemplates(input);
  assert.equal(second[0].kind, "rest");
});

Deno.test("exported sparse catalog is deeply immutable", () => {
  const first = WEEK_SLOT_TEMPLATES[0];

  assert.ok(Object.isFrozen(WEEK_SLOT_TEMPLATES));
  assert.ok(Object.isFrozen(first));
  assert.ok(Object.isFrozen(first.slots));
  assert.ok(Object.isFrozen(first.slots[0]));
});
