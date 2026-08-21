import { strict as assert } from "node:assert";
import {
  buildRaceGuidance,
  type CanonicalRaceGuidance,
  RACE_GUIDANCE_CONCEPTS,
} from "./race-guidance-builder.ts";

Deno.test("race guidance covers every current concept with canonical key data", () => {
  const guidance = buildRaceGuidance({
    raceType: "halfMarathon",
    terrain: "rolling",
    acceptedTarget: {
      primaryTimeMs: 6_300_000,
      stretchTimeMs: 6_120_000,
    },
    evidenceTarget: {
      primaryTimeSec: 6_500,
      stretchTimeSec: 6_300,
    },
  });

  assert.equal(guidance.schemaVersion, 1);
  assert.equal(guidance.primaryTargetSec, 6_300);
  assert.equal(guidance.stretchTargetSec, 6_120);
  assert.deepEqual(guidance.target, {
    cueKey: "raceGuidanceTargetTime",
    args: {
      raceType: "halfMarathon",
      terrain: "rolling",
      targetSource: "accepted",
      distanceKm: 21.097,
      primaryTargetSec: 6_300,
      stretchTargetSec: 6_120,
    },
  });

  for (const concept of RACE_GUIDANCE_CONCEPTS) {
    const item = guidance[concept];
    assert.match(item.cueKey, /^[A-Za-z]+$/);
    assert.equal(item.cueKey.includes(" "), false);
    assert.equal(item.args.raceType, "halfMarathon");
    assert.equal(item.args.terrain, "rolling");
    assert.equal(item.args.targetSource, "accepted");
  }
  assert.equal(guidance.splitPlan.cueKey, "raceGuidanceSplitRolling");
  assert.equal(guidance.hydrationNotes.cueKey, "raceGuidanceHydrationRolling");
  assert.equal(
    guidance.weatherCourseNotes.cueKey,
    "raceGuidanceWeatherCourseRolling",
  );
  assert.equal(guidance.fuelingNotes.args.fuelingIntervalMinutes, 30);
});

Deno.test("evidence targets are used only when no accepted target is present", () => {
  const guidance = buildRaceGuidance({
    raceType: "marathon",
    terrain: "hilly",
    acceptedTarget: { primaryTimeMs: 0, stretchTimeMs: null },
    evidenceTarget: { primaryTimeSec: 13_200, stretchTimeSec: 12_900 },
  });

  assert.equal(guidance.primaryTargetSec, 13_200);
  assert.equal(guidance.stretchTargetSec, 12_900);
  assert.equal(guidance.target.args.targetSource, "evidence");
  assert.equal(guidance.splitPlan.cueKey, "raceGuidanceSplitHilly");
  assert.equal(guidance.fuelingNotes.args.fuelingIntervalMinutes, 25);
});

Deno.test("missing targets and uncertain terrain remain deterministic and localized-data-only", () => {
  const input = { raceType: "tenK" as const, terrain: "not_sure" as const };
  const first = buildRaceGuidance(input);
  const second = buildRaceGuidance(input);

  assert.deepEqual(first, second);
  assert.equal(first.primaryTargetSec, null);
  assert.equal(first.stretchTargetSec, null);
  assert.equal(first.target.cueKey, "raceGuidanceTargetByEffort");
  assert.deepEqual(first.target.args, {
    raceType: "tenK",
    terrain: "notSure",
    targetSource: "none",
    distanceKm: 10,
  });
  assert.equal(first.splitPlan.cueKey, "raceGuidanceSplitByEffort");
  assert.equal(
    first.weatherCourseNotes.cueKey,
    "raceGuidanceWeatherCourseUnknown",
  );
});

Deno.test("all race types receive distinct deterministic execution and warmup cues", () => {
  const raceTypes = ["fiveK", "tenK", "halfMarathon", "marathon"] as const;
  const guidance = raceTypes.map((raceType) =>
    buildRaceGuidance({ raceType, terrain: "flat" })
  );

  assert.equal(
    new Set(guidance.map((item) => item.raceDayExecution.cueKey)).size,
    raceTypes.length,
  );
  assert.equal(
    new Set(guidance.map((item) => item.warmup.cueKey)).size,
    raceTypes.length,
  );
  assert.deepEqual(
    guidance.map((item) => item.warmup.args.warmupMinutes),
    [18, 16, 14, 10],
  );
});

Deno.test("canonical guidance has exactly twelve renderable concepts", () => {
  const guidance: CanonicalRaceGuidance = buildRaceGuidance({
    raceType: "fiveK",
    terrain: "flat",
  });
  const conceptValues = RACE_GUIDANCE_CONCEPTS.map((concept) =>
    guidance[concept]
  );

  assert.equal(conceptValues.length, 12);
  assert.ok(
    conceptValues.every((item) => item.cueKey.startsWith("raceGuidance")),
  );
});
