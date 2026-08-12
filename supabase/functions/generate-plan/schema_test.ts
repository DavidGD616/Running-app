import { strict as assert } from "node:assert";
import {
  GeneratedPlanSchema,
  GeneratePlanRequestSchema,
  removeSessionsOnRaceDate,
  StravaCoachingProfileSnapshotSchema,
  targetedSessionRepairPatchResponseJsonSchema,
  TargetedSessionRepairPatchResponseSchema,
  targetedSessionRepairResponseJsonSchema,
  TargetedSessionRepairResponseSchema,
} from "./schema.ts";

const professionalPlanInputStrava = {
  goal: {
    race: "race_half_marathon",
    hasRaceDate: true,
    raceDate: "2026-10-18T00:00:00.000Z",
  },
  fitnessSource: "strava",
  stravaCoachingProfile: {
    dataConfidence: "high",
    hasUsableRunHistory: true,
    terrain: "rolling",
    paceZones: {
      recovery: {},
      easy: {},
      longRun: {},
      steady: {},
      tempo: {},
      threshold: {},
      racePace: {},
      intervals: {},
      strides: {},
    },
  },
  acceptedRaceTarget: {
    distanceKm: 21.097,
    primaryTimeMs: 6900000,
    stretchTimeMs: 6720000,
    confidence: "medium",
    evidence: [],
  },
  schedule: {
    trainingDays: 4,
    longRunDay: "day_sun",
    weekdayTime: "time_45_min",
    weekendTime: "time_90_min",
    preferredTimeOfDay: "time_of_day_morning",
  },
  health: {
    painLevel: "pain_no",
    injuryHistory: "injury_no",
    hasHealthConditions: "no",
  },
  strengthPreferences: {
    lifts: true,
    weeklyFrequency: 2,
    categories: ["core_mobility", "lower_body"],
    preferredDays: ["day_mon", "day_wed"],
    sameDayOrder: "run_first",
  },
  planIntensity: "balanced",
  unitPreference: "metric",
  locale: "es",
  raceCourseTerrain: "rolling",
};

const manualProfessionalPlanInput = {
  ...professionalPlanInputStrava,
  fitnessSource: "manual",
  stravaCoachingProfile: undefined,
  manualFitness: {
    experience: "experience_intermediate",
    weeklyVolume: "weekly_volume_3",
    longestRun: "longest_run_3",
    canCompleteGoalDistance: "not_sure",
    raceDistanceBefore: "race_distance_2_to_3",
    benchmark: "benchmark_half_marathon",
    benchmarkTimeMs: 6900000,
  },
};

const generatedPlan = {
  schemaVersion: 1,
  id: "plan-id",
  totalWeeks: 8,
  currentWeekNumber: 1,
  raceType: "halfMarathon",
  generatedLocale: "en",
  sessions: [
    {
      id: "w1-mon-easy",
      date: "2026-10-01",
      weekNumber: 1,
      type: "easyRun",
      phase: "base",
      distanceKm: 10,
      durationMinutes: 60,
      coachNote: "Easy effort.",
      targetZone: "easy",
      warmUpMinutes: 10,
      coolDownMinutes: 10,
      intervalReps: null,
      intervalRepDistanceMeters: null,
      intervalRecoverySeconds: null,
      strideReps: 4,
      strideSeconds: 20,
      strideRecoverySeconds: 60,
      workoutTarget: {
        schemaVersion: 1,
        type: "pace",
        zone: "easy",
        paceMinSecPerKm: 360,
        paceMaxSecPerKm: 390,
        effortCue: "Easy effort",
      },
    },
    {
      id: "race-day-info",
      date: "2026-10-18",
      weekNumber: 8,
      type: "raceDay",
      phase: "taperRace",
      distanceKm: null,
      durationMinutes: null,
      coachNote: "Open race guidance.",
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
    },
  ],
  paceZones: {
    recovery: { paceMinSecPerKm: 360, paceMaxSecPerKm: 460 },
    easy: { paceMinSecPerKm: 360, paceMaxSecPerKm: 460 },
    longRun: { paceMinSecPerKm: 380, paceMaxSecPerKm: 470 },
    steady: { paceMinSecPerKm: 350, paceMaxSecPerKm: 430 },
    tempo: { paceMinSecPerKm: 330, paceMaxSecPerKm: 350 },
    threshold: { paceMinSecPerKm: 320, paceMaxSecPerKm: 340 },
    racePace: { paceMinSecPerKm: 300, paceMaxSecPerKm: 325 },
    intervals: { paceMinSecPerKm: 280, paceMaxSecPerKm: 320 },
    strides: { paceMinSecPerKm: 250, paceMaxSecPerKm: 290 },
  },
  raceGuidance: {
    schemaVersion: 1,
    raceDayExecution: "Evening race plan.",
    primaryTargetSec: 6900,
  },
  stravaCoachingProfileSnapshot: {
    dataConfidence: "high",
    terrain: "rolling",
  },
};

const canonicalRaceGuidance = {
  schemaVersion: 1,
  raceDayExecutionKey: "raceGuidanceRaceDayExecutionHalfMarathon",
  raceDayExecutionArgs: {
    raceType: "halfMarathon",
    terrain: "rolling",
    hasTarget: true,
  },
  warmupKey: "raceGuidanceWarmupHalfMarathon",
  warmupArgs: { warmupMinutes: 14 },
  targetKey: "raceGuidanceTargetTime",
  targetArgs: { primaryTargetSec: 6900, stretchTargetSec: null },
  primaryTargetSec: 6900,
  splitPlanKey: "raceGuidanceSplitRolling",
  splitPlanArgs: { terrain: "rolling" },
  whenToPressKey: "raceGuidanceWhenToPressHalfMarathon",
  whenToPressArgs: { distanceKm: 21.097 },
  whatToAvoidKey: "raceGuidanceWhatToAvoidHalfMarathon",
  whatToAvoidArgs: { targetSource: "accepted" },
  coachingNotesKey: "raceGuidanceCoachingNotesHalfMarathon",
  coachingNotesArgs: { raceType: "halfMarathon" },
  sleepNotesKey: "raceGuidanceSleepNotes",
  sleepNotesArgs: { sleepHours: 8 },
  fuelingNotesKey: "raceGuidanceFuelingHalfMarathon",
  fuelingNotesArgs: { fuelingIntervalMinutes: 30 },
  hydrationNotesKey: "raceGuidanceHydrationRolling",
  hydrationNotesArgs: { terrain: "rolling" },
  taperRemindersKey: "raceGuidanceTaperHalfMarathon",
  taperRemindersArgs: { daysToRace: 3 },
  weatherCourseNotesKey: "raceGuidanceWeatherCourseRolling",
  weatherCourseNotesArgs: { terrain: "rolling", noWeatherData: null },
};

function canonicalLocalizedPlan(): Record<string, unknown> {
  const { generatedLocale: _legacyLocale, ...withoutLegacyLocale } =
    generatedPlan;

  return {
    ...withoutLegacyLocale,
    sessions: generatedPlan.sessions.map((session, index) => {
      const { coachNote: _legacyCoachNote, ...withoutLegacyCoachNote } =
        session;
      return {
        ...withoutLegacyCoachNote,
        coachNoteKey: index === 0 ? "coachCueEasy" : "coachCueRestDay",
        coachNoteArgs: {
          sessionIndex: index,
          distanceKm: session.distanceKm,
          isRaceDay: session.type === "raceDay",
          optionalValue: null,
        },
        ...(index === 0
          ? {
            isClubRun: true,
            isProtectedClubRun: true,
            isClubWorkout: false,
            countsTowardMaxStressDays: false,
          }
          : {}),
      };
    }),
    raceGuidance: canonicalRaceGuidance,
  };
}

function assertInvalidCanonicalPlan(
  plan: Record<string, unknown>,
  expectedPathSegment: string,
): void {
  const result = GeneratedPlanSchema.safeParse(plan);
  assert.equal(result.success, false);
  if (result.success) return;
  assert.ok(
    result.error.issues.some((issue) =>
      issue.path.includes(expectedPathSegment)
    ),
  );
}

Deno.test("GeneratePlanRequestSchema accepts strong Strava input", () => {
  const parsed = GeneratePlanRequestSchema.parse({
    requestedBy: "onboarding",
    locale: "en",
    professionalPlanInput: {
      ...professionalPlanInputStrava,
      locale: "es",
    },
  });
  assert.equal(parsed.requestedBy, "onboarding");
  assert.equal(parsed.professionalPlanInput?.fitnessSource, "strava");
  assert.deepEqual(
    Object.keys(parsed.professionalPlanInput?.schedule ?? {}).sort(),
    [
      "clubRuns",
      "longRunDay",
      "preferredTimeOfDay",
      "trainingDays",
      "weekdayTime",
      "weekendTime",
    ],
  );
});

Deno.test("GeneratePlanRequestSchema accepts manual source with manualFitness", () => {
  const parsed = GeneratePlanRequestSchema.parse({
    professionalPlanInput: manualProfessionalPlanInput,
  });
  assert.equal(parsed.professionalPlanInput?.fitnessSource, "manual");
  assert.ok(parsed.professionalPlanInput?.manualFitness != null);
});

Deno.test("GeneratePlanRequestSchema accepts schedule.planStartDate in YYYY-MM-DD", () => {
  const parsed = GeneratePlanRequestSchema.parse({
    professionalPlanInput: {
      ...professionalPlanInputStrava,
      schedule: {
        ...professionalPlanInputStrava.schedule,
        planStartDate: "2026-06-08",
      },
    },
  });

  assert.equal(
    parsed.professionalPlanInput?.schedule?.planStartDate,
    "2026-06-08",
  );
});

Deno.test("GeneratePlanRequestSchema preserves protected and flexible club runs", () => {
  const parsed = GeneratePlanRequestSchema.parse({
    professionalPlanInput: {
      ...professionalPlanInputStrava,
      schedule: {
        ...professionalPlanInputStrava.schedule,
        clubRuns: [
          {
            name: "Wednesday club",
            days: ["day_wed"],
            distanceKm: 12,
            isProtected: true,
            effort: "workout",
          },
          {
            days: ["day_sat", "day_sun"],
            distanceKm: 6.5,
            isProtected: false,
            effort: "easy_social",
          },
        ],
      },
    },
  });

  assert.deepEqual(parsed.professionalPlanInput?.schedule.clubRuns, [
    {
      name: "Wednesday club",
      days: ["day_wed"],
      distanceKm: 12,
      isProtected: true,
      effort: "workout",
    },
    {
      days: ["day_sat", "day_sun"],
      distanceKm: 6.5,
      isProtected: false,
      effort: "easy_social",
    },
  ]);
});

Deno.test("GeneratePlanRequestSchema rejects malformed club-run commitments", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        schedule: {
          ...professionalPlanInputStrava.schedule,
          clubRuns: [{
            days: [],
            distanceKm: 0,
            isProtected: true,
            effort: "workout",
          }],
        },
      },
    });
  }, /days|distanceKm/i);

  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        schedule: {
          ...professionalPlanInputStrava.schedule,
          clubRuns: [{
            days: ["day_wed"],
            distanceKm: 8,
            isProtected: true,
            effort: "steady",
            arbitraryCoachCopy: "do not accept me",
          }],
        },
      },
    });
  }, /arbitraryCoachCopy|unrecognized/i);
});

Deno.test("GeneratePlanRequestSchema rejects unknown schedule fields", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        schedule: {
          ...professionalPlanInputStrava.schedule,
          unexpectedScheduleOption: true,
        },
      },
    });
  }, /unexpectedScheduleOption|unrecognized/i);
});

Deno.test("GeneratePlanRequestSchema rejects malformed or non-calendar planStartDate", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        schedule: {
          ...professionalPlanInputStrava.schedule,
          planStartDate: "2026-06-8",
        },
      },
    });
  }, /schedule\.planStartDate/);

  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        schedule: {
          ...professionalPlanInputStrava.schedule,
          planStartDate: "2026-02-31",
        },
      },
    });
  }, /schedule\.planStartDate/);
});

Deno.test("GeneratePlanRequestSchema rejects manual source with strava profile", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...manualProfessionalPlanInput,
        stravaCoachingProfile: { dataConfidence: "medium" },
      },
    });
  }, /manual source cannot include stravaCoachingProfile/);
});

Deno.test("GeneratePlanRequestSchema rejects strava source without strava profile", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        stravaCoachingProfile: undefined,
      },
    });
  }, /strava source requires stravaCoachingProfile/);
});

Deno.test("GeneratePlanRequestSchema rejects Strava source without usable run history", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        stravaCoachingProfile: {
          ...professionalPlanInputStrava.stravaCoachingProfile,
          hasUsableRunHistory: false,
        },
      },
    });
  }, /requires at least one usable running activity/);
});

Deno.test("GeneratePlanRequestSchema rejects Strava-led input plus manualFitness", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        manualFitness: {
          experience: "experience_intermediate",
          weeklyVolume: "weekly_volume_3",
          longestRun: "longest_run_3",
          canCompleteGoalDistance: "not_sure",
          raceDistanceBefore: "race_distance_2_to_3",
          benchmark: "benchmark_half_marathon",
          benchmarkTimeMs: 6900000,
        },
      },
    });
  }, /Strava-led input cannot include manualFitness/);
});

Deno.test("GeneratePlanRequestSchema rejects removed goal priority field", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        goal: {
          ...professionalPlanInputStrava.goal,
          priority: "priority_improve_time",
        },
      },
    });
  }, /priority|unrecognized/i);
});

Deno.test("GeneratePlanRequestSchema rejects removed race target time fields", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        acceptedRaceTarget: {
          ...professionalPlanInputStrava.acceptedRaceTarget,
          currentTimeMs: 7200000,
          targetTimeMs: 6900000,
        },
      },
    });
  }, /currentTimeMs|targetTimeMs|unrecognized/i);
});

Deno.test("GeneratePlanRequestSchema rejects removed top-level timing fields", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      professionalPlanInput: {
        ...professionalPlanInputStrava,
        goalPriority: "priority_improve_time",
        currentTimeMs: 7200000,
        targetTimeMs: 6900000,
      },
    });
  }, /goalPriority|currentTimeMs|targetTimeMs|unrecognized/i);
});

Deno.test("GeneratePlanRequestSchema rejects removed request-level timing fields", () => {
  assert.throws(() => {
    GeneratePlanRequestSchema.parse({
      requestedBy: "onboarding",
      locale: "en",
      currentTimeMs: 7200000,
      targetTimeMs: 6900000,
    });
  }, /currentTimeMs|targetTimeMs|unrecognized/i);
});

Deno.test("GeneratedPlanSchema accepts new required fields and race day info session", () => {
  const parsed = GeneratedPlanSchema.parse({
    ...generatedPlan,
    generatedLocale: "en",
  });
  assert.equal(parsed.generatedLocale, "en");
  assert.equal(parsed.raceGuidance.raceDayExecution, "Evening race plan.");
  assert.equal(parsed.sessions.at(-1)?.type, "raceDay");
  assert.equal(parsed.paceZones.recovery.paceMinSecPerKm, 360);
});

Deno.test(
  "GeneratedPlanSchema accepts deterministic canonical localized sessions and guidance",
  () => {
    const parsed = GeneratedPlanSchema.parse(canonicalLocalizedPlan());

    assert.equal(parsed.generatedLocale, undefined);
    assert.equal(parsed.sessions[0].coachNote, null);
    assert.equal(parsed.sessions[0].coachNoteKey, "coachCueEasy");
    assert.deepEqual(parsed.sessions[0].coachNoteArgs, {
      sessionIndex: 0,
      distanceKm: 10,
      isRaceDay: false,
      optionalValue: null,
    });
    assert.deepEqual(
      {
        isClubRun: parsed.sessions[0].isClubRun,
        isProtectedClubRun: parsed.sessions[0].isProtectedClubRun,
        isClubWorkout: parsed.sessions[0].isClubWorkout,
        countsTowardMaxStressDays: parsed.sessions[0].countsTowardMaxStressDays,
      },
      {
        isClubRun: true,
        isProtectedClubRun: true,
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      },
    );
    assert.equal(parsed.raceGuidance.raceDayExecution, undefined);
    assert.deepEqual(
      Object.keys(parsed.raceGuidance)
        .filter((field) => field.endsWith("Key"))
        .sort(),
      [
        "coachingNotesKey",
        "fuelingNotesKey",
        "hydrationNotesKey",
        "raceDayExecutionKey",
        "sleepNotesKey",
        "splitPlanKey",
        "taperRemindersKey",
        "targetKey",
        "warmupKey",
        "weatherCourseNotesKey",
        "whatToAvoidKey",
        "whenToPressKey",
      ],
    );
    assert.deepEqual(parsed.raceGuidance.targetArgs, {
      primaryTargetSec: 6900,
      stretchTargetSec: null,
    });
  },
);

Deno.test("GeneratedPlanSchema rejects invalid canonical localization contracts", () => {
  const argsWithoutKey = canonicalLocalizedPlan();
  const argsWithoutKeySessions = argsWithoutKey.sessions as Array<
    Record<string, unknown>
  >;
  delete argsWithoutKeySessions[0].coachNoteKey;
  assertInvalidCanonicalPlan(argsWithoutKey, "coachNoteArgs");

  const nestedArgs = canonicalLocalizedPlan();
  const nestedArgsSessions = nestedArgs.sessions as Array<
    Record<string, unknown>
  >;
  nestedArgsSessions[0].coachNoteArgs = {
    nested: { locale: "en" },
  };
  assertInvalidCanonicalPlan(nestedArgs, "coachNoteArgs");

  const blankKey = canonicalLocalizedPlan();
  const blankKeyGuidance = blankKey.raceGuidance as Record<string, unknown>;
  blankKeyGuidance.warmupKey = "   ";
  assertInvalidCanonicalPlan(blankKey, "warmupKey");

  const guidanceArgsWithoutKey = canonicalLocalizedPlan();
  const guidance = guidanceArgsWithoutKey.raceGuidance as Record<
    string,
    unknown
  >;
  delete guidance.targetKey;
  assertInvalidCanonicalPlan(guidanceArgsWithoutKey, "targetArgs");

  const missingRaceDayMessage = canonicalLocalizedPlan();
  const missingRaceDayGuidance = missingRaceDayMessage.raceGuidance as Record<
    string,
    unknown
  >;
  delete missingRaceDayGuidance.raceDayExecutionKey;
  delete missingRaceDayGuidance.raceDayExecutionArgs;
  assertInvalidCanonicalPlan(missingRaceDayMessage, "raceDayExecution");

  const blankLegacyRaceDayMessage = canonicalLocalizedPlan();
  const blankLegacyRaceDayGuidance = blankLegacyRaceDayMessage
    .raceGuidance as Record<string, unknown>;
  delete blankLegacyRaceDayGuidance.raceDayExecutionKey;
  delete blankLegacyRaceDayGuidance.raceDayExecutionArgs;
  blankLegacyRaceDayGuidance.raceDayExecution = "   ";
  assertInvalidCanonicalPlan(blankLegacyRaceDayMessage, "raceDayExecution");
});

Deno.test("GeneratedPlanSchema accepts one- and two-week race-window plans", () => {
  for (const totalWeeks of [1, 2]) {
    const parsed = GeneratedPlanSchema.parse({
      ...generatedPlan,
      totalWeeks,
      sessions: generatedPlan.sessions.map((session) => ({
        ...session,
        weekNumber: Math.min(session.weekNumber, totalWeeks),
        phase: "taperRace",
      })),
    });

    assert.equal(parsed.totalWeeks, totalWeeks);
  }
});

Deno.test("GeneratedPlanSchema accepts coaching brief metadata fields", () => {
  const coachingTarget = {
    distanceKm: 21.097,
    timeSec: 6900,
    paceSecPerKm: 327,
    confidence: "high",
    source: "strava",
    supported: true,
    reason: "Backed by evidence.",
  };
  const phaseStrategy = [
    { phase: "base", weeks: 2, focus: "Protect base." },
    { phase: "build", weeks: 2, focus: "Controlled threshold." },
    { phase: "specific", weeks: 2, focus: "Half-marathon rhythm." },
    { phase: "taperRace", weeks: 2, focus: "Freshen up." },
  ];
  const parsed = GeneratedPlanSchema.parse({
    ...generatedPlan,
    generatedLocale: "en",
    coachingBriefSnapshot: {
      raceType: "halfMarathon",
      readinessLevel: "prepared",
      confidence: "high",
      source: "strava",
      currentVolumeKmPerWeek: 52,
      currentRunsPerWeek: 5,
      recentLongRunKm: 18,
      planLengthWeeks: 8,
      phaseStrategy,
      maxWeeklyVolumeKm: 68,
      volumeCurve: [52, 56, 60, 48, 64, 68, 48, 34],
      longRunCeilingKm: 23,
      longRunShareMax: 0.3,
      intensityPolicy: {
        easyVolumeShareMin: 0.8,
        maxQualitySessions: 2,
      },
      feasibility: {
        verdict: "reachable",
        reason: "feasibility_reachable",
        alternatives: [],
      },
      weeklyRunDays: 5,
      taper: {
        weeks: 2,
        volumeReductionPercent: 35,
        finalWeekFocus: "Fresh legs.",
      },
      workoutEmphasis: ["aerobic volume", "threshold"],
      evidenceTarget: coachingTarget,
      ambitiousTarget: {
        ...coachingTarget,
        timeSec: 6600,
        paceSecPerKm: 313,
        confidence: "limited",
        supported: false,
        reason: "Too aggressive for current evidence.",
      },
      constraints: ["Do not prescribe unsupported race-pace workouts."],
      rationale: ["Used measured Strava evidence."],
    },
    planRationale: ["Used measured Strava evidence."],
    evidenceTarget: coachingTarget,
    ambitiousTarget: {
      ...coachingTarget,
      timeSec: 6600,
      paceSecPerKm: 313,
      confidence: "limited",
      supported: false,
      reason: "Too aggressive for current evidence.",
    },
    confidence: "high",
    phaseStrategy,
  });

  assert.equal(parsed.coachingBriefSnapshot?.planLengthWeeks, 8);
  assert.equal(parsed.planRationale?.[0], "Used measured Strava evidence.");
  assert.equal(parsed.ambitiousTarget?.supported, false);
  assert.equal(parsed.confidence, "high");
  assert.equal(parsed.phaseStrategy?.at(-1)?.phase, "taperRace");
});

Deno.test("GeneratedPlanSchema rejects generated supportSessions output", () => {
  assert.throws(() => {
    GeneratedPlanSchema.parse({
      ...generatedPlan,
      supportSessions: [
        {
          id: "support-1",
          date: "2026-10-02",
          weekNumber: 1,
          category: "lower_body",
        },
      ],
    });
  }, /supportSessions|unrecognized/i);
});

Deno.test("GeneratedPlanSchema accepts nullable optional race guidance fields", () => {
  const withNullGuidanceFields = {
    ...generatedPlan,
    generatedLocale: "en",
    raceGuidance: {
      ...generatedPlan.raceGuidance,
      warmup: null,
      primaryTargetSec: null,
      stretchTargetSec: null,
      splitPlan: null,
      whenToPress: null,
      whatToAvoid: null,
      coachingNotes: null,
      sleepNotes: null,
      fuelingNotes: null,
      hydrationNotes: null,
      taperReminders: null,
      weatherCourseNotes: null,
    },
  };

  const parsed = GeneratedPlanSchema.parse(withNullGuidanceFields);
  assert.equal(parsed.raceGuidance.warmup, null);
  assert.equal(parsed.raceGuidance.primaryTargetSec, null);
  assert.equal(parsed.raceGuidance.stretchTargetSec, null);
  assert.equal(parsed.raceGuidance.weatherCourseNotes, null);
});

Deno.test("GeneratedPlanSchema rejects zero or negative target seconds", () => {
  const withZeroPrimaryTarget = {
    ...generatedPlan,
    generatedLocale: "en",
    raceGuidance: {
      ...generatedPlan.raceGuidance,
      primaryTargetSec: 0,
    },
  };

  assert.throws(() => {
    GeneratedPlanSchema.parse(withZeroPrimaryTarget);
  }, /greater than 0|greater than or equal/i);
});

Deno.test("GeneratedPlanSchema rejects pace zones with prose-only pace values", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.paceZones.easy.paceMinSecPerKm = "5:20/km";
  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /invalid_type/);
});

Deno.test("GeneratedPlanSchema accepts all-null pace zones for effort-only plans", () => {
  const effortOnly = JSON.parse(JSON.stringify(generatedPlan));
  for (
    const zone of Object.values(effortOnly.paceZones) as Array<
      Record<string, unknown>
    >
  ) {
    zone.paceMinSecPerKm = null;
    zone.paceMaxSecPerKm = null;
  }

  const parsed = GeneratedPlanSchema.parse(effortOnly);
  assert.equal(parsed.paceZones.easy.paceMinSecPerKm, null);
  assert.equal(parsed.paceZones.easy.paceMaxSecPerKm, null);
});

Deno.test("GeneratedPlanSchema rejects pace zones with only one nullable endpoint", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.paceZones.easy.paceMinSecPerKm = null;

  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /Pace zones require both pace values or both null/);
});

Deno.test("GeneratedPlanSchema rejects pace zones with an inverted numeric range", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.paceZones.easy.paceMinSecPerKm = 500;
  invalid.paceZones.easy.paceMaxSecPerKm = 300;

  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /paceMinSecPerKm must be <=/);
});

Deno.test("GeneratedPlanSchema rejects workoutTarget prose-only pace values", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.sessions[0].workoutTarget.paceMinSecPerKm = "easy pace";
  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /invalid_type/);
});

Deno.test("GeneratedPlanSchema permits effort targets without pace values", () => {
  const effortOnly = JSON.parse(JSON.stringify(generatedPlan));
  effortOnly.sessions[0].workoutTarget.type = "effort";
  effortOnly.sessions[0].workoutTarget.paceMinSecPerKm = null;
  effortOnly.sessions[0].workoutTarget.paceMaxSecPerKm = null;

  const parsed = GeneratedPlanSchema.parse(effortOnly);

  assert.equal(parsed.sessions[0].workoutTarget?.type, "effort");
  assert.equal(parsed.sessions[0].workoutTarget?.paceMinSecPerKm, null);
  assert.equal(parsed.sessions[0].workoutTarget?.paceMaxSecPerKm, null);
});

Deno.test("GeneratedPlanSchema rejects workout targets with only one nullable endpoint", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.sessions[0].workoutTarget.type = "effort";
  invalid.sessions[0].workoutTarget.paceMinSecPerKm = null;

  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /Workout targets require both pace values or both null/);
});

Deno.test("GeneratedPlanSchema rejects pace targets without both pace values", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.sessions[0].workoutTarget.paceMinSecPerKm = null;
  invalid.sessions[0].workoutTarget.paceMaxSecPerKm = null;

  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /Pace workout targets require both pace values/);
});

Deno.test("GeneratedPlanSchema rejects pace minima above maxima", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.sessions[0].workoutTarget.paceMinSecPerKm = 500;
  invalid.sessions[0].workoutTarget.paceMaxSecPerKm = 300;
  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /paceMinSecPerKm must be <=/);
});

Deno.test("StravaCoachingProfileSnapshotSchema accepts terrain notSure", () => {
  const parsed = StravaCoachingProfileSnapshotSchema.parse({
    dataConfidence: "medium",
    terrain: "notSure",
  });

  assert.equal(parsed.terrain, "notSure");
});

Deno.test("GeneratedPlanSchema rejects race guidance-only session types", () => {
  const invalid = JSON.parse(JSON.stringify(generatedPlan));
  invalid.sessions[0].type = "goalRace";
  assert.throws(() => {
    GeneratedPlanSchema.parse(invalid);
  }, /invalid_union|invalid_value|invalid_enum_value/);
});

Deno.test(
  "removeSessionsOnRaceDate removes easyRun/longRun/racePaceRun sessions on the race date",
  () => {
    const raceDate = "2026-10-18T00:00:00.000Z";
    const sessions = [
      { id: "a", date: raceDate, type: "easyRun", weekNumber: 1 },
      { id: "b", date: raceDate, type: "longRun", weekNumber: 1 },
      { id: "c", date: "2026-10-10", type: "easyRun", weekNumber: 1 },
      { id: "d", date: raceDate, type: "racePaceRun", weekNumber: 1 },
    ] as const;

    const filtered = removeSessionsOnRaceDate(sessions, raceDate);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, "c");
    assert.ok(
      !filtered.some((session) => session.date.startsWith("2026-10-18")),
    );
  },
);

Deno.test(
  "TargetedSessionRepairResponseSchema accepts valid repair response with full repaired session",
  () => {
    const repairResponse = {
      schemaVersion: 1,
      sessions: [
        {
          sessionId: "w1-mon-easy",
          repairedSession: generatedPlan.sessions[0],
        },
      ],
    };

    const parsed = TargetedSessionRepairResponseSchema.parse(repairResponse);
    assert.equal(parsed.schemaVersion, 1);
    assert.equal(parsed.sessions.length, 1);
    assert.equal(parsed.sessions[0].sessionId, "w1-mon-easy");
  },
);

Deno.test(
  "TargetedSessionRepairResponseSchema rejects repaired run session missing workoutTarget",
  () => {
    const invalid = {
      schemaVersion: 1,
      sessions: [
        {
          sessionId: "w1-mon-easy",
          repairedSession: {
            ...generatedPlan.sessions[0],
            workoutTarget: undefined,
          },
        },
      ],
    };

    assert.throws(() => {
      TargetedSessionRepairResponseSchema.parse(invalid);
    }, /workoutTarget/);
  },
);

Deno.test(
  "TargetedSessionRepairResponseSchema rejects empty sessions",
  () => {
    const invalid = {
      schemaVersion: 1,
      sessions: [],
    };

    assert.throws(() => {
      TargetedSessionRepairResponseSchema.parse(invalid);
    }, /sessions/);
  },
);

Deno.test(
  "targetedSessionRepairResponseJsonSchema is strict with required top-level fields",
  () => {
    const required = targetedSessionRepairResponseJsonSchema
      .required as string[];
    assert.equal(required.includes("schemaVersion"), true);
    assert.equal(required.includes("sessions"), true);

    const sessionsItems = (
      targetedSessionRepairResponseJsonSchema.properties as {
        sessions: {
          items: { additionalProperties: boolean; required: string[] };
        };
      }
    ).sessions.items;

    assert.equal(
      (targetedSessionRepairResponseJsonSchema as {
        additionalProperties?: boolean;
      })
        .additionalProperties,
      false,
    );
    assert.equal(sessionsItems.additionalProperties, false);
    assert.equal(sessionsItems.required.includes("sessionId"), true);
    assert.equal(sessionsItems.required.includes("repairedSession"), true);
    assert.equal(
      (
        targetedSessionRepairResponseJsonSchema.properties as {
          sessions: { minItems?: number };
        }
      ).sessions.minItems,
      1,
    );
  },
);

Deno.test(
  "targetedSessionRepairResponseJsonSchema requires repairedSession.workoutTarget object",
  () => {
    const repairedSession = (
      targetedSessionRepairResponseJsonSchema.properties as {
        sessions: {
          items: {
            properties: {
              repairedSession: { properties: { workoutTarget: unknown } };
            };
          };
        };
      }
    ).sessions.items.properties.repairedSession;
    const workoutTargetType = (
      repairedSession as {
        properties: { workoutTarget: { type: string | string[] } };
      }
    ).properties.workoutTarget.type;

    assert.equal(workoutTargetType, "object");
  },
);

Deno.test(
  "targetedSessionRepairResponseJsonSchema has no additionalProperties:true flags",
  () => {
    const schema = targetedSessionRepairResponseJsonSchema as unknown as Record<
      string,
      unknown
    >;
    let violation = "";
    const walk = (node: unknown, path = "root") => {
      if (node == null || typeof node !== "object") return;
      if (Array.isArray(node)) {
        node.forEach((child, index) => walk(child, `${path}[${index}]`));
        return;
      }

      const objectNode = node as Record<string, unknown>;
      if (objectNode.additionalProperties === true) {
        violation = `${path}.additionalProperties=true`;
        return;
      }

      for (const [key, child] of Object.entries(objectNode)) {
        walk(child, `${path}.${key}`);
        if (violation) return;
      }
    };

    walk(schema);
    assert.equal(violation, "");
  },
);

Deno.test(
  "TargetedSessionRepairPatchResponseSchema accepts a valid targeted patch response",
  () => {
    const repairPatchResponse = {
      schemaVersion: 1,
      repairs: [
        {
          sessionId: "w1-mon-easy",
          type: "easyRun",
          coachNote: "Keep this easy and controlled.",
          distanceKm: 8.0,
          durationMinutes: 50,
          targetZone: "easy",
          warmUpMinutes: 10,
          coolDownMinutes: 5,
          intervalReps: null,
          intervalRepDistanceMeters: null,
          intervalRecoverySeconds: null,
          strideReps: 4,
          strideSeconds: 20,
          strideRecoverySeconds: 60,
          workoutTarget: {
            schemaVersion: 1,
            type: "pace",
            zone: "easy",
            paceMinSecPerKm: 360,
            paceMaxSecPerKm: 390,
            effortCue: "easy",
          },
        },
      ],
    };

    const parsed = TargetedSessionRepairPatchResponseSchema.parse(
      repairPatchResponse,
    );
    assert.equal(parsed.schemaVersion, 1);
    assert.equal(parsed.repairs.length, 1);
    assert.equal(parsed.repairs[0].type, "easyRun");
  },
);

Deno.test(
  "TargetedSessionRepairPatchResponseSchema rejects empty repairs array",
  () => {
    const invalid = {
      schemaVersion: 1,
      repairs: [],
    };

    assert.throws(() => {
      TargetedSessionRepairPatchResponseSchema.parse(invalid);
    }, /repairs/);
  },
);

Deno.test(
  "TargetedSessionRepairPatchResponseSchema rejects blank coachNote",
  () => {
    const invalid = {
      schemaVersion: 1,
      repairs: [
        {
          sessionId: "w1-mon-easy",
          type: "easyRun",
          coachNote: "   ",
        },
      ],
    };

    assert.throws(() => {
      TargetedSessionRepairPatchResponseSchema.parse(invalid);
    }, /coachNote/);
  },
);

Deno.test(
  "targetedSessionRepairPatchResponseJsonSchema requires required top-level and item fields",
  () => {
    const required = targetedSessionRepairPatchResponseJsonSchema
      .required as string[];
    assert.equal(required.includes("schemaVersion"), true);
    assert.equal(required.includes("repairs"), true);

    const repairsItems = (
      targetedSessionRepairPatchResponseJsonSchema.properties as {
        repairs: {
          items: { additionalProperties: boolean; required: string[] };
        };
      }
    ).repairs.items;

    const expectedItemRequiredFields = [
      "sessionId",
      "type",
      "coachNote",
      "distanceKm",
      "durationMinutes",
      "targetZone",
      "warmUpMinutes",
      "coolDownMinutes",
      "intervalReps",
      "intervalRepDistanceMeters",
      "intervalRecoverySeconds",
      "strideReps",
      "strideSeconds",
      "strideRecoverySeconds",
      "workoutTarget",
    ];

    for (const field of expectedItemRequiredFields) {
      assert.equal(repairsItems.required.includes(field), true);
    }

    assert.equal(
      (targetedSessionRepairPatchResponseJsonSchema.properties as {
        repairs: { minItems?: number };
      }).repairs.minItems,
      1,
    );
  },
);
