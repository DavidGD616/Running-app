import { strict as assert } from "node:assert";
import { ProfessionalPlanInputSchema } from "./schema.ts";
import {
  acuteChronicWorkloadRatios,
  assertAcuteChronicWorkloadRatio,
  assertEasyDistanceShare,
  assertGoldenPlanInvariants,
  assertHardDaySpacing,
  assertLongRunDistanceShare,
  assertWeeklyVolume,
  createGoldenPlanEdgeFixtures,
  createGoldenPlanFixtures,
  DEFAULT_GOLDEN_PLAN_INVARIANTS,
  GOLDEN_CLUB_RUN_EFFORTS,
  GOLDEN_FITNESS_SOURCES,
  GOLDEN_PLAN_EDGE_COVERAGE,
  GOLDEN_PLAN_EDGE_FIXTURES,
  GOLDEN_PLAN_FIXTURES,
  GOLDEN_RACE_KEYS,
  GOLDEN_READINESS_LEVELS,
  GOLDEN_SHORT_NOTICE_MAX_DAYS,
  GOLDEN_TRAINING_DAYS,
  type GoldenPlanLike,
  type GoldenPlanSession,
} from "./fixtures/golden-plan-fixtures.ts";

Deno.test("golden plan fixtures form a deterministic 64-case coverage matrix", () => {
  assert.equal(GOLDEN_PLAN_FIXTURES.length, 64);
  assert.ok(
    GOLDEN_PLAN_FIXTURES.length >= 60 && GOLDEN_PLAN_FIXTURES.length <= 80,
    "the Phase 0 matrix should remain intentionally bounded",
  );
  assert.deepEqual(createGoldenPlanFixtures(), GOLDEN_PLAN_FIXTURES);
  assert.equal(
    new Set(GOLDEN_PLAN_FIXTURES.map((fixture) => fixture.id)).size,
    GOLDEN_PLAN_FIXTURES.length,
    "fixture identifiers must be stable and unique",
  );

  for (const race of GOLDEN_RACE_KEYS) {
    for (const fitnessSource of GOLDEN_FITNESS_SOURCES) {
      for (const readiness of GOLDEN_READINESS_LEVELS) {
        const cell = GOLDEN_PLAN_FIXTURES.filter((fixture) =>
          fixture.dimensions.race === race &&
          fixture.dimensions.fitnessSource === fitnessSource &&
          fixture.dimensions.readiness === readiness
        );
        assert.equal(
          cell.length,
          2,
          `${race}/${fitnessSource}/${readiness} must have two date variants`,
        );
        assert.equal(
          new Set(cell.map((fixture) => fixture.dimensions.planStartDate)).size,
          2,
          `${race}/${fitnessSource}/${readiness} must exercise distinct starts`,
        );
        assert.deepEqual(
          new Set(cell.map((fixture) => fixture.dimensions.clubRunVariant)),
          new Set(["protected", "unprotected"]),
          `${race}/${fitnessSource}/${readiness} must cover both club-run states`,
        );
      }

      const observedTrainingDays = new Set(
        GOLDEN_PLAN_FIXTURES.filter((fixture) =>
          fixture.dimensions.race === race &&
          fixture.dimensions.fitnessSource === fitnessSource
        ).map((fixture) => fixture.dimensions.trainingDays),
      );
      assert.deepEqual(
        observedTrainingDays,
        new Set(GOLDEN_TRAINING_DAYS),
        `${race}/${fitnessSource} must cover three through seven training days`,
      );
    }
  }
});

Deno.test("golden plan fixtures remain schema-valid inputs with matching club-run commitments", () => {
  for (const fixture of GOLDEN_PLAN_FIXTURES) {
    const parsed = ProfessionalPlanInputSchema.parse(fixture.input);
    assert.equal(parsed.fitnessSource, fixture.dimensions.fitnessSource);
    assert.equal(
      parsed.schedule.trainingDays,
      fixture.dimensions.trainingDays,
      fixture.id,
    );
    assert.equal(parsed.goal.raceDate, fixture.dimensions.raceDate, fixture.id);
    assert.equal(
      fixture.expectations.readiness,
      fixture.dimensions.readiness,
      fixture.id,
    );

    const profileSchedule = fixture.profile.schedule;
    assert.equal(
      profileSchedule.runningDays.length,
      fixture.dimensions.trainingDays,
      `${fixture.id} profile schedule must mirror trainingDays`,
    );
    assert.ok(
      profileSchedule.runningDays.includes(profileSchedule.longRunDay),
      `${fixture.id} running days must include the long-run day`,
    );
    assert.equal(profileSchedule.clubRuns.length, 1, fixture.id);
    assert.deepEqual(
      parsed.schedule.clubRuns,
      profileSchedule.clubRuns,
      `${fixture.id} request and profile must carry the same club commitment`,
    );
    const clubRun = profileSchedule.clubRuns[0];
    assert.ok(
      clubRun.days.every((day) => profileSchedule.runningDays.includes(day)),
      `${fixture.id} club days must be selected running days`,
    );
    assert.equal(
      clubRun.isProtected,
      fixture.dimensions.clubRunVariant === "protected",
      fixture.id,
    );

    if (fixture.dimensions.fitnessSource === "manual") {
      assert.ok(fixture.input.manualFitness != null, fixture.id);
      assert.equal(fixture.input.stravaCoachingProfile, undefined, fixture.id);
      assert.ok(fixture.profile.manualFitness != null, fixture.id);
    } else {
      assert.ok(fixture.input.stravaCoachingProfile != null, fixture.id);
      assert.equal(fixture.input.manualFitness, undefined, fixture.id);
      assert.ok(fixture.profile.stravaCoachingProfile != null, fixture.id);
    }

    const expectedLongRunShare = fixture.dimensions.race === "race_marathon"
      ? 0.35
      : 0.3;
    assert.equal(
      fixture.expectations.invariants.minimumEasyDistanceShare,
      0.8,
      fixture.id,
    );
    assert.equal(
      fixture.expectations.invariants.maximumLongRunDistanceShare,
      expectedLongRunShare,
      fixture.id,
    );
    assert.equal(
      fixture.expectations.invariants.maximumAcuteChronicWorkloadRatio,
      1.3,
      fixture.id,
    );
  }
});

Deno.test("golden edge fixtures deterministically cover Phase 0 planning boundaries", () => {
  assert.equal(
    GOLDEN_PLAN_EDGE_FIXTURES.length,
    GOLDEN_CLUB_RUN_EFFORTS.length * 2,
    "each club effort should have protected and unprotected edge coverage",
  );
  assert.deepEqual(createGoldenPlanEdgeFixtures(), GOLDEN_PLAN_EDGE_FIXTURES);
  assert.equal(
    new Set(GOLDEN_PLAN_EDGE_FIXTURES.map((fixture) => fixture.id)).size,
    GOLDEN_PLAN_EDGE_FIXTURES.length,
    "edge fixture identifiers must be stable and unique",
  );
  assert.deepEqual(
    new Set(GOLDEN_PLAN_EDGE_FIXTURES.flatMap((fixture) => fixture.coverage)),
    new Set(GOLDEN_PLAN_EDGE_COVERAGE),
    "every declared edge coverage dimension must have a fixture",
  );

  for (const fixture of GOLDEN_PLAN_EDGE_FIXTURES) {
    const parsed = ProfessionalPlanInputSchema.parse(fixture.input);
    assert.equal(
      parsed.schedule.longRunDay,
      fixture.dimensions.preferredLongRunDay,
      fixture.id,
    );
    assert.deepEqual(
      parsed.schedule.clubRuns,
      fixture.profile.schedule.clubRuns,
      `${fixture.id} request and profile must carry the same club commitment`,
    );
    assert.equal(parsed.schedule.clubRuns.length, 1, fixture.id);
    const clubRun = parsed.schedule.clubRuns[0];
    assert.equal(clubRun.effort, fixture.dimensions.clubRunEffort, fixture.id);
    assert.equal(
      clubRun.isProtected,
      fixture.dimensions.clubRunVariant === "protected",
      fixture.id,
    );
    assert.ok(
      clubRun.days.every((day) =>
        fixture.profile.schedule.runningDays.includes(day)
      ),
      `${fixture.id} club days must be selected running days`,
    );
  }

  const fixtureFor = (coverage: (typeof GOLDEN_PLAN_EDGE_COVERAGE)[number]) => {
    const fixture = GOLDEN_PLAN_EDGE_FIXTURES.find((candidate) =>
      candidate.coverage.includes(coverage)
    );
    assert.ok(fixture, `missing ${coverage} edge fixture`);
    return fixture;
  };

  const noRaceDate = fixtureFor("no_race_date");
  assert.equal(noRaceDate.dimensions.raceDateMode, "none");
  assert.equal(noRaceDate.dimensions.raceDate, null);
  assert.equal(noRaceDate.dimensions.daysUntilRace, null);
  assert.equal(noRaceDate.input.goal.hasRaceDate, false);
  assert.equal(
    ProfessionalPlanInputSchema.parse(noRaceDate.input).goal.raceDate,
    undefined,
  );

  const shortNoticeFixtures = GOLDEN_PLAN_EDGE_FIXTURES.filter((fixture) =>
    fixture.coverage.includes("short_notice")
  );
  assert.ok(
    shortNoticeFixtures.length > 0,
    "short-notice coverage is required",
  );
  for (const fixture of shortNoticeFixtures) {
    if (fixture.dimensions.raceDateMode !== "short_notice") {
      throw new Error(`${fixture.id} must declare short-notice dimensions.`);
    }
    assert.ok(fixture.dimensions.daysUntilRace > 0, fixture.id);
    assert.ok(
      fixture.dimensions.daysUntilRace <= GOLDEN_SHORT_NOTICE_MAX_DAYS,
      fixture.id,
    );
    assert.equal(fixture.input.goal.hasRaceDate, true, fixture.id);
  }

  const expectedSemantics = {
    easy_social: {
      sessionType: "easyRun",
      targetZone: "easy",
      isClubWorkout: false,
      countsTowardMaxStressDays: false,
    },
    steady: {
      sessionType: "easyRun",
      targetZone: "steady",
      isClubWorkout: false,
      countsTowardMaxStressDays: false,
    },
    workout: {
      sessionType: "tempoRun",
      targetZone: "tempo",
      isClubWorkout: true,
      countsTowardMaxStressDays: true,
    },
    // Variable club sessions deliberately retain steady, not easy, semantics.
    varies: {
      sessionType: "easyRun",
      targetZone: "steady",
      isClubWorkout: false,
      countsTowardMaxStressDays: false,
    },
  } as const;
  for (const effort of GOLDEN_CLUB_RUN_EFFORTS) {
    const variants = GOLDEN_PLAN_EDGE_FIXTURES.filter((fixture) =>
      fixture.dimensions.clubRunEffort === effort
    );
    assert.deepEqual(
      new Set(variants.map((fixture) => fixture.dimensions.clubRunVariant)),
      new Set(["protected", "unprotected"]),
      `${effort} must have both club-run protection variants`,
    );
    for (const fixture of variants) {
      assert.deepEqual(
        fixture.expectations.clubRun,
        expectedSemantics[effort],
        `${fixture.id} must retain its declared club effort semantics`,
      );
    }
  }

  const collision = fixtureFor("protected_long_run_collision");
  assert.equal(collision.dimensions.clubRunVariant, "protected");
  assert.ok(
    collision.profile.schedule.clubRuns[0].days.includes(
      collision.dimensions.preferredLongRunDay,
    ),
    "the protected club run must collide with the preferred long-run day",
  );
  assert.deepEqual(collision.expectations.longRunCollision, {
    weekNumber: 1,
    expectedMergedSessionType: "longRun",
    expectedDay: collision.dimensions.preferredLongRunDay,
  });

  const protectedTaperWorkout = fixtureFor(
    "protected_workout_zero_quality_taper",
  );
  assert.equal(protectedTaperWorkout.dimensions.clubRunVariant, "protected");
  assert.equal(protectedTaperWorkout.dimensions.clubRunEffort, "workout");
  assert.deepEqual(protectedTaperWorkout.expectations.zeroQualityTaper, {
    expectedPhase: "taperRace",
    maximumRegularQualitySessions: 0,
  });
  assert.equal(
    protectedTaperWorkout.expectations.invariantMode,
    "protected_commitment_exception",
  );

  const protectedDeloadClub = fixtureFor(
    "protected_club_volume_above_deload_target",
  );
  assert.equal(protectedDeloadClub.dimensions.clubRunVariant, "protected");
  assert.equal(protectedDeloadClub.dimensions.clubRunEffort, "varies");
  assert.deepEqual(
    protectedDeloadClub.expectations.protectedClubAboveDeloadTarget,
    {
      expectedDeloadWeekNumber: 4,
      protectedDistanceKm: 40,
      mustExceedBriefVolumeCurve: true,
    },
  );
  assert.equal(
    protectedDeloadClub.expectations.invariantMode,
    "protected_commitment_exception",
  );
});

Deno.test("golden invariant helpers accept a safe deterministic arithmetic plan", () => {
  const plan = safeArithmeticPlan();
  const thresholds = {
    ...DEFAULT_GOLDEN_PLAN_INVARIANTS,
    acuteChronicBaselineKm: 30,
    weeklyVolume: {
      minimumKm: 30,
      maximumKm: 30,
      maximumWeekOverWeekIncreaseRatio: 1,
    },
  };

  const report = assertGoldenPlanInvariants(plan, thresholds);
  assert.deepEqual([...report.weeklyVolumesKm.values()], [30, 30, 30, 30, 30]);
  assert.equal(report.easyDistanceShare.share, 1);
  assert.equal(report.longRunDistanceShare.share, 0.2);
  assert.ok(report.hardTrainingDates.length >= 2);
  assert.ok(
    report.acuteChronicWorkloadRatios.every((entry) => entry.ratio === 1),
  );
});

Deno.test("golden invariant helpers reject excessive load and unsafe spacing", () => {
  const plan: GoldenPlanLike = {
    totalWeeks: 2,
    sessions: [
      session("w1-easy", "2026-09-07", 1, "easyRun", 5),
      session("w1-long", "2026-09-08", 1, "longRun", 25),
      session("w1-tempo", "2026-09-09", 1, "tempoRun", 20),
      session("w1-intervals", "2026-09-10", 1, "intervals", 0),
      session("w2-easy", "2026-09-14", 2, "easyRun", 5),
      session("w2-long", "2026-09-15", 2, "longRun", 25),
    ],
  };

  assert.throws(
    () => assertWeeklyVolume(plan, { maximumKm: 30 }),
    /Weekly volume for week 1/,
  );
  assert.throws(() => assertHardDaySpacing(plan, 2), /Hard-day spacing/);
  assert.throws(
    () => assertEasyDistanceShare(plan, 0.8),
    /Easy distance share/,
  );
  assert.throws(
    () => assertLongRunDistanceShare(plan, 0.3),
    /Long-run distance share/,
  );
  assert.throws(
    () =>
      assertAcuteChronicWorkloadRatio(plan, {
        baselineWeeklyVolumeKm: 10,
        maximumRatio: 1.3,
      }),
    /ACWR for week 1/,
  );

  const ratios = acuteChronicWorkloadRatios(plan, {
    baselineWeeklyVolumeKm: 10,
  });
  assert.equal(ratios[0].ratio, 5);
});

function safeArithmeticPlan(): GoldenPlanLike {
  const sessions: GoldenPlanSession[] = [];
  const start = new Date("2026-09-07T00:00:00.000Z");
  for (let weekNumber = 1; weekNumber <= 5; weekNumber += 1) {
    const weekStart = new Date(start);
    weekStart.setUTCDate(start.getUTCDate() + (weekNumber - 1) * 7);
    sessions.push(
      session(
        `w${weekNumber}-easy`,
        dateOnly(weekStart, 1),
        weekNumber,
        "easyRun",
        24,
      ),
      session(
        `w${weekNumber}-long`,
        dateOnly(weekStart, 6),
        weekNumber,
        "longRun",
        6,
      ),
    );
  }
  // Zero-distance quality markers exercise spacing without changing the simple
  // workload arithmetic above; this is not a generated-plan baseline.
  sessions.push(
    session("w1-tempo", dateOnly(start, 0), 1, "tempoRun", null),
    session("w1-intervals", dateOnly(start, 3), 1, "intervals", null),
  );

  return { totalWeeks: 5, sessions };
}

function session(
  id: string,
  date: string,
  weekNumber: number,
  type: string,
  distanceKm: number | null,
): GoldenPlanSession {
  return { id, date, weekNumber, type, distanceKm };
}

function dateOnly(start: Date, daysToAdd: number): string {
  const date = new Date(start);
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}
