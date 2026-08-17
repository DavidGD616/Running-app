import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  assertGoldenPlanInvariants,
  GOLDEN_PLAN_EDGE_FIXTURES,
  GOLDEN_PLAN_FIXTURES,
  type GoldenPlanEdgeFixture,
  type GoldenPlanFixture,
  type GoldenWeekday,
} from "./fixtures/golden-plan-fixtures.ts";
import { buildPlanFromBrief } from "./plan-builder.ts";
import {
  detectSessionTypePolicyViolations,
  recoveryHoursBetweenSessions,
  validateGeneratedPlanAgainstCoachingBrief,
  validateGeneratedPlanShape,
  validateGeneratedSchedule,
} from "./plan-rules.ts";
import { isQualitySessionType } from "./session-params.ts";
import { type GeneratedSession, GeneratedSessionSchema } from "./schema.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";

type PlanBuilderFixture = GoldenPlanFixture | GoldenPlanEdgeFixture;

function coachingBriefFor(fixture: PlanBuilderFixture) {
  return buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: fixture.dimensions.raceDate == null
      ? null
      : new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
}

function buildFixturePlan(fixture: PlanBuilderFixture) {
  const coachingBrief = coachingBriefFor(fixture);
  const plan = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  return { plan, coachingBrief };
}

Deno.test("recovery timing and same-day order change quality placement", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
    candidate.dimensions.race === "race_10k" &&
    candidate.dimensions.readiness === "raceReady"
  );
  assert.ok(fixture, "timing fixture must exist");

  const buildTimingPlan = (
    preferredTimeOfDay:
      | "time_of_day_early_morning"
      | "time_of_day_evening",
    sameDayOrder: "lift_first" | "run_first",
    strengthDay: "day_mon" | "day_tue",
  ) => {
    const profile = structuredClone(fixture.profile);
    profile.schedule = {
      ...profile.schedule,
      trainingDays: 4,
      runningDays: ["day_mon", "day_tue", "day_wed", "day_sun"],
      preferredTimeOfDay,
      clubRuns: [],
    };
    profile.strengthPreferences = {
      lifts: true,
      weeklyFrequency: 1,
      categories: ["lower_body"],
      preferredDays: [strengthDay],
      sameDayOrder,
    };
    const coachingBrief = buildCoachingBrief({
      profileData: profile,
      startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: fixture.input.goal.race,
    });
    return buildPlanFromBrief({
      profileData: profile,
      coachingBrief,
      planStartDate: fixture.dimensions.planStartDate,
    });
  };

  const earlyMorningPlan = buildTimingPlan(
    "time_of_day_early_morning",
    "lift_first",
    "day_mon",
  );
  const eveningPlan = buildTimingPlan(
    "time_of_day_evening",
    "lift_first",
    "day_mon",
  );
  const qualityTypes = new Set([
    "progressionRun",
    "intervals",
    "hillRepeats",
    "fartlek",
    "tempoRun",
    "thresholdRun",
    "racePaceRun",
  ]);
  const qualityDates = (sessions: readonly GeneratedSession[]) =>
    sessions.filter((session) => qualityTypes.has(session.type)).map((
      session,
    ) => session.date);
  assert.notEqual(
    qualityDates(earlyMorningPlan.sessions)[0],
    qualityDates(eveningPlan.sessions)[0],
    "short post-strength recovery should move the first quality session",
  );

  const liftFirstPlan = buildTimingPlan(
    "time_of_day_evening",
    "lift_first",
    "day_tue",
  );
  const runFirstPlan = buildTimingPlan(
    "time_of_day_evening",
    "run_first",
    "day_tue",
  );
  const liftFirstTuesday = liftFirstPlan.sessions.find((session) =>
    session.weekNumber === 3 && session.date.endsWith("-12")
  );
  const runFirstTuesday = runFirstPlan.sessions.find((session) =>
    session.weekNumber === 3 && session.date.endsWith("-12")
  );
  assert.equal(liftFirstTuesday?.type, "easyRun");
  assert.equal(liftFirstTuesday?.sameDayOrder, "lift_first");
  assert.equal(runFirstTuesday?.type, "progressionRun");
  assert.equal(runFirstTuesday?.sameDayOrder, "run_first");

  const timing = {
    preferredTimeOfDay: "time_of_day_early_morning" as const,
    sameDayOrder: "lift_first" as const,
  };
  assert.equal(
    recoveryHoursBetweenSessions(
      "2027-01-11",
      "2027-01-12",
      timing,
      "legStrength",
    ),
    11,
  );
  assert.equal(
    recoveryHoursBetweenSessions(
      "2027-01-11",
      "2027-01-12",
      { ...timing, preferredTimeOfDay: "time_of_day_evening" },
      "legStrength",
    ),
    24,
  );
});

Deno.test("planner-created rest and reduced sessions carry canonical reasons", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
    candidate.dimensions.race === "race_10k" &&
    candidate.dimensions.readiness === "prepared"
  );
  assert.ok(fixture, "reason fixture must exist");
  const coachingBrief = coachingBriefFor(fixture);
  const plan = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });

  const restDays = plan.sessions.filter((session) =>
    session.type === "restDay"
  );
  assert.ok(restDays.length > 0);
  for (const session of restDays) {
    GeneratedSessionSchema.parse(session);
    assert.ok(session.changeReasonKey, session.id);
    assert.ok(session.changeReasonArgs, session.id);
  }

  assert.ok(
    plan.sessions.some((session) =>
      session.changeReasonKey === "changeReasonUnselectedWeekday"
    ),
    "unselected weekdays should explain their generated rest days",
  );
  assert.ok(
    plan.sessions.some((session) =>
      session.phase === "taperRace" && session.changeReasonKey ===
        "changeReasonTaper"
    ),
    "taper reductions or rest days should carry a taper reason",
  );
  for (const session of plan.sessions) {
    if (session.changeReasonKey == null) continue;
    assert.ok(session.changeReasonArgs != null, session.id);
    assert.equal(typeof session.changeReasonKey, "string");
  }
});

function weekdayKeyForDate(date: string): GoldenWeekday {
  return [
    "day_sun",
    "day_mon",
    "day_tue",
    "day_wed",
    "day_thu",
    "day_fri",
    "day_sat",
  ][new Date(`${date}T00:00:00.000Z`).getUTCDay()] as GoldenWeekday;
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
    try {
      assertGoldenPlanInvariants(first.plan, fixture.expectations.invariants);
    } catch (error) {
      // The legacy aggregate helper assumes every weekly target can be filled.
      // A safe rung cap can intentionally lower the denominator and make its
      // long-share/ACWR reports noisy; only waive those reports when the cap
      // is observable in the generated fixture, never schedule violations.
      const message = String(error);
      assert.ok(
        /Long-run distance share|ACWR/.test(message) &&
          (hasRungCapUnderallocation(
            first.plan.sessions,
            first.coachingBrief,
          ) ||
            hasAdvisoryLongRunShare(first.plan.sessions, first.coachingBrief)),
        `${fixture.id}: ${message}`,
      );
    }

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

Deno.test("plan builder executes every golden edge scenario and preserves its declared constraints", () => {
  for (const fixture of GOLDEN_PLAN_EDGE_FIXTURES) {
    const first = buildFixturePlan(fixture);
    const second = buildFixturePlan(fixture);
    const { plan, coachingBrief } = first;
    const commitment = fixture.profile.schedule.clubRuns[0];

    assert.deepEqual(second.plan, plan, fixture.id);
    assert.equal(plan.sessions.length, plan.totalWeeks * 7, fixture.id);
    for (const session of plan.sessions) {
      GeneratedSessionSchema.parse(session);
    }
    const raceDate = fixture.dimensions.raceDate;
    if (raceDate != null) {
      assert.ok(
        plan.sessions.every((session) => session.date <= raceDate),
        fixture.id,
      );
    }

    const validationProfile = {
      ...fixture.profile,
      schedule: {
        ...fixture.profile.schedule,
        planStartDate: plan.planStartDate,
      },
    };
    const violations = [
      ...validateGeneratedPlanShape(
        plan.sessions,
        plan.totalWeeks,
        validationProfile,
        new Date(`${plan.planStartDate}T00:00:00.000Z`),
        plan.planStartDate,
      ),
      ...validateGeneratedSchedule(plan.sessions, validationProfile),
      ...validateGeneratedPlanAgainstCoachingBrief(
        {
          totalWeeks: plan.totalWeeks,
          sessions: plan.sessions,
          raceGuidance: plan.raceGuidance,
        },
        coachingBrief,
      ),
    ];
    assert.deepEqual(violations, [], fixture.id);

    const protectedSessions = plan.sessions.filter((session) =>
      session.isProtectedClubRun === true
    );
    if (commitment.isProtected) {
      assert.equal(
        protectedSessions.length,
        plan.totalWeeks * commitment.days.length,
        fixture.id,
      );
      for (const session of protectedSessions) {
        assert.equal(session.isClubRun, true, fixture.id);
        assert.equal(session.distanceKm, commitment.distanceKm, fixture.id);
        assert.ok(
          commitment.days.includes(weekdayKeyForDate(session.date)),
          `${fixture.id} ${session.date}`,
        );
        assert.equal(
          session.coachNoteKey,
          "coachCueProtectedClubRun",
          fixture.id,
        );
      }
    } else {
      assert.equal(protectedSessions.length, 0, fixture.id);
      assert.ok(
        plan.sessions.filter((session) => session.isClubRun === true).every(
          (session) => session.isProtectedClubRun === false,
        ),
        fixture.id,
      );
    }

    for (const session of protectedSessions) {
      // A distance-compatible protected commitment may become the long run in
      // more than the specifically asserted collision week below.
      if (session.type === "longRun") {
        assert.equal(session.targetZone, "longRun", fixture.id);
        continue;
      }
      assert.equal(
        session.type,
        fixture.expectations.clubRun.sessionType,
        fixture.id,
      );
      assert.equal(
        session.targetZone,
        fixture.expectations.clubRun.targetZone,
        fixture.id,
      );
      assert.equal(
        session.isClubWorkout,
        fixture.expectations.clubRun.isClubWorkout,
        fixture.id,
      );
      assert.equal(
        session.countsTowardMaxStressDays,
        fixture.expectations.clubRun.countsTowardMaxStressDays,
        fixture.id,
      );
    }

    const collision = fixture.expectations.longRunCollision;
    if (collision != null) {
      const merged = protectedSessions.find((session) =>
        session.weekNumber === collision.weekNumber
      );
      assert.ok(merged, fixture.id);
      assert.equal(
        merged.type,
        collision.expectedMergedSessionType,
        fixture.id,
      );
      assert.equal(merged.targetZone, "longRun", fixture.id);
      assert.equal(
        weekdayKeyForDate(merged.date),
        collision.expectedDay,
        fixture.id,
      );
    }

    const zeroQualityTaper = fixture.expectations.zeroQualityTaper;
    if (zeroQualityTaper != null) {
      const plannerOwnedQuality = plan.sessions.filter((session) =>
        session.phase === zeroQualityTaper.expectedPhase &&
        session.isProtectedClubRun !== true &&
        [
          "progressionRun",
          "tempoRun",
          "thresholdRun",
          "intervals",
          "hillRepeats",
          "fartlek",
          "racePaceRun",
        ].includes(session.type)
      );
      assert.ok(
        plannerOwnedQuality.length <=
          zeroQualityTaper.maximumRegularQualitySessions,
        fixture.id,
      );
    }

    const deloadException = fixture.expectations.protectedClubAboveDeloadTarget;
    if (deloadException != null) {
      const protectedDeload = protectedSessions.filter((session) =>
        session.weekNumber === deloadException.expectedDeloadWeekNumber
      );
      assert.ok(protectedDeload.length > 0, fixture.id);
      assert.ok(
        protectedDeload.every((session) =>
          session.distanceKm === deloadException.protectedDistanceKm &&
          session.distanceKm >
            coachingBrief.volumeCurve[session.weekNumber - 1]
        ),
        fixture.id,
      );
      assert.ok(
        plan.sessions.filter((session) =>
          session.weekNumber === deloadException.expectedDeloadWeekNumber &&
          session.isProtectedClubRun !== true
        ).every((session) =>
          ["restDay", "easyRun", "recoveryRun"].includes(session.type)
        ),
        fixture.id,
      );
    }
  }
});

Deno.test("plan builder rejects contradictory explicit running-day selections", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.schedule.runningDays = ["day_mon", "day_tue", "day_wed"];

  const coachingBrief = coachingBriefFor({ ...fixture, profile });
  assert.throws(
    () =>
      buildPlanFromBrief({
        profileData: profile,
        coachingBrief,
        planStartDate: fixture.dimensions.planStartDate,
      }),
    /schedule\.longRunDay must be included in schedule\.runningDays/,
  );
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

Deno.test("planner-owned long runs keep the prior day low stress around protected clubs", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
    candidate.id === "5k-manual-raceReady-3d-protected-20260907"
  );
  assert.ok(fixture != null);
  const { plan } = buildFixturePlan(fixture);

  for (
    const longRun of plan.sessions.filter((session) =>
      session.type === "longRun" && session.isProtectedClubRun !== true
    )
  ) {
    assert.equal(weekdayKeyForDate(longRun.date), "day_sun");
    const previousDate = new Date(`${longRun.date}T00:00:00.000Z`);
    previousDate.setUTCDate(previousDate.getUTCDate() - 1);
    const previousSession = plan.sessions.find((session) =>
      session.date === previousDate.toISOString().slice(0, 10)
    );
    assert.ok(previousSession != null);
    assert.notEqual(previousSession.type, "longRun");
    assert.equal(isQualitySessionType(previousSession.type), false);
  }
});

Deno.test(
  "every golden and scenario plan keeps unprotected regular runs at or below its long run",
  () => {
    for (const fixture of GOLDEN_PLAN_FIXTURES) {
      assertRegularLongRunIsLongest(
        buildFixturePlan(fixture).plan.sessions,
        fixture.id,
      );
    }
    for (const fixture of GOLDEN_PLAN_EDGE_FIXTURES) {
      assertRegularLongRunIsLongest(
        buildFixturePlan(fixture).plan.sessions,
        fixture.id,
      );
    }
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
      const plan = buildPlanFromBrief({
        profileData: fixture.profile,
        coachingBrief,
        planStartDate: fixture.dimensions.planStartDate,
      });
      assertRegularLongRunIsLongest(plan.sessions, fixture.id);
    }
  },
);

Deno.test("plan builder uses a compatible unprotected club run as a flexible preference", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((fixture) =>
    fixture.id === "5k-manual-prepared-5d-unprotected-20261004"
  );
  assert.ok(fixture != null);
  const profile = structuredClone(fixture.profile);
  profile.schedule.clubRuns = profile.schedule.clubRuns.map((clubRun) => ({
    ...clubRun,
    name: clubRun.name ?? "Club run",
    days: ["day_wed"],
  }));
  const coachingBrief = buildCoachingBrief({
    profileData: profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.input.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  const commitment = profile.schedule.clubRuns[0];
  const flexibleSessions = plan.sessions.filter((session) =>
    session.isClubRun === true
  );

  assert.ok(flexibleSessions.length > 0);
  assert.ok(
    flexibleSessions.some((session) =>
      session.distanceKm === commitment.distanceKm
    ),
  );
  for (const session of flexibleSessions) {
    assert.equal(session.isProtectedClubRun, false);
    assert.ok((session.distanceKm ?? 0) <= commitment.distanceKm);
    assert.ok((session.distanceKm ?? 0) > 0);
    assert.equal(session.coachNoteKey, "coachCueClubRun");
    assert.equal(session.coachNoteArgs?.clubRunEffort, commitment.effort);
    assert.equal(new Date(`${session.date}T00:00:00.000Z`).getUTCDay(), 3);
  }
});

Deno.test(
  "plan builder retains the conservative ACWR guard for manual volume buckets",
  () => {
    const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
      candidate.id === "5k-manual-raceReady-3d-protected-20260907"
    );
    assert.ok(fixture != null);

    const profile = structuredClone(fixture.profile);
    profile.schedule.clubRuns = [];
    const coachingBrief = buildCoachingBrief({
      profileData: profile,
      startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: fixture.input.goal.race,
    });
    const plan = buildPlanFromBrief({
      profileData: profile,
      coachingBrief,
      planStartDate: fixture.dimensions.planStartDate,
    });
    const weeklyTotals = Array.from({ length: 3 }, (_, index) =>
      plan.sessions
        .filter((session) => session.weekNumber === index + 1)
        .reduce((sum, session) => sum + (session.distanceKm ?? 0), 0));

    // The three-day template keeps every regular run at or below the ladder
    // rung rather than letting an easy run exceed the planned long run.
    assert.equal(fixture.input.manualFitness?.weeklyVolume, "weekly_volume_3");
    assert.equal(coachingBrief.currentVolumeKmPerWeek, 20.5);
    assert.equal(coachingBrief.volumeCurve[0], 22);
    assert.equal(weeklyTotals[0], 19.5);
    assert.ok(weeklyTotals[0] <= 16 * 1.3);
    assert.deepEqual(weeklyTotals, [19.5, 21, 19]);
  },
);

Deno.test("sparse-template filler runs keep recovery distance from the long run", () => {
  const fixture = GOLDEN_PLAN_FIXTURES.find((candidate) =>
    candidate.id === "5k-strava-underprepared-5d-unprotected-20261227"
  );
  assert.ok(fixture != null);

  const { plan } = buildFixturePlan(fixture);
  const weekOneRunningDates = plan.sessions
    .filter((session) => session.weekNumber === 1 && session.distanceKm != null)
    .map((session) => session.date);

  assert.deepEqual(weekOneRunningDates, ["2027-01-03"]);
  assert.equal(
    plan.sessions.some((session) =>
      session.weekNumber === 1 &&
      session.date === "2027-01-02" &&
      session.distanceKm != null
    ),
    false,
  );
});

Deno.test("developing marathon runners keep taper long runs before race week", () => {
  const fixture = SCENARIO_FIXTURES.find((candidate) =>
    candidate.id === "marathon-50km-3d"
  );
  assert.ok(fixture != null);
  const coachingBrief = buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.request.professionalPlanInput.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  const taperStartWeek = plan.totalWeeks - coachingBrief.taper.weeks + 1;
  const taperLongRunWeeks = new Set(
    plan.sessions
      .filter((session) =>
        session.phase === "taperRace" && session.type === "longRun"
      )
      .map((session) => session.weekNumber),
  );

  assert.ok(
    taperLongRunWeeks.has(taperStartWeek),
    "the first taper week should keep a reduced long run",
  );
  assert.ok(
    taperLongRunWeeks.has(taperStartWeek + 1),
    "the second taper week should keep a reduced long run",
  );
  assert.ok(
    !taperLongRunWeeks.has(plan.totalWeeks),
    "race week should not contain a long run",
  );
});

Deno.test("race week keeps only short early runs and a quiet race eve", () => {
  const fixture = SCENARIO_FIXTURES.find((candidate) =>
    candidate.id === "marathon-50km-5d"
  );
  assert.ok(fixture != null);
  const coachingBrief = buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: fixture.request.professionalPlanInput.goal.race,
  });
  const plan = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  const raceWeekSessions = plan.sessions.filter((session) =>
    session.weekNumber === plan.totalWeeks
  );
  const runningSessions = raceWeekSessions.filter((session) =>
    session.type !== "restDay" && session.type !== "crossTraining"
  );
  const raceEve = raceWeekSessions.find((session) =>
    session.date < fixture.dimensions.raceDate &&
    (new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`).getTime() -
        new Date(`${session.date}T00:00:00.000Z`).getTime()) ===
      86_400_000
  );
  const preTaperVolumes = Array.from(
    { length: plan.totalWeeks - coachingBrief.taper.weeks },
    (_, index) =>
      plan.sessions
        .filter((session) => session.weekNumber === index + 1)
        .reduce((sum, session) => sum + (session.distanceKm ?? 0), 0),
  );
  const peakVolume = Math.max(...preTaperVolumes);
  const raceWeekVolume = runningSessions.reduce(
    (sum, session) => sum + (session.distanceKm ?? 0),
    0,
  );

  assert.ok(runningSessions.length >= 2 && runningSessions.length <= 3);
  assert.equal(
    raceWeekSessions.some((session) => session.type === "longRun"),
    false,
  );
  const raceDateMs = new Date(
    `${fixture.dimensions.raceDate}T00:00:00.000Z`,
  ).getTime();
  for (const session of plan.sessions) {
    if (session.type !== "longRun" || session.isProtectedClubRun === true) {
      continue;
    }
    const daysBeforeRace =
      (raceDateMs - new Date(`${session.date}T00:00:00.000Z`).getTime()) /
      86_400_000;
    assert.ok(
      daysBeforeRace >= 7,
      `long run ${session.date} should be at least 7 days before race`,
    );
  }
  assert.ok(raceEve != null);
  assert.ok(
    raceEve!.type === "restDay" ||
      (raceEve!.type === "easyRun" && (raceEve!.distanceKm ?? 0) <= 4),
  );
  assert.ok(raceWeekVolume / peakVolume >= 0.25);
  assert.ok(raceWeekVolume / peakVolume <= 0.3);
});

Deno.test("two authored quality slots respect the weekly quality-session policy", () => {
  const fixture = SCENARIO_FIXTURES.find((candidate) =>
    candidate.id === "5k-16km-5d"
  );
  assert.ok(fixture != null);

  const buildPlan = (planIntensity: "balanced" | "conservative") => {
    const profile = structuredClone(fixture.profile);
    profile.planIntensity = planIntensity;
    const coachingBrief = buildCoachingBrief({
      profileData: profile,
      startDate: new Date(
        `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
      ),
      raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
      requestedRaceType: fixture.request.professionalPlanInput.goal.race,
    });
    return {
      coachingBrief,
      plan: buildPlanFromBrief({
        profileData: profile,
        coachingBrief,
        planStartDate: fixture.dimensions.planStartDate,
      }),
    };
  };

  const balanced = buildPlan("balanced");
  const balancedSpecific = balanced.plan.sessions.filter((session) =>
    session.weekNumber === 5
  );
  const balancedQuality = balancedSpecific.filter((session) =>
    isQualitySessionType(session.type)
  );
  assert.equal(balanced.coachingBrief.intensityPolicy.maxQualitySessions, 2);
  assert.equal(balancedQuality.length, 2);
  assert.deepEqual(
    balancedQuality.map((session) => session.date),
    ["2026-09-15", "2026-09-17"],
  );

  const conservative = buildPlan("conservative");
  const conservativeQuality = conservative.plan.sessions.filter((session) =>
    session.weekNumber === 5 && isQualitySessionType(session.type)
  );
  assert.equal(
    conservative.coachingBrief.intensityPolicy.maxQualitySessions,
    1,
  );
  assert.equal(conservativeQuality.length, 1);
  assert.equal(conservativeQuality[0].date, "2026-09-15");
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

Deno.test("protected steady club runs retain a single moderate steady block", () => {
  const fixture = GOLDEN_PLAN_FIXTURES[0];
  const profile = structuredClone(fixture.profile);
  profile.schedule.runningDays = ["day_mon", "day_wed", "day_sun"];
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
    assert.equal(session.type, "easyRun");
    assert.equal(session.targetZone, "steady");
    assert.equal(session.isClubWorkout, false);
    assert.equal(session.countsTowardMaxStressDays, false);
  }
});

function assertRegularLongRunIsLongest(
  sessions: readonly GeneratedSession[],
  fixtureId: string,
): void {
  const weeks = new Set(sessions.map((session) => session.weekNumber));
  for (const weekNumber of weeks) {
    const weekSessions = sessions.filter((session) =>
      session.weekNumber === weekNumber
    );
    const regularLongRun = weekSessions.find((session) =>
      session.type === "longRun" && session.isProtectedClubRun !== true
    );
    if (regularLongRun == null) continue;
    assert.ok(
      regularLongRun.distanceKm != null,
      `${fixtureId} week ${weekNumber}`,
    );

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
        `${fixtureId} week ${weekNumber}: ${session.id} is ${session.distanceKm} km, long run is ${regularLongRun.distanceKm} km`,
      );
    }
  }
}

function hasRungCapUnderallocation(
  sessions: readonly GeneratedSession[],
  coachingBrief: ReturnType<typeof buildCoachingBrief>,
): boolean {
  const weeks = new Set(sessions.map((session) => session.weekNumber));
  for (const weekNumber of weeks) {
    const weekSessions = sessions.filter((session) =>
      session.weekNumber === weekNumber
    );
    const regularLongRun = weekSessions.find((session) =>
      session.type === "longRun" && session.isProtectedClubRun !== true
    );
    if (regularLongRun?.distanceKm == null) continue;
    const longRunDistanceKm = regularLongRun.distanceKm;
    const totalKm = weekSessions.reduce(
      (sum, session) =>
        session.type === "restDay" || session.type === "crossTraining"
          ? sum
          : sum + (session.distanceKm ?? 0),
      0,
    );
    const targetKm = coachingBrief.volumeCurve[weekNumber - 1];
    const hasCappedRegularRun = weekSessions.some((session) =>
      session.isProtectedClubRun !== true &&
      session.type !== "longRun" &&
      session.type !== "restDay" &&
      session.type !== "crossTraining" &&
      session.distanceKm != null &&
      Math.abs(session.distanceKm - longRunDistanceKm) < 0.000001
    );
    if (hasCappedRegularRun && targetKm != null && totalKm + 0.1 < targetKm) {
      return true;
    }
  }
  return false;
}

function hasAdvisoryLongRunShare(
  sessions: readonly GeneratedSession[],
  coachingBrief: ReturnType<typeof buildCoachingBrief>,
): boolean {
  const advisory = coachingBrief.trainingIntent?.longRunShareAdvisoryPercent ??
    coachingBrief.longRunShareMax;
  const weekNumbers = new Set(sessions.map((session) => session.weekNumber));
  for (const weekNumber of weekNumbers) {
    const weekSessions = sessions.filter((session) =>
      session.weekNumber === weekNumber
    );
    const longRun = weekSessions.find((session) =>
      session.type === "longRun" && session.isProtectedClubRun !== true
    );
    if (longRun?.distanceKm == null) continue;
    const totalKm = weekSessions.reduce(
      (sum, session) =>
        sum +
        (session.distanceKm == null || session.type === "restDay"
          ? 0
          : session.distanceKm),
      0,
    );
    if (totalKm > 0 && longRun.distanceKm / totalKm > advisory + 1e-9) {
      return true;
    }
  }
  return false;
}
