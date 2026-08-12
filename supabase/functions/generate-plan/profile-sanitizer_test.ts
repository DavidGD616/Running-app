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
  preferredTimeOfDay: "time_of_day_morning",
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
