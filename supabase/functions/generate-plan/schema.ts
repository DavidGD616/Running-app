import { z } from "zod";

export const LocaleSchema = z.enum(["en", "es"]);

const WeekdaySchema = z.enum([
  "day_sun",
  "day_mon",
  "day_tue",
  "day_wed",
  "day_thu",
  "day_fri",
  "day_sat",
]);

const ClubRunEffortSchema = z.enum([
  "easy_social",
  "steady",
  "workout",
  "varies",
]);

/**
 * A club-run commitment is runner-provided schedule data, never coach copy.
 * Keep its optional name opaque so generation can preserve the commitment
 * without interpreting or localizing user-entered text.
 */
const ClubRunCommitmentSchema = z.object({
  name: z.string().optional(),
  days: z.array(WeekdaySchema).min(1),
  distanceKm: z.number().positive(),
  isProtected: z.boolean().default(false),
  effort: ClubRunEffortSchema,
}).strict();

const TimeSlotSchema = z.enum([
  "time_20_min",
  "time_30_min",
  "time_45_min",
  "time_60_min",
  "time_75_plus_min",
  "time_90_min",
  "time_2_plus_hours",
]);

const PreferredTimeOfDaySchema = z.enum([
  "time_of_day_early_morning",
  "time_of_day_morning",
  "time_of_day_afternoon",
  "time_of_day_evening",
  "time_of_day_no_preference",
]);

const GoalRaceSchema = z.enum([
  "race_5k",
  "race_10k",
  "race_half_marathon",
  "race_marathon",
  "race_other",
]);

const ExperienceSchema = z.enum([
  "experience_brand_new",
  "experience_beginner",
  "experience_intermediate",
  "experience_experienced",
]);

const WeeklyVolumeSchema = z.enum([
  "weekly_volume_0",
  "weekly_volume_1",
  "weekly_volume_2",
  "weekly_volume_3",
  "weekly_volume_4",
  "weekly_volume_5",
  "weekly_volume_6",
]);

const LongestRunSchema = z.enum([
  "longest_run_0",
  "longest_run_1",
  "longest_run_2",
  "longest_run_3",
  "longest_run_4",
  "longest_run_5",
  "longest_run_6",
]);

const TernarySchema = z.enum(["yes", "no", "not_sure"]);

const BenchmarkSchema = z.enum([
  "benchmark_1km_run",
  "benchmark_1km_walk",
  "benchmark_1mi_run",
  "benchmark_1mi_walk",
  "benchmark_5k",
  "benchmark_10k",
  "benchmark_half_marathon",
  "benchmark_skip",
]);

const RaceDistanceBeforeSchema = z.enum([
  "race_distance_never",
  "race_distance_once",
  "race_distance_2_to_3",
  "race_distance_4_plus",
]);

const PainLevelSchema = z.enum([
  "pain_no",
  "pain_mild",
  "pain_moderate",
  "pain_severe",
]);

const InjuryHistorySchema = z.enum([
  "injury_no",
  "injury_once",
  "injury_multiple",
]);

const BinarySchema = z.enum(["yes", "no"]);

const FitnessSourceSchema = z.enum(["strava", "manual"]);

const AcceptedConfidenceSchema = z.enum(["high", "medium", "limited"]);

const PlanIntensitySchema = z.enum(["conservative", "balanced", "ambitious"]);

const StrengthCategorySchema = z.enum([
  "lower_body",
  "upper_body",
  "core_mobility",
  "full_body",
]);

const SameDayOrderSchema = z.enum([
  "run_first",
  "lift_first",
  "separate_sessions",
  "it_depends",
]);

const RaceCourseTerrainSchema = z.enum([
  "flat",
  "rolling",
  "hilly",
  "not_sure",
]);

const StravaTerrainSchema = z.enum(["flat", "rolling", "hilly", "notSure"]);

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isCalendarDateOnly = (value: string): boolean => {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map((part) => Number.parseInt(part, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const EvidencePointSchema = z.object({
  metric: z.string(),
  date: z.string(),
  value: z.number(),
  unit: z.string(),
}).strict();

const EvidenceListSchema = z.array(EvidencePointSchema);

const StravaProvenanceSchema = z.object({
  source: z.string(),
  syncedAt: z.string(),
  dataWindow: z.string(),
  dataFromDate: z.string(),
  dataThroughDate: z.string(),
  activityCount: z.number().int().nonnegative(),
  runActivityCount: z.number().int().nonnegative(),
  confidence: AcceptedConfidenceSchema,
}).strict();

const StravaGuardrailSchema = z.object({
  priority: z.number().int().min(0).max(3),
  category: z.string(),
  message: z.string(),
}).strict();

const StravaRaceTargetSchema = z.object({
  distanceKm: z.number().positive(),
  primaryTimeSec: z.number().int().positive(),
  stretchTimeSec: z.number().int().positive().optional(),
  confidence: AcceptedConfidenceSchema,
  evidence: EvidenceListSchema.default([]),
}).strict().superRefine((value, ctx) => {
  if (value.stretchTimeSec != null && value.stretchTimeSec <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "stravaCoachingProfile.raceTargets.stretchTimeSec must be > 0 when present.",
      path: ["stretchTimeSec"],
    });
  }
});

const StravaPlanFocusSchema = z.object({
  category: z.string(),
  summary: z.string(),
}).strict();

const StravaPaceZoneInputSchema = z.object({
  paceMinSecPerKm: z.number().int().positive().optional(),
  paceMaxSecPerKm: z.number().int().positive().optional(),
}).strict().superRefine((zone, ctx) => {
  if (
    zone.paceMinSecPerKm != null &&
    zone.paceMaxSecPerKm != null &&
    zone.paceMinSecPerKm > zone.paceMaxSecPerKm
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "paceMinSecPerKm must be <= paceMaxSecPerKm.",
      path: ["paceMinSecPerKm"],
    });
  }
});

const StravaPaceZonesInputSchema = z.object({
  recovery: StravaPaceZoneInputSchema.optional(),
  easy: StravaPaceZoneInputSchema.optional(),
  longRun: StravaPaceZoneInputSchema.optional(),
  steady: StravaPaceZoneInputSchema.optional(),
  tempo: StravaPaceZoneInputSchema.optional(),
  threshold: StravaPaceZoneInputSchema.optional(),
  racePace: StravaPaceZoneInputSchema.optional(),
  intervals: StravaPaceZoneInputSchema.optional(),
  strides: StravaPaceZoneInputSchema.optional(),
}).strict().default({});

export const StravaCoachingProfileInputSchema = z.object({
  dataConfidence: AcceptedConfidenceSchema,
  // Retained for backward compatibility. Source selection uses this factual
  // signal instead of the confidence classification.
  hasUsableRunHistory: z.boolean().optional(),
  terrain: StravaTerrainSchema.optional(),
  provenance: StravaProvenanceSchema.optional(),
  trainingBase: EvidenceListSchema.default([]),
  endurance: EvidenceListSchema.default([]),
  speedMarkers: EvidenceListSchema.default([]),
  currentBase: EvidenceListSchema.default([]),
  recentState: EvidenceListSchema.default([]),
  experience: EvidenceListSchema.default([]),
  hasPaceEvidence: z.boolean().optional(),
  recoveryGuardrails: z.array(StravaGuardrailSchema).default([]),
  raceTargets: z.array(StravaRaceTargetSchema).default([]),
  planFocus: StravaPlanFocusSchema.optional(),
  paceZones: StravaPaceZonesInputSchema.default({}),
}).strict();

const AcceptedRaceTargetSchema = z.object({
  distanceKm: z.number().positive(),
  primaryTimeMs: z.number().int().positive(),
  stretchTimeMs: z.number().int().positive().optional(),
  confidence: AcceptedConfidenceSchema.optional(),
  evidence: EvidenceListSchema.default([]),
}).strict().superRefine((value, ctx) => {
  if (value.stretchTimeMs != null && value.stretchTimeMs <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "acceptedRaceTarget.stretchTimeMs must be > 0 when present.",
      path: ["stretchTimeMs"],
    });
  }
});

const GoalProfileSchema = z.object({
  race: GoalRaceSchema,
  hasRaceDate: z.boolean(),
  raceDate: z.string().optional(),
}).strict().superRefine((value, ctx) => {
  if (value.hasRaceDate && !value.raceDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "goal.raceDate is required when goal.hasRaceDate is true.",
      path: ["raceDate"],
    });
  }
});

const ScheduleProfileSchema = z.object({
  trainingDays: z.number().int().min(1).max(7),
  longRunDay: WeekdaySchema,
  weekdayTime: TimeSlotSchema,
  weekendTime: TimeSlotSchema,
  // Defaulting preserves backward compatibility for plans generated before
  // club-run commitments were part of the request contract.
  clubRuns: z.array(ClubRunCommitmentSchema).default([]),
  preferredTimeOfDay: PreferredTimeOfDaySchema.optional(),
  planStartDate: z.string().refine(isCalendarDateOnly, {
    message: "schedule.planStartDate must be a valid YYYY-MM-DD date.",
  }).optional(),
}).strict();

const HealthProfileSchema = z.object({
  painLevel: PainLevelSchema,
  injuryHistory: InjuryHistorySchema,
  hasHealthConditions: BinarySchema,
});

const ManualFitnessInputSchema = z.object({
  experience: ExperienceSchema,
  weeklyVolume: WeeklyVolumeSchema.optional(),
  longestRun: LongestRunSchema.optional(),
  canCompleteGoalDistance: TernarySchema.optional(),
  raceDistanceBefore: RaceDistanceBeforeSchema.optional(),
  benchmark: BenchmarkSchema.optional(),
  benchmarkTimeMs: z.number().int().positive().optional(),
}).superRefine((value, ctx) => {
  if (
    value.benchmark != null &&
    value.benchmark !== "benchmark_skip" &&
    value.benchmarkTimeMs == null
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "manualFitness.benchmarkTimeMs is required when benchmark is not benchmark_skip.",
      path: ["benchmarkTimeMs"],
    });
  }

  if (value.benchmark === "benchmark_skip" && value.benchmarkTimeMs != null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "manualFitness.benchmarkTimeMs must be omitted when benchmark is benchmark_skip.",
      path: ["benchmarkTimeMs"],
    });
  }
});

const StrengthPreferencesSchema = z.object({
  lifts: z.boolean(),
  weeklyFrequency: z.number().int().nonnegative().optional(),
  categories: z.array(StrengthCategorySchema),
  preferredDays: z.array(WeekdaySchema),
  sameDayOrder: SameDayOrderSchema.optional(),
});

export const ProfessionalPlanInputSchema = z.object({
  goal: GoalProfileSchema,
  fitnessSource: FitnessSourceSchema,
  stravaCoachingProfile: StravaCoachingProfileInputSchema.optional(),
  manualFitness: ManualFitnessInputSchema.optional(),
  acceptedRaceTarget: AcceptedRaceTargetSchema,
  schedule: ScheduleProfileSchema,
  health: HealthProfileSchema,
  strengthPreferences: StrengthPreferencesSchema,
  planIntensity: PlanIntensitySchema,
  unitPreference: z.string().optional(),
  locale: LocaleSchema,
  raceCourseTerrain: RaceCourseTerrainSchema.optional(),
}).strict().superRefine((input, ctx) => {
  if (input.fitnessSource === "manual") {
    if (input.manualFitness == null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "manual source requires manualFitness.",
        path: ["manualFitness"],
      });
    }
    if (input.stravaCoachingProfile != null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "manual source cannot include stravaCoachingProfile.",
        path: ["stravaCoachingProfile"],
      });
    }
    return;
  }

  const stravaProfile = input.stravaCoachingProfile;
  if (stravaProfile == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "strava source requires stravaCoachingProfile.",
      path: ["stravaCoachingProfile"],
    });
  } else {
    const legacyEvidenceLists = [
      stravaProfile.trainingBase,
      stravaProfile.endurance,
      stravaProfile.speedMarkers,
      stravaProfile.currentBase,
      stravaProfile.recentState,
      stravaProfile.experience,
    ];
    const legacyHasUsableRunHistory =
      (stravaProfile.provenance?.runActivityCount ?? 0) > 0 ||
      legacyEvidenceLists.some((points) =>
        points.some((point) => point.value > 0)
      );
    const hasUsableRunHistory = stravaProfile.hasUsableRunHistory ??
      legacyHasUsableRunHistory;
    if (!hasUsableRunHistory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "strava source requires at least one usable running activity.",
        path: ["stravaCoachingProfile", "hasUsableRunHistory"],
      });
    }
  }

  if (input.manualFitness != null && input.stravaCoachingProfile != null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Strava-led input cannot include manualFitness.",
      path: ["manualFitness"],
    });
  }
});

export const GeneratePlanRequestSchema = z.object({
  requestedBy: z.string().default("onboarding"),
  locale: LocaleSchema.default("en"),
  professionalPlanInput: ProfessionalPlanInputSchema.optional(),
}).strict();

export function removeSessionsOnRaceDate<T extends { date: string }>(
  sessions: readonly T[],
  raceDate: string | null | undefined,
): T[] {
  if (typeof raceDate !== "string" || raceDate.length === 0) {
    return [...sessions];
  }

  const targetDate = raceDate.slice(0, 10);
  if (!targetDate) return [...sessions];

  return sessions.filter((session) => session.date.slice(0, 10) !== targetDate);
}

export const SessionTypeSchema = z.enum([
  "easyRun",
  "longRun",
  "progressionRun",
  "intervals",
  "hillRepeats",
  "fartlek",
  "tempoRun",
  "thresholdRun",
  "racePaceRun",
  "recoveryRun",
  "crossTraining",
  "restDay",
  "raceDay",
]);

export const TargetZoneSchema = z.enum([
  "recovery",
  "easy",
  "steady",
  "tempo",
  "threshold",
  "interval",
  "racePace",
  "longRun",
]);

const PaceValueSchema = z.number().int().positive();

const PaceZoneSchema = z.object({
  paceMinSecPerKm: PaceValueSchema.nullable(),
  paceMaxSecPerKm: PaceValueSchema.nullable(),
}).strict().superRefine((zone, ctx) => {
  const hasPaceMin = zone.paceMinSecPerKm != null;
  const hasPaceMax = zone.paceMaxSecPerKm != null;

  if (hasPaceMin !== hasPaceMax) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Pace zones require both pace values or both null.",
      path: [hasPaceMin ? "paceMaxSecPerKm" : "paceMinSecPerKm"],
    });
    return;
  }

  if (
    zone.paceMinSecPerKm != null &&
    zone.paceMaxSecPerKm != null &&
    zone.paceMinSecPerKm > zone.paceMaxSecPerKm
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "paceMinSecPerKm must be <= paceMaxSecPerKm.",
      path: ["paceMinSecPerKm"],
    });
  }
});

export const WorkoutTargetSchema = z.object({
  schemaVersion: z.number().int().positive(),
  type: z.enum(["pace", "effort", "heartRate"]),
  zone: TargetZoneSchema,
  paceMinSecPerKm: PaceValueSchema.nullable(),
  paceMaxSecPerKm: PaceValueSchema.nullable(),
  effortCue: z.string().optional(),
}).superRefine((target, ctx) => {
  const hasPaceMin = target.paceMinSecPerKm != null;
  const hasPaceMax = target.paceMaxSecPerKm != null;

  if (hasPaceMin !== hasPaceMax) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Workout targets require both pace values or both null.",
      path: [hasPaceMin ? "paceMaxSecPerKm" : "paceMinSecPerKm"],
    });
  }

  if (
    target.type === "pace" &&
    (!hasPaceMin || !hasPaceMax)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Pace workout targets require both pace values.",
      path: [
        target.paceMinSecPerKm == null ? "paceMinSecPerKm" : "paceMaxSecPerKm",
      ],
    });
  }
  if (
    target.paceMinSecPerKm != null &&
    target.paceMaxSecPerKm != null &&
    target.paceMinSecPerKm > target.paceMaxSecPerKm
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "paceMinSecPerKm must be <= paceMaxSecPerKm.",
      path: ["paceMinSecPerKm"],
    });
  }
});

const requireWorkoutTargetForRunSessions = (
  session: { [key: string]: unknown },
  ctx: z.RefinementCtx,
) => {
  const type = typeof session.type === "string" ? session.type : "";
  if (type === "crossTraining" || type === "restDay" || type === "raceDay") {
    return;
  }
  if (session.workoutTarget == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "workoutTarget is required for run sessions (easy, long, quality, threshold, and recovery sessions).",
      path: ["workoutTarget"],
    });
  }
};

/**
 * Localization-ready plan copy is stored as a stable key plus JSON-safe
 * primitives. The client owns looking up and formatting the translated copy.
 */
export const LocalizedPrimitiveSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);

export const LocalizedArgsSchema = z.record(
  z.string().trim().min(1),
  LocalizedPrimitiveSchema,
);

const LocalizedMessageKeySchema = z.string().trim().min(1);

/**
 * Strict nested form for callers that need to pass a complete localized
 * message around. Persisted generated-plan fields remain flattened as
 * `<concept>Key` and `<concept>Args` for backward compatibility.
 */
export const LocalizedMessageSchema = z.object({
  key: LocalizedMessageKeySchema,
  args: LocalizedArgsSchema.nullable().optional(),
}).strict();

export type LocalizedPrimitive = z.infer<typeof LocalizedPrimitiveSchema>;
export type LocalizedArgs = z.infer<typeof LocalizedArgsSchema>;
export type LocalizedMessage = z.infer<typeof LocalizedMessageSchema>;

const requireLocalizedKeyForArgs = (
  key: string | null | undefined,
  args: LocalizedArgs | null | undefined,
  ctx: z.RefinementCtx,
  argsField: string,
) => {
  if (args != null && key == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${argsField} requires its corresponding localization key.`,
      path: [argsField],
    });
  }
};

export const GeneratedSessionSchema = z.object({
  id: z.string(),
  date: z.string(),
  weekNumber: z.number().int().min(1),
  type: SessionTypeSchema,
  phase: z.enum(["base", "build", "specific", "peak", "taperRace"]).nullable()
    .optional(),
  distanceKm: z.number().nullable(),
  durationMinutes: z.number().int().nullable(),
  // Legacy generated prose remains accepted while canonical copy rolls out.
  coachNote: z.string().nullable().default(null),
  coachNoteKey: LocalizedMessageKeySchema.nullable().optional(),
  coachNoteArgs: LocalizedArgsSchema.nullable().optional(),
  targetZone: TargetZoneSchema.nullable(),
  warmUpMinutes: z.number().int().nullable(),
  coolDownMinutes: z.number().int().nullable(),
  intervalReps: z.number().int().nullable(),
  intervalRepDistanceMeters: z.number().int().nullable(),
  intervalRecoverySeconds: z.number().int().nullable(),
  strideReps: z.number().int().nullable(),
  strideSeconds: z.number().int().nullable(),
  strideRecoverySeconds: z.number().int().nullable(),
  workoutTarget: WorkoutTargetSchema.nullable().optional(),
  isClubRun: z.boolean().optional(),
  isProtectedClubRun: z.boolean().optional(),
  isClubWorkout: z.boolean().optional(),
  countsTowardMaxStressDays: z.boolean().optional(),
}).superRefine((session, ctx) => {
  requireWorkoutTargetForRunSessions(session, ctx);
  requireLocalizedKeyForArgs(
    session.coachNoteKey,
    session.coachNoteArgs,
    ctx,
    "coachNoteArgs",
  );
});

const RepairedGeneratedSessionSchema = z.object({
  id: z.string(),
  date: z.string(),
  weekNumber: z.number().int().min(1),
  type: SessionTypeSchema,
  phase: z.enum(["base", "build", "specific", "peak", "taperRace"]).nullable()
    .optional(),
  distanceKm: z.number().nullable(),
  durationMinutes: z.number().int().nullable(),
  coachNote: z.string().nullable(),
  targetZone: TargetZoneSchema.nullable(),
  warmUpMinutes: z.number().int().nullable(),
  coolDownMinutes: z.number().int().nullable(),
  intervalReps: z.number().int().nullable(),
  intervalRepDistanceMeters: z.number().int().nullable(),
  intervalRecoverySeconds: z.number().int().nullable(),
  strideReps: z.number().int().nullable(),
  strideSeconds: z.number().int().nullable(),
  strideRecoverySeconds: z.number().int().nullable(),
  workoutTarget: WorkoutTargetSchema,
}).strict().superRefine(requireWorkoutTargetForRunSessions);

const TargetedSessionRepairItemSchema = z.object({
  sessionId: z.string(),
  repairedSession: RepairedGeneratedSessionSchema,
}).strict();

const TargetedSessionRepairPatchItemSchema = z.object({
  sessionId: z.string(),
  type: SessionTypeSchema,
  coachNote: z.string().trim().min(1),
  workoutTarget: WorkoutTargetSchema.nullable().optional(),
  distanceKm: z.number().nullable().optional(),
  durationMinutes: z.number().int().nullable().optional(),
  targetZone: TargetZoneSchema.nullable().optional(),
  warmUpMinutes: z.number().int().nullable().optional(),
  coolDownMinutes: z.number().int().nullable().optional(),
  intervalReps: z.number().int().nullable().optional(),
  intervalRepDistanceMeters: z.number().int().nullable().optional(),
  intervalRecoverySeconds: z.number().int().nullable().optional(),
  strideReps: z.number().int().nullable().optional(),
  strideSeconds: z.number().int().nullable().optional(),
  strideRecoverySeconds: z.number().int().nullable().optional(),
}).strict();

export const TargetedSessionRepairResponseSchema = z.object({
  schemaVersion: z.number().int().positive(),
  sessions: z.array(TargetedSessionRepairItemSchema).min(1),
}).strict();

export const TargetedSessionRepairPatchResponseSchema = z.object({
  schemaVersion: z.number().int().positive(),
  repairs: z.array(TargetedSessionRepairPatchItemSchema).min(1),
}).strict();

export type TargetedSessionRepairItem = z.infer<
  typeof TargetedSessionRepairItemSchema
>;
export type TargetedSessionRepairPatchItem = z.infer<
  typeof TargetedSessionRepairPatchItemSchema
>;
export type TargetedSessionRepairResponse = z.infer<
  typeof TargetedSessionRepairResponseSchema
>;
export type TargetedSessionRepairPatchResponse = z.infer<
  typeof TargetedSessionRepairPatchResponseSchema
>;

export const StravaPaceZonesSchema = z.object({
  recovery: PaceZoneSchema,
  easy: PaceZoneSchema,
  longRun: PaceZoneSchema,
  steady: PaceZoneSchema,
  tempo: PaceZoneSchema,
  threshold: PaceZoneSchema,
  racePace: PaceZoneSchema,
  intervals: PaceZoneSchema,
  strides: PaceZoneSchema,
}).strict();

const RaceGuidanceLocalizedConcepts = [
  "raceDayExecution",
  "warmup",
  "target",
  "splitPlan",
  "whenToPress",
  "whatToAvoid",
  "coachingNotes",
  "sleepNotes",
  "fuelingNotes",
  "hydrationNotes",
  "taperReminders",
  "weatherCourseNotes",
] as const;

export const RaceGuidanceSchema = z.object({
  schemaVersion: z.number().int().positive(),
  // Legacy prose fields remain available for existing persisted plans.
  raceDayExecution: z.string().nullable().optional(),
  raceDayExecutionKey: LocalizedMessageKeySchema.nullable().optional(),
  raceDayExecutionArgs: LocalizedArgsSchema.nullable().optional(),
  warmup: z.string().nullable().optional(),
  warmupKey: LocalizedMessageKeySchema.nullable().optional(),
  warmupArgs: LocalizedArgsSchema.nullable().optional(),
  target: z.string().nullable().optional(),
  targetKey: LocalizedMessageKeySchema.nullable().optional(),
  targetArgs: LocalizedArgsSchema.nullable().optional(),
  primaryTargetSec: z.number().int().positive().nullable().optional(),
  stretchTargetSec: z.number().int().positive().nullable().optional(),
  splitPlan: z.string().nullable().optional(),
  splitPlanKey: LocalizedMessageKeySchema.nullable().optional(),
  splitPlanArgs: LocalizedArgsSchema.nullable().optional(),
  whenToPress: z.string().nullable().optional(),
  whenToPressKey: LocalizedMessageKeySchema.nullable().optional(),
  whenToPressArgs: LocalizedArgsSchema.nullable().optional(),
  whatToAvoid: z.string().nullable().optional(),
  whatToAvoidKey: LocalizedMessageKeySchema.nullable().optional(),
  whatToAvoidArgs: LocalizedArgsSchema.nullable().optional(),
  coachingNotes: z.string().nullable().optional(),
  coachingNotesKey: LocalizedMessageKeySchema.nullable().optional(),
  coachingNotesArgs: LocalizedArgsSchema.nullable().optional(),
  sleepNotes: z.string().nullable().optional(),
  sleepNotesKey: LocalizedMessageKeySchema.nullable().optional(),
  sleepNotesArgs: LocalizedArgsSchema.nullable().optional(),
  fuelingNotes: z.string().nullable().optional(),
  fuelingNotesKey: LocalizedMessageKeySchema.nullable().optional(),
  fuelingNotesArgs: LocalizedArgsSchema.nullable().optional(),
  hydrationNotes: z.string().nullable().optional(),
  hydrationNotesKey: LocalizedMessageKeySchema.nullable().optional(),
  hydrationNotesArgs: LocalizedArgsSchema.nullable().optional(),
  taperReminders: z.string().nullable().optional(),
  taperRemindersKey: LocalizedMessageKeySchema.nullable().optional(),
  taperRemindersArgs: LocalizedArgsSchema.nullable().optional(),
  weatherCourseNotes: z.string().nullable().optional(),
  weatherCourseNotesKey: LocalizedMessageKeySchema.nullable().optional(),
  weatherCourseNotesArgs: LocalizedArgsSchema.nullable().optional(),
}).superRefine((guidance, ctx) => {
  for (const concept of RaceGuidanceLocalizedConcepts) {
    const key = guidance[`${concept}Key` as keyof typeof guidance];
    const args = guidance[`${concept}Args` as keyof typeof guidance];
    requireLocalizedKeyForArgs(
      key as string | null | undefined,
      args as LocalizedArgs | null | undefined,
      ctx,
      `${concept}Args`,
    );
  }

  const hasLegacyRaceDayExecution =
    typeof guidance.raceDayExecution === "string" &&
    guidance.raceDayExecution.trim().length > 0;
  if (!hasLegacyRaceDayExecution && guidance.raceDayExecutionKey == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "raceDayExecution requires legacy text or raceDayExecutionKey.",
      path: ["raceDayExecution"],
    });
  }
});

export const StravaCoachingProfileSnapshotSchema = z.object({
  dataConfidence: AcceptedConfidenceSchema,
  hasUsableRunHistory: z.boolean().optional(),
  terrain: StravaTerrainSchema.optional(),
  provenance: StravaProvenanceSchema.optional(),
  trainingBase: EvidenceListSchema.optional(),
  endurance: EvidenceListSchema.optional(),
  speedMarkers: EvidenceListSchema.optional(),
  currentBase: EvidenceListSchema.optional(),
  recentState: EvidenceListSchema.optional(),
  experience: EvidenceListSchema.optional(),
  hasPaceEvidence: z.boolean().optional(),
  recoveryGuardrails: z.array(StravaGuardrailSchema).optional(),
  raceTargets: z.array(StravaRaceTargetSchema).optional(),
  planFocus: StravaPlanFocusSchema.optional(),
  paceZones: StravaPaceZonesSchema.partial().optional(),
}).strict();

const CoachingPhaseSchema = z.enum([
  "base",
  "build",
  "specific",
  "peak",
  "taperRace",
  "safeBuild",
  "unsupportedFallback",
]);

const ReadinessLevelSchema = z.enum([
  "raceReady",
  "prepared",
  "developing",
  "underprepared",
  "unsupported",
]);

const CoachingSourceSchema = z.enum(["strava", "manual", "mixed", "unknown"]);

const PhaseStrategySchema = z.object({
  phase: CoachingPhaseSchema,
  weeks: z.number().int().nonnegative(),
  focus: z.string(),
}).strict();

const CoachingTargetSchema = z.object({
  distanceKm: z.number().positive().nullable(),
  timeSec: z.number().int().positive().nullable(),
  paceSecPerKm: z.number().int().positive().nullable(),
  confidence: AcceptedConfidenceSchema,
  source: CoachingSourceSchema,
  supported: z.boolean(),
  reason: z.string(),
}).strict();

const CoachingTaperSchema = z.object({
  weeks: z.number().int().min(1),
  volumeReductionPercent: z.number().nonnegative(),
  finalWeekFocus: z.string(),
}).strict();

const CoachingIntensityPolicySchema = z.object({
  easyVolumeShareMin: z.number().min(0).max(1),
  maxQualitySessions: z.number().int().nonnegative(),
}).strict();

const CoachingFeasibilitySchema = z.object({
  verdict: z.enum([
    "reachable",
    "stretch",
    "completionOnly",
    "notReachable",
  ]),
  reason: z.enum([
    "feasibility_reachable",
    "feasibility_stretch",
    "feasibility_completion_only",
    "feasibility_not_reachable",
  ]),
  alternatives: z.array(z.enum([
    "shorter_race",
    "later_race_date",
    "completion_goal",
  ])),
}).strict();

export const CoachingBriefSnapshotSchema = z.object({
  raceType: z.enum([
    "fiveK",
    "tenK",
    "halfMarathon",
    "marathon",
    "other",
  ]),
  readinessLevel: ReadinessLevelSchema,
  confidence: AcceptedConfidenceSchema,
  source: CoachingSourceSchema,
  currentVolumeKmPerWeek: z.number().nonnegative(),
  currentRunsPerWeek: z.number().int().min(1).max(7),
  recentLongRunKm: z.number().nonnegative(),
  planLengthWeeks: z.number().int().min(1).max(26),
  phaseStrategy: z.array(PhaseStrategySchema),
  maxWeeklyVolumeKm: z.number().nonnegative(),
  volumeCurve: z.array(z.number().nonnegative()).min(1).max(26),
  longRunCeilingKm: z.number().nonnegative(),
  longRunShareMax: z.number().positive().max(1),
  intensityPolicy: CoachingIntensityPolicySchema,
  feasibility: CoachingFeasibilitySchema,
  weeklyRunDays: z.number().int().min(1).max(7),
  taper: CoachingTaperSchema,
  workoutEmphasis: z.array(z.string()),
  evidenceTarget: CoachingTargetSchema,
  ambitiousTarget: CoachingTargetSchema,
  constraints: z.array(z.string()),
  rationale: z.array(z.string()),
}).strict();

export const GeneratedPlanSchema = z.object({
  schemaVersion: z.number().int().positive(),
  id: z.string(),
  totalWeeks: z.number().int().min(1).max(26),
  currentWeekNumber: z.number().int().min(1),
  raceType: z.enum([
    "fiveK",
    "tenK",
    "halfMarathon",
    "marathon",
    "other",
  ]),
  generatedLocale: LocaleSchema.optional(),
  sessions: z.array(GeneratedSessionSchema),
  paceZones: StravaPaceZonesSchema,
  raceGuidance: RaceGuidanceSchema,
  stravaCoachingProfileSnapshot: StravaCoachingProfileSnapshotSchema,
  coachingBriefSnapshot: CoachingBriefSnapshotSchema.optional(),
  planRationale: z.array(z.string()).optional(),
  evidenceTarget: CoachingTargetSchema.optional(),
  ambitiousTarget: CoachingTargetSchema.optional(),
  confidence: AcceptedConfidenceSchema.optional(),
  phaseStrategy: z.array(PhaseStrategySchema).optional(),
}).strict();

/**
 * The OpenAI response is intentionally a draft: deterministic fitness code
 * owns final pace zones and adds them before a plan is persisted.
 */
export const GeneratedPlanDraftSchema = GeneratedPlanSchema.omit({
  paceZones: true,
});

const coachingTargetJsonSchema = {
  type: "object",
  properties: {
    distanceKm: { type: ["number", "null"], minimum: 0 },
    timeSec: { type: ["integer", "null"], minimum: 1 },
    paceSecPerKm: { type: ["integer", "null"], minimum: 1 },
    confidence: { type: "string", enum: ["high", "medium", "limited"] },
    source: { type: "string", enum: ["strava", "manual", "mixed", "unknown"] },
    supported: { type: "boolean" },
    reason: { type: "string" },
  },
  required: [
    "distanceKm",
    "timeSec",
    "paceSecPerKm",
    "confidence",
    "source",
    "supported",
    "reason",
  ],
  additionalProperties: false,
};

const phaseStrategyJsonSchema = {
  type: "object",
  properties: {
    phase: {
      type: "string",
      enum: [
        "base",
        "build",
        "specific",
        "peak",
        "taperRace",
        "safeBuild",
        "unsupportedFallback",
      ],
    },
    weeks: { type: "integer", minimum: 0 },
    focus: { type: "string" },
  },
  required: ["phase", "weeks", "focus"],
  additionalProperties: false,
};

const coachingBriefSnapshotJsonSchema = {
  type: "object",
  properties: {
    raceType: {
      type: "string",
      enum: ["fiveK", "tenK", "halfMarathon", "marathon", "other"],
    },
    readinessLevel: {
      type: "string",
      enum: [
        "raceReady",
        "prepared",
        "developing",
        "underprepared",
        "unsupported",
      ],
    },
    confidence: { type: "string", enum: ["high", "medium", "limited"] },
    source: { type: "string", enum: ["strava", "manual", "mixed", "unknown"] },
    currentVolumeKmPerWeek: { type: "number", minimum: 0 },
    currentRunsPerWeek: { type: "integer", minimum: 1, maximum: 7 },
    recentLongRunKm: { type: "number", minimum: 0 },
    planLengthWeeks: { type: "integer", minimum: 1, maximum: 26 },
    phaseStrategy: {
      type: "array",
      items: phaseStrategyJsonSchema,
    },
    maxWeeklyVolumeKm: { type: "number", minimum: 0 },
    volumeCurve: {
      type: "array",
      minItems: 1,
      maxItems: 26,
      items: { type: "number", minimum: 0 },
    },
    longRunCeilingKm: { type: "number", minimum: 0 },
    longRunShareMax: { type: "number", exclusiveMinimum: 0, maximum: 1 },
    intensityPolicy: {
      type: "object",
      properties: {
        easyVolumeShareMin: { type: "number", minimum: 0, maximum: 1 },
        maxQualitySessions: { type: "integer", minimum: 0 },
      },
      required: ["easyVolumeShareMin", "maxQualitySessions"],
      additionalProperties: false,
    },
    feasibility: {
      type: "object",
      properties: {
        verdict: {
          type: "string",
          enum: ["reachable", "stretch", "completionOnly", "notReachable"],
        },
        reason: {
          type: "string",
          enum: [
            "feasibility_reachable",
            "feasibility_stretch",
            "feasibility_completion_only",
            "feasibility_not_reachable",
          ],
        },
        alternatives: {
          type: "array",
          items: {
            type: "string",
            enum: ["shorter_race", "later_race_date", "completion_goal"],
          },
        },
      },
      required: ["verdict", "reason", "alternatives"],
      additionalProperties: false,
    },
    weeklyRunDays: { type: "integer", minimum: 1, maximum: 7 },
    taper: {
      type: "object",
      properties: {
        weeks: { type: "integer", minimum: 1 },
        volumeReductionPercent: { type: "number", minimum: 0 },
        finalWeekFocus: { type: "string" },
      },
      required: ["weeks", "volumeReductionPercent", "finalWeekFocus"],
      additionalProperties: false,
    },
    workoutEmphasis: {
      type: "array",
      items: { type: "string" },
    },
    evidenceTarget: coachingTargetJsonSchema,
    ambitiousTarget: coachingTargetJsonSchema,
    constraints: {
      type: "array",
      items: { type: "string" },
    },
    rationale: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "raceType",
    "readinessLevel",
    "confidence",
    "source",
    "currentVolumeKmPerWeek",
    "currentRunsPerWeek",
    "recentLongRunKm",
    "planLengthWeeks",
    "phaseStrategy",
    "maxWeeklyVolumeKm",
    "volumeCurve",
    "longRunCeilingKm",
    "longRunShareMax",
    "intensityPolicy",
    "feasibility",
    "weeklyRunDays",
    "taper",
    "workoutEmphasis",
    "evidenceTarget",
    "ambitiousTarget",
    "constraints",
    "rationale",
  ],
  additionalProperties: false,
};

export const trainingPlanResponseJsonSchema = {
  type: "object",
  properties: {
    schemaVersion: { type: "integer", minimum: 1 },
    id: { type: "string" },
    totalWeeks: { type: "integer", minimum: 1, maximum: 26 },
    currentWeekNumber: { type: "integer", minimum: 1 },
    raceType: {
      type: "string",
      enum: ["fiveK", "tenK", "halfMarathon", "marathon", "other"],
    },
    generatedLocale: { type: "string", enum: ["en", "es"] },
    sessions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          date: { type: "string" },
          weekNumber: { type: "integer", minimum: 1 },
          type: {
            type: "string",
            enum: [
              "easyRun",
              "longRun",
              "progressionRun",
              "intervals",
              "hillRepeats",
              "fartlek",
              "tempoRun",
              "thresholdRun",
              "racePaceRun",
              "recoveryRun",
              "crossTraining",
              "restDay",
              "raceDay",
            ],
          },
          phase: {
            type: ["string", "null"],
            enum: ["base", "build", "specific", "peak", "taperRace", null],
          },
          distanceKm: { type: ["number", "null"] },
          durationMinutes: { type: ["integer", "null"] },
          coachNote: { type: ["string", "null"] },
          targetZone: {
            type: ["string", "null"],
            enum: [
              "recovery",
              "easy",
              "steady",
              "tempo",
              "threshold",
              "interval",
              "racePace",
              "longRun",
              null,
            ],
          },
          warmUpMinutes: { type: ["integer", "null"], minimum: 0 },
          coolDownMinutes: { type: ["integer", "null"], minimum: 0 },
          intervalReps: { type: ["integer", "null"], minimum: 0 },
          intervalRepDistanceMeters: { type: ["integer", "null"], minimum: 0 },
          intervalRecoverySeconds: { type: ["integer", "null"], minimum: 0 },
          strideReps: { type: ["integer", "null"], minimum: 0 },
          strideSeconds: { type: ["integer", "null"], minimum: 1 },
          strideRecoverySeconds: { type: ["integer", "null"], minimum: 1 },
          workoutTarget: {
            type: ["object", "null"],
            properties: {
              schemaVersion: { type: "integer", minimum: 1 },
              type: {
                type: "string",
                enum: ["pace", "effort", "heartRate"],
              },
              zone: {
                type: "string",
                enum: [
                  "recovery",
                  "easy",
                  "steady",
                  "tempo",
                  "threshold",
                  "interval",
                  "racePace",
                  "longRun",
                ],
              },
              paceMinSecPerKm: { type: ["integer", "null"], minimum: 1 },
              paceMaxSecPerKm: { type: ["integer", "null"], minimum: 1 },
              effortCue: { type: "string" },
            },
            required: [
              "schemaVersion",
              "type",
              "zone",
              "paceMinSecPerKm",
              "paceMaxSecPerKm",
              "effortCue",
            ],
            additionalProperties: false,
          },
        },
        required: [
          "id",
          "date",
          "weekNumber",
          "type",
          "distanceKm",
          "durationMinutes",
          "coachNote",
          "targetZone",
          "phase",
          "warmUpMinutes",
          "coolDownMinutes",
          "intervalReps",
          "intervalRepDistanceMeters",
          "intervalRecoverySeconds",
          "strideReps",
          "strideSeconds",
          "strideRecoverySeconds",
          "workoutTarget",
        ],
        additionalProperties: false,
      },
    },
    raceGuidance: {
      type: "object",
      properties: {
        schemaVersion: { type: "integer", minimum: 1 },
        raceDayExecution: { type: "string" },
        warmup: { type: ["string", "null"] },
        primaryTargetSec: { type: ["integer", "null"], minimum: 1 },
        stretchTargetSec: { type: ["integer", "null"], minimum: 1 },
        splitPlan: { type: ["string", "null"] },
        whenToPress: { type: ["string", "null"] },
        whatToAvoid: { type: ["string", "null"] },
        coachingNotes: { type: ["string", "null"] },
        sleepNotes: { type: ["string", "null"] },
        fuelingNotes: { type: ["string", "null"] },
        hydrationNotes: { type: ["string", "null"] },
        taperReminders: { type: ["string", "null"] },
        weatherCourseNotes: { type: ["string", "null"] },
      },
      required: [
        "schemaVersion",
        "raceDayExecution",
        "warmup",
        "primaryTargetSec",
        "stretchTargetSec",
        "splitPlan",
        "whenToPress",
        "whatToAvoid",
        "coachingNotes",
        "sleepNotes",
        "fuelingNotes",
        "hydrationNotes",
        "taperReminders",
        "weatherCourseNotes",
      ],
      additionalProperties: false,
    },
    coachingBriefSnapshot: coachingBriefSnapshotJsonSchema,
    planRationale: {
      type: "array",
      items: { type: "string" },
    },
    evidenceTarget: coachingTargetJsonSchema,
    ambitiousTarget: coachingTargetJsonSchema,
    confidence: { type: "string", enum: ["high", "medium", "limited"] },
    phaseStrategy: {
      type: "array",
      items: phaseStrategyJsonSchema,
    },
    stravaCoachingProfileSnapshot: {
      type: "object",
      required: [
        "dataConfidence",
        "hasUsableRunHistory",
        "hasPaceEvidence",
        "terrain",
        "provenance",
        "trainingBase",
        "endurance",
        "speedMarkers",
        "currentBase",
        "recentState",
        "experience",
        "recoveryGuardrails",
        "raceTargets",
        "planFocus",
        "paceZones",
      ],
      properties: {
        dataConfidence: { type: "string", enum: ["high", "medium", "limited"] },
        hasUsableRunHistory: { type: "boolean" },
        hasPaceEvidence: { type: "boolean" },
        terrain: {
          type: "string",
          enum: ["flat", "rolling", "hilly", "notSure"],
        },
        provenance: {
          type: "object",
          properties: {
            source: { type: "string" },
            syncedAt: { type: "string" },
            dataWindow: { type: "string" },
            dataFromDate: { type: "string" },
            dataThroughDate: { type: "string" },
            activityCount: { type: "integer", minimum: 0 },
            runActivityCount: { type: "integer", minimum: 0 },
            confidence: {
              type: "string",
              enum: ["high", "medium", "limited"],
            },
          },
          required: [
            "source",
            "syncedAt",
            "dataWindow",
            "dataFromDate",
            "dataThroughDate",
            "activityCount",
            "runActivityCount",
            "confidence",
          ],
          additionalProperties: false,
        },
        trainingBase: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        endurance: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        speedMarkers: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        currentBase: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        recentState: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        experience: {
          type: "array",
          items: {
            type: "object",
            properties: {
              metric: { type: "string" },
              date: { type: "string" },
              value: { type: "number" },
              unit: { type: "string" },
            },
            required: ["metric", "date", "value", "unit"],
            additionalProperties: false,
          },
        },
        recoveryGuardrails: {
          type: "array",
          items: {
            type: "object",
            properties: {
              priority: { type: "integer", minimum: 0, maximum: 3 },
              category: { type: "string" },
              message: { type: "string" },
            },
            required: ["priority", "category", "message"],
            additionalProperties: false,
          },
        },
        raceTargets: {
          type: "array",
          items: {
            type: "object",
            properties: {
              distanceKm: { type: "number", minimum: 0 },
              primaryTimeSec: { type: "integer", minimum: 1 },
              stretchTimeSec: { type: "integer", minimum: 1 },
              confidence: {
                type: "string",
                enum: ["high", "medium", "limited"],
              },
              evidence: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    metric: { type: "string" },
                    date: { type: "string" },
                    value: { type: "number" },
                    unit: { type: "string" },
                  },
                  required: ["metric", "date", "value", "unit"],
                  additionalProperties: false,
                },
              },
            },
            required: [
              "distanceKm",
              "primaryTimeSec",
              "stretchTimeSec",
              "confidence",
              "evidence",
            ],
            additionalProperties: false,
          },
        },
        planFocus: {
          type: "object",
          properties: {
            category: { type: "string" },
            summary: { type: "string" },
          },
          required: ["category", "summary"],
          additionalProperties: false,
        },
        paceZones: {
          type: "object",
          required: [
            "recovery",
            "easy",
            "longRun",
            "steady",
            "tempo",
            "threshold",
            "racePace",
            "intervals",
            "strides",
          ],
          properties: {
            recovery: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            easy: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            longRun: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            steady: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            tempo: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            threshold: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            racePace: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            intervals: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
            strides: {
              type: "object",
              properties: {
                paceMinSecPerKm: { type: "integer", minimum: 1 },
                paceMaxSecPerKm: { type: "integer", minimum: 1 },
              },
              required: ["paceMinSecPerKm", "paceMaxSecPerKm"],
              additionalProperties: false,
            },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
  },
  required: [
    "schemaVersion",
    "id",
    "totalWeeks",
    "currentWeekNumber",
    "raceType",
    "generatedLocale",
    "sessions",
    "raceGuidance",
    "coachingBriefSnapshot",
    "planRationale",
    "evidenceTarget",
    "ambitiousTarget",
    "confidence",
    "phaseStrategy",
    "stravaCoachingProfileSnapshot",
  ],
  additionalProperties: false,
};

export const targetedSessionRepairResponseJsonSchema = {
  type: "object",
  properties: {
    schemaVersion: { type: "integer", minimum: 1 },
    sessions: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          sessionId: { type: "string" },
          repairedSession: {
            ...(trainingPlanResponseJsonSchema
              .properties as {
                sessions: { items: Record<string, unknown> };
              }).sessions.items,
            properties: {
              ...(trainingPlanResponseJsonSchema
                .properties as {
                  sessions: { items: { properties: Record<string, unknown> } };
                }).sessions.items.properties,
              workoutTarget: {
                ...(trainingPlanResponseJsonSchema
                  .properties as {
                    sessions: {
                      items: {
                        properties: { workoutTarget: Record<string, unknown> };
                      };
                    };
                  }).sessions.items.properties.workoutTarget,
                type: "object",
              },
            },
          },
        },
        required: ["sessionId", "repairedSession"],
        additionalProperties: false,
      },
    },
  },
  required: ["schemaVersion", "sessions"],
  additionalProperties: false,
};

export const targetedSessionRepairPatchResponseJsonSchema = {
  type: "object",
  properties: {
    schemaVersion: { type: "integer", minimum: 1 },
    repairs: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          sessionId: { type: "string" },
          type: { type: "string", enum: SessionTypeSchema.options },
          coachNote: { type: "string", minLength: 1 },
          distanceKm: { type: ["number", "null"] },
          durationMinutes: { type: ["integer", "null"] },
          targetZone: {
            type: ["string", "null"],
            enum: [...TargetZoneSchema.options, null],
          },
          warmUpMinutes: { type: ["integer", "null"] },
          coolDownMinutes: { type: ["integer", "null"] },
          intervalReps: { type: ["integer", "null"] },
          intervalRepDistanceMeters: { type: ["integer", "null"] },
          intervalRecoverySeconds: { type: ["integer", "null"] },
          strideReps: { type: ["integer", "null"] },
          strideSeconds: { type: ["integer", "null"] },
          strideRecoverySeconds: { type: ["integer", "null"] },
          workoutTarget: {
            ...(trainingPlanResponseJsonSchema
              .properties as {
                sessions: {
                  items: {
                    properties: { workoutTarget: Record<string, unknown> };
                  };
                };
              }).sessions.items.properties.workoutTarget,
            type: ["object", "null"],
          },
        },
        required: [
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
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["schemaVersion", "repairs"],
  additionalProperties: false,
};

export type GeneratePlanRequest = z.infer<typeof GeneratePlanRequestSchema>;
export type ProfessionalPlanInput = z.infer<typeof ProfessionalPlanInputSchema>;
export type GeneratedSession = z.infer<typeof GeneratedSessionSchema>;
export type GeneratedPlan = z.infer<typeof GeneratedPlanSchema>;
export type GeneratedPlanDraft = z.infer<typeof GeneratedPlanDraftSchema>;
