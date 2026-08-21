import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  type GeneratePlanRequest,
  GeneratePlanRequestSchema,
} from "./schema.ts";
import {
  deriveBackendEvidenceFromStravaSummaries,
  mergeDerivedStravaEvidenceProfile,
  type StravaActivitySummaryForEvidence,
} from "./evidence-utils.ts";
import { sanitizeProfileForOpenAi } from "./profile-sanitizer.ts";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  expectedTotalWeeks,
  resolvePlanStartDate,
  unsupportedCoachingBriefReason,
} from "./plan-rules.ts";
import { buildCandidatePlan } from "./candidate-builder.ts";

type CoachLocale = "en" | "es";
type JsonObject = Record<string, unknown>;
type ProfileShape = JsonObject & {
  fitness?: JsonObject;
  manualFitness?: JsonObject;
  stravaCoachingProfile?: JsonObject;
};

Deno.serve(async (req) => {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Missing authorization" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabasePublic = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SB_PUBLISHABLE_KEY")!,
  );

  const jwt = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsError } = await supabasePublic.auth
    .getClaims(jwt);
  const userId = claimsData?.claims?.sub;
  if (!userId || claimsError) {
    console.error("getClaims failed:", claimsError);
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const parsedBody = GeneratePlanRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return new Response(
      JSON.stringify({
        error: "Invalid request",
        detail: parsedBody.error.format(),
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const requestedBy = parsedBody.data.requestedBy;
  const storedLocale = normalizeLocale(parsedBody.data.locale);
  const professionalInput = parsedBody.data.professionalPlanInput;
  const locale = normalizeLocale(
    professionalInput?.locale ?? storedLocale,
  );

  let storedProfile: ProfileShape | null = null;
  if (professionalInput == null) {
    const { data: profileRow, error: profileError } = await supabase
      .from("runner_profiles")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle();

    if (profileError || !profileRow) {
      return new Response(
        JSON.stringify({ error: "Runner profile not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      );
    }

    if (isRecord(profileRow.data)) {
      storedProfile = profileRow.data;
    }
  } else {
    const { data: profileRow, error: profileError } = await supabase
      .from("runner_profiles")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle();

    if (
      !profileError && profileRow?.data != null && isRecord(profileRow.data)
    ) {
      storedProfile = profileRow.data;
    }
  }

  const generationProfile = buildGenerationProfile(
    storedProfile,
    professionalInput,
  );
  if (Object.keys(generationProfile).length === 0) {
    return new Response(
      JSON.stringify({
        error: "Runner profile not found",
        detail:
          "No profile data available. Send professionalPlanInput or create a runner profile first.",
      }),
      { status: 404, headers: { "Content-Type": "application/json" } },
    );
  }

  const generationStartedAt = new Date();
  const resolvedPlanStartDate = resolvePlanStartDate(
    generationProfile,
    generationStartedAt,
  );
  const generationProfileWithPlanStartDate = {
    ...generationProfile,
    schedule: isRecord(generationProfile.schedule)
      ? { ...generationProfile.schedule, planStartDate: resolvedPlanStartDate }
      : { planStartDate: resolvedPlanStartDate },
  } as ProfileShape;
  const adminClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const generationProfileWithBackendEvidence =
    await addBackendEvidenceFromStravaSummaries(
      generationProfileWithPlanStartDate,
      adminClient,
      userId,
      generationStartedAt,
    );
  const goalForBrief = isRecord(generationProfileWithBackendEvidence.goal)
    ? generationProfileWithBackendEvidence.goal
    : {};
  const coachingBrief = buildCoachingBrief({
    profileData: generationProfileWithBackendEvidence,
    startDate: dateOnlyToUtcDate(resolvedPlanStartDate) ?? generationStartedAt,
    raceDate: parseOptionalDate(goalForBrief.raceDate),
    requestedRaceType: typeof goalForBrief.race === "string"
      ? goalForBrief.race
      : null,
  });
  const sanitizedGenerationProfile = sanitizeProfileForOpenAi(
    generationProfileWithBackendEvidence,
  ) as ProfileShape;

  const legacyExpectedWeeks = expectedTotalWeeks(
    generationProfileWithPlanStartDate,
    generationStartedAt,
    resolvedPlanStartDate,
  );
  const expectedWeeks = coachingBrief.planLengthWeeks;
  const unsupportedBriefReason = unsupportedCoachingBriefReason(coachingBrief);
  if (unsupportedBriefReason != null) {
    return new Response(
      JSON.stringify({
        error: "Unsupported race type for plan generation",
        detail: unsupportedBriefReason,
      }),
      { status: 422, headers: { "Content-Type": "application/json" } },
    );
  }

  if (legacyExpectedWeeks != null && legacyExpectedWeeks < 1) {
    return new Response(
      JSON.stringify({
        error: "Race date is too soon for plan generation",
        detail:
          "Fixed race-date plans require at least one valid planning week.",
      }),
      { status: 422, headers: { "Content-Type": "application/json" } },
    );
  }

  const stravaSnapshotSource = professionalInput?.stravaCoachingProfile ??
    (isRecord(sanitizedGenerationProfile.fitness?.stravaCoachingProfile)
      ? sanitizedGenerationProfile.fitness.stravaCoachingProfile
      : undefined);
  const candidatePlan = await buildCandidatePlan({
    // The local deterministic builder needs the same backend-enriched history
    // that informed the coaching brief, with the resolved start date intact.
    generationProfileWithPlanStartDate: generationProfileWithBackendEvidence,
    sanitizedGenerationProfile,
    generationStartedAt,
    resolvedPlanStartDate,
    locale,
    coachingBrief,
    expectedWeeks,
    stravaSnapshotSource,
  });
  if (candidatePlan instanceof Response) {
    return candidatePlan;
  }

  await adminClient
    .from("plan_versions")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("is_active", true);

  const versionId = crypto.randomUUID();
  const planJson = {
    ...candidatePlan,
    id: versionId,
    currentWeekNumber: candidatePlan.currentWeekNumber ?? 1,
  };

  const { error: insertError } = await adminClient.from("plan_versions").insert(
    {
      id: versionId,
      user_id: userId,
      generated_at: new Date().toISOString(),
      requested_by: requestedBy,
      is_active: true,
      schema_version: 1,
      data: planJson,
    },
  );

  if (insertError) {
    console.error("Failed to save plan version:", insertError);
    return new Response(
      JSON.stringify({
        error: "Failed to save plan",
        detail: insertError.message,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  return new Response(JSON.stringify({ versionId, plan: planJson }), {
    headers: { "Content-Type": "application/json" },
  });
});

function normalizeLocale(value: unknown): CoachLocale {
  if (typeof value === "string") {
    return value.toLowerCase() === "es" ? "es" : "en";
  }
  return "en";
}

async function addBackendEvidenceFromStravaSummaries(
  profile: ProfileShape,
  adminClient: SupabaseClient,
  userId: string,
  referenceDate: Date,
): Promise<ProfileShape> {
  const { data, error } = await adminClient
    .from("strava_activity_summaries")
    .select(
      [
        "recorded_at",
        "activity_type",
        "sport_type",
        "distance_meters",
        "moving_time_seconds",
        "elapsed_time_seconds",
        "average_speed_mps",
        "elevation_gain_meters",
      ].join(","),
    )
    .eq("user_id", userId)
    .order("recorded_at", { ascending: false })
    .limit(1200);

  if (error) {
    console.error("Failed to read Strava activity summaries:", error);
    return profile;
  }

  const derived = deriveBackendEvidenceFromStravaSummaries(
    (Array.isArray(data)
      ? data
      : []) as readonly StravaActivitySummaryForEvidence[],
    referenceDate,
  );
  if (derived == null) return profile;

  // A zero median is a useful statement about a missing durable base, but it
  // must not erase a factual recent run from sparse histories. Prefer the
  // completed-week base when it is positive, then fall back to the legacy
  // rolling aggregates that include the runner's recent activity.
  const weeklyVolume = firstPositiveEvidenceValue(
    [derived.currentBase, "current_base_median_weekly_km"],
    [derived.backendEvidence, "training_base_weekly_km"],
    [derived.recentState, "recent_state_volume_last_7_days_km"],
  );
  const runsPerWeek = firstPositiveEvidenceValue(
    [derived.currentBase, "current_base_median_runs_per_week"],
    [derived.backendEvidence, "training_base_runs_per_week"],
  );
  const recentLongRun = firstPositiveEvidenceValue(
    [derived.currentBase, "current_base_typical_long_run_km"],
    [derived.backendEvidence, "endurance_long_run_km"],
    [derived.recentState, "recent_state_most_recent_run_km"],
  );
  const fitness = isRecord(profile.fitness) ? { ...profile.fitness } : {};
  const existingStravaProfile = isRecord(profile.stravaCoachingProfile)
    ? profile.stravaCoachingProfile
    : fitness.stravaCoachingProfile;
  const stravaCoachingProfile = mergeDerivedStravaEvidenceProfile(
    existingStravaProfile,
    derived,
  );
  const stravaFitness: JsonObject = {
    ...fitness,
    fitnessSource: "strava",
    currentVolumeKmPerWeek: weeklyVolume,
    currentRunsPerWeek: runsPerWeek,
    recentLongRunKm: recentLongRun,
    stravaCoachingProfile,
  };
  for (
    const key of [
      "experience",
      "weeklyVolume",
      "longestRun",
      "canCompleteGoalDistance",
      "raceDistanceBefore",
      "benchmark",
      "benchmarkTimeMs",
    ]
  ) {
    delete stravaFitness[key];
  }

  const stravaLedProfile: ProfileShape = {
    ...profile,
    backendEvidence: derived.backendEvidence,
    fitnessSource: "strava",
    stravaCoachingProfile,
    fitness: stravaFitness,
  };
  delete stravaLedProfile.manualFitness;
  return stravaLedProfile;
}

function evidenceValue(
  evidence: readonly { metric: string; value: number }[],
  metric: string,
): number | undefined {
  return evidence.find((point) => point.metric === metric)?.value;
}

function firstPositiveEvidenceValue(
  ...candidates: ReadonlyArray<
    readonly [
      readonly { metric: string; value: number }[],
      string,
    ]
  >
): number | undefined {
  for (const [evidence, metric] of candidates) {
    const value = evidenceValue(evidence, metric);
    if (value != null && value > 0) return value;
  }
  return undefined;
}

function isRecord(value: unknown): value is ProfileShape {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function parseOptionalDate(value: unknown): Date | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? new Date(ms) : null;
}

function dateOnlyToUtcDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) ? date : null;
}

function buildGenerationProfile(
  storedProfile: ProfileShape | null,
  input: GeneratePlanRequest["professionalPlanInput"],
): ProfileShape {
  const baseProfile: ProfileShape = storedProfile ? { ...storedProfile } : {};
  if (input == null) {
    return baseProfile;
  }

  const profile: ProfileShape = {
    ...baseProfile,
    goal: input.goal,
    schedule: input.schedule,
    health: input.health,
    strengthPreferences: input.strengthPreferences,
    planIntensity: input.planIntensity,
    acceptedRaceTarget: input.acceptedRaceTarget,
    unitPreference: input.unitPreference,
    locale: input.locale,
    raceCourseTerrain: input.raceCourseTerrain,
    fitnessSource: input.fitnessSource,
    currentWeekNumber: 1,
  };

  const priorFitness = isRecord(profile.fitness) ? { ...profile.fitness } : {};
  const sanitizeFitnessSource = (value: unknown): JsonObject => {
    if (!isRecord(value)) return {};

    const cleaned = { ...value };
    delete cleaned.stravaCoachingProfile;
    delete cleaned.athleteSummary;
    delete cleaned.activities;
    delete cleaned.activityNames;
    delete cleaned.activityStreams;
    delete cleaned.tokens;
    delete cleaned.stravaError;
    delete cleaned.upstreamError;
    delete cleaned.upstreamErrorBodies;
    return cleaned;
  };

  const priorFitnessClean = sanitizeFitnessSource(priorFitness);
  const stravaPayload = sanitizeFitnessSource(input.stravaCoachingProfile);

  if (input.fitnessSource === "manual") {
    const manualFitness: JsonObject = {
      ...priorFitnessClean,
      fitnessSource: "manual",
      experience: input.manualFitness?.experience,
      weeklyVolume: input.manualFitness?.weeklyVolume,
      longestRun: input.manualFitness?.longestRun,
      canCompleteGoalDistance: input.manualFitness?.canCompleteGoalDistance,
      raceDistanceBefore: input.manualFitness?.raceDistanceBefore,
      benchmark: input.manualFitness?.benchmark,
      benchmarkTimeMs: input.manualFitness?.benchmarkTimeMs,
    };
    delete manualFitness.stravaCoachingProfile;

    profile.fitness = manualFitness;
    profile.manualFitness = input.manualFitness;
    delete profile.stravaCoachingProfile;
    return profile;
  }

  const stravaFitness: JsonObject = {
    ...priorFitnessClean,
    fitnessSource: "strava",
    stravaCoachingProfile: stravaPayload,
  };
  for (
    const key of [
      "experience",
      "weeklyVolume",
      "longestRun",
      "canCompleteGoalDistance",
      "raceDistanceBefore",
      "benchmark",
      "benchmarkTimeMs",
    ]
  ) {
    delete stravaFitness[key];
  }
  profile.fitness = stravaFitness;
  if (input.stravaCoachingProfile != null) {
    profile.stravaCoachingProfile = stravaPayload;
  } else {
    delete profile.stravaCoachingProfile;
  }
  // A Strava-led input has already passed the usable-history contract. Never
  // persist manual fitness alongside it, even from a legacy client payload.
  delete profile.manualFitness;

  return profile;
}
