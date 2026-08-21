import { strict as assert } from "node:assert";
import type { DeterministicPlanDraft } from "./plan-builder.ts";
import { summarizePlan } from "./plan-report.ts";
import type { GeneratedSession } from "./schema.ts";

function session(input: {
  id: string;
  date: string;
  weekNumber: number;
  type: GeneratedSession["type"];
  phase: NonNullable<GeneratedSession["phase"]> | null;
  distanceKm: number | null;
}): GeneratedSession {
  return {
    id: input.id,
    date: input.date,
    weekNumber: input.weekNumber,
    type: input.type,
    phase: input.phase,
    distanceKm: input.distanceKm,
    durationMinutes: null,
    coachNote: null,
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
  };
}

Deno.test("summarizePlan excludes rest days and aggregates quality sessions", () => {
  const draft = {
    schemaVersion: 1,
    totalWeeks: 2,
    currentWeekNumber: 1,
    raceType: "marathon",
    planStartDate: "2026-08-17",
    sessions: [
      session({
        id: "w1-mon",
        date: "2026-08-17",
        weekNumber: 1,
        type: "easyRun",
        phase: "base",
        distanceKm: 5,
      }),
      session({
        id: "w1-tue",
        date: "2026-08-18",
        weekNumber: 1,
        type: "restDay",
        phase: "base",
        distanceKm: 50,
      }),
      session({
        id: "w1-thu",
        date: "2026-08-20",
        weekNumber: 1,
        type: "tempoRun",
        phase: "base",
        distanceKm: 6,
      }),
      session({
        id: "w1-sun",
        date: "2026-08-23",
        weekNumber: 1,
        type: "longRun",
        phase: "base",
        distanceKm: 10,
      }),
      session({
        id: "w2-tue",
        date: "2026-08-25",
        weekNumber: 2,
        type: "restDay",
        phase: "build",
        distanceKm: 40,
      }),
      session({
        id: "w2-wed",
        date: "2026-08-26",
        weekNumber: 2,
        type: "easyRun",
        phase: "build",
        distanceKm: 4,
      }),
      session({
        id: "w2-thu",
        date: "2026-08-27",
        weekNumber: 2,
        type: "intervals",
        phase: "build",
        distanceKm: 5,
      }),
      session({
        id: "w2-fri",
        date: "2026-08-28",
        weekNumber: 2,
        type: "thresholdRun",
        phase: "build",
        distanceKm: 3,
      }),
      session({
        id: "w2-sun",
        date: "2026-08-30",
        weekNumber: 2,
        type: "longRun",
        phase: "build",
        distanceKm: 12,
      }),
    ],
    paceZones: {},
    raceGuidance: {},
  } as DeterministicPlanDraft;

  const summary = summarizePlan(draft);

  assert.deepEqual(summary, {
    weeks: [
      {
        weekNumber: 1,
        phase: "base",
        runCount: 3,
        totalKm: 21,
        longRunKm: 10,
        longRunShare: 0.476,
        qualityKm: 6,
        qualitySessionCount: 1,
        sessionTypes: ["easyRun", "restDay", "tempoRun", "longRun"],
      },
      {
        weekNumber: 2,
        phase: "build",
        runCount: 4,
        totalKm: 24,
        longRunKm: 12,
        longRunShare: 0.5,
        qualityKm: 8,
        qualitySessionCount: 2,
        sessionTypes: [
          "restDay",
          "easyRun",
          "intervals",
          "thresholdRun",
          "longRun",
        ],
      },
    ],
    peakWeeklyKm: 24,
    peakWeekNumber: 2,
    peakLongRunKm: 12,
    peakLongRunWeekNumber: 2,
  });
  assert.deepEqual(JSON.parse(JSON.stringify(summary)), summary);
});
