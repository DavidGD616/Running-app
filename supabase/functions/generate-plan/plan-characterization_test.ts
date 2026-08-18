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
 * These are the deterministic outputs for the completed training-intent,
 * scheduling, and session-explanation policy. They are characterization values,
 * not hand-authored target values.
 * Week rows are [weekNumber, phase, runCount, totalKm, longRunKm,
 * longRunShare, qualityKm, qualitySessionCount, sessionTypes].
 *
 * Sprint 2 long-run progression/share and peak rollups are characterized below.
 * Sprint 3 quality-session selection and volume, Sprint 4 run-day/template
 * placement, and Sprint 5 taper/race-week shape are characterized below as
 * well. The snapshots remain intentionally inline so every deterministic change
 * is reviewable in the task-sized commit that caused it.
 *
 * Snapshot change rule: update a row only in the commit for the named task that
 * changes its behavior, and describe that task in the commit message. Known
 * gaps remain explicitly marked until their correcting task lands.
*/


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
    weeks: [
      [1,"base",3,48,16,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,51,17,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"base",3,54,18,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"base",3,40.5,13.5,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [5,"build",3,46.5,18,0.387,10.5,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [6,"build",3,50,19.5,0.39,11,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [7,"build",3,54,21,0.389,12,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [8,"build",3,55,23,0.418,9,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [9,"specific",3,63,25,0.397,13,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [10,"specific",3,68,27,0.397,14,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [11,"specific",3,71,28,0.394,15,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [12,"specific",3,53,21,0.396,11,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [13,"specific",3,71,28,0.394,15,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [14,"specific",3,75,30,0.4,15,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [15,"peak",3,78.5,32,0.408,14.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",3,63.5,25.5,0.402,12.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",3,48,19,0.396,10,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",2,22,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [78.5,15,32,15],
  },
  "marathon-50km-4d": {
    weeks: [
      [1,"base",4,53.5,16,0.299,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"base",4,57.5,17,0.296,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"base",4,62,18,0.29,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [4,"base",4,46.5,13.5,0.29,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [5,"build",4,64.5,18,0.279,10.5,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"build",4,69.5,19.5,0.281,11,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [7,"build",4,75,21,0.28,12,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"build",4,57.5,23,0.4,9,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [9,"specific",4,82.5,25,0.303,13,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"specific",4,88.5,27,0.305,14,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [11,"specific",4,95,28,0.295,15,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [12,"specific",4,71,21,0.296,11,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [13,"specific",4,96,28,0.292,15,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [14,"specific",4,96,30,0.313,15,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [15,"peak",4,96,32,0.333,14.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",4,80,25.5,0.319,12.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",4,64,19,0.297,10,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",3,27,0,0,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [96,13,32,15],
  },
  "marathon-50km-5d": {
    weeks: [
      [1,"base",5,53.5,16,0.299,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [2,"base",5,57.5,17,0.296,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [3,"base",5,62,18,0.29,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [4,"base",5,46.5,13.5,0.29,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [5,"build",5,66.5,18,0.271,19.5,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [6,"build",5,71.5,19.5,0.273,11,1,["easyRun","hillRepeats","easyRun","easyRun","restDay","restDay","longRun"]],
      [7,"build",5,76.5,21,0.275,12,1,["easyRun","hillRepeats","easyRun","easyRun","restDay","restDay","longRun"]],
      [8,"build",5,57.5,23,0.4,17,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [9,"specific",5,82.5,25,0.303,23.5,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [10,"specific",5,88.5,27,0.305,24.5,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [11,"specific",5,95,28,0.295,26,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [12,"specific",5,71,21,0.296,11,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [13,"specific",5,96,28,0.292,26,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [14,"specific",5,96,30,0.313,26,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [15,"peak",5,96,32,0.333,14.5,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [16,"taperRace",5,80,25.5,0.319,12.5,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [17,"taperRace",5,64,19,0.297,10,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [18,"taperRace",3,27,0,0,0,0,["restDay","easyRun","easyRun","easyRun","restDay","restDay","restDay"]],
    ],
    rollups: [96,13,32,15],
  },
  "marathon-35km-3d": {
    weeks: [
      [1,"base",3,36,12,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,39,13,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"base",3,42,14,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"base",3,32.5,15,0.462,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [5,"build",3,40,16.5,0.413,7,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [6,"build",3,44,18,0.409,8,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [7,"build",3,47.5,19.5,0.411,8.5,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [8,"build",3,35,14.5,0.414,6,1,["easyRun","hillRepeats","restDay","restDay","restDay","restDay","longRun"]],
      [9,"specific",3,48,19.5,0.406,9,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [10,"specific",3,51.5,21,0.408,9.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [11,"specific",3,56.5,23,0.407,10.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [12,"specific",3,50,25,0.5,8,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [13,"specific",3,65,27,0.415,11,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [14,"specific",3,69,29,0.42,11,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [15,"peak",3,70,31,0.443,10.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",3,58,24.5,0.422,9,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",3,44,18.5,0.42,7,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",2,19.5,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [70,15,31,15],
  },
  "marathon-35km-4d": {
    weeks: [
      [1,"base",4,37.5,12,0.32,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"base",4,40,13,0.325,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"base",4,43,14,0.326,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [4,"base",4,32.5,15,0.462,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [5,"build",4,46.5,16.5,0.355,7,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"build",4,50,18,0.36,8,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [7,"build",4,53.5,19.5,0.364,8.5,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"build",4,40,14.5,0.363,6,1,["easyRun","hillRepeats","easyRun","restDay","restDay","restDay","longRun"]],
      [9,"specific",4,57.5,19.5,0.339,9,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"specific",4,62,21,0.339,9.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [11,"specific",4,66.5,23,0.346,10.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [12,"specific",4,50,25,0.5,8,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [13,"specific",4,70,27,0.386,11,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [14,"specific",4,70,29,0.414,11,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [15,"peak",4,70,31,0.443,10.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",4,58,24.5,0.422,9,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",4,46.5,18.5,0.398,7,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",3,19.5,0,0,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [70,13,31,15],
  },
  "marathon-35km-5d": {
    weeks: [
      [1,"base",5,37.5,12,0.32,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [2,"base",5,40,13,0.325,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [3,"base",5,43,14,0.326,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [4,"base",5,32.5,15,0.462,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [5,"build",5,46.5,16.5,0.355,14,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [6,"build",5,50,18,0.36,15.5,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [7,"build",5,53.5,19.5,0.364,16,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [8,"build",5,40,14.5,0.363,12,2,["easyRun","hillRepeats","easyRun","thresholdRun","restDay","restDay","longRun"]],
      [9,"specific",5,57.5,19.5,0.339,17,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [10,"specific",5,62,21,0.339,18,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [11,"specific",5,66.5,23,0.346,19.5,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [12,"specific",5,50,25,0.5,14,2,["easyRun","racePaceRun","easyRun","tempoRun","restDay","restDay","longRun"]],
      [13,"specific",5,70,27,0.386,11,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [14,"specific",5,70,29,0.414,11,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [15,"peak",5,70,31,0.443,10.5,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [16,"taperRace",5,58,24.5,0.422,9,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [17,"taperRace",5,46.5,18.5,0.398,7,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [18,"taperRace",3,19.5,0,0,0,0,["restDay","easyRun","easyRun","easyRun","restDay","restDay","restDay"]],
    ],
    rollups: [70,13,31,15],
  },
  "marathon-20km-3d": {
    weeks: [
      [1,"build",3,21.5,8,0.372,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"build",3,23,8,0.348,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"build",3,17,6,0.353,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",3,24,8,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [5,"build",3,25.5,8.5,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [6,"build",3,20,9,0.45,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [7,"build",3,28.5,9.5,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [8,"build",3,30,10,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [9,"build",3,23,11,0.478,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [10,"build",3,32.5,12,0.369,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [11,"build",3,35,12.5,0.357,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [12,"build",3,26,9,0.346,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [13,"build",3,37.5,12.5,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [14,"build",3,39.5,13.5,0.342,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [15,"build",3,39.5,14,0.354,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",3,33,11,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",3,24,8,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",2,11,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [39.5,14,14,15],
  },
  "marathon-20km-4d": {
    weeks: [
      [1,"build",4,21.5,8,0.372,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"build",4,23,8,0.348,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"build",3,17,6,0.353,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",4,24.5,8,0.327,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [5,"build",4,26.5,8.5,0.321,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"build",3,20,9,0.45,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [7,"build",4,28.5,9.5,0.333,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"build",4,30.5,10,0.328,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [9,"build",4,23,11,0.478,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"build",4,32.5,12,0.369,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [11,"build",4,35,12.5,0.357,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [12,"build",4,26,9,0.346,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [13,"build",4,37.5,12.5,0.333,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [14,"build",4,39.5,13.5,0.342,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [15,"build",4,39.5,14,0.354,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [16,"taperRace",4,33,11,0.333,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [17,"taperRace",4,26.5,8,0.302,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [18,"taperRace",2,11,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [39.5,14,14,15],
  },
  "marathon-20km-5d": {
    weeks: [
      [1,"build",4,21.5,8,0.372,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"build",4,23,8,0.348,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"build",3,17,6,0.353,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",5,24.5,8,0.327,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [5,"build",5,26.5,8.5,0.321,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [6,"build",3,20,9,0.45,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [7,"build",5,28.5,9.5,0.333,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [8,"build",5,30.5,10,0.328,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [9,"build",4,23,11,0.478,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"build",5,32.5,12,0.369,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [11,"build",5,35,12.5,0.357,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [12,"build",5,26,9,0.346,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [13,"build",5,37.5,12.5,0.333,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [14,"build",5,39.5,13.5,0.342,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [15,"build",5,39.5,14,0.354,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [16,"taperRace",5,33,11,0.333,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [17,"taperRace",5,26.5,8,0.302,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [18,"taperRace",2,11,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [39.5,14,14,15],
  },
  "half_marathon-30km-3d": {
    weeks: [
      [1,"base",3,32,13,0.406,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,34.5,13.5,0.391,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"base",3,37,14.5,0.392,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",3,26,10.5,0.404,5,1,["easyRun","thresholdRun","restDay","restDay","restDay","restDay","longRun"]],
      [5,"build",3,35,14.5,0.414,6,1,["easyRun","thresholdRun","restDay","restDay","restDay","restDay","longRun"]],
      [6,"build",3,37.5,15.5,0.413,6.5,1,["easyRun","thresholdRun","restDay","restDay","restDay","restDay","longRun"]],
      [7,"specific",3,41,17,0.415,7,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [8,"specific",3,34.5,18.5,0.536,5.5,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [9,"specific",3,45.5,19,0.418,7.5,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [10,"specific",3,48,20,0.417,8,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [11,"specific",3,50,21,0.42,8,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [12,"peak",3,50,21,0.42,8,1,["easyRun","tempoRun","restDay","restDay","restDay","restDay","longRun"]],
      [13,"taperRace",3,35,14.5,0.414,6,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [14,"taperRace",2,14,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [50,11,21,11],
  },
  "half_marathon-30km-4d": {
    weeks: [
      [1,"base",4,32,13,0.406,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"base",4,34.5,13.5,0.391,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"base",4,37,14.5,0.392,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [4,"build",4,27.5,10.5,0.382,5,1,["easyRun","thresholdRun","easyRun","restDay","restDay","restDay","longRun"]],
      [5,"build",4,39.5,14.5,0.367,6,1,["easyRun","thresholdRun","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"build",4,42.5,15.5,0.365,6.5,1,["easyRun","thresholdRun","easyRun","restDay","restDay","restDay","longRun"]],
      [7,"specific",4,45.5,17,0.374,7,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"specific",4,34.5,18.5,0.536,5.5,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [9,"specific",4,49,19,0.388,7.5,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"specific",4,51,20,0.392,8,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [11,"specific",4,51,21,0.412,8,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [12,"peak",4,51,21,0.412,8,1,["easyRun","tempoRun","easyRun","restDay","restDay","restDay","longRun"]],
      [13,"taperRace",4,38.5,14.5,0.377,6,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [14,"taperRace",3,14.5,0,0,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [51,10,21,11],
  },
  "half_marathon-30km-5d": {
    weeks: [
      [1,"base",5,32,13,0.406,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [2,"base",5,34.5,13.5,0.391,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [3,"base",5,37,14.5,0.392,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [4,"build",5,27,10.5,0.389,9.5,2,["easyRun","thresholdRun","easyRun","hillRepeats","restDay","restDay","longRun"]],
      [5,"build",5,39.5,14.5,0.367,12,2,["easyRun","thresholdRun","easyRun","hillRepeats","restDay","restDay","longRun"]],
      [6,"build",5,42.5,15.5,0.365,13,2,["easyRun","thresholdRun","easyRun","hillRepeats","restDay","restDay","longRun"]],
      [7,"specific",5,45.5,17,0.374,14,2,["easyRun","tempoRun","easyRun","racePaceRun","restDay","restDay","longRun"]],
      [8,"specific",4,34.5,18.5,0.536,11,2,["easyRun","tempoRun","restDay","racePaceRun","restDay","restDay","longRun"]],
      [9,"specific",5,49,19,0.388,15,2,["easyRun","tempoRun","easyRun","racePaceRun","restDay","restDay","longRun"]],
      [10,"specific",5,51,20,0.392,15.5,2,["easyRun","tempoRun","easyRun","racePaceRun","restDay","restDay","longRun"]],
      [11,"specific",5,51,21,0.412,15.5,2,["easyRun","tempoRun","easyRun","racePaceRun","restDay","restDay","longRun"]],
      [12,"peak",5,51,21,0.412,15.5,2,["easyRun","tempoRun","easyRun","racePaceRun","restDay","restDay","longRun"]],
      [13,"taperRace",5,38.5,14.5,0.377,6,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [14,"taperRace",3,14.5,0,0,0,0,["restDay","easyRun","easyRun","easyRun","restDay","restDay","restDay"]],
    ],
    rollups: [51,10,21,11],
  },
  "10k-25km-3d": {
    weeks: [
      [1,"base",3,26.5,9,0.34,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,28.5,9.5,0.333,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"build",3,24.5,10,0.408,4.5,1,["easyRun","thresholdRun","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",3,23,11,0.478,4.5,1,["easyRun","thresholdRun","restDay","restDay","restDay","restDay","longRun"]],
      [5,"specific",3,29,12,0.414,5,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [6,"specific",3,31.5,13,0.413,5.5,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [7,"specific",3,33.5,14,0.418,5.5,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [8,"peak",3,35.5,15,0.423,5.5,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [9,"taperRace",3,25.5,10.5,0.412,4.5,1,["easyRun","racePaceRun","restDay","restDay","restDay","restDay","longRun"]],
      [10,"taperRace",2,10,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [35.5,8,15,8],
  },
  "10k-25km-4d": {
    weeks: [
      [1,"base",4,26.5,9,0.34,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [2,"base",4,28.5,9.5,0.333,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","longRun"]],
      [3,"build",4,30.5,10,0.328,4.5,1,["easyRun","thresholdRun","easyRun","restDay","restDay","restDay","longRun"]],
      [4,"build",4,23,11,0.478,4.5,1,["easyRun","thresholdRun","easyRun","restDay","restDay","restDay","longRun"]],
      [5,"specific",4,33,12,0.364,5,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"specific",4,35.5,13,0.366,5.5,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [7,"specific",4,36.5,14,0.384,5.5,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"peak",4,36.5,15,0.411,5.5,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [9,"taperRace",4,27.5,10.5,0.382,4.5,1,["easyRun","racePaceRun","easyRun","restDay","restDay","restDay","longRun"]],
      [10,"taperRace",3,10,0,0,0,0,["easyRun","easyRun","easyRun","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [36.5,7,15,8],
  },
  "10k-25km-5d": {
    weeks: [
      [1,"base",5,26.5,9,0.34,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [2,"base",5,28.5,9.5,0.333,0,0,["easyRun","easyRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [3,"build",5,30.5,10,0.328,9,2,["easyRun","thresholdRun","easyRun","intervals","restDay","restDay","longRun"]],
      [4,"build",4,22.5,11,0.489,8.5,2,["easyRun","thresholdRun","restDay","intervals","restDay","restDay","longRun"]],
      [5,"specific",5,33,12,0.364,10,2,["easyRun","intervals","easyRun","tempoRun","restDay","restDay","longRun"]],
      [6,"specific",5,35.5,13,0.366,11,2,["easyRun","intervals","easyRun","tempoRun","restDay","restDay","longRun"]],
      [7,"specific",5,36.5,14,0.384,11,2,["easyRun","intervals","easyRun","tempoRun","restDay","restDay","longRun"]],
      [8,"peak",5,36.5,15,0.411,5.5,1,["easyRun","intervals","easyRun","easyRun","restDay","restDay","longRun"]],
      [9,"taperRace",5,27.5,10.5,0.382,4.5,1,["easyRun","racePaceRun","easyRun","easyRun","restDay","restDay","longRun"]],
      [10,"taperRace",3,10,0,0,0,0,["restDay","easyRun","easyRun","easyRun","restDay","restDay","restDay"]],
    ],
    rollups: [36.5,7,15,8],
  },
  "5k-16km-3d": {
    weeks: [
      [1,"base",3,17,10,0.588,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,18,10,0.556,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"build",3,19.5,10,0.513,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",3,14.5,7.5,0.517,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [5,"specific",3,21,10,0.476,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [6,"specific",3,21.5,11,0.512,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [7,"specific",3,21.5,11,0.512,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [8,"taperRace",2,6,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [21.5,6,11,6],
  },
  "5k-16km-4d": {
    weeks: [
      [1,"base",3,17,10,0.588,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,18,10,0.556,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"build",3,19.5,10,0.513,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [4,"build",3,14.5,7.5,0.517,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [5,"specific",4,21,10,0.476,4,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [6,"specific",4,21.5,11,0.512,4,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [7,"specific",4,21.5,11,0.512,4,1,["easyRun","intervals","easyRun","restDay","restDay","restDay","longRun"]],
      [8,"taperRace",2,6,0,0,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [21.5,6,11,6],
  },
  "5k-16km-5d": {
    weeks: [
      [1,"base",3,17,10,0.588,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [2,"base",3,18,10,0.556,0,0,["easyRun","easyRun","restDay","restDay","restDay","restDay","longRun"]],
      [3,"build",3,18,10,0.556,8,2,["restDay","intervals","restDay","hillRepeats","restDay","restDay","longRun"]],
      [4,"build",3,14.5,7.5,0.517,4,1,["easyRun","intervals","restDay","restDay","restDay","restDay","longRun"]],
      [5,"specific",4,21,10,0.476,8,2,["easyRun","intervals","restDay","tempoRun","restDay","restDay","longRun"]],
      [6,"specific",3,19,11,0.579,8,2,["restDay","intervals","restDay","tempoRun","restDay","restDay","longRun"]],
      [7,"specific",3,19,11,0.579,8,2,["restDay","intervals","restDay","tempoRun","restDay","restDay","longRun"]],
      [8,"taperRace",1,6,0,0,0,0,["restDay","easyRun","restDay","restDay","restDay","restDay","restDay"]],
    ],
    rollups: [21,5,11,6],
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
