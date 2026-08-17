import { strict as assert } from "node:assert";
import {
  sanitizeProfileForOpenAi,
  sanitizeStravaCoachingProfileForPrompt,
} from "./profile-sanitizer.ts";

const canonicalSchedule = {
  trainingDays: 4,
  longRunDay: "day_sun",
  weekdayTime: "time_45_min",
  weekendTime: "time_90_min",
  runningDays: ["day_mon", "day_wed", "day_sun"],
  preferredTimeOfDay: "time_of_day_morning",
};

const canonicalHealth = {
  painLevel: "pain_no",
  injuryHistory: "injury_no",
  hasHealthConditions: "no",
};

const canonicalStrengthPreferences = {
  lifts: true,
  weeklyFrequency: 2,
  categories: ["core_mobility", "lower_body"],
  preferredDays: ["day_mon", "day_wed"],
  sameDayOrder: "run_first",
};

Deno.test("sanitizeProfileForOpenAi preserves valid canonical club runs", () => {
  const clubRuns = [{
    name: "Saturday social",
    days: ["day_sat"],
    distanceKm: 8,
    isProtected: true,
    effort: "easy_social",
  }];

  const sanitized = sanitizeProfileForOpenAi({
    schedule: {
      ...canonicalSchedule,
      clubRuns,
    },
  });

  assert.deepEqual(
    (sanitized.schedule as Record<string, unknown>).clubRuns,
    clubRuns,
  );
  assert.deepEqual(
    (sanitized.schedule as Record<string, unknown>).runningDays,
    canonicalSchedule.runningDays,
  );
});

Deno.test("sanitizeProfileForOpenAi strips raw blobs and secrets", () => {
  const secret = "should-never-reach-a-plan-builder";
  const sanitized = sanitizeProfileForOpenAi({
    tokens: { accessToken: secret },
    rawActivities: [{ name: secret }],
    activities: [{ id: "activity-1", name: secret }],
    unexpectedTopLevelBlob: { secret },
    schedule: {
      ...canonicalSchedule,
      clubRuns: [{
        days: ["day_wed"],
        distanceKm: 7,
        isProtected: false,
        effort: "steady",
        rawActivityStreams: { secret },
      }],
      rawScheduleBlob: { secret },
    },
    stravaCoachingProfile: {
      dataConfidence: "high",
      tokens: { accessToken: secret },
      rawActivities: [{ name: secret }],
      paceZones: {},
    },
  });

  assert.equal("tokens" in sanitized, false);
  assert.equal("rawActivities" in sanitized, false);
  assert.equal("unexpectedTopLevelBlob" in sanitized, false);
  assert.equal(
    "clubRuns" in (sanitized.schedule as Record<string, unknown>),
    false,
  );
  assert.equal(
    JSON.stringify(sanitized).includes(secret),
    false,
  );

  const stravaProfile = sanitized.stravaCoachingProfile as Record<
    string,
    unknown
  >;
  assert.equal("tokens" in stravaProfile, false);
  assert.equal("rawActivities" in stravaProfile, false);
});

Deno.test(
  "sanitizeProfileForOpenAi strips unknown nested health and strength data",
  () => {
    const secret = "nested-profile-secret";
    const sanitized = sanitizeProfileForOpenAi({
      health: {
        ...canonicalHealth,
        tokens: { accessToken: secret },
        rawHealthPayload: { secret },
      },
      strengthPreferences: {
        ...canonicalStrengthPreferences,
        upstreamError: { secret },
        rawStrengthPayload: { secret },
      },
    });

    assert.deepEqual(sanitized.health, canonicalHealth);
    assert.deepEqual(
      sanitized.strengthPreferences,
      canonicalStrengthPreferences,
    );
    assert.equal(JSON.stringify(sanitized).includes(secret), false);
  },
);

Deno.test(
  "sanitizeProfileForOpenAi preserves valid partial nested profile fields",
  () => {
    const sanitized = sanitizeProfileForOpenAi({
      health: { painLevel: "pain_mild" },
      strengthPreferences: {
        lifts: true,
        categories: ["full_body"],
      },
    });

    assert.deepEqual(sanitized.health, { painLevel: "pain_mild" });
    assert.deepEqual(sanitized.strengthPreferences, {
      lifts: true,
      categories: ["full_body"],
    });
  },
);

Deno.test(
  "sanitizeProfileForOpenAi rejects nested blobs in canonical health and strength fields",
  () => {
    const secret = "nested-canonical-field-secret";
    const sanitized = sanitizeProfileForOpenAi({
      health: {
        ...canonicalHealth,
        painLevel: { secret },
      },
      strengthPreferences: {
        ...canonicalStrengthPreferences,
        categories: [{ secret }],
      },
    });

    assert.equal("health" in sanitized, false);
    assert.equal("strengthPreferences" in sanitized, false);
    assert.equal(JSON.stringify(sanitized).includes(secret), false);
  },
);

Deno.test(
  "sanitizeProfileForOpenAi strips unknown accepted target evidence fields",
  () => {
    const evidence = [{
      metric: "recent_10k_time",
      date: "2026-06-01",
      value: 2700,
      unit: "seconds",
    }];
    const valid = sanitizeProfileForOpenAi({
      acceptedRaceTarget: {
        distanceKm: 10,
        primaryTimeMs: 2700000,
        stretchTimeMs: 2600000,
        confidence: "medium",
        evidence,
      },
    });
    const secret = "evidence-access-token";
    const sanitized = sanitizeProfileForOpenAi({
      acceptedRaceTarget: {
        distanceKm: 10,
        primaryTimeMs: 2700000,
        stretchTimeMs: 2600000,
        confidence: "medium",
        evidence: [{
          ...evidence[0],
          tokens: { accessToken: secret },
        }],
      },
    });

    assert.deepEqual(
      (valid.acceptedRaceTarget as Record<string, unknown>).evidence,
      evidence,
    );
    assert.deepEqual(
      (sanitized.acceptedRaceTarget as Record<string, unknown>).evidence,
      evidence,
    );
    assert.equal(JSON.stringify(sanitized).includes(secret), false);
  },
);

Deno.test(
  "sanitizeProfileForOpenAi rejects malformed accepted target evidence",
  () => {
    const secret = "malformed-evidence-secret";
    const sanitized = sanitizeProfileForOpenAi({
      acceptedRaceTarget: {
        distanceKm: 10,
        primaryTimeMs: 2700000,
        evidence: [{
          metric: { secret },
          date: "2026-06-01",
          value: 2700,
          unit: "seconds",
        }],
      },
    });

    assert.equal(
      "evidence" in (sanitized.acceptedRaceTarget as Record<string, unknown>),
      false,
    );
    assert.equal(JSON.stringify(sanitized).includes(secret), false);
  },
);

Deno.test("sanitizeProfileForOpenAi retains only valid plan start dates", () => {
  const valid = sanitizeProfileForOpenAi({
    schedule: {
      ...canonicalSchedule,
      planStartDate: "2026-06-08",
    },
  });
  const invalid = sanitizeProfileForOpenAi({
    schedule: {
      ...canonicalSchedule,
      planStartDate: "2026-02-31",
    },
  });

  assert.equal(
    (valid.schedule as Record<string, unknown>).planStartDate,
    "2026-06-08",
  );
  assert.equal(
    "planStartDate" in (invalid.schedule as Record<string, unknown>),
    false,
  );
});

Deno.test("sanitizeStravaCoachingProfileForPrompt rejects unknown fields", () => {
  assert.equal(
    sanitizeStravaCoachingProfileForPrompt({
      dataConfidence: "high",
      unrecognizedPayload: { secret: "must-not-survive" },
    }),
    undefined,
  );
});
