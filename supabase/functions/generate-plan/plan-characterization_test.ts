import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  buildPlanFromBrief,
  type DeterministicPlanDraft,
} from "./plan-builder.ts";
import {
  type PlanSummary,
  type PlanWeekSummary,
  summarizePlan,
} from "./plan-report.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";
import type { GeneratedSession } from "./schema.ts";

/**
 * Sprint 0 characterization snapshot of the deterministic draft path.
 *
 * These are today's values, including known-broken behavior, not target values.
 * Week rows are [weekNumber, phase, runCount, totalKm, longRunKm,
 * longRunShare, qualityKm, qualitySessionCount, sessionTypes].
 *
 * FIXME(sprint-2): long-run progression/share and long-run peak rollups are wrong.
 * FIXME(sprint-3): quality session selection/volume is wrong in affected rows.
 * FIXME(sprint-4): requested run-day/template placement is wrong in affected rows.
 * FIXME(sprint-5): taper and race-week rows are wrong.
 */

const SESSION_TYPES = [
  ["restDay", "easyRun", "restDay", "restDay", "easyRun", "restDay", "longRun"],
  ["easyRun", "fartlek", "restDay", "restDay", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "restDay", "restDay", "easyRun", "restDay", "longRun"],
  [
    "easyRun",
    "progressionRun",
    "restDay",
    "restDay",
    "easyRun",
    "restDay",
    "longRun",
  ],
  ["easyRun", "fartlek", "restDay", "restDay", "easyRun", "restDay", "longRun"],
  ["easyRun", "fartlek", "easyRun", "restDay", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "easyRun", "restDay", "easyRun", "restDay", "longRun"],
  [
    "easyRun",
    "progressionRun",
    "easyRun",
    "restDay",
    "easyRun",
    "restDay",
    "longRun",
  ],
  ["easyRun", "fartlek", "easyRun", "restDay", "easyRun", "restDay", "longRun"],
  ["easyRun", "fartlek", "easyRun", "easyRun", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "restDay", "restDay", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "easyRun", "restDay", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "easyRun", "easyRun", "easyRun", "restDay", "restDay"],
  ["easyRun", "easyRun", "restDay", "restDay", "restDay", "restDay", "longRun"],
  ["easyRun", "easyRun", "easyRun", "restDay", "restDay", "restDay", "restDay"],
  ["easyRun", "easyRun", "easyRun", "restDay", "restDay", "restDay", "longRun"],
  ["easyRun", "easyRun", "easyRun", "easyRun", "restDay", "restDay", "restDay"],
  ["easyRun", "easyRun", "easyRun", "easyRun", "restDay", "restDay", "longRun"],
  ["restDay", "easyRun", "restDay", "easyRun", "restDay", "restDay", "longRun"],
  ["easyRun", "restDay", "longRun", "easyRun", "restDay", "restDay", "restDay"],
  ["restDay", "easyRun", "restDay", "easyRun", "restDay", "easyRun", "longRun"],
  ["easyRun", "restDay", "longRun", "easyRun", "restDay", "easyRun", "restDay"],
  ["easyRun", "easyRun", "restDay", "easyRun", "restDay", "easyRun", "longRun"],
  [
    "easyRun",
    "progressionRun",
    "restDay",
    "easyRun",
    "restDay",
    "easyRun",
    "longRun",
  ],
  [
    "easyRun",
    "racePaceRun",
    "restDay",
    "easyRun",
    "restDay",
    "easyRun",
    "longRun",
  ],
  ["easyRun", "easyRun", "longRun", "easyRun", "restDay", "easyRun", "restDay"],
  ["restDay", "easyRun", "easyRun", "longRun", "restDay", "restDay", "restDay"],
  ["restDay", "easyRun", "easyRun", "longRun", "restDay", "easyRun", "restDay"],
  ["easyRun", "easyRun", "easyRun", "longRun", "restDay", "easyRun", "restDay"],
] as const;

type ExpectedWeek = readonly [
  number,
  PlanWeekSummary["phase"],
  number,
  number,
  number,
  number,
  number,
  number,
  readonly GeneratedSession["type"][],
];

type ExpectedSummary = {
  weeks: readonly ExpectedWeek[];
  rollups: readonly [number, number, number, number];
};

const EXPECTED_SUMMARIES = {
  "marathon-50km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 66.5, 17.5, 0.263, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 71.5, 19, 0.266, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 72.5, 19.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 54, 14.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 54, 15.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 72.5, 21, 0.29, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 61.5, 0, 0, 9.5, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 50.5, 0, 0, 8, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 39.5, 0, 0, 6, 1, SESSION_TYPES[1]],
    ],
    rollups: [72.5, 7, 21, 9],
  },
  "marathon-50km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 66.5, 17.5, 0.263, 10.5, 1, SESSION_TYPES[3]],
      [6, "build", 4, 71.5, 19, 0.266, 11, 1, SESSION_TYPES[3]],
      [7, "build", 4, 72.5, 19.5, 0.269, 11.5, 1, SESSION_TYPES[3]],
      [8, "build", 4, 54, 14.5, 0.269, 8.5, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 54, 15.5, 0.287, 8.5, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 61.5, 0, 0, 9.5, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 50.5, 0, 0, 8, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 39.5, 0, 0, 6, 1, SESSION_TYPES[5]],
    ],
    rollups: [72.5, 7, 21, 9],
  },
  "marathon-50km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 66.5, 17.5, 0.263, 10.5, 1, SESSION_TYPES[7]],
      [6, "build", 5, 71.5, 19, 0.266, 11, 1, SESSION_TYPES[7]],
      [7, "build", 5, 72.5, 19.5, 0.269, 11.5, 1, SESSION_TYPES[7]],
      [8, "build", 5, 54, 14.5, 0.269, 8.5, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 54, 15.5, 0.287, 8.5, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 72.5, 21, 0.29, 11.5, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 61.5, 0, 0, 9.5, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 50.5, 0, 0, 8, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 39.5, 0, 0, 6, 1, SESSION_TYPES[9]],
    ],
    rollups: [72.5, 7, 21, 9],
  },
  "marathon-35km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 40, 10.5, 0.263, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 43, 11.5, 0.267, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 50, 13.5, 0.27, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 50.5, 13.5, 0.267, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 38, 10, 0.263, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 38, 11, 0.289, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 50.5, 14.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 43, 0, 0, 6.5, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 35.5, 0, 0, 5.5, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 27.5, 0, 0, 0, 0, SESSION_TYPES[10]],
    ],
    rollups: [50.5, 7, 14.5, 9],
  },
  "marathon-35km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 40, 10.5, 0.263, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 43, 11.5, 0.267, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 46.5, 12.5, 0.269, 7, 1, SESSION_TYPES[3]],
      [6, "build", 4, 50, 13.5, 0.27, 8, 1, SESSION_TYPES[3]],
      [7, "build", 4, 50.5, 13.5, 0.267, 8, 1, SESSION_TYPES[3]],
      [8, "build", 4, 38, 10, 0.263, 6, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 38, 11, 0.289, 6, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 43, 0, 0, 6.5, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 35.5, 0, 0, 5.5, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 27.5, 0, 0, 0, 0, SESSION_TYPES[11]],
    ],
    rollups: [50.5, 7, 14.5, 9],
  },
  "marathon-35km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 40, 10.5, 0.263, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 43, 11.5, 0.267, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 46.5, 12.5, 0.269, 7, 1, SESSION_TYPES[7]],
      [6, "build", 5, 50, 13.5, 0.27, 8, 1, SESSION_TYPES[7]],
      [7, "build", 5, 50.5, 13.5, 0.267, 8, 1, SESSION_TYPES[7]],
      [8, "build", 5, 38, 10, 0.263, 6, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 38, 11, 0.289, 6, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 50.5, 14.5, 0.287, 8, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 43, 0, 0, 6.5, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 35.5, 0, 0, 5.5, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 27.5, 0, 0, 0, 0, SESSION_TYPES[12]],
    ],
    rollups: [50.5, 7, 14.5, 9],
  },
  "marathon-20km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 3, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[13]],
      [2, "build", 3, 23, 6, 0.261, 0, 0, SESSION_TYPES[13]],
      [3, "build", 3, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[13]],
      [4, "build", 3, 24.5, 6.5, 0.265, 0, 0, SESSION_TYPES[13]],
      [5, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [6, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [7, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [8, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [9, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [10, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [11, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [12, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [13, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [14, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [15, "build", 3, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[13]],
      [16, "taperRace", 3, 21, 0, 0, 0, 0, SESSION_TYPES[14]],
      [17, "taperRace", 3, 17.5, 0, 0, 0, 0, SESSION_TYPES[14]],
      [18, "taperRace", 3, 13.5, 0, 0, 0, 0, SESSION_TYPES[14]],
    ],
    rollups: [25, 5, 6.5, 4],
  },
  "marathon-20km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 4, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[15]],
      [2, "build", 4, 23, 6, 0.261, 0, 0, SESSION_TYPES[15]],
      [3, "build", 4, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[15]],
      [4, "build", 4, 24.5, 6.5, 0.265, 0, 0, SESSION_TYPES[15]],
      [5, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [6, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [7, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [8, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [9, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [10, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [11, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [12, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [13, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [14, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [15, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [16, "taperRace", 4, 21, 0, 0, 0, 0, SESSION_TYPES[16]],
      [17, "taperRace", 4, 17.5, 0, 0, 0, 0, SESSION_TYPES[16]],
      [18, "taperRace", 4, 13.5, 0, 0, 0, 0, SESSION_TYPES[16]],
    ],
    rollups: [25, 5, 6.5, 4],
  },
  "marathon-20km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 5, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[17]],
      [2, "build", 5, 23, 6, 0.261, 0, 0, SESSION_TYPES[17]],
      [3, "build", 5, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[17]],
      [4, "build", 5, 24.5, 6.5, 0.265, 0, 0, SESSION_TYPES[17]],
      [5, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [6, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [7, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [8, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [9, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [10, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [11, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [12, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [13, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [14, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [15, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [16, "taperRace", 5, 21, 0, 0, 0, 0, SESSION_TYPES[12]],
      [17, "taperRace", 5, 17.5, 0, 0, 0, 0, SESSION_TYPES[12]],
      [18, "taperRace", 5, 13.5, 0, 0, 0, 0, SESSION_TYPES[12]],
    ],
    rollups: [25, 5, 6.5, 4],
  },
  "half_marathon-30km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[18]],
      [3, "base", 3, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 27.5, 7, 0.255, 0, 0, SESSION_TYPES[18]],
      [5, "build", 3, 39.5, 10.5, 0.266, 0, 0, SESSION_TYPES[18]],
      [6, "build", 3, 42.5, 11, 0.259, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 32.5, 9, 0.277, 0, 0, SESSION_TYPES[18]],
      [9, "specific", 3, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[18]],
      [10, "specific", 3, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[18]],
      [11, "specific", 3, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[18]],
      [12, "peak", 3, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[18]],
      [13, "taperRace", 3, 35.5, 7, 0.197, 0, 0, SESSION_TYPES[18]],
      [14, "taperRace", 3, 28, 5.5, 0.196, 0, 0, SESSION_TYPES[19]],
    ],
    rollups: [43.5, 7, 12.5, 7],
  },
  "half_marathon-30km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[20]],
      [3, "base", 4, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 27.5, 7, 0.255, 0, 0, SESSION_TYPES[20]],
      [5, "build", 4, 39.5, 10.5, 0.266, 0, 0, SESSION_TYPES[20]],
      [6, "build", 4, 42.5, 11, 0.259, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 32.5, 9, 0.277, 0, 0, SESSION_TYPES[20]],
      [9, "specific", 4, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[20]],
      [10, "specific", 4, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[20]],
      [11, "specific", 4, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[20]],
      [12, "peak", 4, 43.5, 12.5, 0.287, 0, 0, SESSION_TYPES[20]],
      [13, "taperRace", 4, 35.5, 7, 0.197, 0, 0, SESSION_TYPES[20]],
      [14, "taperRace", 4, 28, 5.5, 0.196, 0, 0, SESSION_TYPES[21]],
    ],
    rollups: [43.5, 7, 12.5, 7],
  },
  "half_marathon-30km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[22]],
      [3, "base", 5, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[22]],
      [4, "build", 5, 27.5, 7, 0.255, 0, 0, SESSION_TYPES[22]],
      [5, "build", 5, 39.5, 10.5, 0.266, 6, 1, SESSION_TYPES[23]],
      [6, "build", 5, 42.5, 11, 0.259, 6.5, 1, SESSION_TYPES[23]],
      [7, "specific", 5, 43.5, 12.5, 0.287, 6.5, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 32.5, 9, 0.277, 5, 1, SESSION_TYPES[24]],
      [9, "specific", 5, 43.5, 12.5, 0.287, 6.5, 1, SESSION_TYPES[24]],
      [10, "specific", 5, 43.5, 12.5, 0.287, 6.5, 1, SESSION_TYPES[24]],
      [11, "specific", 5, 43.5, 12.5, 0.287, 6.5, 1, SESSION_TYPES[24]],
      [12, "peak", 5, 43.5, 12.5, 0.287, 6.5, 1, SESSION_TYPES[23]],
      [13, "taperRace", 5, 35.5, 7, 0.197, 5.5, 1, SESSION_TYPES[23]],
      [14, "taperRace", 5, 28, 5.5, 0.196, 0, 0, SESSION_TYPES[25]],
    ],
    rollups: [43.5, 7, 12.5, 7],
  },
  "10k-25km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 26.5, 7, 0.264, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 28.5, 7.5, 0.263, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 30.5, 8, 0.262, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 23, 6, 0.261, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 33, 9.5, 0.288, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 35.5, 10, 0.282, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 36, 10, 0.278, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 27, 7.5, 0.278, 0, 0, SESSION_TYPES[18]],
      [9, "peak", 3, 36, 10, 0.278, 0, 0, SESSION_TYPES[18]],
      [10, "taperRace", 3, 25, 5, 0.2, 0, 0, SESSION_TYPES[26]],
    ],
    rollups: [36, 7, 10, 6],
  },
  "10k-25km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 26.5, 7, 0.264, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 28.5, 7.5, 0.263, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 30.5, 8, 0.262, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 23, 6, 0.261, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 33, 9.5, 0.288, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 35.5, 10, 0.282, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 36, 10, 0.278, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 27, 7.5, 0.278, 0, 0, SESSION_TYPES[20]],
      [9, "peak", 4, 36, 10, 0.278, 0, 0, SESSION_TYPES[20]],
      [10, "taperRace", 4, 25, 5, 0.2, 0, 0, SESSION_TYPES[27]],
    ],
    rollups: [36, 7, 10, 6],
  },
  "10k-25km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 26.5, 7, 0.264, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 28.5, 7.5, 0.263, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 30.5, 8, 0.262, 4.5, 1, SESSION_TYPES[23]],
      [4, "build", 5, 23, 6, 0.261, 0, 0, SESSION_TYPES[22]],
      [5, "specific", 5, 33, 9.5, 0.288, 5, 1, SESSION_TYPES[24]],
      [6, "specific", 5, 35.5, 10, 0.282, 5.5, 1, SESSION_TYPES[24]],
      [7, "specific", 5, 36, 10, 0.278, 5.5, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 27, 7.5, 0.278, 0, 0, SESSION_TYPES[22]],
      [9, "peak", 5, 36, 10, 0.278, 5.5, 1, SESSION_TYPES[23]],
      [10, "taperRace", 5, 25, 5, 0.2, 0, 0, SESSION_TYPES[28]],
    ],
    rollups: [36, 7, 10, 6],
  },
  "5k-16km-3d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 18, 4.5, 0.25, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 21, 6, 0.286, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 22, 6, 0.273, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 22, 6, 0.273, 0, 0, SESSION_TYPES[18]],
      [8, "taperRace", 3, 16.5, 3, 0.182, 0, 0, SESSION_TYPES[26]],
    ],
    rollups: [22, 6, 6, 5],
  },
  "5k-16km-4d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 18, 4.5, 0.25, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 21, 6, 0.286, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 22, 6, 0.273, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 22, 6, 0.273, 0, 0, SESSION_TYPES[20]],
      [8, "taperRace", 4, 16.5, 3, 0.182, 0, 0, SESSION_TYPES[27]],
    ],
    rollups: [22, 6, 6, 5],
  },
  "5k-16km-5d": {
    // FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 18, 4.5, 0.25, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[22]],
      [4, "build", 5, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[22]],
      [5, "specific", 5, 21, 6, 0.286, 0, 0, SESSION_TYPES[22]],
      [6, "specific", 5, 22, 6, 0.273, 0, 0, SESSION_TYPES[22]],
      [7, "specific", 5, 22, 6, 0.273, 0, 0, SESSION_TYPES[22]],
      [8, "taperRace", 5, 16.5, 3, 0.182, 0, 0, SESSION_TYPES[28]],
    ],
    rollups: [22, 6, 6, 5],
  },
} as const satisfies Record<string, ExpectedSummary>;

Deno.test("characterizes every deterministic scenario draft", () => {
  assert.equal(SCENARIO_FIXTURES.length, 18);
  assert.equal(
    Object.keys(EXPECTED_SUMMARIES).length,
    SCENARIO_FIXTURES.length,
  );

  for (const fixture of SCENARIO_FIXTURES) {
    const input = fixture.request.professionalPlanInput;
    const coachingBrief = buildCoachingBrief({
      profileData: fixture.profile,
      startDate: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: input.goal.race,
    });
    const draft: DeterministicPlanDraft = buildPlanFromBrief({
      profileData: fixture.profile,
      coachingBrief,
      planStartDate: fixture.dimensions.planStartDate,
    });

    assert.equal(draft instanceof Response, false, fixture.id);
    assert.equal(draft.raceType, fixture.dimensions.raceType, fixture.id);
    assert.equal(
      draft.totalWeeks,
      fixture.dimensions.planLengthWeeks,
      fixture.id,
    );

    const expected = EXPECTED_SUMMARIES[
      fixture.id as keyof typeof EXPECTED_SUMMARIES
    ];
    assert.ok(expected != null, fixture.id);
    assert.deepEqual(
      summarizePlan(draft),
      expandExpectedSummary(expected),
      fixture.id,
    );
  }
});

function expandExpectedSummary(snapshot: ExpectedSummary): PlanSummary {
  return {
    weeks: snapshot.weeks.map(([
      weekNumber,
      phase,
      runCount,
      totalKm,
      longRunKm,
      longRunShare,
      qualityKm,
      qualitySessionCount,
      sessionTypes,
    ]) => ({
      weekNumber,
      phase,
      runCount,
      totalKm,
      longRunKm,
      longRunShare,
      qualityKm,
      qualitySessionCount,
      sessionTypes: [...sessionTypes],
    })),
    peakWeeklyKm: snapshot.rollups[0],
    peakWeekNumber: snapshot.rollups[1],
    peakLongRunKm: snapshot.rollups[2],
    peakLongRunWeekNumber: snapshot.rollups[3],
  };
}
