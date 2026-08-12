import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  assertGoldenPlanInvariants,
  GOLDEN_PLAN_FIXTURES,
  type GoldenPlanFixture,
} from "./fixtures/golden-plan-fixtures.ts";
import { buildPlanFromBrief } from "./plan-builder.ts";
import {
  detectSessionTypePolicyViolations,
  validateGeneratedPlanAgainstCoachingBrief,
  validateGeneratedPlanShape,
  validateGeneratedSchedule,
} from "./plan-rules.ts";
import { GeneratedSessionSchema } from "./schema.ts";

function coachingBriefFor(fixture: GoldenPlanFixture) {
  return buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
}

function buildFixturePlan(fixture: GoldenPlanFixture) {
  const coachingBrief = coachingBriefFor(fixture);
  const plan = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  return { plan, coachingBrief };
}

Deno.test("plan builder is deterministic and satisfies every golden fixture invariant", () => {
  for (const fixture of GOLDEN_PLAN_FIXTURES) {
    const first = buildFixturePlan(fixture);
    const second = buildFixturePlan(fixture);
    assert.deepEqual(second.plan, first.plan, fixture.id);

    assert.equal(first.plan.totalWeeks, first.coachingBrief.planLengthWeeks);
    assert.equal(
      first.plan.sessions.length,
      first.plan.totalWeeks * 7,
      `${fixture.id} must emit a complete seven-day calendar`,
    );
    for (const session of first.plan.sessions) {
      GeneratedSessionSchema.parse(session);
      assert.equal(session.coachNote, null, fixture.id);
      assert.ok(session.coachNoteKey, `${fixture.id} ${session.id}`);
      assert.ok(
        session.id.includes(session.date),
        `${fixture.id} ${session.id}`,
      );
    }
    assertGoldenPlanInvariants(first.plan, fixture.expectations.invariants);

    const validationProfile = {
      ...fixture.profile,
      schedule: {
        ...fixture.profile.schedule,
        planStartDate: first.plan.planStartDate,
      },
    };
    const violations = [
      ...validateGeneratedPlanShape(
        first.plan.sessions,
        first.plan.totalWeeks,
        validationProfile,
        new Date(`${first.plan.planStartDate}T00:00:00.000Z`),
        first.plan.planStartDate,
      ),
      ...validateGeneratedSchedule(first.plan.sessions, validationProfile),
      ...validateGeneratedPlanAgainstCoachingBrief(
        {
          totalWeeks: first.plan.totalWeeks,
          sessions: first.plan.sessions,
          raceGuidance: first.plan.raceGuidance,
        },
        first.coachingBrief,
      ),
    ];
    assert.deepEqual(violations, [], fixture.id);
  }
});

Deno.test("plan builder preserves every protected club anchor exactly", () => {
  for (
    const fixture of GOLDEN_PLAN_FIXTURES.filter((fixture) =>
      fixture.dimensions.clubRunVariant === "protected"
    )
  ) {
    const { plan } = buildFixturePlan(fixture);
    const commitment = fixture.profile.schedule.clubRuns[0];
    const protectedSessions = plan.sessions.filter((session) =>
      session.isProtectedClubRun === true
    );

    assert.equal(
      protectedSessions.length,
      plan.totalWeeks * commitment.days.length,
      fixture.id,
    );
    for (const session of protectedSessions) {
      assert.equal(session.distanceKm, commitment.distanceKm, fixture.id);
      assert.equal(session.isClubRun, true, fixture.id);
      assert.equal(
        session.coachNoteKey,
        "coachCueProtectedClubRun",
        fixture.id,
      );
      assert.equal(
        session.coachNoteArgs?.clubRunEffort,
        commitment.effort,
        fixture.id,
      );
    }
  }
});

Deno.test("plan builder uses a compatible unprotected club run as a flexible preference", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((fixture) =>
    fixture.id === "5k-manual-prepared-5d-unprotected-20261004"
  );
  assert.ok(fixture != null);
  const { plan } = buildFixturePlan(fixture);
  const commitment = fixture.profile.schedule.clubRuns[0];
  const flexibleSessions = plan.sessions.filter((session) =>
    session.isClubRun === true
  );

  assert.ok(flexibleSessions.length > 0);
  for (const session of flexibleSessions) {
    assert.equal(session.isProtectedClubRun, false);
    assert.equal(session.distanceKm, commitment.distanceKm);
    assert.equal(session.coachNoteKey, "coachCueClubRun");
    assert.equal(session.coachNoteArgs?.clubRunEffort, commitment.effort);
    assert.equal(new Date(`${session.date}T00:00:00.000Z`).getUTCDay(), 2);
  }
});

Deno.test("a matching protected club run becomes the long run instead of adding one", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.schedule.clubRuns = [{
    name: "Sunday social",
    days: ["day_sun"],
    distanceKm: 5.5,
    isProtected: true,
    effort: "easy_social",
  }];
  const brief = buildCoachingBrief({
    profileData: profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: profile,
    coachingBrief: brief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  const weekOneLongRuns = plan.sessions.filter((session) =>
    session.weekNumber === 1 && session.type === "longRun"
  );

  assert.equal(weekOneLongRuns.length, 1);
  assert.equal(weekOneLongRuns[0].date, "2026-09-13");
  assert.equal(weekOneLongRuns[0].distanceKm, 5.5);
  assert.equal(weekOneLongRuns[0].isProtectedClubRun, true);
  assert.equal(weekOneLongRuns[0].coachNoteKey, "coachCueProtectedClubRun");
});

Deno.test("plan builder stops its final calendar at an in-plan race date", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.goal = {
    ...fixture.input.goal,
    raceDate: "2026-09-19",
  };
  const brief = buildCoachingBrief({
    profileData: profile,
    startDate: new Date("2026-09-07T00:00:00.000Z"),
    raceDate: new Date("2026-09-19T00:00:00.000Z"),
    requestedRaceType: fixture.input.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: profile,
    coachingBrief: brief,
    planStartDate: "2026-09-07",
  });

  assert.ok(plan.sessions.every((session) => session.date <= "2026-09-19"));
  assert.ok(
    plan.sessions.some((session) => session.weekNumber === plan.totalWeeks),
  );

  const validationProfile = {
    ...profile,
    schedule: {
      ...profile.schedule,
      planStartDate: plan.planStartDate,
    },
  };
  assert.deepEqual(
    validateGeneratedSchedule(plan.sessions, validationProfile),
    [],
  );
});

Deno.test("protected club commitments override normal guardrails without changing their semantics", () => {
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
  const brief = buildCoachingBrief({
    profileData: profile,
    startDate: new Date("2026-09-07T00:00:00.000Z"),
    raceDate: new Date("2026-09-20T00:00:00.000Z"),
    requestedRaceType: fixture.input.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: profile,
    coachingBrief: brief,
    planStartDate: "2026-09-07",
  });
  const protectedSessions = plan.sessions.filter((session) =>
    session.isClubRun === true && session.isProtectedClubRun === true
  );

  assert.equal(protectedSessions.length, plan.totalWeeks);
  for (const session of protectedSessions) {
    assert.equal(session.type, "tempoRun");
    assert.equal(session.targetZone, "tempo");
    assert.equal(session.distanceKm, 40);
    assert.equal(session.coachNoteKey, "coachCueProtectedClubRun");
  }
  assert.equal(
    protectedSessions[protectedSessions.length - 1]?.phase,
    "taperRace",
  );

  const validationProfile = {
    ...profile,
    schedule: { ...profile.schedule, planStartDate: plan.planStartDate },
  };
  const violations = [
    ...validateGeneratedSchedule(plan.sessions, validationProfile),
    ...validateGeneratedPlanAgainstCoachingBrief(
      {
        totalWeeks: plan.totalWeeks,
        sessions: plan.sessions,
        raceGuidance: plan.raceGuidance,
      },
      brief,
    ),
    ...detectSessionTypePolicyViolations(
      plan.sessions,
      validationProfile,
      plan.totalWeeks,
      brief,
    ),
  ];
  assert.deepEqual(violations, []);
});

Deno.test("protected steady club runs retain their moderate progression semantics", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.schedule.clubRuns = [{
    name: "Wednesday steady club run",
    days: ["day_wed"],
    distanceKm: 5,
    isProtected: true,
    effort: "steady",
  }];
  const brief = coachingBriefFor({ ...fixture, profile });
  const plan = buildPlanFromBrief({
    profileData: profile,
    coachingBrief: brief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  const steadySessions = plan.sessions.filter((session) =>
    session.isProtectedClubRun === true
  );

  assert.ok(steadySessions.length > 0);
  for (const session of steadySessions) {
    assert.equal(session.type, "progressionRun");
    assert.equal(session.targetZone, "steady");
    assert.equal(session.isClubWorkout, false);
    assert.equal(session.countsTowardMaxStressDays, false);
  }
});
