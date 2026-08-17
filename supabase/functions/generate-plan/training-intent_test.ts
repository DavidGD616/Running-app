import { strict as assert } from "node:assert";
import {
  TRAINING_INTENT_LONG_RUN_TARGETS,
  trainingIntentPolicyFor,
} from "./training-intent.ts";

const RACES = ["fiveK", "tenK", "halfMarathon", "marathon"] as const;
const INTENSITIES = ["conservative", "balanced", "ambitious"] as const;

Deno.test("training intent produces distinct coordinated tiers for every race", () => {
  for (const raceType of RACES) {
    const policies = INTENSITIES.map((planIntensity) =>
      trainingIntentPolicyFor({
        planIntensity,
        raceType,
        readinessLevel: "raceReady",
        planLengthWeeks: 18,
        weeklyRunDays: 5,
      })
    );

    assert.deepEqual(
      policies.map((policy) => policy.appliedTier),
      ["steady", "standard", "allIn"],
    );
    assert.deepEqual(
      policies.map((policy) => policy.longRunTargetKm),
      [10, 11, 12].map((_, index) =>
        TRAINING_INTENT_LONG_RUN_TARGETS[raceType][
          ["steady", "standard", "allIn"][index] as "steady" | "standard" | "allIn"
        ]
      ),
    );
    assert.ok(policies[0].weeklyRampFactor < policies[1].weeklyRampFactor);
    assert.ok(policies[1].weeklyRampFactor < policies[2].weeklyRampFactor);
    assert.ok(policies[0].acwrBound < policies[1].acwrBound);
    assert.ok(policies[1].acwrBound < policies[2].acwrBound);
    assert.ok(
      policies[0].longRunShareAdvisoryPercent <
        policies[1].longRunShareAdvisoryPercent,
    );
    assert.ok(
      policies[1].longRunShareAdvisoryPercent <
        policies[2].longRunShareAdvisoryPercent,
    );
  }
});

Deno.test("All-In downgrades to Standard with a canonical reason", () => {
  const policy = trainingIntentPolicyFor({
    planIntensity: "ambitious",
    raceType: "marathon",
    readinessLevel: "underprepared",
    planLengthWeeks: 18,
    weeklyRunDays: 5,
  });

  assert.equal(policy.requestedTier, "allIn");
  assert.equal(policy.appliedTier, "standard");
  assert.equal(policy.downgradeReason, "readiness_underprepared");
  assert.equal(policy.longRunTargetKm, 32);
});

Deno.test("current pain caps quality and takes precedence over later gates", () => {
  const policy = trainingIntentPolicyFor({
    planIntensity: "ambitious",
    raceType: "halfMarathon",
    readinessLevel: "raceReady",
    recoveryGuardrails: [],
    health: {
      painLevel: "pain_mild",
      injuryHistory: "injury_multiple",
      hasHealthConditions: "yes",
    },
    planLengthWeeks: 14,
    weeklyRunDays: 7,
  });

  assert.equal(policy.appliedTier, "standard");
  assert.equal(policy.downgradeReason, "health_current_pain");
  assert.equal(policy.maxQualitySessions, 1);
  assert.equal(policy.qualityCappedByHealth, true);
});

Deno.test("All-In can use a third quality session only at six or more run days", () => {
  const fiveDay = trainingIntentPolicyFor({
    planIntensity: "ambitious",
    raceType: "fiveK",
    readinessLevel: "raceReady",
    planLengthWeeks: 8,
    weeklyRunDays: 5,
  });
  const sixDay = trainingIntentPolicyFor({
    planIntensity: "ambitious",
    raceType: "fiveK",
    readinessLevel: "raceReady",
    planLengthWeeks: 8,
    weeklyRunDays: 6,
  });

  assert.equal(fiveDay.maxQualitySessions, 2);
  assert.equal(sixDay.maxQualitySessions, 3);
});
