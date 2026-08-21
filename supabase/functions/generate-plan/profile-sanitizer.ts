import {
  ProfessionalPlanInputSchema,
  StravaCoachingProfileInputSchema,
} from "./schema.ts";
import type { CoachingBrief } from "./coaching-brief.ts";

export type ProfileForPlan = Record<string, unknown>;
export type CoachingBriefForPrompt = CoachingBrief | Record<string, unknown>;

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

const SAFE_HEALTH_KEYS = [
  "painLevel",
  "injuryHistory",
  "hasHealthConditions",
] as const;

const SAFE_STRENGTH_PREFERENCES_KEYS = [
  "lifts",
  "weeklyFrequency",
  "categories",
  "preferredDays",
  "sameDayOrder",
] as const;

const SAFE_EVIDENCE_POINT_KEYS = [
  "metric",
  "date",
  "value",
  "unit",
] as const;

const NESTED_PROFILE_VALIDATION_BASE = {
  goal: { race: "race_5k", hasRaceDate: false },
  fitnessSource: "manual",
  manualFitness: { experience: "experience_brand_new" },
  acceptedRaceTarget: { distanceKm: 5, primaryTimeMs: 1 },
  schedule: {
    trainingDays: 1,
    longRunDay: "day_mon",
    weekdayTime: "time_20_min",
    weekendTime: "time_20_min",
  },
  health: {
    painLevel: "pain_no",
    injuryHistory: "injury_no",
    hasHealthConditions: "no",
  },
  strengthPreferences: {
    lifts: false,
    categories: [],
    preferredDays: [],
  },
  planIntensity: "balanced",
  locale: "en",
} as const;

const SAFE_SCHEDULE_KEYS = [
  "trainingDays",
  "longRunDay",
  "weekdayTime",
  "weekendTime",
  "runningDays",
  "clubRuns",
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
  "trainingIntent",
  "feasibility",
  "weeklyRunDays",
  "taper",
  "workoutEmphasis",
  "evidenceTarget",
  "ambitiousTarget",
  "constraints",
  "rationale",
] as const;

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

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

  const sanitizedClubRuns = sanitizeClubRunsForSchedule(
    sanitizedSchedule.clubRuns,
  );
  if (sanitizedClubRuns == null) {
    delete sanitizedSchedule.clubRuns;
  } else {
    sanitizedSchedule.clubRuns = sanitizedClubRuns;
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

function sanitizeClubRunsForSchedule(value: unknown): unknown[] | undefined {
  if (!Array.isArray(value)) return undefined;

  // ScheduleProfileSchema is intentionally private to the request contract.
  // Validate the canonical club-run field through that exact strict contract so
  // this sanitizer cannot become a passthrough for arbitrary nested blobs.
  const parsedProfile = parseNestedProfileValue({
    schedule: {
      ...NESTED_PROFILE_VALIDATION_BASE.schedule,
      clubRuns: value,
    },
  });
  return parsedProfile.success
    ? parsedProfile.data.schedule.clubRuns
    : undefined;
}

function sanitizeHealthForOpenAi(value: unknown): ProfileForPlan | undefined {
  const sanitizedHealth = copySafeRecordFields(value, SAFE_HEALTH_KEYS);
  if (sanitizedHealth == null) return undefined;

  const parsedProfile = parseNestedProfileValue({
    health: {
      ...NESTED_PROFILE_VALIDATION_BASE.health,
      ...sanitizedHealth,
    },
  });
  return parsedProfile.success ? sanitizedHealth : undefined;
}

function sanitizeStrengthPreferencesForOpenAi(
  value: unknown,
): ProfileForPlan | undefined {
  const sanitizedStrengthPreferences = copySafeRecordFields(
    value,
    SAFE_STRENGTH_PREFERENCES_KEYS,
  );
  if (sanitizedStrengthPreferences == null) return undefined;

  const parsedProfile = parseNestedProfileValue({
    strengthPreferences: {
      ...NESTED_PROFILE_VALIDATION_BASE.strengthPreferences,
      ...sanitizedStrengthPreferences,
    },
  });
  return parsedProfile.success ? sanitizedStrengthPreferences : undefined;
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

  const sanitizedEvidence = sanitizeAcceptedRaceTargetEvidenceForOpenAi(
    sanitizedTarget.evidence,
  );
  if (sanitizedEvidence == null) {
    delete sanitizedTarget.evidence;
  } else {
    sanitizedTarget.evidence = sanitizedEvidence;
  }

  return sanitizedTarget;
}

function sanitizeAcceptedRaceTargetEvidenceForOpenAi(
  value: unknown,
): unknown[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const sanitizedEvidence: ProfileForPlan[] = [];
  for (const point of value) {
    const sanitizedPoint = copySafeRecordFields(
      point,
      SAFE_EVIDENCE_POINT_KEYS,
    );
    if (sanitizedPoint == null) return undefined;
    sanitizedEvidence.push(sanitizedPoint);
  }

  // Evidence points are strict schema objects. Unknown point fields are
  // allowlisted away above; malformed canonical values reject the whole list
  // rather than passing untrusted nested data downstream.
  const parsedProfile = parseNestedProfileValue({
    acceptedRaceTarget: {
      ...NESTED_PROFILE_VALIDATION_BASE.acceptedRaceTarget,
      evidence: sanitizedEvidence,
    },
  });
  return parsedProfile.success
    ? parsedProfile.data.acceptedRaceTarget.evidence
    : undefined;
}

function copySafeRecordFields(
  value: unknown,
  keys: readonly string[],
): ProfileForPlan | undefined {
  if (!isRecord(value)) return undefined;

  const sanitized: ProfileForPlan = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      sanitized[key] = value[key];
    }
  }
  return sanitized;
}

function parseNestedProfileValue(overrides: ProfileForPlan) {
  return ProfessionalPlanInputSchema.safeParse({
    ...NESTED_PROFILE_VALIDATION_BASE,
    ...overrides,
  });
}

/**
 * Legacy export retained for callers that originally used this before an
 * OpenAI request. It now lives in an OpenAI-free module and is also suitable
 * for deterministic plan-building inputs.
 */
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

  const sanitizedHealth = sanitizeHealthForOpenAi(sanitized.health);
  if (sanitizedHealth == null) {
    delete sanitized.health;
  } else {
    sanitized.health = sanitizedHealth;
  }

  const sanitizedStrengthPreferences = sanitizeStrengthPreferencesForOpenAi(
    sanitized.strengthPreferences,
  );
  if (sanitizedStrengthPreferences == null) {
    delete sanitized.strengthPreferences;
  } else {
    sanitized.strengthPreferences = sanitizedStrengthPreferences;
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
