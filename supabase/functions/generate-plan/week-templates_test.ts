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
    specific: "racePace",
    peak: "threshold",
    taperRace: "sharpener",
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

Deno.test("readiness fallback is resolved before run-day fallback", () => {
  const selection = selectWeekTemplate({
    raceType: "halfMarathon",
    phase: "build",
    runDays: 3,
    readinessLevel: "raceReady",
  });

  assert.equal(selection.matchedReadinessLevel, "raceReady");
  assert.equal(selection.matchedRunDays, 5);
  assert.equal(selection.fallback.readiness, false);
  assert.equal(selection.fallback.runDays, true);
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

Deno.test("run-day fallback covers requested one through seven run days", () => {
  for (let runDays = 1; runDays <= 7; runDays += 1) {
    const selection = selectWeekTemplate({
      raceType: "marathon",
      phase: "peak",
      runDays,
      readinessLevel: "prepared",
    });

    assert.equal(selection.matchedReadinessLevel, "prepared");
    assert.equal(selection.matchedRunDays, 4);
    assert.equal(selection.fallback.readiness, false);
    assert.equal(selection.fallback.runDays, runDays !== 4);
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
