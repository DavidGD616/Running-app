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
 * FIXME(sprint-1): volume progression and weekly peak rollups are wrong.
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
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 50, 13.5, 0.27, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 50, 14, 0.28, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 53.5, 15.5, 0.29, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 57.5, 16.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 46.5, 13, 0.28, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 50, 14, 0.28, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 53.5, 15.5, 0.29, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 57.5, 16.5, 0.287, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 52.5, 0, 0, 8, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 43.5, 0, 0, 6.5, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 34, 0, 0, 5, 1, SESSION_TYPES[1]],
    ],
    rollups: [62, 3, 16.5, 3],
  },
  "marathon-50km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 50, 13.5, 0.27, 8, 1, SESSION_TYPES[3]],
      [6, "build", 4, 53.5, 14, 0.262, 8.5, 1, SESSION_TYPES[3]],
      [7, "build", 4, 57.5, 15.5, 0.27, 9, 1, SESSION_TYPES[3]],
      [8, "build", 4, 46.5, 12.5, 0.269, 7, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 50, 14, 0.28, 8, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 53.5, 15.5, 0.29, 8.5, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 57.5, 16.5, 0.287, 9, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 46.5, 13, 0.28, 7, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 50, 14, 0.28, 8, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 53.5, 15.5, 0.29, 8.5, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 57.5, 16.5, 0.287, 9, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 52.5, 0, 0, 8, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 43.5, 0, 0, 6.5, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 34, 0, 0, 5, 1, SESSION_TYPES[5]],
    ],
    rollups: [62, 3, 16.5, 3],
  },
  "marathon-50km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 53.5, 14, 0.262, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 57.5, 15.5, 0.27, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 62, 16.5, 0.266, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 50, 13.5, 0.27, 8, 1, SESSION_TYPES[7]],
      [6, "build", 5, 53.5, 14, 0.262, 8.5, 1, SESSION_TYPES[7]],
      [7, "build", 5, 57.5, 15.5, 0.27, 9, 1, SESSION_TYPES[7]],
      [8, "build", 5, 46.5, 12.5, 0.269, 7, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 50, 14, 0.28, 8, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 53.5, 15.5, 0.29, 8.5, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 57.5, 16.5, 0.287, 9, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 46.5, 13, 0.28, 7, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 50, 14, 0.28, 8, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 53.5, 15.5, 0.29, 8.5, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 57.5, 16.5, 0.287, 9, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 52.5, 0, 0, 8, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 43.5, 0, 0, 6.5, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 34, 0, 0, 5, 1, SESSION_TYPES[9]],
    ],
    rollups: [62, 3, 16.5, 3],
  },
  "marathon-35km-3d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 40.5, 10.5, 0.259, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 43.5, 11.5, 0.264, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 35, 9, 0.257, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 40.5, 10.5, 0.259, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 35, 10, 0.286, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 37.5, 10.5, 0.28, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 40.5, 11.5, 0.284, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 32.5, 9, 0.277, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 35, 10, 0.286, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 37.5, 10.5, 0.28, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 40.5, 11.5, 0.284, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 37, 0, 0, 5.5, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 30.5, 0, 0, 4.5, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 24, 0, 0, 0, 0, SESSION_TYPES[10]],
    ],
    rollups: [43.5, 3, 11.5, 3],
  },
  "marathon-35km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 40.5, 10.5, 0.259, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 43.5, 11.5, 0.264, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 35, 9, 0.257, 5.5, 1, SESSION_TYPES[3]],
      [6, "build", 4, 37.5, 10, 0.267, 6, 1, SESSION_TYPES[3]],
      [7, "build", 4, 40.5, 10.5, 0.259, 6, 1, SESSION_TYPES[3]],
      [8, "build", 4, 32.5, 8.5, 0.262, 5, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 35, 10, 0.286, 5.5, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 37.5, 10.5, 0.28, 6, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 40.5, 11.5, 0.284, 6, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 32.5, 9, 0.277, 5, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 35, 10, 0.286, 5.5, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 37.5, 10.5, 0.28, 6, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 40.5, 11.5, 0.284, 6, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 37, 0, 0, 5.5, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 30.5, 0, 0, 4.5, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 24, 0, 0, 0, 0, SESSION_TYPES[11]],
    ],
    rollups: [43.5, 3, 11.5, 3],
  },
  "marathon-35km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 40.5, 10.5, 0.259, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 43.5, 11.5, 0.264, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 32.5, 8.5, 0.262, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 35, 9, 0.257, 5.5, 1, SESSION_TYPES[7]],
      [6, "build", 5, 37.5, 10, 0.267, 6, 1, SESSION_TYPES[7]],
      [7, "build", 5, 40.5, 10.5, 0.259, 6, 1, SESSION_TYPES[7]],
      [8, "build", 5, 32.5, 8.5, 0.262, 5, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 35, 10, 0.286, 5.5, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 37.5, 10.5, 0.28, 6, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 40.5, 11.5, 0.284, 6, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 32.5, 9, 0.277, 5, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 35, 10, 0.286, 5.5, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 37.5, 10.5, 0.28, 6, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 40.5, 11.5, 0.284, 6, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 37, 0, 0, 5.5, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 30.5, 0, 0, 4.5, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 24, 0, 0, 0, 0, SESSION_TYPES[12]],
    ],
    rollups: [43.5, 3, 11.5, 3],
  },
  "marathon-20km-3d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 3, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[13]],
      [2, "build", 3, 23, 6, 0.261, 0, 0, SESSION_TYPES[13]],
      [3, "build", 3, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[13]],
      [4, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [5, "build", 3, 20, 5, 0.25, 0, 0, SESSION_TYPES[13]],
      [6, "build", 3, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[13]],
      [7, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [8, "build", 3, 20, 5, 0.25, 0, 0, SESSION_TYPES[13]],
      [9, "build", 3, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[13]],
      [10, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [11, "build", 3, 20, 5, 0.25, 0, 0, SESSION_TYPES[13]],
      [12, "build", 3, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[13]],
      [13, "build", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[13]],
      [14, "build", 3, 20, 5, 0.25, 0, 0, SESSION_TYPES[13]],
      [15, "build", 3, 21, 5.5, 0.262, 0, 0, SESSION_TYPES[13]],
      [16, "taperRace", 3, 19.5, 0, 0, 0, 0, SESSION_TYPES[14]],
      [17, "taperRace", 3, 16, 0, 0, 0, 0, SESSION_TYPES[14]],
      [18, "taperRace", 3, 12.5, 0, 0, 0, 0, SESSION_TYPES[14]],
    ],
    rollups: [23, 2, 6, 2],
  },
  "marathon-20km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 4, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[15]],
      [2, "build", 4, 23, 6, 0.261, 0, 0, SESSION_TYPES[15]],
      [3, "build", 4, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[15]],
      [4, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [5, "build", 4, 20, 5, 0.25, 0, 0, SESSION_TYPES[15]],
      [6, "build", 4, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[15]],
      [7, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [8, "build", 4, 20, 5, 0.25, 0, 0, SESSION_TYPES[15]],
      [9, "build", 4, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[15]],
      [10, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [11, "build", 4, 20, 5, 0.25, 0, 0, SESSION_TYPES[15]],
      [12, "build", 4, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[15]],
      [13, "build", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[15]],
      [14, "build", 4, 20, 5, 0.25, 0, 0, SESSION_TYPES[15]],
      [15, "build", 4, 21, 5.5, 0.262, 0, 0, SESSION_TYPES[15]],
      [16, "taperRace", 4, 19.5, 0, 0, 0, 0, SESSION_TYPES[16]],
      [17, "taperRace", 4, 16, 0, 0, 0, 0, SESSION_TYPES[16]],
      [18, "taperRace", 4, 12.5, 0, 0, 0, 0, SESSION_TYPES[16]],
    ],
    rollups: [23, 2, 6, 2],
  },
  "marathon-20km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 5, 21.5, 5.5, 0.256, 0, 0, SESSION_TYPES[17]],
      [2, "build", 5, 23, 6, 0.261, 0, 0, SESSION_TYPES[17]],
      [3, "build", 5, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[17]],
      [4, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [5, "build", 5, 20, 5, 0.25, 0, 0, SESSION_TYPES[17]],
      [6, "build", 5, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[17]],
      [7, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [8, "build", 5, 20, 5, 0.25, 0, 0, SESSION_TYPES[17]],
      [9, "build", 5, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[17]],
      [10, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [11, "build", 5, 20, 5, 0.25, 0, 0, SESSION_TYPES[17]],
      [12, "build", 5, 17.5, 4.5, 0.257, 0, 0, SESSION_TYPES[17]],
      [13, "build", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[17]],
      [14, "build", 5, 20, 5, 0.25, 0, 0, SESSION_TYPES[17]],
      [15, "build", 5, 21, 5.5, 0.262, 0, 0, SESSION_TYPES[17]],
      [16, "taperRace", 5, 19.5, 0, 0, 0, 0, SESSION_TYPES[12]],
      [17, "taperRace", 5, 16, 0, 0, 0, 0, SESSION_TYPES[12]],
      [18, "taperRace", 5, 12.5, 0, 0, 0, 0, SESSION_TYPES[12]],
    ],
    rollups: [23, 2, 6, 2],
  },
  "half_marathon-30km-3d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[18]],
      [3, "base", 3, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 28, 7.5, 0.268, 0, 0, SESSION_TYPES[18]],
      [5, "build", 3, 30, 8, 0.267, 0, 0, SESSION_TYPES[18]],
      [6, "build", 3, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 28, 8, 0.286, 0, 0, SESSION_TYPES[18]],
      [9, "specific", 3, 30, 8.5, 0.283, 0, 0, SESSION_TYPES[18]],
      [10, "specific", 3, 32, 9, 0.281, 0, 0, SESSION_TYPES[18]],
      [11, "specific", 3, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[18]],
      [12, "peak", 3, 37, 10.5, 0.284, 0, 0, SESSION_TYPES[18]],
      [13, "taperRace", 3, 30.5, 6, 0.197, 0, 0, SESSION_TYPES[18]],
      [14, "taperRace", 3, 24, 4.5, 0.188, 0, 0, SESSION_TYPES[19]],
    ],
    rollups: [37, 3, 10.5, 12],
  },
  "half_marathon-30km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[20]],
      [3, "base", 4, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 28, 7.5, 0.268, 0, 0, SESSION_TYPES[20]],
      [5, "build", 4, 30, 8, 0.267, 0, 0, SESSION_TYPES[20]],
      [6, "build", 4, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 28, 8, 0.286, 0, 0, SESSION_TYPES[20]],
      [9, "specific", 4, 30, 8.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [10, "specific", 4, 32, 9, 0.281, 0, 0, SESSION_TYPES[20]],
      [11, "specific", 4, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[20]],
      [12, "peak", 4, 37, 10.5, 0.284, 0, 0, SESSION_TYPES[20]],
      [13, "taperRace", 4, 30.5, 6, 0.197, 0, 0, SESSION_TYPES[20]],
      [14, "taperRace", 4, 24, 4.5, 0.188, 0, 0, SESSION_TYPES[21]],
    ],
    rollups: [37, 3, 10.5, 12],
  },
  "half_marathon-30km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 34.5, 9, 0.261, 0, 0, SESSION_TYPES[22]],
      [3, "base", 5, 37, 9.5, 0.257, 0, 0, SESSION_TYPES[22]],
      [4, "build", 5, 28, 7.5, 0.268, 0, 0, SESSION_TYPES[22]],
      [5, "build", 5, 30, 8, 0.267, 4.5, 1, SESSION_TYPES[23]],
      [6, "build", 5, 32, 8.5, 0.266, 5, 1, SESSION_TYPES[23]],
      [7, "specific", 5, 34.5, 10, 0.29, 5.5, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 28, 8, 0.286, 0, 0, SESSION_TYPES[22]],
      [9, "specific", 5, 30, 8.5, 0.283, 4.5, 1, SESSION_TYPES[24]],
      [10, "specific", 5, 32, 9, 0.281, 5, 1, SESSION_TYPES[24]],
      [11, "specific", 5, 34.5, 10, 0.29, 5.5, 1, SESSION_TYPES[24]],
      [12, "peak", 5, 37, 10.5, 0.284, 5.5, 1, SESSION_TYPES[23]],
      [13, "taperRace", 5, 30.5, 6, 0.197, 4.5, 1, SESSION_TYPES[23]],
      [14, "taperRace", 5, 24, 4.5, 0.188, 0, 0, SESSION_TYPES[25]],
    ],
    rollups: [37, 3, 10.5, 12],
  },
  "10k-25km-3d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 27, 7, 0.259, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 29, 7.5, 0.259, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 31, 8, 0.258, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 23, 6, 0.261, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 25, 7, 0.28, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 28.5, 8, 0.281, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 23, 6.5, 0.283, 0, 0, SESSION_TYPES[18]],
      [9, "peak", 3, 25, 7, 0.28, 0, 0, SESSION_TYPES[18]],
      [10, "taperRace", 3, 21.5, 4, 0.186, 0, 0, SESSION_TYPES[26]],
    ],
    rollups: [31, 3, 8, 3],
  },
  "10k-25km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 27, 7, 0.259, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 29, 7.5, 0.259, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 31, 8, 0.258, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 23, 6, 0.261, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 25, 7, 0.28, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 28.5, 8, 0.281, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 23, 6.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [9, "peak", 4, 25, 7, 0.28, 0, 0, SESSION_TYPES[20]],
      [10, "taperRace", 4, 21.5, 4, 0.186, 0, 0, SESSION_TYPES[27]],
    ],
    rollups: [31, 3, 8, 3],
  },
  "10k-25km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 27, 7, 0.259, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 29, 7.5, 0.259, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 31, 8, 0.258, 4.5, 1, SESSION_TYPES[23]],
      [4, "build", 5, 23, 6, 0.261, 0, 0, SESSION_TYPES[22]],
      [5, "specific", 5, 25, 7, 0.28, 0, 0, SESSION_TYPES[22]],
      [6, "specific", 5, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[22]],
      [7, "specific", 5, 28.5, 8, 0.281, 4.5, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 23, 6.5, 0.283, 0, 0, SESSION_TYPES[22]],
      [9, "peak", 5, 25, 7, 0.28, 0, 0, SESSION_TYPES[22]],
      [10, "taperRace", 5, 21.5, 4, 0.186, 0, 0, SESSION_TYPES[28]],
    ],
    rollups: [31, 3, 8, 3],
  },
  "5k-16km-3d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 16, 4.5, 0.281, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 18, 5, 0.278, 0, 0, SESSION_TYPES[18]],
      [8, "taperRace", 3, 14.5, 2.5, 0.172, 0, 0, SESSION_TYPES[26]],
    ],
    rollups: [19.5, 3, 5, 3],
  },
  "5k-16km-4d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 16, 4.5, 0.281, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 18, 5, 0.278, 0, 0, SESSION_TYPES[20]],
      [8, "taperRace", 4, 14.5, 2.5, 0.172, 0, 0, SESSION_TYPES[27]],
    ],
    rollups: [19.5, 3, 5, 3],
  },
  "5k-16km-5d": {
    // FIXME(sprint-1) volume/weekly peak; FIXME(sprint-2) long-run/long-run peak.
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 18.5, 4.5, 0.243, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 19.5, 5, 0.256, 0, 0, SESSION_TYPES[22]],
      [4, "build", 5, 14.5, 3.5, 0.241, 0, 0, SESSION_TYPES[22]],
      [5, "specific", 5, 16, 4.5, 0.281, 0, 0, SESSION_TYPES[22]],
      [6, "specific", 5, 17, 4.5, 0.265, 0, 0, SESSION_TYPES[22]],
      [7, "specific", 5, 18, 5, 0.278, 0, 0, SESSION_TYPES[22]],
      [8, "taperRace", 5, 14.5, 2.5, 0.172, 0, 0, SESSION_TYPES[28]],
    ],
    rollups: [19.5, 3, 5, 3],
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
