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
 * Sprint 2 long-run progression/share and peak rollups are characterized below.
 * FIXME(sprint-3): quality session selection/volume is wrong in affected rows.
 * FIXME(sprint-4): requested run-day/template placement is wrong in affected rows.
 * FIXME(sprint-5): taper and race-week rows are wrong.
 * Sprint 2 owns the long-run distance/share columns and long-run rollups below;
 * taper and race-week session-shape changes remain explicitly deferred to Sprint 5.
 * In affected final-week rows, quality km/count/session-type shifts are
 * downstream allocation effects of Sprint 2 long-run wiring, not Sprint 3
 * quality-template behavior. Remaining Sprint 3 and Sprint 5 behavior is deferred.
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
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 48, 16, 0.333, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 49.5, 16.5, 0.333, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 51, 17, 0.333, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 37.5, 12.5, 0.333, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 37.5, 13.5, 0.36, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 40, 14.5, 0.363, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 43, 15.5, 0.36, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 43, 17, 0.395, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 50, 18.5, 0.37, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 54, 20, 0.37, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 59, 22, 0.373, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 44, 16.5, 0.375, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 51, 18, 0.353, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 54, 19.5, 0.361, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 57, 21, 0.368, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 81.5, 0, 0, 13, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 67, 0, 0, 10.5, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 52.5, 0, 0, 8, 1, SESSION_TYPES[1]],
    ],
    rollups: [81.5, 16, 22, 11],
  },
  "marathon-50km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 53.5, 16, 0.299, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 57.5, 16.5, 0.287, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 62, 17, 0.274, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 51, 13.5, 0.265, 10.5, 1, SESSION_TYPES[3]],
      [6, "build", 4, 54.5, 14.5, 0.266, 11, 1, SESSION_TYPES[3]],
      [7, "build", 4, 58.5, 15.5, 0.265, 12, 1, SESSION_TYPES[3]],
      [8, "build", 4, 57.5, 17, 0.296, 9, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 68.5, 18.5, 0.27, 13, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 74, 20, 0.27, 14, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 81, 22, 0.272, 15, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 60.5, 16.5, 0.273, 11, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 69, 18, 0.261, 15, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 73.5, 19.5, 0.265, 15, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 78, 21, 0.269, 15, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 81.5, 0, 0, 13, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 67, 0, 0, 10.5, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 52.5, 0, 0, 8, 1, SESSION_TYPES[5]],
    ],
    rollups: [81.5, 16, 22, 11],
  },
  "marathon-50km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 53.5, 16, 0.299, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 57.5, 16.5, 0.287, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 62, 17, 0.274, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 46.5, 12.5, 0.269, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 64.5, 13.5, 0.209, 10.5, 1, SESSION_TYPES[7]],
      [6, "build", 5, 69, 14.5, 0.21, 11, 1, SESSION_TYPES[7]],
      [7, "build", 5, 74, 15.5, 0.209, 12, 1, SESSION_TYPES[7]],
      [8, "build", 5, 57.5, 17, 0.296, 9, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 82.5, 18.5, 0.224, 13, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 88.5, 20, 0.226, 14, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 95, 22, 0.232, 15, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 71, 16.5, 0.232, 11, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 87, 18, 0.207, 15, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 93, 19.5, 0.21, 15, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 96, 21, 0.219, 15, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 81.5, 0, 0, 13, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 67, 0, 0, 10.5, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 52.5, 0, 0, 8, 1, SESSION_TYPES[9]],
    ],
    rollups: [96, 15, 22, 11],
  },
  "marathon-35km-3d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 36, 12, 0.333, 0, 0, SESSION_TYPES[0]],
      [2, "base", 3, 37.5, 12.5, 0.333, 0, 0, SESSION_TYPES[0]],
      [3, "base", 3, 40.5, 13.5, 0.333, 0, 0, SESSION_TYPES[0]],
      [4, "base", 3, 32.5, 11, 0.338, 0, 0, SESSION_TYPES[0]],
      [5, "build", 3, 31, 12, 0.387, 0, 0, SESSION_TYPES[0]],
      [6, "build", 3, 34, 13, 0.382, 0, 0, SESSION_TYPES[0]],
      [7, "build", 3, 36.5, 14, 0.384, 0, 0, SESSION_TYPES[0]],
      [8, "build", 3, 27, 10.5, 0.389, 0, 0, SESSION_TYPES[0]],
      [9, "specific", 3, 32, 11.5, 0.359, 0, 0, SESSION_TYPES[0]],
      [10, "specific", 3, 34.5, 12.5, 0.362, 0, 0, SESSION_TYPES[0]],
      [11, "specific", 3, 37.5, 13.5, 0.36, 0, 0, SESSION_TYPES[0]],
      [12, "specific", 3, 37, 14.5, 0.392, 0, 0, SESSION_TYPES[0]],
      [13, "specific", 3, 42, 15.5, 0.369, 0, 0, SESSION_TYPES[0]],
      [14, "specific", 3, 45, 17, 0.378, 0, 0, SESSION_TYPES[0]],
      [15, "peak", 3, 48, 18.5, 0.385, 0, 0, SESSION_TYPES[0]],
      [16, "taperRace", 3, 59.5, 0, 0, 9.5, 1, SESSION_TYPES[1]],
      [17, "taperRace", 3, 49, 0, 0, 7.5, 1, SESSION_TYPES[1]],
      [18, "taperRace", 3, 38.5, 0, 0, 6, 1, SESSION_TYPES[1]],
    ],
    rollups: [59.5, 16, 18.5, 15],
  },
  "marathon-35km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 37.5, 12, 0.32, 0, 0, SESSION_TYPES[2]],
      [2, "base", 4, 40, 12.5, 0.313, 0, 0, SESSION_TYPES[2]],
      [3, "base", 4, 43, 13.5, 0.314, 0, 0, SESSION_TYPES[2]],
      [4, "base", 4, 32.5, 11, 0.338, 0, 0, SESSION_TYPES[2]],
      [5, "build", 4, 43, 12, 0.279, 7, 1, SESSION_TYPES[3]],
      [6, "build", 4, 47, 13, 0.277, 8, 1, SESSION_TYPES[3]],
      [7, "build", 4, 50.5, 14, 0.277, 8.5, 1, SESSION_TYPES[3]],
      [8, "build", 4, 37.5, 10.5, 0.28, 6, 1, SESSION_TYPES[3]],
      [9, "specific", 4, 43.5, 11.5, 0.264, 9, 1, SESSION_TYPES[3]],
      [10, "specific", 4, 47, 12.5, 0.266, 9.5, 1, SESSION_TYPES[3]],
      [11, "specific", 4, 51, 13.5, 0.265, 10.5, 1, SESSION_TYPES[3]],
      [12, "specific", 4, 50, 14.5, 0.29, 8, 1, SESSION_TYPES[3]],
      [13, "specific", 4, 57.5, 15.5, 0.27, 11, 1, SESSION_TYPES[3]],
      [14, "specific", 4, 62, 17, 0.274, 11, 1, SESSION_TYPES[3]],
      [15, "peak", 4, 66.5, 18.5, 0.278, 11, 1, SESSION_TYPES[4]],
      [16, "taperRace", 4, 59.5, 0, 0, 9.5, 1, SESSION_TYPES[5]],
      [17, "taperRace", 4, 49, 0, 0, 7.5, 1, SESSION_TYPES[5]],
      [18, "taperRace", 4, 38.5, 0, 0, 6, 1, SESSION_TYPES[5]],
    ],
    rollups: [66.5, 15, 18.5, 15],
  },
  "marathon-35km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 37.5, 12, 0.32, 0, 0, SESSION_TYPES[6]],
      [2, "base", 5, 40, 12.5, 0.313, 0, 0, SESSION_TYPES[6]],
      [3, "base", 5, 43, 13.5, 0.314, 0, 0, SESSION_TYPES[6]],
      [4, "base", 5, 32.5, 11, 0.338, 0, 0, SESSION_TYPES[6]],
      [5, "build", 5, 46.5, 12, 0.258, 7, 1, SESSION_TYPES[7]],
      [6, "build", 5, 50, 13, 0.26, 8, 1, SESSION_TYPES[7]],
      [7, "build", 5, 53.5, 14, 0.262, 8.5, 1, SESSION_TYPES[7]],
      [8, "build", 5, 40, 10.5, 0.263, 6, 1, SESSION_TYPES[7]],
      [9, "specific", 5, 55, 11.5, 0.209, 9, 1, SESSION_TYPES[7]],
      [10, "specific", 5, 59.5, 12.5, 0.21, 9.5, 1, SESSION_TYPES[7]],
      [11, "specific", 5, 64.5, 13.5, 0.209, 10.5, 1, SESSION_TYPES[7]],
      [12, "specific", 5, 50, 14.5, 0.29, 8, 1, SESSION_TYPES[7]],
      [13, "specific", 5, 70, 15.5, 0.221, 11, 1, SESSION_TYPES[7]],
      [14, "specific", 5, 70, 17, 0.243, 11, 1, SESSION_TYPES[7]],
      [15, "peak", 5, 70, 18.5, 0.264, 11, 1, SESSION_TYPES[8]],
      [16, "taperRace", 5, 59.5, 0, 0, 9.5, 1, SESSION_TYPES[9]],
      [17, "taperRace", 5, 49, 0, 0, 7.5, 1, SESSION_TYPES[9]],
      [18, "taperRace", 5, 38.5, 0, 0, 6, 1, SESSION_TYPES[9]],
    ],
    rollups: [70, 13, 18.5, 15],
  },
  "marathon-20km-3d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 3, 21.5, 7.5, 0.349, 0, 0, SESSION_TYPES[13]],
      [2, "build", 3, 22.5, 7.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [3, "build", 3, 16.5, 5.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [4, "build", 3, 18, 6, 0.333, 0, 0, SESSION_TYPES[13]],
      [5, "build", 3, 19.5, 6.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [6, "build", 3, 18, 6, 0.333, 0, 0, SESSION_TYPES[13]],
      [7, "build", 3, 19.5, 6.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [8, "build", 3, 21, 7, 0.333, 0, 0, SESSION_TYPES[13]],
      [9, "build", 3, 18, 6, 0.333, 0, 0, SESSION_TYPES[13]],
      [10, "build", 3, 19.5, 6.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [11, "build", 3, 21, 7, 0.333, 0, 0, SESSION_TYPES[13]],
      [12, "build", 3, 18, 6, 0.333, 0, 0, SESSION_TYPES[13]],
      [13, "build", 3, 19.5, 6.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [14, "build", 3, 21, 7, 0.333, 0, 0, SESSION_TYPES[13]],
      [15, "build", 3, 22.5, 7.5, 0.333, 0, 0, SESSION_TYPES[13]],
      [16, "taperRace", 3, 21, 0, 0, 0, 0, SESSION_TYPES[14]],
      [17, "taperRace", 3, 17.5, 0, 0, 0, 0, SESSION_TYPES[14]],
      [18, "taperRace", 3, 13.5, 0, 0, 0, 0, SESSION_TYPES[14]],
    ],
    rollups: [22.5, 2, 7.5, 1],
  },
  "marathon-20km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 4, 21.5, 7.5, 0.349, 0, 0, SESSION_TYPES[15]],
      [2, "build", 4, 23, 7.5, 0.326, 0, 0, SESSION_TYPES[15]],
      [3, "build", 4, 17, 5.5, 0.324, 0, 0, SESSION_TYPES[15]],
      [4, "build", 4, 24, 6, 0.25, 0, 0, SESSION_TYPES[15]],
      [5, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [6, "build", 4, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[15]],
      [7, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [8, "build", 4, 25, 7, 0.28, 0, 0, SESSION_TYPES[15]],
      [9, "build", 4, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[15]],
      [10, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [11, "build", 4, 25, 7, 0.28, 0, 0, SESSION_TYPES[15]],
      [12, "build", 4, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[15]],
      [13, "build", 4, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[15]],
      [14, "build", 4, 25, 7, 0.28, 0, 0, SESSION_TYPES[15]],
      [15, "build", 4, 25, 7.5, 0.3, 0, 0, SESSION_TYPES[15]],
      [16, "taperRace", 4, 21, 0, 0, 0, 0, SESSION_TYPES[16]],
      [17, "taperRace", 4, 17.5, 0, 0, 0, 0, SESSION_TYPES[16]],
      [18, "taperRace", 4, 13.5, 0, 0, 0, 0, SESSION_TYPES[16]],
    ],
    rollups: [25, 5, 7.5, 1],
  },
  "marathon-20km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "build", 5, 21.5, 7.5, 0.349, 0, 0, SESSION_TYPES[17]],
      [2, "build", 5, 23, 7.5, 0.326, 0, 0, SESSION_TYPES[17]],
      [3, "build", 5, 17, 5.5, 0.324, 0, 0, SESSION_TYPES[17]],
      [4, "build", 5, 24.5, 6, 0.245, 0, 0, SESSION_TYPES[17]],
      [5, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [6, "build", 5, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[17]],
      [7, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [8, "build", 5, 25, 7, 0.28, 0, 0, SESSION_TYPES[17]],
      [9, "build", 5, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[17]],
      [10, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [11, "build", 5, 25, 7, 0.28, 0, 0, SESSION_TYPES[17]],
      [12, "build", 5, 18.5, 6, 0.324, 0, 0, SESSION_TYPES[17]],
      [13, "build", 5, 25, 6.5, 0.26, 0, 0, SESSION_TYPES[17]],
      [14, "build", 5, 25, 7, 0.28, 0, 0, SESSION_TYPES[17]],
      [15, "build", 5, 25, 7.5, 0.3, 0, 0, SESSION_TYPES[17]],
      [16, "taperRace", 5, 21, 0, 0, 0, 0, SESSION_TYPES[12]],
      [17, "taperRace", 5, 17.5, 0, 0, 0, 0, SESSION_TYPES[12]],
      [18, "taperRace", 5, 13.5, 0, 0, 0, 0, SESSION_TYPES[12]],
    ],
    rollups: [25, 5, 7.5, 1],
  },
  "half_marathon-30km-3d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 28.5, 9.5, 0.333, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 30, 10, 0.333, 0, 0, SESSION_TYPES[18]],
      [3, "base", 3, 31.5, 10.5, 0.333, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 19, 7.5, 0.395, 0, 0, SESSION_TYPES[18]],
      [5, "build", 3, 22, 8, 0.364, 0, 0, SESSION_TYPES[18]],
      [6, "build", 3, 23.5, 8.5, 0.362, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 25, 9, 0.36, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 24.5, 9.5, 0.388, 0, 0, SESSION_TYPES[18]],
      [9, "specific", 3, 27.5, 10, 0.364, 0, 0, SESSION_TYPES[18]],
      [10, "specific", 3, 30, 11, 0.367, 0, 0, SESSION_TYPES[18]],
      [11, "specific", 3, 32.5, 12, 0.369, 0, 0, SESSION_TYPES[18]],
      [12, "peak", 3, 34.5, 13, 0.377, 0, 0, SESSION_TYPES[18]],
      [13, "taperRace", 3, 25, 9, 0.36, 0, 0, SESSION_TYPES[18]],
      // Sprint 2 allocation side effect: this session shape follows remaining
      // volume after the long-run ladder; Sprint 3/Sprint 5 behavior remains deferred.
      [14, "taperRace", 3, 35.5, 0, 0, 0, 0, [
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [35.5, 14, 13, 12],
  },
  "half_marathon-30km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 32, 9.5, 0.297, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[20]],
      [3, "base", 4, 37, 10.5, 0.284, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [5, "build", 4, 30, 8, 0.267, 0, 0, SESSION_TYPES[20]],
      [6, "build", 4, 32, 8.5, 0.266, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 34, 9, 0.265, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 34, 9.5, 0.279, 0, 0, SESSION_TYPES[20]],
      [9, "specific", 4, 37.5, 10, 0.267, 0, 0, SESSION_TYPES[20]],
      [10, "specific", 4, 41, 11, 0.268, 0, 0, SESSION_TYPES[20]],
      [11, "specific", 4, 44.5, 12, 0.27, 0, 0, SESSION_TYPES[20]],
      [12, "peak", 4, 47.5, 13, 0.274, 0, 0, SESSION_TYPES[20]],
      [13, "taperRace", 4, 34, 9, 0.265, 0, 0, SESSION_TYPES[20]],
      // Sprint 2 allocation side effect: quality/session shifts follow remaining
      // volume after the long-run ladder, not Sprint 3 templates; Sprint 5 remains deferred.
      [14, "taperRace", 4, 35.5, 0, 0, 5.5, 1, [
        "easyRun",
        "progressionRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [47.5, 12, 13, 12],
  },
  "half_marathon-30km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 32, 9.5, 0.297, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 34.5, 10, 0.29, 0, 0, SESSION_TYPES[22]],
      [3, "base", 5, 37, 10.5, 0.284, 0, 0, SESSION_TYPES[22]],
      [4, "build", 5, 27.5, 7.5, 0.273, 4, 1, SESSION_TYPES[23]],
      [5, "build", 5, 38, 8, 0.211, 6, 1, SESSION_TYPES[23]],
      [6, "build", 5, 40.5, 8.5, 0.21, 6.5, 1, SESSION_TYPES[23]],
      [7, "specific", 5, 43, 9, 0.209, 7, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 34.5, 9.5, 0.275, 5.5, 1, SESSION_TYPES[24]],
      [9, "specific", 5, 47.5, 10, 0.211, 7.5, 1, SESSION_TYPES[24]],
      [10, "specific", 5, 52, 11, 0.212, 8, 1, SESSION_TYPES[24]],
      [11, "specific", 5, 55, 12, 0.218, 8.5, 1, SESSION_TYPES[24]],
      [12, "peak", 5, 55, 13, 0.236, 8.5, 1, SESSION_TYPES[23]],
      [13, "taperRace", 5, 43, 9, 0.209, 7, 1, SESSION_TYPES[23]],
      // Sprint 2 allocation side effect: quality/session shifts follow remaining
      // volume after the long-run ladder, not Sprint 3 templates; Sprint 5 remains deferred.
      [14, "taperRace", 5, 35.5, 0, 0, 5.5, 1, [
        "easyRun",
        "progressionRun",
        "easyRun",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [55, 11, 13, 12],
  },
  "10k-25km-3d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 22.5, 7.5, 0.333, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 24, 8, 0.333, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 21.5, 8.5, 0.395, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 16.5, 6.5, 0.394, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 19, 7, 0.368, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 20.5, 7.5, 0.366, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 22, 8, 0.364, 0, 0, SESSION_TYPES[18]],
      [8, "specific", 3, 16.5, 6, 0.364, 0, 0, SESSION_TYPES[18]],
      [9, "peak", 3, 19, 6.5, 0.342, 0, 0, SESSION_TYPES[18]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [10, "taperRace", 3, 28, 0, 0, 0, 0, [
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [28, 10, 8.5, 3],
  },
  "10k-25km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 28.5, 8, 0.281, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 30, 8.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 23, 6.5, 0.283, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 26, 7, 0.269, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 28, 7.5, 0.268, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 30, 8, 0.267, 0, 0, SESSION_TYPES[20]],
      [8, "specific", 4, 22.5, 6, 0.267, 0, 0, SESSION_TYPES[20]],
      [9, "peak", 4, 25.5, 6.5, 0.255, 0, 0, SESSION_TYPES[20]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [10, "taperRace", 4, 28, 0, 0, 4, 1, [
        "easyRun",
        "progressionRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [30, 3, 8.5, 3],
  },
  "10k-25km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 26.5, 7.5, 0.283, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 28.5, 8, 0.281, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 30.5, 8.5, 0.279, 4.5, 1, SESSION_TYPES[23]],
      [4, "build", 5, 23, 6.5, 0.283, 3.5, 1, SESSION_TYPES[23]],
      [5, "specific", 5, 33, 7, 0.212, 5, 1, SESSION_TYPES[24]],
      [6, "specific", 5, 35.5, 7.5, 0.211, 5.5, 1, SESSION_TYPES[24]],
      [7, "specific", 5, 38, 8, 0.211, 6, 1, SESSION_TYPES[24]],
      [8, "specific", 5, 28.5, 6, 0.211, 4.5, 1, SESSION_TYPES[24]],
      [9, "peak", 5, 32, 6.5, 0.203, 6, 1, SESSION_TYPES[23]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [10, "taperRace", 5, 28, 0, 0, 4, 1, [
        "easyRun",
        "progressionRun",
        "easyRun",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [38, 7, 8.5, 3],
  },
  "5k-16km-3d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 3, 15, 5, 0.333, 0, 0, SESSION_TYPES[18]],
      [2, "base", 3, 15, 5, 0.333, 0, 0, SESSION_TYPES[18]],
      [3, "build", 3, 14, 5.5, 0.393, 0, 0, SESSION_TYPES[18]],
      [4, "build", 3, 10.5, 4, 0.381, 0, 0, SESSION_TYPES[18]],
      [5, "specific", 3, 11, 4, 0.364, 0, 0, SESSION_TYPES[18]],
      [6, "specific", 3, 11.5, 4, 0.348, 0, 0, SESSION_TYPES[18]],
      [7, "specific", 3, 11.5, 4, 0.348, 0, 0, SESSION_TYPES[18]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [8, "taperRace", 3, 17.5, 0, 0, 0, 0, [
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [17.5, 8, 5.5, 3],
  },
  "5k-16km-4d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 4, 17, 5, 0.294, 0, 0, SESSION_TYPES[20]],
      [2, "base", 4, 18, 5, 0.278, 0, 0, SESSION_TYPES[20]],
      [3, "build", 4, 19.5, 5.5, 0.282, 0, 0, SESSION_TYPES[20]],
      [4, "build", 4, 14.5, 4, 0.276, 0, 0, SESSION_TYPES[20]],
      [5, "specific", 4, 15, 4, 0.267, 0, 0, SESSION_TYPES[20]],
      [6, "specific", 4, 15.5, 4, 0.258, 0, 0, SESSION_TYPES[20]],
      [7, "specific", 4, 15.5, 4, 0.258, 0, 0, SESSION_TYPES[20]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [8, "taperRace", 4, 17.5, 0, 0, 0, 0, [
        "easyRun",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [19.5, 3, 5.5, 3],
  },
  "5k-16km-5d": {
    // FIXME(sprint-3) quality; FIXME(sprint-4) run-day/template; FIXME(sprint-5) taper.
    weeks: [
      [1, "base", 5, 17, 5, 0.294, 0, 0, SESSION_TYPES[22]],
      [2, "base", 5, 18, 5, 0.278, 0, 0, SESSION_TYPES[22]],
      [3, "build", 5, 19.5, 5.5, 0.282, 3, 1, SESSION_TYPES[23]],
      [4, "build", 5, 14.5, 4, 0.276, 0, 0, SESSION_TYPES[22]],
      [5, "specific", 5, 19, 4, 0.211, 3, 1, SESSION_TYPES[24]],
      [6, "specific", 5, 19.5, 4, 0.205, 3.5, 1, SESSION_TYPES[24]],
      [7, "specific", 5, 19.5, 4, 0.205, 3.5, 1, SESSION_TYPES[24]],
      // Sprint 2 allocation side effect: this taper session shape follows the
      // long-run ladder's allocation; Sprint 3/Sprint 5 behavior remains deferred.
      [8, "taperRace", 5, 17.5, 0, 0, 0, 0, [
        "easyRun",
        "easyRun",
        "easyRun",
        "easyRun",
        "restDay",
        "easyRun",
        "restDay",
      ]],
    ],
    rollups: [19.5, 3, 5.5, 3],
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
