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

Deno.test("candidate entry uses the deterministic builder for the served plan", async () => {
  const result = await buildCandidatePlan(
    candidateInputFor(GOLDEN_PLAN_FIXTURES[0]),
  );

  assert.equal(result instanceof Response, false);
  if (result instanceof Response) return;
  assert.equal(result.generatedLocale, undefined);
  assert.ok(result.sessions.every((session) => session.description === null));
});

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
