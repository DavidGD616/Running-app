import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "../coaching-brief.ts";
import {
  buildPlanFromBrief,
  type DeterministicPlanDraft,
} from "../plan-builder.ts";
import { GeneratePlanRequestSchema } from "../schema.ts";
import { SCENARIO_FIXTURES } from "./scenarios.ts";

const EXPECTED_PLAN_START_DATE = "2026-08-17";
const EXPECTED_TRAINING_DAYS = [3, 4, 5] as const;
const EXPECTED_RACE_MATRIX = [
  {
    race: "race_marathon",
    raceType: "marathon",
    planLengthWeeks: 18,
    currentBaseVolumesKm: [50, 35, 20],
  },
  {
    race: "race_half_marathon",
    raceType: "halfMarathon",
    planLengthWeeks: 14,
    currentBaseVolumesKm: [30],
  },
  {
    race: "race_10k",
    raceType: "tenK",
    planLengthWeeks: 10,
    currentBaseVolumesKm: [25],
  },
  {
    race: "race_5k",
    raceType: "fiveK",
    planLengthWeeks: 8,
    currentBaseVolumesKm: [16],
  },
] as const;

Deno.test("scenario fixtures build valid deterministic briefs and drafts", () => {
  assert.equal(SCENARIO_FIXTURES.length, 18);
  assert.ok(Object.isFrozen(SCENARIO_FIXTURES));

  for (const expectedRace of EXPECTED_RACE_MATRIX) {
    const raceFixtures = SCENARIO_FIXTURES.filter((fixture) =>
      fixture.dimensions.race === expectedRace.race
    );

    assert.equal(
      raceFixtures.length,
      expectedRace.currentBaseVolumesKm.length * EXPECTED_TRAINING_DAYS.length,
      expectedRace.race,
    );
    assert.deepEqual(
      [...new Set(raceFixtures.map((fixture) => fixture.dimensions.raceType))],
      [expectedRace.raceType],
      expectedRace.race,
    );
    assert.deepEqual(
      [
        ...new Set(
          raceFixtures.map((fixture) => fixture.dimensions.planLengthWeeks),
        ),
      ],
      [expectedRace.planLengthWeeks],
      expectedRace.race,
    );
    assert.deepEqual(
      [
        ...new Set(
          raceFixtures.map((fixture) =>
            fixture.dimensions.currentBaseKmPerWeek
          ),
        ),
      ].sort((left, right) => left - right),
      [...expectedRace.currentBaseVolumesKm].sort(
        (left, right) => left - right,
      ),
      expectedRace.race,
    );
    assert.deepEqual(
      [
        ...new Set(
          raceFixtures.map((fixture) => fixture.dimensions.trainingDays),
        ),
      ].sort((left, right) => left - right),
      [...EXPECTED_TRAINING_DAYS],
      expectedRace.race,
    );
    assert.ok(
      raceFixtures.every((fixture) =>
        fixture.dimensions.planStartDate === EXPECTED_PLAN_START_DATE &&
        new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`).getUTCDay() ===
          0
      ),
      expectedRace.race,
    );

    for (const currentBaseKmPerWeek of expectedRace.currentBaseVolumesKm) {
      for (const trainingDays of EXPECTED_TRAINING_DAYS) {
        assert.equal(
          raceFixtures.filter((fixture) =>
            fixture.dimensions.currentBaseKmPerWeek ===
              currentBaseKmPerWeek &&
            fixture.dimensions.trainingDays === trainingDays
          ).length,
          1,
          `${expectedRace.race}-${currentBaseKmPerWeek}km-${trainingDays}d`,
        );
      }
    }
  }

  for (const fixture of SCENARIO_FIXTURES) {
    assert.doesNotThrow(() => {
      assert.ok(Object.isFrozen(fixture), fixture.id);
      assert.ok(Object.isFrozen(fixture.request), fixture.id);
      assert.ok(
        Object.isFrozen(fixture.request.professionalPlanInput),
        fixture.id,
      );
      assert.ok(Object.isFrozen(fixture.profile), fixture.id);
      assert.ok(Object.isFrozen(fixture.profile.schedule), fixture.id);
      assert.ok(
        Object.isFrozen(fixture.profile.stravaCoachingProfile),
        fixture.id,
      );
      assert.ok(
        Object.isFrozen(
          fixture.request.professionalPlanInput.stravaCoachingProfile
            ?.currentBase,
        ),
        fixture.id,
      );

      const parsedRequest = GeneratePlanRequestSchema.parse(fixture.request);
      const input = parsedRequest.professionalPlanInput;
      assert.ok(input != null, fixture.id);

      const coachingBrief = buildCoachingBrief({
        profileData: fixture.profile,
        startDate: new Date(
          `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
        ),
        raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
        requestedRaceType: input.goal.race,
      });
      const repeatedCoachingBrief = buildCoachingBrief({
        profileData: fixture.profile,
        startDate: new Date(
          `${fixture.dimensions.planStartDate}T00:00:00.000Z`,
        ),
        raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
        requestedRaceType: input.goal.race,
      });
      assert.deepEqual(repeatedCoachingBrief, coachingBrief, fixture.id);

      assert.equal(coachingBrief.raceType, fixture.dimensions.raceType);
      assert.equal(
        coachingBrief.planLengthWeeks,
        fixture.dimensions.planLengthWeeks,
      );
      assert.equal(
        coachingBrief.weeklyRunDays,
        fixture.dimensions.trainingDays,
      );
      assert.equal(
        coachingBrief.currentVolumeKmPerWeek,
        fixture.dimensions.currentBaseKmPerWeek,
      );
      assert.equal(
        new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`).getUTCDay(),
        0,
        fixture.id,
      );
      assert.equal(
        coachingBrief.volumeCurve.length,
        coachingBrief.planLengthWeeks,
      );
      assert.ok(coachingBrief.phaseStrategy.length > 0, fixture.id);

      const draft: DeterministicPlanDraft = buildPlanFromBrief({
        profileData: fixture.profile,
        coachingBrief,
        planStartDate: fixture.dimensions.planStartDate,
      });
      const repeatedDraft: DeterministicPlanDraft = buildPlanFromBrief({
        profileData: fixture.profile,
        coachingBrief: repeatedCoachingBrief,
        planStartDate: fixture.dimensions.planStartDate,
      });
      assert.deepEqual(repeatedDraft, draft, fixture.id);

      assert.equal(draft.schemaVersion, 1, fixture.id);
      assert.equal(draft.raceType, fixture.dimensions.raceType, fixture.id);
      assert.equal(
        draft.totalWeeks,
        fixture.dimensions.planLengthWeeks,
        fixture.id,
      );
      assert.equal(draft.planStartDate, fixture.dimensions.planStartDate);
      assert.equal(draft.sessions.length, draft.totalWeeks * 7, fixture.id);
    }, fixture.id);
  }
});
