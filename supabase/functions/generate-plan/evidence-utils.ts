export type StravaActivitySummaryForEvidence = {
  recorded_at?: string | null;
  activity_type?: string | null;
  sport_type?: string | null;
  distance_meters?: number | null;
  moving_time_seconds?: number | null;
  elapsed_time_seconds?: number | null;
  average_speed_mps?: number | null;
  elevation_gain_meters?: number | null;
};

export type BackendEvidencePoint = {
  metric: string;
  date: string;
  value: number;
  unit: string;
};

export type BackendEvidenceDerivation = {
  // Keep the legacy aggregate list for older callers, while the named layers
  // make the factual horizon behind each decision explicit.
  backendEvidence: BackendEvidencePoint[];
  currentBase: BackendEvidencePoint[];
  recentState: BackendEvidencePoint[];
  experience: BackendEvidencePoint[];
  hasUsableRunHistory: boolean;
  hasPaceEvidence: boolean;
  dataConfidence: "high" | "medium" | "limited";
  activityCount: number;
  runActivityCount: number;
  dataFromDate: string | null;
  dataThroughDate: string | null;
};

/**
 * Derive privacy-safe, aggregate Strava facts for deterministic plan policy.
 */
export function deriveBackendEvidenceFromStravaSummaries(
  rows: readonly StravaActivitySummaryForEvidence[],
  referenceDate?: Date,
): BackendEvidenceDerivation | null {
  const parsedRows = rows
    .map((row) => {
      const recordedAt = parseIsoDateMs(row.recorded_at);
      const distanceMeters = finitePositiveNumber(row.distance_meters);
      if (recordedAt == null || distanceMeters == null) return null;
      return {
        recordedAt,
        date: new Date(recordedAt).toISOString().slice(0, 10),
        activityType: row.activity_type,
        sportType: row.sport_type,
        distanceKm: distanceMeters / 1000,
        hasPace: finitePositiveNumber(row.average_speed_mps) != null,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row != null);

  if (parsedRows.length === 0) return null;

  // Callers that are making a live plan pass their request start date. The
  // data-derived fallback keeps standalone derivation deterministic instead
  // of allowing the wall clock to change identical evidence input.
  const effectiveReferenceDate = referenceDate ??
    new Date(Math.max(...parsedRows.map((row) => row.recordedAt)));
  const referenceStartMs = utcDayStartMs(effectiveReferenceDate);
  if (referenceStartMs == null) return null;
  const referenceDayEndMs = referenceStartMs + DAY_MS - 1;
  const historyStartMs = referenceStartMs - 365 * DAY_MS;
  const rowsInHistory = parsedRows
    .filter((row) =>
      row.recordedAt >= historyStartMs && row.recordedAt <= referenceDayEndMs
    )
    .sort((a, b) => b.recordedAt - a.recordedAt);

  if (rowsInHistory.length === 0) return null;

  const runRows = rowsInHistory.filter((row) =>
    isRunActivityType(row.sportType) || isRunActivityType(row.activityType)
  );
  if (runRows.length === 0) return null;

  const dataThroughMs = runRows[0].recordedAt;
  const dataFromMs = runRows[runRows.length - 1].recordedAt;
  const recentVolumeWindowStart = referenceStartMs - 27 * DAY_MS;
  const recentLongRunWindowStart = referenceStartMs - 55 * DAY_MS;
  const legacyVolumeRows = runRows.filter((row) =>
    row.recordedAt >= recentVolumeWindowStart
  );
  const legacyLongRunRows = runRows.filter((row) =>
    row.recordedAt >= recentLongRunWindowStart
  );
  const volumeDistanceKm = legacyVolumeRows.reduce(
    (sum, row) => sum + row.distanceKm,
    0,
  );
  const longestRecentRunKm = legacyLongRunRows.length === 0
    ? 0
    : Math.max(...legacyLongRunRows.map((row) => row.distanceKm));
  const weeklyVolumeKm = round1(volumeDistanceKm / 4);
  const runsPerWeek = round1(legacyVolumeRows.length / 4);
  const recentLongRunKm = round1(longestRecentRunKm);
  const dataThroughDate = new Date(dataThroughMs).toISOString().slice(0, 10);
  const dataFromDate = new Date(dataFromMs).toISOString().slice(0, 10);
  const dataConfidence = legacyVolumeRows.length >= 8 && weeklyVolumeKm > 0 &&
      recentLongRunKm > 0
    ? "high"
    : legacyVolumeRows.length >= 3
    ? "medium"
    : "limited";

  const currentBase = buildCurrentBaseEvidence(runRows, referenceStartMs);
  const recentState = buildRecentStateEvidence(
    runRows,
    currentBase,
    referenceStartMs,
  );
  const experience = buildExperienceEvidence(runRows);

  return {
    backendEvidence: [
      {
        metric: "training_base_weekly_km",
        date: dataThroughDate,
        value: weeklyVolumeKm,
        unit: "km/week",
      },
      {
        metric: "training_base_runs_per_week",
        date: dataThroughDate,
        value: runsPerWeek,
        unit: "runs/week",
      },
      {
        metric: "endurance_long_run_km",
        date: dataThroughDate,
        value: recentLongRunKm,
        unit: "km",
      },
      ...currentBase,
      ...recentState,
      ...experience,
    ],
    currentBase,
    recentState,
    experience,
    hasUsableRunHistory: true,
    hasPaceEvidence: runRows.some((row) => row.hasPace),
    dataConfidence,
    activityCount: rowsInHistory.length,
    runActivityCount: runRows.length,
    dataFromDate,
    dataThroughDate,
  };
}

/**
 * Combine durable, server-derived Strava facts with the persisted mobile
 * profile. Manual fields deliberately remain outside this object so callers
 * can keep a usable Strava account authoritative end-to-end.
 */
export function mergeDerivedStravaEvidenceProfile(
  existing: unknown,
  derived: BackendEvidenceDerivation,
): Record<string, unknown> {
  const prior = isRecord(existing) ? existing : {};
  return {
    ...prior,
    dataConfidence: derived.dataConfidence,
    hasUsableRunHistory: derived.hasUsableRunHistory,
    currentBase: derived.currentBase,
    recentState: derived.recentState,
    experience: derived.experience,
    hasPaceEvidence: derived.hasPaceEvidence,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function parseIsoDateMs(value: unknown): number | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

type EvidenceRun = {
  recordedAt: number;
  date: string;
  activityType?: string | null;
  sportType?: string | null;
  distanceKm: number;
  hasPace: boolean;
};

function utcDayStartMs(value: Date): number | null {
  const ms = value.getTime();
  if (!Number.isFinite(ms)) return null;
  return Date.UTC(
    value.getUTCFullYear(),
    value.getUTCMonth(),
    value.getUTCDate(),
  );
}

function utcMondayStartMs(dayStartMs: number): number {
  const date = new Date(dayStartMs);
  const day = date.getUTCDay();
  const offset = day === 0 ? 6 : day - 1;
  return dayStartMs - offset * DAY_MS;
}

function dateOnlyFromMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function evidenceValue(
  points: readonly BackendEvidencePoint[],
  metric: string,
): number | null {
  return points.find((point) => point.metric === metric)?.value ?? null;
}

function buildCurrentBaseEvidence(
  runs: readonly EvidenceRun[],
  referenceStartMs: number,
): BackendEvidencePoint[] {
  const currentWeekStartMs = utcMondayStartMs(referenceStartMs);
  const weeklyVolumes: number[] = [];
  const weeklyRunCounts: number[] = [];
  const weeklyLongRuns: number[] = [];

  for (let index = 1; index <= 6; index += 1) {
    const weekStartMs = currentWeekStartMs - index * 7 * DAY_MS;
    const weekEndMs = weekStartMs + 7 * DAY_MS;
    const weekRuns = runs.filter((run) =>
      run.recordedAt >= weekStartMs && run.recordedAt < weekEndMs
    );
    weeklyVolumes.push(weekRuns.reduce((sum, run) => sum + run.distanceKm, 0));
    weeklyRunCounts.push(weekRuns.length);
    weeklyLongRuns.push(
      weekRuns.length === 0
        ? 0
        : Math.max(...weekRuns.map((run) => run.distanceKm)),
    );
  }

  const evidenceDate = dateOnlyFromMs(currentWeekStartMs - DAY_MS);
  return [
    {
      metric: "current_base_median_weekly_km",
      date: evidenceDate,
      value: round1(median(weeklyVolumes)),
      unit: "km_per_week",
    },
    {
      metric: "current_base_median_runs_per_week",
      date: evidenceDate,
      value: round1(median(weeklyRunCounts)),
      unit: "runs_per_week",
    },
    {
      metric: "current_base_typical_long_run_km",
      date: evidenceDate,
      value: round1(median(weeklyLongRuns)),
      unit: "km",
    },
  ];
}

function buildRecentStateEvidence(
  runs: readonly EvidenceRun[],
  currentBase: readonly BackendEvidencePoint[],
  referenceStartMs: number,
): BackendEvidencePoint[] {
  const latestRun = runs[0];
  const last14DaysStartMs = referenceStartMs - 13 * DAY_MS;
  const last7DaysStartMs = referenceStartMs - 6 * DAY_MS;
  const last14DaysRuns = runs.filter((run) =>
    run.recordedAt >= last14DaysStartMs
  );
  const volumeLast7DaysKm = runs
    .filter((run) => run.recordedAt >= last7DaysStartMs)
    .reduce((sum, run) => sum + run.distanceKm, 0);
  const baseVolumeKm = evidenceValue(
    currentBase,
    "current_base_median_weekly_km",
  );
  const daysSinceLastRun = Math.max(
    0,
    Math.floor(
      (referenceStartMs - utcDayStartMs(new Date(latestRun.recordedAt))!) /
        DAY_MS,
    ),
  );
  const pointDate = dateOnlyFromMs(referenceStartMs);

  return [
    {
      metric: "recent_state_most_recent_run_km",
      date: latestRun.date,
      value: round1(latestRun.distanceKm),
      unit: "km",
    },
    {
      metric: "recent_state_days_since_last_run",
      date: pointDate,
      value: daysSinceLastRun,
      unit: "days",
    },
    {
      metric: "recent_state_runs_last_14_days",
      date: pointDate,
      value: last14DaysRuns.length,
      unit: "runs",
    },
    {
      metric: "recent_state_volume_last_7_days_km",
      date: pointDate,
      value: round1(volumeLast7DaysKm),
      unit: "km",
    },
    ...(baseVolumeKm != null && baseVolumeKm > 0
      ? [{
        metric: "recent_state_volume_to_base_ratio",
        date: pointDate,
        value: round1(volumeLast7DaysKm / baseVolumeKm),
        unit: "ratio",
      }]
      : []),
  ];
}

function buildExperienceEvidence(
  runs: readonly EvidenceRun[],
): BackendEvidencePoint[] {
  const activeWeeks = new Set(
    runs.map((run) =>
      utcMondayStartMs(utcDayStartMs(new Date(run.recordedAt))!)
    ),
  );
  const latestRun = runs[0];
  return [
    {
      metric: "experience_run_count",
      date: latestRun.date,
      value: runs.length,
      unit: "runs",
    },
    {
      metric: "experience_active_weeks",
      date: latestRun.date,
      value: activeWeeks.size,
      unit: "weeks",
    },
    {
      metric: "experience_historic_long_run_ceiling_km",
      date: latestRun.date,
      value: round1(Math.max(...runs.map((run) => run.distanceKm))),
      unit: "km",
    },
  ];
}

function finitePositiveNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function isRunActivityType(value: unknown): boolean {
  return typeof value === "string" && /run/i.test(value);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
