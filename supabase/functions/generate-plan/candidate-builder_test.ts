import { strict as assert } from "node:assert";
import {
  buildCandidatePlan,
  type BuildCandidatePlanInput,
  buildPrimaryCandidatePlan,
  type CandidatePlan,
} from "./candidate-builder.ts";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  GOLDEN_PLAN_EDGE_FIXTURES,
  GOLDEN_PLAN_FIXTURES,
  type GoldenPlanEdgeFixture,
  type GoldenPlanFixture,
} from "./fixtures/golden-plan-fixtures.ts";
import { GeneratedPlanSchema } from "./schema.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";

Deno.test("candidate builder is importable without starting an HTTP server", () => {
  const builder: (
    input: BuildCandidatePlanInput,
  ) => Promise<Response | CandidatePlan> = buildCandidatePlan;

  assert.equal(typeof builder, "function");
});

Deno.test("primary candidate builder finalizes every golden plan without prose or a network call", () => {
  for (const fixture of GOLDEN_PLAN_FIXTURES) {
    const result = buildPrimaryCandidatePlan(candidateInputFor(fixture));

    assert.equal(result instanceof Response, false, fixture.id);
    if (result instanceof Response) continue;
    assert.equal(result.generatedLocale, undefined, fixture.id);
    assert.ok(result.sessions.some((session) => session.type === "raceDay"));
    for (const session of result.sessions) {
      assert.equal(session.status, "upcoming", fixture.id);
      assert.equal(session.description, null, fixture.id);
      assert.equal(session.coachNote, null, fixture.id);
      assert.equal(typeof session.coachNoteKey, "string", fixture.id);
      assert.ok(Array.isArray(session.workoutSteps), fixture.id);
    }
    GeneratedPlanSchema.parse({ ...result, id: `test-${fixture.id}` });
  }
});

Deno.test("primary candidate builder finalizes every golden edge plan", () => {
  for (const fixture of GOLDEN_PLAN_EDGE_FIXTURES) {
    const result = buildPrimaryCandidatePlan(candidateInputFor(fixture));

    assert.equal(result instanceof Response, false, fixture.id);
    if (result instanceof Response) continue;
    assert.equal(result.generatedLocale, undefined, fixture.id);
    assert.equal(
      result.sessions.filter((session) => session.type === "raceDay").length,
      1,
      fixture.id,
    );
    if (fixture.dimensions.raceDate != null) {
      assert.ok(
        result.sessions.some((session) =>
          session.type === "raceDay" &&
          session.date === fixture.dimensions.raceDate
        ),
        fixture.id,
      );
    }
    GeneratedPlanSchema.parse({ ...result, id: `test-${fixture.id}` });
  }
});

Deno.test("primary candidate builder finalizes every scenario fixture without a failure Response", () => {
  for (const fixture of SCENARIO_FIXTURES) {
    const input = fixture.request.professionalPlanInput;
    const coachingBrief = buildCoachingBrief({
      profileData: fixture.profile,
      startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: input.goal.race,
    });
    const result = buildPrimaryCandidatePlan({
      generationProfileWithPlanStartDate: fixture.profile,
      sanitizedGenerationProfile: fixture.profile,
      generationStartedAt: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      resolvedPlanStartDate: fixture.dimensions.planStartDate,
      locale: "en",
      coachingBrief,
      expectedWeeks: coachingBrief.planLengthWeeks,
      stravaSnapshotSource: fixture.profile.stravaCoachingProfile,
    });

    assert.equal(result instanceof Response, false, fixture.id);
  }
});

/**
 * Live-path characterization for index.ts: addBackendEvidenceFromStravaSummaries
 * enriches the profile before both buildCoachingBrief and buildCandidatePlan;
 * generationProfileWithBackendEvidence is passed as the candidate input's
 * generationProfileWithPlanStartDate value. The HTTP handler needs Supabase
 * auth/env, so this no-network test supplies that enriched shape directly to
 * the deterministic builder and checks the same path.
 */
Deno.test("candidate history wiring preserves the target ceiling while delaying a 14 km start", () => {
  const fixture = SCENARIO_FIXTURES.find((candidate) =>
    candidate.id === "half_marathon-30km-5d"
  );
  assert.ok(fixture != null);

  const buildHistoryCandidate = (currentLongRunKm: number) => {
    const profile = structuredClone(fixture.profile);
    const stravaProfile = profile.stravaCoachingProfile as
      | Record<string, unknown>
      | undefined;
    assert.ok(stravaProfile != null);
    const currentBase = stravaProfile.currentBase as Array<
      Record<string, unknown>
    >;
    for (const point of currentBase) {
      if (point.metric === "current_base_median_weekly_km") {
        point.value = 70;
      } else if (point.metric === "current_base_median_runs_per_week") {
        point.value = 5;
      } else if (point.metric === "current_base_typical_long_run_km") {
        point.value = currentLongRunKm;
      }
    }
    stravaProfile.experience = [{
      metric: "experience_historic_long_run_ceiling_km",
      value: 14,
      unit: "km",
      date: fixture.dimensions.planStartDate,
    }];

    const input = fixture.request.professionalPlanInput;
    const coachingBrief = buildCoachingBrief({
      profileData: profile,
      startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: input.goal.race,
    });
    const result = buildPrimaryCandidatePlan({
      generationProfileWithPlanStartDate: profile,
      sanitizedGenerationProfile: profile,
      generationStartedAt: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      resolvedPlanStartDate: fixture.dimensions.planStartDate,
      locale: "en",
      coachingBrief,
      expectedWeeks: coachingBrief.planLengthWeeks,
      stravaSnapshotSource: profile.stravaCoachingProfile,
    });

    assert.equal(result instanceof Response, false);
    if (result instanceof Response) {
      throw new Error("expected a deterministic candidate plan");
    }
    const longRuns = result.sessions
      .filter((session) => session.type === "longRun")
      .map((session) => ({
        weekNumber: Number(session.weekNumber),
        distanceKm: Number(session.distanceKm),
      }))
      .sort((left, right) => left.weekNumber - right.weekNumber);

    return { coachingBrief, longRuns };
  };

  const history14 = buildHistoryCandidate(10);
  const start22 = buildHistoryCandidate(22);
  const targetKm = history14.coachingBrief.longRunCeilingKm;
  assert.equal(targetKm, 21);

  for (const candidate of [history14, start22]) {
    assert.ok(
      Math.max(...candidate.longRuns.map((run) => run.distanceKm)) <= targetKm,
    );
    assert.ok(
      candidate.longRuns.every((run) => Number.isInteger(run.distanceKm * 2)),
    );
    for (let index = 1; index < candidate.longRuns.length; index += 1) {
      const previous = candidate.longRuns[index - 1].distanceKm;
      const current = candidate.longRuns[index].distanceKm;
      const priorCyclePeak = Math.max(
        ...candidate.longRuns
          .slice(0, index)
          .map((run) => run.distanceKm),
      );
      if (previous < priorCyclePeak && current <= priorCyclePeak) {
        continue;
      }
      assert.ok(
        Math.max(0, current - previous) <=
          Math.min(2, previous * 0.1) + 0.000001,
        `week ${
          candidate.longRuns[index].weekNumber
        } rose from ${previous} to ${current}`,
      );
    }
  }

  assert.equal(
    Math.max(...history14.longRuns.map((run) => run.distanceKm)),
    18,
    "the recent 10 km history remains ramp-bound despite the 21 km policy ceiling",
  );
  assert.equal(
    Math.max(...start22.longRuns.map((run) => run.distanceKm)),
    targetKm,
  );
  const history14ArrivalWeek = history14.longRuns.find((run) =>
    run.distanceKm >= targetKm
  )?.weekNumber;
  const start22ArrivalWeek = start22.longRuns.find((run) =>
    run.distanceKm >= targetKm
  )?.weekNumber;
  assert.equal(history14ArrivalWeek, undefined);
  assert.equal(start22ArrivalWeek, 1);
});

Deno.test("unprotected long-run-day club preferences preserve the ladder rung", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
    candidate.id === "5k-manual-prepared-5d-unprotected-20261004"
  );
  assert.ok(fixture != null);

  const profile = structuredClone(fixture.profile);
  profile.schedule = {
    ...profile.schedule,
    longRunDay: "day_sun",
    clubRuns: [{
      name: "Sunday or Tuesday preference",
      days: ["day_sun", "day_tue"],
      distanceKm: 99,
      isProtected: false,
      effort: "easy_social",
    }],
  };
  const buildPlan = (candidateProfile: typeof profile) => {
    const result = buildPrimaryCandidatePlan(candidateInputFor({
      ...fixture,
      profile: candidateProfile,
    }));
    assert.equal(result instanceof Response, false);
    if (result instanceof Response) {
      throw new Error("expected a deterministic candidate plan");
    }
    return result;
  };
  const plan = buildPlan(profile);
  const noClubProfile = structuredClone(profile);
  noClubProfile.schedule.clubRuns = [];
  const noClubPlan = buildPlan(noClubProfile);
  const longRunDistances = (candidate: CandidatePlan) =>
    Array.from(
      { length: candidate.totalWeeks },
      (_, index) =>
        candidate.sessions.find((session) =>
          session.weekNumber === index + 1 && session.type === "longRun"
        )?.distanceKm ?? null,
    );

  assert.deepEqual(longRunDistances(plan), longRunDistances(noClubPlan));
  assert.ok(
    plan.sessions.filter((session) => session.isClubRun === true).every(
      (session) => session.type !== "longRun",
    ),
    "an unprotected preference may only annotate or add a compatible easy run",
  );
  for (let weekNumber = 1; weekNumber <= plan.totalWeeks; weekNumber += 1) {
    const weekSessions = plan.sessions.filter((session) =>
      session.weekNumber === weekNumber
    );
    const regularLongRun = weekSessions.find((session) =>
      session.type === "longRun" && session.isProtectedClubRun !== true
    );
    if (regularLongRun == null || regularLongRun.distanceKm == null) continue;
    for (const session of weekSessions) {
      if (
        session.isProtectedClubRun === true ||
        session.type === "longRun" ||
        session.type === "restDay" ||
        session.type === "crossTraining" ||
        session.distanceKm == null
      ) {
        continue;
      }
      assert.ok(
        session.distanceKm <= regularLongRun.distanceKm,
        `week ${weekNumber}: ${session.id} exceeds the regular long run`,
      );
    }
  }
  assert.deepEqual(plan, buildPlan(profile));
});

Deno.test("candidate entry uses the deterministic builder for the served plan", async () => {
  const result = await buildCandidatePlan(
    candidateInputFor(GOLDEN_PLAN_FIXTURES[0]),
  );

  assert.equal(result instanceof Response, false);
  if (result instanceof Response) return;
  assert.equal(result.generatedLocale, undefined);
  assert.ok(result.sessions.every((session) => session.description === null));
});

Deno.test(
  "primary candidate downgrades unsupported accepted race pace to effort guidance",
  () => {
    const source = SCENARIO_FIXTURES.find((fixture) =>
      fixture.id === "marathon-50km-5d"
    );
    assert.ok(source != null);

    const profile = structuredClone(source.profile);
    profile.goal = {
      race: "race_marathon",
      hasRaceDate: false,
      raceDate: null,
    };
    profile.schedule = {
      ...profile.schedule,
      longRunDay: "day_sat",
      runningDays: ["day_mon", "day_tue", "day_wed", "day_fri", "day_sat"],
      planStartDate: "2026-08-17",
    };
    const stravaProfile = profile.stravaCoachingProfile as Record<
      string,
      unknown
    >;
    stravaProfile.raceTargets = [];
    profile.acceptedRaceTarget = {
      distanceKm: 42.195,
      primaryTimeMs: 15_000_000,
      confidence: "limited",
      evidence: [{
        metric: "strava_run",
        date: "2026-08-17",
        value: 15_000,
        unit: "seconds",
      }],
    };

    const coachingBrief = buildCoachingBrief({
      profileData: profile,
      startDate: new Date("2026-08-17T00:00:00.000Z"),
      raceDate: null,
      requestedRaceType: "race_marathon",
    });
    assert.equal(coachingBrief.evidenceTarget.supported, false);
    assert.equal(coachingBrief.ambitiousTarget.supported, false);

    const result = buildPrimaryCandidatePlan({
      generationProfileWithPlanStartDate: profile,
      sanitizedGenerationProfile: profile,
      generationStartedAt: new Date("2026-08-17T00:00:00.000Z"),
      resolvedPlanStartDate: "2026-08-17",
      locale: "en",
      coachingBrief,
      expectedWeeks: coachingBrief.planLengthWeeks,
      stravaSnapshotSource: profile.stravaCoachingProfile,
    });

    assert.equal(result instanceof Response, false);
    if (result instanceof Response) return;

    const racePaceSessions = result.sessions.filter((session) =>
      session.type === "racePaceRun"
    );
    assert.ok(racePaceSessions.length > 0);
    assert.ok(racePaceSessions.every((session) =>
      session.workoutTarget?.type === "effort" &&
      session.workoutTarget.paceMinSecPerKm == null &&
      session.workoutTarget.paceMaxSecPerKm == null
    ));
  },
);

Deno.test("primary finalizer preserves a valid Strava evidence snapshot", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((fixture) =>
    fixture.dimensions.fitnessSource === "strava"
  );
  assert.ok(fixture != null);
  const result = buildPrimaryCandidatePlan(candidateInputFor(fixture));

  assert.equal(result instanceof Response, false);
  if (result instanceof Response) return;
  assert.equal(
    result.stravaCoachingProfileSnapshot.hasUsableRunHistory,
    true,
  );
});

Deno.test("primary finalizer preserves protected club commitments that exceed normal guardrails", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.goal = {
    ...fixture.input.goal,
    hasRaceDate: true,
    raceDate: "2026-09-20",
  };
  profile.schedule = {
    ...profile.schedule,
    longRunDay: "day_sat",
    runningDays: ["day_mon", "day_tue", "day_sat"],
    clubRuns: [{
      name: "Saturday club workout",
      days: ["day_sat"],
      distanceKm: 40,
      isProtected: true,
      effort: "workout",
    }],
  };
  profile.strengthPreferences = {
    weeklyFrequency: 1,
    categories: ["lower_body"],
    preferredDays: ["day_sat"],
  };
  const result = buildPrimaryCandidatePlan(candidateInputFor({
    ...fixture,
    dimensions: { ...fixture.dimensions, raceDate: "2026-09-20" },
    profile,
  }));

  assert.equal(result instanceof Response, false);
  if (result instanceof Response) return;
  const protectedSessions = result.sessions.filter((session) =>
    session.isClubRun === true && session.isProtectedClubRun === true
  );
  assert.equal(protectedSessions.length, result.totalWeeks);
  for (const session of protectedSessions) {
    assert.equal(session.type, "tempoRun");
    assert.equal(session.distanceKm, 40);
    assert.equal(session.coachNoteKey, "coachCueProtectedClubRun");
  }
  assert.equal(
    protectedSessions[protectedSessions.length - 1]?.phase,
    "taperRace",
  );
});

function candidateInputFor(
  fixture: GoldenPlanFixture | GoldenPlanEdgeFixture,
): BuildCandidatePlanInput {
  const coachingBrief = buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: fixture.dimensions.raceDate == null
      ? null
      : new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
  return {
    generationProfileWithPlanStartDate: fixture.profile,
    // Retained only for signature compatibility while callers transition.
    sanitizedGenerationProfile: fixture.profile,
    generationStartedAt: new Date(
      `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
    ),
    resolvedPlanStartDate: fixture.dimensions.planStartDate,
    locale: "es",
    coachingBrief,
    expectedWeeks: coachingBrief.planLengthWeeks,
    stravaSnapshotSource: fixture.profile.stravaCoachingProfile,
  };
}
