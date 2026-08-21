import { strict as assert } from "node:assert";
import { buildCoachingBrief } from "./coaching-brief.ts";
import {
  buildPlanFromBrief,
  type DeterministicPlanDraft,
} from "./plan-builder.ts";
import { summarizePlan } from "./plan-report.ts";
import { SCENARIO_FIXTURES } from "./test-fixtures/scenarios.ts";

const STANDARD_LONG_RUN_TARGETS = {
  race_5k: 11,
  race_10k: 15,
  race_half_marathon: 21,
  race_marathon: 32,
} as const;

Deno.test("integrated acceptance: standard plans reach their long-run target in the pre-race window", () => {
  for (const race of Object.keys(STANDARD_LONG_RUN_TARGETS) as Array<
    keyof typeof STANDARD_LONG_RUN_TARGETS
  >) {
    const fixture = SCENARIO_FIXTURES
      .filter((candidate) => candidate.request.professionalPlanInput.goal.race === race)
      .sort((left, right) =>
        right.dimensions.currentBaseKmPerWeek -
        left.dimensions.currentBaseKmPerWeek
      )[0];
    assert.ok(fixture, `missing fixture for ${race}`);

    const draft = draftFor(fixture);
    const summary = summarizePlan(draft);
    const target = STANDARD_LONG_RUN_TARGETS[race];
    const windowStart = Math.max(1, draft.totalWeeks - 4);
    const windowEnd = Math.max(windowStart, draft.totalWeeks - 2);

    assert.ok(
      summary.peakLongRunKm >= target - 0.1,
      `${race}: peak long run ${summary.peakLongRunKm} km is below ${target} km`,
    );
    assert.ok(
      summary.peakLongRunWeekNumber >= windowStart &&
        summary.peakLongRunWeekNumber <= windowEnd,
      `${race}: peak long run is in week ${summary.peakLongRunWeekNumber}, expected ${windowStart}-${windowEnd}`,
    );
  }
});

Deno.test("integrated acceptance: eligible race phases contain quality work", () => {
  for (const race of Object.keys(STANDARD_LONG_RUN_TARGETS) as Array<
    keyof typeof STANDARD_LONG_RUN_TARGETS
  >) {
    const fixture = SCENARIO_FIXTURES
      .filter((candidate) => candidate.request.professionalPlanInput.goal.race === race)
      .sort((left, right) =>
        right.dimensions.currentBaseKmPerWeek -
        left.dimensions.currentBaseKmPerWeek
      )[0];
    assert.ok(fixture, `missing fixture for ${race}`);
    const summary = summarizePlan(draftFor(fixture));

    for (const phase of ["build", "specific", "peak"] as const) {
      const phaseWeeks = summary.weeks.filter((week) => week.phase === phase);
      if (phaseWeeks.length === 0) continue;
      assert.ok(
        phaseWeeks.some((week) => week.qualitySessionCount > 0),
        `${fixture.id}: ${phase} has no quality session`,
      );
    }
  }
});

Deno.test("integrated acceptance: feasibility is measured from current base", () => {
  const source = SCENARIO_FIXTURES.find((fixture) =>
    fixture.id === "marathon-50km-5d"
  );
  assert.ok(source, "missing marathon fixture");

  const profile = structuredClone(source.profile) as Record<string, unknown>;
  const strava = profile.stravaCoachingProfile as Record<string, unknown>;
  const currentBase = strava.currentBase as Array<Record<string, unknown>>;
  const weeklyVolume = currentBase.find((point) =>
    point.metric === "current_base_median_weekly_km"
  );
  assert.ok(weeklyVolume, "missing current weekly-volume evidence");
  weeklyVolume.value = 31.6;

  const brief = buildCoachingBrief({
    profileData: profile,
    startDate: new Date("2026-08-17T00:00:00.000Z"),
    raceDate: new Date("2026-12-20T00:00:00.000Z"),
    requestedRaceType: "race_marathon",
  });

  assert.notEqual(
    brief.feasibility.verdict,
    "reachable",
    "raising the aspirational curve must not improve the feasibility verdict",
  );
});

function draftFor(fixture: (typeof SCENARIO_FIXTURES)[number]): DeterministicPlanDraft {
  const input = fixture.request.professionalPlanInput;
  const coachingBrief = buildCoachingBrief({
    profileData: fixture.profile,
    startDate: new Date(`${fixture.dimensions.planStartDate}T00:00:00.000Z`),
    raceDate: new Date(`${fixture.dimensions.raceDate}T00:00:00.000Z`),
    requestedRaceType: input.goal.race,
  });
  const draft = buildPlanFromBrief({
    profileData: fixture.profile,
    coachingBrief,
    planStartDate: fixture.dimensions.planStartDate,
  });
  assert.equal(draft instanceof Response, false, fixture.id);
  return draft as DeterministicPlanDraft;
}
