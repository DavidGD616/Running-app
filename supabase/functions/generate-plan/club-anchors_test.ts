import { strict as assert } from "node:assert";
import {
  type ClubRunCalendarDay,
  clubRunSemanticsForEffort,
  expandProtectedClubRunAnchors,
  flexibleClubRunPreferences,
  parseClubRunAnchors,
  selectLongRunClubRunMerge,
} from "./club-anchors.ts";

const weekCalendar: ClubRunCalendarDay[] = [
  { date: "2026-06-01", dayKey: "day_mon", weekNumber: 1 },
  { date: "2026-06-02", dayKey: "day_tue", weekNumber: 1 },
  { date: "2026-06-03", dayKey: "day_wed", weekNumber: 1 },
  { date: "2026-06-04", dayKey: "day_thu", weekNumber: 1 },
  { date: "2026-06-05", dayKey: "day_fri", weekNumber: 1 },
  { date: "2026-06-06", dayKey: "day_sat", weekNumber: 1 },
  { date: "2026-06-07", dayKey: "day_sun", weekNumber: 1 },
];

function profileWithClubRuns(clubRuns: unknown[]) {
  return {
    clubRuns: [{
      days: ["day_mon"],
      distanceKm: 99,
      isProtected: true,
      effort: "workout",
    }],
    schedule: {
      unrelatedScheduleValue: "preserved elsewhere",
      clubRuns,
    },
  };
}

Deno.test("parseClubRunAnchors reads only schedule.clubRuns", () => {
  const parsed = parseClubRunAnchors(profileWithClubRuns([
    {
      name: "Saturday social",
      days: ["day_sat"],
      distanceKm: 8,
      isProtected: false,
      effort: "easy_social",
    },
  ]));

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, "Saturday social");
  assert.deepEqual(parsed[0].days, ["day_sat"]);
  assert.equal(parsed[0].distanceKm, 8);
  assert.equal(parsed[0].isClubRun, true);
  assert.equal(parsed[0].isProtectedClubRun, false);
  assert.equal(parsed[0].isClubWorkout, false);

  assert.deepEqual(
    parseClubRunAnchors({
      clubRuns: [{
        days: ["day_mon"],
        distanceKm: 99,
        isProtected: true,
        effort: "workout",
      }],
    }),
    [],
  );
});

Deno.test("protected club runs expand onto every matching calendar day with their distance", () => {
  const clubRuns = parseClubRunAnchors(profileWithClubRuns([
    {
      days: [
        "day_sun",
        "day_sat",
        "day_fri",
        "day_thu",
        "day_wed",
        "day_tue",
        "day_mon",
      ],
      distanceKm: 9.656064,
      isProtected: true,
      effort: "easy_social",
    },
  ]));

  const anchors = expandProtectedClubRunAnchors(clubRuns, weekCalendar);

  assert.deepEqual(
    anchors.map((anchor) => ({
      date: anchor.date,
      dayKey: anchor.dayKey,
      distanceKm: anchor.distanceKm,
    })),
    weekCalendar.map(({ date, dayKey }) => ({
      date,
      dayKey,
      distanceKm: 9.656064,
    })),
  );
  assert.ok(anchors.every((anchor) => anchor.isClubRun));
  assert.ok(anchors.every((anchor) => anchor.isProtectedClubRun));
  assert.ok(anchors.every((anchor) => !anchor.isClubWorkout));
});

Deno.test("workout club-run semantics carry quality stress metadata", () => {
  const semantics = clubRunSemanticsForEffort("workout", true);

  assert.deepEqual(semantics, {
    anchorKind: "quality",
    sessionTypeHint: "tempoRun",
    targetZoneHint: "tempo",
    stressLevel: "high",
    isStressful: true,
    isClubRun: true,
    isProtectedClubRun: true,
    isClubWorkout: true,
    countsTowardMaxStressDays: true,
  });
});

Deno.test("steady club-run semantics preserve moderate effort without consuming a stress-day slot", () => {
  assert.deepEqual(clubRunSemanticsForEffort("steady", true), {
    anchorKind: "steady",
    sessionTypeHint: "progressionRun",
    targetZoneHint: "steady",
    stressLevel: "moderate",
    isStressful: false,
    isClubRun: true,
    isProtectedClubRun: true,
    isClubWorkout: false,
    countsTowardMaxStressDays: false,
  });
});

Deno.test("variable club-run semantics use the same moderate policy as steady", () => {
  assert.deepEqual(clubRunSemanticsForEffort("varies", true), {
    anchorKind: "steady",
    sessionTypeHint: "progressionRun",
    targetZoneHint: "steady",
    stressLevel: "moderate",
    isStressful: false,
    isClubRun: true,
    isProtectedClubRun: true,
    isClubWorkout: false,
    countsTowardMaxStressDays: false,
  });
});

Deno.test("flexible club runs remain preferences and never expand into protected anchors", () => {
  const clubRuns = parseClubRunAnchors(profileWithClubRuns([
    {
      days: ["day_sat"],
      distanceKm: 10,
      isProtected: true,
      effort: "easy_social",
    },
    {
      days: ["day_sun"],
      distanceKm: 7,
      isProtected: false,
      effort: "workout",
    },
  ]));

  const anchors = expandProtectedClubRunAnchors(clubRuns, weekCalendar);
  const preferences = flexibleClubRunPreferences(clubRuns);

  assert.deepEqual(anchors.map((anchor) => anchor.date), ["2026-06-06"]);
  assert.equal(preferences.length, 1);
  assert.equal(preferences[0].effort, "workout");
  assert.equal(preferences[0].isProtectedClubRun, false);
  assert.equal(preferences[0].isClubWorkout, true);
});

Deno.test("selectLongRunClubRunMerge selects a low-stress protected anchor on the preferred day within tolerance", () => {
  const clubRuns = parseClubRunAnchors(profileWithClubRuns([
    {
      days: ["day_sat"],
      distanceKm: 12,
      isProtected: true,
      effort: "easy_social",
    },
  ]));
  const anchors = expandProtectedClubRunAnchors(clubRuns, weekCalendar);

  const merge = selectLongRunClubRunMerge(anchors, {
    weekNumber: 1,
    preferredLongRunDay: "day_sat",
    longRunDistanceKm: 12.5,
    toleranceKm: 1,
    weekCalendar: weekCalendar.map((day) =>
      day.date === "2026-06-06" ? { ...day, isLowStress: true } : day
    ),
  });

  assert.ok(merge);
  assert.equal(merge.date, "2026-06-06");
  assert.equal(merge.distanceKm, 12);
  assert.equal(merge.distanceDifferenceKm, 0.5);
  assert.equal(merge.preferredDayDifferenceDays, 0);
  assert.equal(merge.isProtectedClubRun, true);
});

Deno.test("selectLongRunClubRunMerge supports a bounded nearby preferred day and rejects a mismatched date key", () => {
  const clubRuns = parseClubRunAnchors(profileWithClubRuns([
    {
      days: ["day_fri"],
      distanceKm: 12,
      isProtected: true,
      effort: "easy_social",
    },
  ]));
  const anchors = expandProtectedClubRunAnchors(clubRuns, weekCalendar);
  const baseOptions = {
    weekNumber: 1,
    preferredLongRunDay: "day_sat" as const,
    longRunDistanceKm: 12,
    toleranceKm: 0,
  };

  assert.equal(selectLongRunClubRunMerge(anchors, baseOptions), null);

  const nearbyMerge = selectLongRunClubRunMerge(anchors, {
    ...baseOptions,
    preferredDayToleranceDays: 1,
  });
  assert.ok(nearbyMerge);
  assert.equal(nearbyMerge.date, "2026-06-05");
  assert.equal(nearbyMerge.preferredDayDifferenceDays, 1);

  const mismatchedDayKey = [{ ...anchors[0], dayKey: "day_sat" as const }];
  assert.equal(
    selectLongRunClubRunMerge(mismatchedDayKey, baseOptions),
    null,
  );
});

Deno.test("selectLongRunClubRunMerge rejects unsafe or incompatible anchors", () => {
  const easyClubRuns = parseClubRunAnchors(profileWithClubRuns([
    {
      days: ["day_sat"],
      distanceKm: 12,
      isProtected: true,
      effort: "easy_social",
    },
  ]));
  const easyAnchors = expandProtectedClubRunAnchors(easyClubRuns, weekCalendar);
  const workoutAnchors = expandProtectedClubRunAnchors(
    parseClubRunAnchors(profileWithClubRuns([
      {
        days: ["day_sat"],
        distanceKm: 12,
        isProtected: true,
        effort: "workout",
      },
    ])),
    weekCalendar,
  );

  const baseOptions = {
    weekNumber: 1,
    preferredLongRunDay: "day_sat" as const,
    longRunDistanceKm: 12,
    toleranceKm: 0,
  };

  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      weekNumber: 2,
    }),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      longRunDistanceKm: 14,
    }),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(workoutAnchors, baseOptions),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      legStrengthDays: ["day_sat"],
    }),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      raceDate: "2026-06-06",
    }),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      existingWeekSessions: [
        {
          date: "2026-06-05",
          weekNumber: 1,
          isStressful: true,
        },
      ],
    }),
    null,
  );
  assert.equal(
    selectLongRunClubRunMerge(easyAnchors, {
      ...baseOptions,
      weekCalendar: weekCalendar.map((day) =>
        day.date === "2026-06-06" ? { ...day, isLowStress: false } : day
      ),
    }),
    null,
  );
});
