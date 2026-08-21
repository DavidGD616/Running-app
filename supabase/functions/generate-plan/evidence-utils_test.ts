import { strict as assert } from "node:assert";
import {
  deriveBackendEvidenceFromStravaSummaries,
  mergeDerivedStravaEvidenceProfile,
} from "./evidence-utils.ts";

Deno.test("deriveBackendEvidenceFromStravaSummaries returns deterministic layered Strava evidence", () => {
  const rows = [
    ["2026-06-08T12:00:00Z", 30000],
    ["2026-06-05T12:00:00Z", 28000],
    ["2026-06-02T12:00:00Z", 25000],
    ["2026-05-30T12:00:00Z", 25000],
    ["2026-05-26T12:00:00Z", 25000],
    ["2026-05-22T12:00:00Z", 25000],
    ["2026-05-18T12:00:00Z", 25000],
    ["2026-05-15T12:00:00Z", 25000],
  ].map(([recordedAt, distanceMeters]) => ({
    recorded_at: recordedAt as string,
    sport_type: "Run",
    activity_type: "Run",
    distance_meters: distanceMeters as number,
    average_speed_mps: 3.2,
  }));

  const derived = deriveBackendEvidenceFromStravaSummaries(
    [
      ...rows,
      {
        recorded_at: "2026-06-07T12:00:00Z",
        sport_type: "Ride",
        distance_meters: 40000,
      },
    ],
    new Date("2026-06-08T12:00:00Z"),
  );

  assert.ok(derived);
  assert.equal(derived.dataConfidence, "high");
  assert.equal(derived.activityCount, 9);
  assert.equal(derived.runActivityCount, 8);
  assert.equal(derived.dataFromDate, "2026-05-15");
  assert.equal(derived.dataThroughDate, "2026-06-08");
  assert.equal(derived.hasPaceEvidence, true);
  assert.deepEqual(derived.currentBase, [
    {
      metric: "current_base_median_weekly_km",
      date: "2026-06-07",
      value: 37.5,
      unit: "km_per_week",
    },
    {
      metric: "current_base_median_runs_per_week",
      date: "2026-06-07",
      value: 1.5,
      unit: "runs_per_week",
    },
    {
      metric: "current_base_typical_long_run_km",
      date: "2026-06-07",
      value: 25,
      unit: "km",
    },
  ]);
  assert.equal(
    derived.recentState.find((point) =>
      point.metric === "recent_state_volume_to_base_ratio"
    )?.value,
    2.2,
  );
  assert.equal(
    derived.experience.find((point) =>
      point.metric === "experience_historic_long_run_ceiling_km"
    )?.value,
    30,
  );
  assert.equal(derived.backendEvidence.length, 14);
});

Deno.test("mergeDerivedStravaEvidenceProfile preserves unrelated data and replaces derived layers", () => {
  const derived = deriveBackendEvidenceFromStravaSummaries(
    [{
      recorded_at: "2026-06-08T12:00:00Z",
      sport_type: "Run",
      distance_meters: 8046.72,
    }],
    new Date("2026-06-08T12:00:00Z"),
  );

  assert.ok(derived);
  const merged = mergeDerivedStravaEvidenceProfile(
    {
      terrain: "rolling",
      dataConfidence: "high",
      currentBase: [{ metric: "stale" }],
      recentState: [{ metric: "stale" }],
      experience: [{ metric: "stale" }],
      hasPaceEvidence: true,
      hasUsableRunHistory: false,
    },
    derived,
  );

  assert.equal(merged.terrain, "rolling");
  assert.equal(merged.dataConfidence, "limited");
  assert.equal(merged.hasUsableRunHistory, true);
  assert.equal(merged.hasPaceEvidence, false);
  assert.strictEqual(merged.currentBase, derived.currentBase);
  assert.strictEqual(merged.recentState, derived.recentState);
  assert.strictEqual(merged.experience, derived.experience);
  assert.deepEqual(mergeDerivedStravaEvidenceProfile(null, derived), {
    dataConfidence: "limited",
    hasUsableRunHistory: true,
    currentBase: derived.currentBase,
    recentState: derived.recentState,
    experience: derived.experience,
    hasPaceEvidence: false,
  });
});
