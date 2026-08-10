import { strict as assert } from "node:assert";
import {
  buildCandidatePlan,
  type BuildCandidatePlanInput,
  type CandidatePlan,
  resolveStravaCoachingProfileSnapshot,
} from "./candidate-builder.ts";

const evidencePoint = {
  metric: "synthetic_metric",
  date: "2026-06-30",
  value: 42,
  unit: "synthetic_unit",
};

function completeSnapshot(dataThroughDate = "2026-06-30") {
  const snapshotEvidencePoint = { ...evidencePoint, date: dataThroughDate };

  return {
    dataConfidence: "high",
    hasUsableRunHistory: true,
    hasPaceEvidence: true,
    terrain: "rolling",
    provenance: {
      source: "strava",
      syncedAt: `${dataThroughDate}T12:00:00.000Z`,
      dataWindow: "365d",
      dataFromDate: "2025-07-01",
      dataThroughDate,
      activityCount: 48,
      runActivityCount: 42,
      confidence: "high",
    },
    trainingBase: [snapshotEvidencePoint],
    endurance: [snapshotEvidencePoint],
    speedMarkers: [snapshotEvidencePoint],
    currentBase: [
      {
        ...snapshotEvidencePoint,
        metric: "current_base_median_weekly_km",
      },
    ],
    recentState: [
      {
        ...snapshotEvidencePoint,
        metric: "recent_state_days_since_last_run",
      },
    ],
    experience: [
      {
        ...snapshotEvidencePoint,
        metric: "experience_verified_long_run_ceiling_km",
      },
    ],
    recoveryGuardrails: [],
    raceTargets: [],
    planFocus: { category: "endurance", summary: "Build durable endurance." },
    paceZones: {},
  };
}

Deno.test("candidate builder is importable without starting an HTTP server", () => {
  const builder: (
    input: BuildCandidatePlanInput,
  ) => Promise<Response | CandidatePlan> = buildCandidatePlan;

  if (typeof builder !== "function") {
    throw new Error("Expected buildCandidatePlan to be an importable function");
  }
});

Deno.test(
  "candidate builder preserves a complete model snapshot over a legacy partial source",
  () => {
    const modelSnapshot = completeSnapshot();
    const legacySourceSnapshot = {
      dataConfidence: "limited",
      terrain: "flat",
      trainingBase: [{ ...evidencePoint, value: 4 }],
    };

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      legacySourceSnapshot,
    );

    assert.deepEqual(resolved, modelSnapshot);
  },
);

Deno.test(
  "candidate builder keeps the newer complete model snapshot over an older complete source",
  () => {
    const modelSnapshot = completeSnapshot("2026-06-30");
    const olderSourceSnapshot = completeSnapshot("2026-05-31");

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      olderSourceSnapshot,
    );

    assert.deepEqual(resolved, modelSnapshot);
  },
);

Deno.test(
  "candidate builder adopts a newer complete source over an older complete model snapshot",
  () => {
    const modelSnapshot = completeSnapshot("2026-05-31");
    const sourceSnapshot = completeSnapshot("2026-06-30");

    const resolved = resolveStravaCoachingProfileSnapshot(
      modelSnapshot,
      sourceSnapshot,
    );

    assert.deepEqual(resolved, sourceSnapshot);
  },
);

Deno.test(
  "candidate builder migrates a legacy model snapshot from a complete source",
  () => {
    const legacyModelSnapshot = {
      dataConfidence: "limited",
      terrain: "notSure",
    };
    const sourceSnapshot = completeSnapshot();

    const resolved = resolveStravaCoachingProfileSnapshot(
      legacyModelSnapshot,
      sourceSnapshot,
    );

    assert.deepEqual(resolved, sourceSnapshot);
  },
);
