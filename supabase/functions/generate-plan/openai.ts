import OpenAI from "openai";
import {
  type GeneratedPlanDraft,
  GeneratedPlanDraftSchema,
  type GeneratedSession,
  StravaCoachingProfileInputSchema,
  type TargetedSessionRepairPatchResponse,
  targetedSessionRepairPatchResponseJsonSchema,
  TargetedSessionRepairPatchResponseSchema,
  type TargetedSessionRepairResponse,
  targetedSessionRepairResponseJsonSchema,
  TargetedSessionRepairResponseSchema,
  trainingPlanResponseJsonSchema,
} from "./schema.ts";
import type { CoachingBrief } from "./coaching-brief.ts";
import type { SessionTypePolicyViolation } from "./plan-rules.ts";

const DEFAULT_OPENAI_MODEL = "gpt-5.4-mini";
const TARGETED_SESSION_REPAIR_SCHEMA_NAME = "targeted_session_repair";
const TARGETED_SESSION_REPAIR_PATCH_SCHEMA_NAME =
  "targeted_session_repair_patch";

type SupportedLocale = "en" | "es";

type ProfileForPlan = Record<string, unknown>;
type CoachingBriefForPrompt = CoachingBrief | Record<string, unknown>;

export type StravaActivitySummaryForEvidence = {
  recorded_at?: string | null;
  activity_type?: string | null;
  sport_type?: string | null;
  distance_meters?: number | null;
  moving_time_seconds?: number | null;
  elapsed_time_seconds?: number | null;
  average_speed_mps?: number | null;
  elevation_gain_meters?: number | null;
};

export type BackendEvidencePoint = {
  metric: string;
  date: string;
  value: number;
  unit: string;
};

export type BackendEvidenceDerivation = {
  // Keep the legacy aggregate list for older callers, while the named layers
  // make the factual horizon behind each decision explicit.
  backendEvidence: BackendEvidencePoint[];
  currentBase: BackendEvidencePoint[];
  recentState: BackendEvidencePoint[];
  experience: BackendEvidencePoint[];
  hasUsableRunHistory: boolean;
  hasPaceEvidence: boolean;
  dataConfidence: "high" | "medium" | "limited";
  activityCount: number;
  runActivityCount: number;
  dataFromDate: string | null;
  dataThroughDate: string | null;
};

const SAFE_TOP_LEVEL_PROFILE_KEYS = [
  "goal",
  "schedule",
  "health",
  "strengthPreferences",
  "acceptedRaceTarget",
  "planIntensity",
  "unitPreference",
  "locale",
  "raceCourseTerrain",
  "fitnessSource",
  "fitness",
  "manualFitness",
  "stravaCoachingProfile",
  "currentWeekNumber",
] as const;

const UNSAFE_PROFILE_KEYS = [
  "activities",
  "tokens",
  "activityStreams",
  "activityNames",
  "upstreamErrorBodies",
  "upstreamError",
  "stravaError",
  "athleteSummary",
  "stravaProfile",
  "rawActivities",
  "rawActivityStreams",
] as const;

const UNSAFE_STRAVA_PROFILE_KEYS = [
  "activityNames",
  "activityStreams",
  "upstreamError",
  "upstreamErrorBodies",
  "stravaError",
  "stravaProfile",
  "tokens",
  "rawActivities",
  "rawActivityStreams",
] as const;

const SAFE_FITNESS_KEYS = [
  "fitnessSource",
  "experience",
  "weeklyVolume",
  "longestRun",
  "canCompleteGoalDistance",
  "raceDistanceBefore",
  "benchmark",
  "benchmarkTimeMs",
  "stravaCoachingProfile",
] as const;

const SAFE_MANUAL_FITNESS_KEYS = [
  "experience",
  "weeklyVolume",
  "longestRun",
  "canCompleteGoalDistance",
  "raceDistanceBefore",
  "benchmark",
  "benchmarkTimeMs",
] as const;

const SAFE_GOAL_KEYS = [
  "race",
  "hasRaceDate",
  "raceDate",
] as const;

const SAFE_ACCEPTED_RACE_TARGET_KEYS = [
  "distanceKm",
  "primaryTimeMs",
  "stretchTimeMs",
  "confidence",
  "evidence",
] as const;

const SAFE_SCHEDULE_KEYS = [
  "trainingDays",
  "longRunDay",
  "weekdayTime",
  "weekendTime",
  "preferredTimeOfDay",
  "planStartDate",
] as const;

const SAFE_COACHING_BRIEF_KEYS = [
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
] as const;

export type TargetedSessionRepairPatchPriorFailurePayload = Record<
  string,
  string
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

export function sanitizeStravaCoachingProfileForPrompt(
  raw: unknown,
): Record<string, unknown> | undefined {
  if (!isRecord(raw)) return undefined;

  const sanitizedRaw: Record<string, unknown> = { ...raw };
  for (const key of UNSAFE_STRAVA_PROFILE_KEYS) {
    delete sanitizedRaw[key];
  }

  const sanitized = StravaCoachingProfileInputSchema.safeParse(sanitizedRaw);
  return sanitized.success ? sanitized.data : undefined;
}

function sanitizeTopLevelProfileForOpenAi(
  profileData: ProfileForPlan,
): ProfileForPlan {
  const sanitized: ProfileForPlan = {};
  for (const key of SAFE_TOP_LEVEL_PROFILE_KEYS) {
    if (key in profileData) {
      sanitized[key] = profileData[key];
    }
  }

  for (const key of UNSAFE_PROFILE_KEYS) {
    delete sanitized[key];
  }

  return sanitized;
}

function sanitizeScheduleForOpenAi(value: unknown): ProfileForPlan | undefined {
  if (!isRecord(value)) return undefined;

  const sanitizedSchedule: ProfileForPlan = {};
  for (const key of SAFE_SCHEDULE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitizedSchedule[key] = value[key];
    }
  }

  const parsedPlanStartDate = parsePlanStartDate(
    sanitizedSchedule.planStartDate,
  );
  if (parsedPlanStartDate == null) {
    delete sanitizedSchedule.planStartDate;
  } else {
    sanitizedSchedule.planStartDate = parsedPlanStartDate;
  }

  return sanitizedSchedule;
}

function sanitizeFitnessForOpenAi(value: unknown): ProfileForPlan {
  if (!isRecord(value)) return {};

  const sanitizedFitness: ProfileForPlan = {};
  for (const key of SAFE_FITNESS_KEYS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitizedFitness[key] = value[key];
    }
  }

  const nestedProfile = sanitizeStravaCoachingProfileForPrompt(
    sanitizedFitness.stravaCoachingProfile,
  );
  if (nestedProfile == null) {
    delete sanitizedFitness.stravaCoachingProfile;
  } else {
    sanitizedFitness.stravaCoachingProfile = nestedProfile;
  }

  return sanitizedFitness;
}

function sanitizeManualFitnessForOpenAi(
  value: unknown,
): ProfileForPlan | undefined {
  if (!isRecord(value)) return undefined;

  const sanitizedManualFitness: ProfileForPlan = {};
  for (const key of SAFE_MANUAL_FITNESS_KEYS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitizedManualFitness[key] = value[key];
    }
  }

  return sanitizedManualFitness;
}

function sanitizeGoalForOpenAi(value: unknown): ProfileForPlan | undefined {
  if (!isRecord(value)) return undefined;

  const sanitizedGoal: ProfileForPlan = {};
  for (const key of SAFE_GOAL_KEYS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitizedGoal[key] = value[key];
    }
  }

  return sanitizedGoal;
}

function sanitizeAcceptedRaceTargetForOpenAi(
  value: unknown,
): ProfileForPlan | undefined {
  if (!isRecord(value)) return undefined;

  const sanitizedTarget: ProfileForPlan = {};
  for (const key of SAFE_ACCEPTED_RACE_TARGET_KEYS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitizedTarget[key] = value[key];
    }
  }

  return sanitizedTarget;
}

export function sanitizeProfileForOpenAi(
  profileData: ProfileForPlan,
): ProfileForPlan {
  const sanitized = sanitizeTopLevelProfileForOpenAi(profileData);

  const sanitizedGoal = sanitizeGoalForOpenAi(sanitized.goal);
  if (sanitizedGoal == null) {
    delete sanitized.goal;
  } else {
    sanitized.goal = sanitizedGoal;
  }

  const sanitizedAcceptedTarget = sanitizeAcceptedRaceTargetForOpenAi(
    sanitized.acceptedRaceTarget,
  );
  if (sanitizedAcceptedTarget == null) {
    delete sanitized.acceptedRaceTarget;
  } else {
    sanitized.acceptedRaceTarget = sanitizedAcceptedTarget;
  }

  const directProfile = sanitizeStravaCoachingProfileForPrompt(
    sanitized.stravaCoachingProfile,
  );
  if (directProfile == null) {
    delete sanitized.stravaCoachingProfile;
  } else {
    sanitized.stravaCoachingProfile = directProfile;
  }

  if (isRecord(sanitized.fitness)) {
    const sanitizedFitness = sanitizeFitnessForOpenAi(sanitized.fitness);
    sanitized.fitness = sanitizedFitness;
  }

  if (isRecord(sanitized.schedule)) {
    const sanitizedSchedule = sanitizeScheduleForOpenAi(sanitized.schedule);
    if (sanitizedSchedule == null) {
      delete sanitized.schedule;
    } else {
      sanitized.schedule = sanitizedSchedule;
    }
  }

  const sanitizedManual = sanitizeManualFitnessForOpenAi(
    profileData.manualFitness,
  );
  if (sanitizedManual == null) {
    delete sanitized.manualFitness;
  } else {
    sanitized.manualFitness = sanitizedManual;
  }

  return sanitized;
}

export function sanitizeCoachingBriefForOpenAi(
  coachingBrief: CoachingBriefForPrompt | null | undefined,
): ProfileForPlan | undefined {
  if (!isRecord(coachingBrief)) return undefined;

  const sanitized: ProfileForPlan = {};
  for (const key of SAFE_COACHING_BRIEF_KEYS) {
    if (Object.prototype.hasOwnProperty.call(coachingBrief, key)) {
      sanitized[key] = coachingBrief[key];
    }
  }
  return sanitized;
}

export function deriveBackendEvidenceFromStravaSummaries(
  rows: readonly StravaActivitySummaryForEvidence[],
  referenceDate?: Date,
): BackendEvidenceDerivation | null {
  const parsedRows = rows
    .map((row) => {
      const recordedAt = parseIsoDateMs(row.recorded_at);
      const distanceMeters = finitePositiveNumber(row.distance_meters);
      if (recordedAt == null || distanceMeters == null) return null;
      return {
        recordedAt,
        date: new Date(recordedAt).toISOString().slice(0, 10),
        activityType: row.activity_type,
        sportType: row.sport_type,
        distanceKm: distanceMeters / 1000,
        hasPace: finitePositiveNumber(row.average_speed_mps) != null,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row != null);

  if (parsedRows.length === 0) return null;

  // Callers that are making a live plan pass their request start date. The
  // data-derived fallback keeps standalone derivation deterministic instead
  // of allowing the wall clock to change identical evidence input.
  const effectiveReferenceDate = referenceDate ??
    new Date(Math.max(...parsedRows.map((row) => row.recordedAt)));
  const referenceStartMs = utcDayStartMs(effectiveReferenceDate);
  if (referenceStartMs == null) return null;
  const referenceDayEndMs = referenceStartMs + DAY_MS - 1;
  const historyStartMs = referenceStartMs - 365 * DAY_MS;
  const rowsInHistory = parsedRows
    .filter((row) =>
      row.recordedAt >= historyStartMs && row.recordedAt <= referenceDayEndMs
    )
    .sort((a, b) => b.recordedAt - a.recordedAt);

  if (rowsInHistory.length === 0) return null;

  const runRows = rowsInHistory.filter((row) =>
    isRunActivityType(row.sportType) || isRunActivityType(row.activityType)
  );
  if (runRows.length === 0) return null;

  const dataThroughMs = runRows[0].recordedAt;
  const dataFromMs = runRows[runRows.length - 1].recordedAt;
  const recentVolumeWindowStart = referenceStartMs - 27 * DAY_MS;
  const recentLongRunWindowStart = referenceStartMs - 55 * DAY_MS;
  const legacyVolumeRows = runRows.filter((row) =>
    row.recordedAt >= recentVolumeWindowStart
  );
  const legacyLongRunRows = runRows.filter((row) =>
    row.recordedAt >= recentLongRunWindowStart
  );
  const volumeDistanceKm = legacyVolumeRows.reduce(
    (sum, row) => sum + row.distanceKm,
    0,
  );
  const longestRecentRunKm = legacyLongRunRows.length === 0
    ? 0
    : Math.max(...legacyLongRunRows.map((row) => row.distanceKm));
  const weeklyVolumeKm = round1(volumeDistanceKm / 4);
  const runsPerWeek = round1(legacyVolumeRows.length / 4);
  const recentLongRunKm = round1(longestRecentRunKm);
  const dataThroughDate = new Date(dataThroughMs).toISOString().slice(0, 10);
  const dataFromDate = new Date(dataFromMs).toISOString().slice(0, 10);
  const dataConfidence = legacyVolumeRows.length >= 8 && weeklyVolumeKm > 0 &&
      recentLongRunKm > 0
    ? "high"
    : legacyVolumeRows.length >= 3
    ? "medium"
    : "limited";

  const currentBase = buildCurrentBaseEvidence(runRows, referenceStartMs);
  const recentState = buildRecentStateEvidence(
    runRows,
    currentBase,
    referenceStartMs,
  );
  const experience = buildExperienceEvidence(runRows);

  return {
    backendEvidence: [
      {
        metric: "training_base_weekly_km",
        date: dataThroughDate,
        value: weeklyVolumeKm,
        unit: "km/week",
      },
      {
        metric: "training_base_runs_per_week",
        date: dataThroughDate,
        value: runsPerWeek,
        unit: "runs/week",
      },
      {
        metric: "endurance_long_run_km",
        date: dataThroughDate,
        value: recentLongRunKm,
        unit: "km",
      },
      ...currentBase,
      ...recentState,
      ...experience,
    ],
    currentBase,
    recentState,
    experience,
    hasUsableRunHistory: true,
    hasPaceEvidence: runRows.some((row) => row.hasPace),
    dataConfidence,
    activityCount: rowsInHistory.length,
    runActivityCount: runRows.length,
    dataFromDate,
    dataThroughDate,
  };
}

/**
 * Combine durable, server-derived Strava facts with the persisted mobile
 * profile. Manual fields deliberately remain outside this object so callers
 * can keep a usable Strava account authoritative end-to-end.
 */
export function mergeDerivedStravaEvidenceProfile(
  existing: unknown,
  derived: BackendEvidenceDerivation,
): Record<string, unknown> {
  const prior = isRecord(existing) ? existing : {};
  return {
    ...prior,
    dataConfidence: derived.dataConfidence,
    hasUsableRunHistory: derived.hasUsableRunHistory,
    currentBase: derived.currentBase,
    recentState: derived.recentState,
    experience: derived.experience,
    hasPaceEvidence: derived.hasPaceEvidence,
  };
}

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function resolveOpenAiModel(modelFromEnv: string | undefined): string {
  if (modelFromEnv == null) {
    return DEFAULT_OPENAI_MODEL;
  }

  const normalizedModel = modelFromEnv.trim();
  if (normalizedModel.length === 0) {
    throw new Error(
      "OPENAI_MODEL is set but empty. Provide a valid model name or unset OPENAI_MODEL to use the default model.",
    );
  }
  if (/\s/u.test(normalizedModel)) {
    throw new Error(
      `OPENAI_MODEL is invalid: "${normalizedModel}". Model names must not contain whitespace.`,
    );
  }

  return normalizedModel;
}

function coachLanguageInstruction(locale: SupportedLocale): string {
  return locale === "es"
    ? "AI-written coaching text in Spanish, including coachNote and race guidance fields."
    : "AI-written coaching text in English, including coachNote and race guidance fields.";
}

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parsePlanStartDate(value: unknown): string | undefined {
  if (typeof value !== "string" || !DATE_ONLY_REGEX.test(value)) {
    return undefined;
  }

  const [year, month, day] = value
    .split("-")
    .map((part) => Number.parseInt(part, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return undefined;
  }

  return value;
}

function parseIsoDateMs(value: unknown): number | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

type EvidenceRun = {
  recordedAt: number;
  date: string;
  activityType?: string | null;
  sportType?: string | null;
  distanceKm: number;
  hasPace: boolean;
};

function utcDayStartMs(value: Date): number | null {
  const ms = value.getTime();
  if (!Number.isFinite(ms)) return null;
  return Date.UTC(
    value.getUTCFullYear(),
    value.getUTCMonth(),
    value.getUTCDate(),
  );
}

function utcMondayStartMs(dayStartMs: number): number {
  const date = new Date(dayStartMs);
  const day = date.getUTCDay();
  const offset = day === 0 ? 6 : day - 1;
  return dayStartMs - offset * DAY_MS;
}

function dateOnlyFromMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function evidenceValue(
  points: readonly BackendEvidencePoint[],
  metric: string,
): number | null {
  return points.find((point) => point.metric === metric)?.value ?? null;
}

function buildCurrentBaseEvidence(
  runs: readonly EvidenceRun[],
  referenceStartMs: number,
): BackendEvidencePoint[] {
  const currentWeekStartMs = utcMondayStartMs(referenceStartMs);
  const weeklyVolumes: number[] = [];
  const weeklyRunCounts: number[] = [];
  const weeklyLongRuns: number[] = [];

  for (let index = 1; index <= 6; index += 1) {
    const weekStartMs = currentWeekStartMs - index * 7 * DAY_MS;
    const weekEndMs = weekStartMs + 7 * DAY_MS;
    const weekRuns = runs.filter((run) =>
      run.recordedAt >= weekStartMs && run.recordedAt < weekEndMs
    );
    weeklyVolumes.push(weekRuns.reduce((sum, run) => sum + run.distanceKm, 0));
    weeklyRunCounts.push(weekRuns.length);
    weeklyLongRuns.push(
      weekRuns.length === 0
        ? 0
        : Math.max(...weekRuns.map((run) => run.distanceKm)),
    );
  }

  const evidenceDate = dateOnlyFromMs(currentWeekStartMs - DAY_MS);
  return [
    {
      metric: "current_base_median_weekly_km",
      date: evidenceDate,
      value: round1(median(weeklyVolumes)),
      unit: "km_per_week",
    },
    {
      metric: "current_base_median_runs_per_week",
      date: evidenceDate,
      value: round1(median(weeklyRunCounts)),
      unit: "runs_per_week",
    },
    {
      metric: "current_base_typical_long_run_km",
      date: evidenceDate,
      value: round1(median(weeklyLongRuns)),
      unit: "km",
    },
  ];
}

function buildRecentStateEvidence(
  runs: readonly EvidenceRun[],
  currentBase: readonly BackendEvidencePoint[],
  referenceStartMs: number,
): BackendEvidencePoint[] {
  const latestRun = runs[0];
  const last14DaysStartMs = referenceStartMs - 13 * DAY_MS;
  const last7DaysStartMs = referenceStartMs - 6 * DAY_MS;
  const last14DaysRuns = runs.filter((run) =>
    run.recordedAt >= last14DaysStartMs
  );
  const volumeLast7DaysKm = runs
    .filter((run) => run.recordedAt >= last7DaysStartMs)
    .reduce((sum, run) => sum + run.distanceKm, 0);
  const baseVolumeKm = evidenceValue(
    currentBase,
    "current_base_median_weekly_km",
  );
  const daysSinceLastRun = Math.max(
    0,
    Math.floor(
      (referenceStartMs - utcDayStartMs(new Date(latestRun.recordedAt))!) /
        DAY_MS,
    ),
  );
  const pointDate = dateOnlyFromMs(referenceStartMs);

  return [
    {
      metric: "recent_state_most_recent_run_km",
      date: latestRun.date,
      value: round1(latestRun.distanceKm),
      unit: "km",
    },
    {
      metric: "recent_state_days_since_last_run",
      date: pointDate,
      value: daysSinceLastRun,
      unit: "days",
    },
    {
      metric: "recent_state_runs_last_14_days",
      date: pointDate,
      value: last14DaysRuns.length,
      unit: "runs",
    },
    {
      metric: "recent_state_volume_last_7_days_km",
      date: pointDate,
      value: round1(volumeLast7DaysKm),
      unit: "km",
    },
    ...(baseVolumeKm != null && baseVolumeKm > 0
      ? [{
        metric: "recent_state_volume_to_base_ratio",
        date: pointDate,
        value: round1(volumeLast7DaysKm / baseVolumeKm),
        unit: "ratio",
      }]
      : []),
  ];
}

function buildExperienceEvidence(
  runs: readonly EvidenceRun[],
): BackendEvidencePoint[] {
  const activeWeeks = new Set(
    runs.map((run) =>
      utcMondayStartMs(utcDayStartMs(new Date(run.recordedAt))!)
    ),
  );
  const latestRun = runs[0];
  return [
    {
      metric: "experience_run_count",
      date: latestRun.date,
      value: runs.length,
      unit: "runs",
    },
    {
      metric: "experience_active_weeks",
      date: latestRun.date,
      value: activeWeeks.size,
      unit: "weeks",
    },
    {
      metric: "experience_historic_long_run_ceiling_km",
      date: latestRun.date,
      value: round1(Math.max(...runs.map((run) => run.distanceKm))),
      unit: "km",
    },
  ];
}

function finitePositiveNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function isRunActivityType(value: unknown): boolean {
  return typeof value === "string" && /run/i.test(value);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function weekStartMondayForDateOnly(dateOnly: string): string | undefined {
  if (typeof dateOnly !== "string" || !DATE_ONLY_REGEX.test(dateOnly)) {
    return undefined;
  }

  const [year, month, day] = dateOnly
    .split("-")
    .map((part) => Number.parseInt(part, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);

  const isoMonth = String(date.getUTCMonth() + 1).padStart(2, "0");
  const isoDay = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${isoMonth}-${isoDay}`;
}

function planStartDateFromProfile(
  profileData: ProfileForPlan,
): string | undefined {
  const schedule =
    typeof profileData.schedule === "object" && profileData.schedule != null
      ? profileData.schedule as Record<string, unknown>
      : undefined;
  return parsePlanStartDate(schedule?.planStartDate);
}

function planStartDateGuidance(profileData: ProfileForPlan): string {
  const planStartDate = planStartDateFromProfile(profileData);
  if (planStartDate == null) {
    return "";
  }

  const weekOneMonday = weekStartMondayForDateOnly(planStartDate) ??
    planStartDate;

  return `If provided, use planStartDate (${planStartDate}) as the first allowed session date. No sessions may be scheduled before ${planStartDate}. Week 1 starts on Monday ${weekOneMonday} (the Monday-Sunday containing planStartDate), and week numbering should use that Monday as the fixed week-1 anchor.`;
}

function buildPrompt(
  profileData: ProfileForPlan,
  locale: SupportedLocale,
  coachingBrief?: CoachingBriefForPrompt | null,
): string {
  const goal = typeof profileData.goal === "object" && profileData.goal != null
    ? profileData.goal as Record<string, unknown>
    : {};
  const hasRaceDate = typeof goal.raceDate === "string" &&
    goal.raceDate.length > 0;

  const raceDateGuidance = hasRaceDate
    ? "The provided goal race date is a planning anchor only: keep all sessions on or before that date, and do not generate a dedicated race-day session."
    : "This runner has no fixed race date; build toward a final goal-oriented week without adding a fake goal-day session.";

  const briefInstruction = coachingBrief == null
    ? "No backend coaching brief was supplied; use the sanitized runner profile conservatively."
    : "The backend coaching brief is the source of truth. Fill a plan within that brief rather than creating generic plan constraints. Use the brief for readiness, plan length, current volume anchor, max weekly volume, long-run ceiling, taper shape, target handling, phase strategy, and workout emphasis.";

  return `You are an expert running coach. Generate a personalized training plan by filling the backend coaching brief provided.

This app is phone-first. Use effort-based guidance, duration, distance, and mobile-readable coaching cues. Avoid heart-rate zones, power, and watch-only metrics.

${briefInstruction}

Apply profile constraints directly from the input object fields only when they do not conflict with the backend coaching brief. If stravaCoachingProfile.hasUsableRunHistory is true, its factual current-base, recent-state, and experience layers are authoritative; never replace them with manual fitness buckets. If usable Strava history is absent, use self-reported fields as supporting evidence.
When stravaCoachingProfile.hasPaceEvidence is false, keep the plan Strava-led but write effort-first, duration-aware workout cues instead of treating precise pace targets as measured facts.

Critical brief requirements:
- Return totalWeeks exactly equal to coachingBrief.planLengthWeeks when a coaching brief is provided.
- Week 1 should stay near the brief's factual currentVolumeKmPerWeek anchor when one is provided; do not drop a trained runner to a beginner week.
- Never exceed coachingBrief.maxWeeklyVolumeKm in any week.
- Never exceed coachingBrief.longRunCeilingKm for a longRun.
- Follow coachingBrief.phaseStrategy and taper; final taper weeks should use taperRace phase.
- If coachingBrief.ambitiousTarget.supported is false, do not let that ambitious target drive workoutTarget, racePace sessions, or race-pace language. Use evidenceTarget or effort guidance instead.

IMPORTANT: Do not create strength, mobility, support, raceDay, or dedicated goal-race sessions. The goal race is guidance-only in raceGuidance; the backend will add one info-only Race Day item after validation.
${raceDateGuidance}

${planStartDateGuidance(profileData)}

Pace workoutTarget and zone pace values must be numeric seconds-per-kilometre integers (e.g., 360, not strings like "6:00/km"). For effort-first workoutTarget entries, set both pace values to null.

${coachLanguageInstruction(locale)}

Return one complete training plan object matching the JSON schema exactly. Include:
- sessions (run and rest sessions only).
- raceGuidance with race day execution guidance.
- stravaCoachingProfileSnapshot as a curated Strava coaching summary, including hasUsableRunHistory, hasPaceEvidence, currentBase, recentState, and experience.
- coachingBriefSnapshot copied from the backend coaching brief when provided.
- planRationale, evidenceTarget, ambitiousTarget, confidence, and phaseStrategy aligned to the backend coaching brief.
- generatedLocale exactly in ${locale}.
- schemaVersion and currentWeekNumber fields.

Use existing session fields to stay deterministic with legacy pipeline transforms.
`;
}

function expectedWeeksInstruction(expectedTotalWeeks: number | null): string {
  if (expectedTotalWeeks == null) return "";
  return `Return totalWeeks=${expectedTotalWeeks}, and cover weekNumber values from 1 through ${expectedTotalWeeks}.`;
}

function buildTargetedRepairPrompt(
  totalWeeks: number,
  locale: SupportedLocale,
): string {
  return `You are an expert running coach and plan editor. Perform a targeted repair pass, not a full regeneration.

Use only the provided runner context and violation data for each requested session.

This app is phone-first. Use effort-based guidance, duration, distance, and mobile-readable coaching cues.

Strict repair requirements:
- totalWeeks is ${totalWeeks}. Use these values to keep session identifiers and phase context consistent with the current plan.
- Repair only the sessions explicitly listed in "Sessions needing repair".
- Preserve each repaired session's id, date, and weekNumber exactly.
- Return full repairedSession objects with all required session fields.
- Align session type, coachNote, and workoutTarget with the policy recommendation.
- Do not add, remove, or alter sessions that are not in the repair list.
- Avoid generic system-explaining copy in coachNote. Use concise, session-specific guidance instead.

${coachLanguageInstruction(locale)}

Return one complete JSON object matching the strict JSON schema exactly.`;
}

function phaseGoalLanguage(
  phase: string,
  coachingBrief: CoachingBriefForPrompt | null,
): string {
  const phaseStrategyCandidate = isRecord(coachingBrief)
    ? coachingBrief.phaseStrategy
    : undefined;
  if (!Array.isArray(phaseStrategyCandidate)) {
    return `For ${phase}, choose the coaching emphasis most aligned with current readiness and phase progression.`;
  }

  const matchedPhase = phaseStrategyCandidate.find((item) => {
    if (!isRecord(item)) return false;
    return item.phase === phase && typeof item.focus === "string";
  }) as { focus?: unknown } | undefined;
  if (matchedPhase == null) {
    return `For ${phase}, choose the coaching emphasis most aligned with current readiness and phase progression.`;
  }

  return String(matchedPhase.focus);
}

function buildTargetedRepairPayloadContext(
  coachingBrief: CoachingBriefForPrompt | null,
): string {
  if (coachingBrief == null) {
    return "No coachingBrief was provided for this repair pass.";
  }
  const briefRecord = isRecord(coachingBrief) ? coachingBrief : null;
  if (briefRecord == null) {
    return "No coachingBrief was provided for this repair pass.";
  }

  const raceType = briefRecord.raceType ?? "unknown";
  const readiness = briefRecord.readinessLevel;
  const confidence = briefRecord.confidence;

  return `Race/readiness context: raceType=${raceType}, readiness=${readiness}, confidence=${confidence}, currentVolumeKmPerWeek=${briefRecord.currentVolumeKmPerWeek}, maxWeeklyVolumeKm=${briefRecord.maxWeeklyVolumeKm}, longRunCeilingKm=${briefRecord.longRunCeilingKm}, currentRunsPerWeek=${briefRecord.currentRunsPerWeek}, recentLongRunKm=${briefRecord.recentLongRunKm}`;
}

function buildTargetedRepairPatchPrompt(
  totalWeeks: number,
  locale: SupportedLocale,
): string {
  return `You are an expert running coach and plan editor. Perform a phase-aware targeted repair PATCH pass, not a full plan regeneration.

This app is phone-first. Use effort-based guidance, duration, distance, and mobile-readable coaching cues.

Critical repair constraints:
- totalWeeks is ${totalWeeks}. Preserve session ids, date, and weekNumber exactly in all repaired sessions.
- Repair only the sessions explicitly listed in "Sessions needing repair" and return changes as targeted PATCH objects.
- Return one complete JSON object matching the strict JSON schema exactly.
- Do not regenerate or reorder other sessions.
- For each repaired session, set the type to one of that item's allowedTypes.
- Prefer recommendedType for type; only choose another allowedType when there is a coaching-specific reason.
- Do not describe backend enforcement or say that edits were made to satisfy a policy.
- Explicitly avoid generic phraseology such as "Adjusted to match phase-appropriate training" or "phase-appropriate training" in coach notes.

${coachLanguageInstruction(locale)}

Output schema must include a \"repairs\" array where each item is scoped to one session.`;
}

function buildTargetedRepairPatchViolationPayload(
  violations: readonly SessionTypePolicyViolation[],
  sessionsNeedingRepair: readonly GeneratedSession[],
  priorFailureReasons: TargetedSessionRepairPatchPriorFailurePayload = {},
  coachingBrief: CoachingBriefForPrompt | null = null,
): Array<
  {
    sessionId: string;
    date: string;
    weekNumber: number;
    phase: string;
    phaseGoalLanguage: string;
    raceReadinessContext: string;
    currentType: string;
    allowedTypes: string[];
    recommendedType: string;
    originalSession: GeneratedSession;
    priorFailureReason?: string;
    reason: string;
  }
> {
  const sessionsById = new Map(
    sessionsNeedingRepair.map((session) => [session.id, session]),
  );

  return violations.map((violation) => {
    const originalSession = sessionsById.get(violation.sessionId);
    if (originalSession == null) {
      throw new Error(
        `Missing original session for targeted repair patch: ${violation.sessionId}`,
      );
    }

    return {
      sessionId: violation.sessionId,
      date: violation.date,
      weekNumber: violation.weekNumber,
      phase: violation.phase,
      phaseGoalLanguage: phaseGoalLanguage(violation.phase, coachingBrief),
      raceReadinessContext: buildTargetedRepairPayloadContext(coachingBrief),
      currentType: violation.currentType,
      allowedTypes: violation.allowedTypes,
      recommendedType: violation.recommendedType,
      originalSession,
      reason: violation.reason,
      priorFailureReason: priorFailureReasons[violation.sessionId],
    };
  });
}

function buildTargetedRepairViolationPayload(
  violations: readonly SessionTypePolicyViolation[],
): Array<
  Pick<
    SessionTypePolicyViolation,
    | "sessionId"
    | "weekNumber"
    | "date"
    | "currentType"
    | "recommendedType"
    | "reason"
    | "phase"
    | "allowedTypes"
  >
> {
  return violations.map((violation) => ({
    sessionId: violation.sessionId,
    weekNumber: violation.weekNumber,
    date: violation.date,
    currentType: violation.currentType,
    recommendedType: violation.recommendedType,
    reason: violation.reason,
    phase: violation.phase,
    allowedTypes: violation.allowedTypes,
  }));
}

export function buildTargetedSessionRepairMessages(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
): Array<{ role: "system" | "user" | "assistant"; content: string }> {
  const sanitizedProfile = sanitizeProfileForOpenAi(profileData);
  const sanitizedBrief = sanitizeCoachingBriefForOpenAi(coachingBrief);

  const systemPrompt = buildTargetedRepairPrompt(totalWeeks, locale);
  const briefPayload = sanitizedBrief == null
    ? "Backend coaching brief: null"
    : `Backend coaching brief:\n${JSON.stringify(sanitizedBrief, null, 2)}`;

  const userPrompt =
    `${briefPayload}\n\nProfile context:\n${
      JSON.stringify(sanitizedProfile, null, 2)
    }\n\n` +
    `totalWeeks:\n${totalWeeks}\n\n` +
    `Sessions needing repair:\n${
      JSON.stringify(sessionsNeedingRepair, null, 2)
    }\n\n` +
    `Policy violations:\n${
      JSON.stringify(buildTargetedRepairViolationPayload(violations), null, 2)
    }`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

export function buildTargetedSessionRepairPatchMessages(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
  priorFailureReasons: TargetedSessionRepairPatchPriorFailurePayload = {},
): Array<{ role: "system" | "user" | "assistant"; content: string }> {
  const sanitizedProfile = sanitizeProfileForOpenAi(profileData);
  const sanitizedBrief = sanitizeCoachingBriefForOpenAi(coachingBrief);
  const systemPrompt = buildTargetedRepairPatchPrompt(totalWeeks, locale);
  const briefPayload = sanitizedBrief == null
    ? "Backend coaching brief: null"
    : `Backend coaching brief:\n${JSON.stringify(sanitizedBrief, null, 2)}`;
  const repairPayload = buildTargetedRepairPatchViolationPayload(
    violations,
    sessionsNeedingRepair,
    priorFailureReasons,
    sanitizedBrief,
  );

  const userPrompt =
    `${briefPayload}\n\nProfile context:\n${
      JSON.stringify(sanitizedProfile, null, 2)
    }\n\n` +
    `totalWeeks:\n${totalWeeks}\n\n` +
    `Sessions needing repair:\n${
      JSON.stringify(sessionsNeedingRepair, null, 2)
    }\n\n` +
    `Session repairs to apply:\n${JSON.stringify(repairPayload, null, 2)}`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

export function parseTargetedSessionRepairContent(
  content: string | null | undefined,
): TargetedSessionRepairResponse {
  if (!content) {
    throw new Error("OpenAI returned no content");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch (error) {
    throw new Error(
      `Failed to parse OpenAI repair response JSON: ${String(error)}`,
    );
  }

  return TargetedSessionRepairResponseSchema.parse(raw);
}

export function parseTargetedSessionRepairPatchContent(
  content: string | null | undefined,
): TargetedSessionRepairPatchResponse {
  if (!content) {
    throw new Error("OpenAI returned no content");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch (error) {
    throw new Error(
      `Failed to parse OpenAI repair patch response JSON: ${String(error)}`,
    );
  }

  return TargetedSessionRepairPatchResponseSchema.parse(raw);
}

export function buildTargetedSessionRepairCompletionOptions(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
  model: string | null = null,
) {
  const openAiModel = model ??
    resolveOpenAiModel(Deno.env.get("OPENAI_MODEL") ?? undefined);
  const messages = buildTargetedSessionRepairMessages(
    profileData,
    totalWeeks,
    sessionsNeedingRepair,
    violations,
    locale,
    coachingBrief,
  );

  return {
    model: openAiModel,
    messages,
    response_format: {
      type: "json_schema" as const,
      json_schema: {
        name: TARGETED_SESSION_REPAIR_SCHEMA_NAME,
        strict: true,
        schema: targetedSessionRepairResponseJsonSchema,
      },
    },
  };
}

export function buildTargetedSessionRepairPatchCompletionOptions(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
  priorFailureReasons: TargetedSessionRepairPatchPriorFailurePayload = {},
  model: string | null = null,
) {
  const openAiModel = model ??
    resolveOpenAiModel(Deno.env.get("OPENAI_MODEL") ?? undefined);
  const messages = buildTargetedSessionRepairPatchMessages(
    profileData,
    totalWeeks,
    sessionsNeedingRepair,
    violations,
    locale,
    coachingBrief,
    priorFailureReasons,
  );

  return {
    model: openAiModel,
    messages,
    response_format: {
      type: "json_schema" as const,
      json_schema: {
        name: TARGETED_SESSION_REPAIR_PATCH_SCHEMA_NAME,
        strict: true,
        schema: targetedSessionRepairPatchResponseJsonSchema,
      },
    },
  };
}

export async function repairTargetedSessionsWithOpenAi(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
  model: string | null = null,
): Promise<TargetedSessionRepairResponse> {
  const client = new OpenAI({ apiKey: requireEnv("OPENAI_API_KEY") });
  const requestOptions = buildTargetedSessionRepairCompletionOptions(
    profileData,
    totalWeeks,
    sessionsNeedingRepair,
    violations,
    locale,
    coachingBrief,
    model,
  );

  const completion = await client.chat.completions.create(requestOptions);

  const content = completion.choices[0]?.message?.content;
  return parseTargetedSessionRepairContent(content);
}

export async function repairTargetedSessionPatchesWithOpenAi(
  profileData: ProfileForPlan,
  totalWeeks: number,
  sessionsNeedingRepair: readonly GeneratedSession[],
  violations: readonly SessionTypePolicyViolation[],
  locale: SupportedLocale = "en",
  coachingBrief: CoachingBriefForPrompt | null = null,
  priorFailureReasons: TargetedSessionRepairPatchPriorFailurePayload = {},
  model: string | null = null,
): Promise<TargetedSessionRepairPatchResponse> {
  const client = new OpenAI({ apiKey: requireEnv("OPENAI_API_KEY") });
  const requestOptions = buildTargetedSessionRepairPatchCompletionOptions(
    profileData,
    totalWeeks,
    sessionsNeedingRepair,
    violations,
    locale,
    coachingBrief,
    priorFailureReasons,
    model,
  );

  const completion = await client.chat.completions.create(requestOptions);
  const content = completion.choices[0]?.message?.content;
  return parseTargetedSessionRepairPatchContent(content);
}

export function buildGeneratePlanMessages(
  profileData: ProfileForPlan,
  locale: SupportedLocale,
  expectedTotalWeeks: number | null = null,
  coachingBrief: CoachingBriefForPrompt | null = null,
): Array<{ role: "system" | "user" | "assistant"; content: string }> {
  const sanitizedProfile = sanitizeProfileForOpenAi(profileData);
  const sanitizedBrief = sanitizeCoachingBriefForOpenAi(coachingBrief);
  const systemPrompt = `${
    buildPrompt(sanitizedProfile, locale, sanitizedBrief)
  } ${expectedWeeksInstruction(expectedTotalWeeks)}`.trim();
  const briefPayload = sanitizedBrief == null
    ? "Backend coaching brief: null"
    : `Backend coaching brief:\n${JSON.stringify(sanitizedBrief, null, 2)}`;
  const userPrompt = `${briefPayload}\n\nRunner profile:\n${
    JSON.stringify(sanitizedProfile, null, 2)
  }`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

export function parseGeneratedPlanDraftContent(
  content: string | null | undefined,
): GeneratedPlanDraft {
  if (!content) {
    throw new Error("OpenAI returned no content");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to parse OpenAI response JSON: ${String(error)}`);
  }

  return GeneratedPlanDraftSchema.parse(raw);
}

/**
 * Backward-compatible parser name for callers that consume an LLM plan draft.
 * Final plans must be parsed with GeneratedPlanSchema after deterministic pace
 * zones have been added.
 */
export function parseGeneratedPlanContent(
  content: string | null | undefined,
): GeneratedPlanDraft {
  return parseGeneratedPlanDraftContent(content);
}

export async function generatePlanFromProfile(
  profileData: ProfileForPlan,
  locale: SupportedLocale = "en",
  expectedTotalWeeks: number | null = null,
  coachingBrief: CoachingBriefForPrompt | null = null,
): Promise<GeneratedPlanDraft> {
  const client = new OpenAI({ apiKey: requireEnv("OPENAI_API_KEY") });
  const model = resolveOpenAiModel(Deno.env.get("OPENAI_MODEL") ?? undefined);
  const messages = buildGeneratePlanMessages(
    profileData,
    locale,
    expectedTotalWeeks,
    coachingBrief,
  );

  const completion = await client.chat.completions.create({
    model,
    messages,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "training_plan",
        strict: true,
        schema: trainingPlanResponseJsonSchema,
      },
    },
  });

  const content = completion.choices[0]?.message?.content;
  return parseGeneratedPlanDraftContent(content);
}

export {
  targetedSessionRepairPatchResponseJsonSchema,
  targetedSessionRepairResponseJsonSchema,
  trainingPlanResponseJsonSchema,
};
