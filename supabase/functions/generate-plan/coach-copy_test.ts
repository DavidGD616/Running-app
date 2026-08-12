import { strict as assert } from "node:assert";
import { buildFitnessModel } from "./fitness-model.ts";
import { coachCopyForSession } from "./coach-copy.ts";
import { buildSessionParameters } from "./session-params.ts";

function session(slot: "easy" | "strides" | "quality" | "longRun") {
  return buildSessionParameters({
    raceType: "halfMarathon",
    phase: "specific",
    slot,
    qualityIntent: slot === "quality" ? "intervals" : undefined,
    weeklyTargetKm: 48,
    longRunCeilingKm: 22,
    longRunShareMax: 0.3,
    intensityPolicy: { easyVolumeShareMin: 0.8, maxQualitySessions: 2 },
    targetSource: buildFitnessModel({
      manualFitness: {
        benchmark: "benchmark_10k",
        benchmarkTimeMs: 2_700_000,
      },
    }),
    allocatedDistanceKm: slot === "longRun" ? 14 : 8,
  });
}

Deno.test("coach copy returns a stable key and canonical numeric arguments", () => {
  const generatedSession = session("quality");
  const copy = coachCopyForSession({
    raceType: "halfMarathon",
    phase: "specific",
    slot: "quality",
    session: generatedSession,
  });

  assert.deepEqual(copy, {
    cueKey: "coachCueIntervals",
    args: {
      raceType: "halfMarathon",
      phase: "specific",
      distanceKm: 8,
      durationMinutes: generatedSession.durationMinutes!,
      targetZone: "interval",
      intervalReps: generatedSession.intervalReps!,
      intervalRepDistanceMeters: generatedSession.intervalRepDistanceMeters!,
      intervalRecoverySeconds: 90,
      targetType: "pace",
    },
  });
  assert.equal(copy.cueKey.includes(" "), false);
  assert.equal(JSON.stringify(copy).includes("run at"), false);
});

Deno.test("stride and short-long-run slots select their distinct cues", () => {
  const strides = coachCopyForSession({
    raceType: "halfMarathon",
    phase: "base",
    slot: "strides",
    session: session("strides"),
  });
  assert.equal(strides.cueKey, "coachCueEasyWithStrides");
  assert.equal(strides.args.strideReps, 4);
  assert.equal(strides.args.strideSeconds, 20);

  const shortLongRun = coachCopyForSession({
    raceType: "halfMarathon",
    phase: "taperRace",
    slot: "shortLongRun",
    session: session("longRun"),
  });
  assert.equal(shortLongRun.cueKey, "coachCueShortLongRun");
});

Deno.test("club-run context never accepts or emits a user-entered club name", () => {
  const copy = coachCopyForSession({
    raceType: "tenK",
    phase: "build",
    slot: "easy",
    session: session("easy"),
    clubRun: { isProtected: true, effort: "workout" },
  });

  assert.equal(copy.cueKey, "coachCueProtectedClubRun");
  assert.deepEqual(copy.args, {
    raceType: "tenK",
    phase: "build",
    distanceKm: 8,
    durationMinutes: session("easy").durationMinutes!,
    targetZone: "easy",
    targetType: "pace",
    isProtectedClubRun: true,
    clubRunEffort: "workout",
  });
  assert.equal("clubName" in copy.args, false);
  assert.equal(JSON.stringify(copy).includes("Synthetic Club"), false);
});

Deno.test("rest days have a canonical cue with no display prose", () => {
  const rest = buildSessionParameters({
    raceType: "fiveK",
    phase: "base",
    slot: "rest",
    weeklyTargetKm: 20,
    longRunCeilingKm: 8,
    longRunShareMax: 0.3,
    intensityPolicy: { easyVolumeShareMin: 0.8, maxQualitySessions: 1 },
    targetSource: buildFitnessModel({}),
  });
  const copy = coachCopyForSession({
    raceType: "fiveK",
    phase: "base",
    slot: "rest",
    session: rest,
  });

  assert.deepEqual(copy, {
    cueKey: "coachCueRestDay",
    args: { raceType: "fiveK", phase: "base" },
  });
});
