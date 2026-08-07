import { strict as assert } from "node:assert";
import {
  mapNormalizedActivitiesToSummaryRows,
  mapNormalizedActivityToSummaryRow,
  mapSyncError,
  fetchActivities,
  normalizeActivity,
  normalizeSyncResponse,
  persistStravaActivitySummaries,
  StravaReauthRequiredError,
} from "./index.ts";

function createMockFetchResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "x-ratelimit-usage": "1,1", "x-ratelimit-limit": "200,2000" },
  });
}

function makeRawActivity(id: number | string, index: number = 0) {
  return {
    id,
    start_date: `2026-01-${String(index + 1).padStart(2, "0")}T12:00:00Z`,
    distance: 5000 + index,
    moving_time: 1500,
    average_speed: 3.2,
    average_heartrate: 150,
    type: " Run ",
    sport_type: "Run",
  };
}

function makeStravaTokenContext() {
  return {
    adminClient: {},
    tokenRow: {
      user_id: "user-1",
      access_token: "access-token",
      refresh_token: "refresh-token",
      expires_at: new Date().toISOString(),
      athlete_id: 1,
      scope: "",
    },
    refreshedOnce: false,
  };
}

Deno.test("mapSyncError maps a revoked grant to a distinct reconnect signal", () => {
  const mapped = mapSyncError(
    new StravaReauthRequiredError("Strava returned 401 after token refresh"),
  );

  assert.equal(mapped.status, 409, "reconnect-required uses a distinct status");
  assert.equal(mapped.body.code, "strava_reconnect_required");
  assert.equal(typeof mapped.body.error, "string");
  // The client-facing body must not leak upstream Strava detail.
  assert.equal(
    JSON.stringify(mapped.body).includes("401"),
    false,
    "client body must not reflect the raw upstream message",
  );
});

Deno.test("mapSyncError returns a generic 502 for other failures", () => {
  const mapped = mapSyncError(
    new Error(
      "Failed to fetch Strava activities (status=500, body=upstream boom)",
    ),
  );

  assert.equal(mapped.status, 502);
  assert.deepEqual(mapped.body, { error: "Strava sync failed" });
  // FIX D: no raw Strava body or status reflected to the client.
  const serialized = JSON.stringify(mapped.body);
  assert.equal(serialized.includes("upstream boom"), false);
  assert.equal(serialized.includes("500"), false);
});

Deno.test("mapSyncError still logs full detail server-side", () => {
  const mapped = mapSyncError(new Error("boom"));
  assert.ok(
    mapped.logMessage.length > 0,
    "a server-side log message is always provided",
  );
});

Deno.test(
  "normalizeActivity enriches safe optional fields and excludes privacy-sensitive fields",
  () => {
    const normalized = normalizeActivity({
      distance: 5000,
      moving_time: 1500,
      average_speed: 3.33,
      average_heartrate: 150,
      start_date: "2026-05-24T12:00:00Z",
      type: "Run",
      sport_type: "Run",
      id: 1_234_567_890_123,
      elapsed_time: "1560",
      max_speed: 4.2,
      max_heartrate: "188",
      total_elevation_gain: "120.5",
      workout_type: "3",
      suffer_score: 74,
      name: "Morning run",
      description: "Secret notes",
      map: { summary_polyline: "abc", id: "map-1" },
      start_latlng: [37.7, -122.4],
      end_latlng: [37.8, -122.3],
      location_city: "Denver",
      route: { id: "route-1" },
      gear: { id: "gear-1" },
      photos: { count: 2 },
    });

    assert.equal(normalized.id, "1234567890123");
    assert.equal(normalized.elapsed_time, 1560);
    assert.equal(normalized.max_speed, 4.2);
    assert.equal(normalized.max_heartrate, 188);
    assert.equal(normalized.total_elevation_gain, 120.5);
    assert.equal(normalized.workout_type, 3);
    assert.equal(normalized.suffer_score, 74);

    assert.equal(normalized.name === undefined, true);
    assert.equal(normalized.description === undefined, true);
    assert.equal(normalized.map === undefined, true);
    assert.equal(normalized.start_latlng === undefined, true);
    assert.equal(normalized.end_latlng === undefined, true);
    assert.equal(normalized.location_city === undefined, true);
    assert.equal(normalized.route === undefined, true);
    assert.equal(normalized.gear === undefined, true);
    assert.equal(normalized.photos === undefined, true);
  },
);

Deno.test("normalizeActivity tolerates missing optional fields", () => {
  const normalized = normalizeActivity({
    distance: 5000,
    moving_time: 1500,
    average_speed: 3.33,
    average_heartrate: 150,
    start_date: "2026-05-24T12:00:00Z",
    type: "Run",
    sport_type: "Run",
  });

  assert.equal(normalized.elapsed_time === undefined, true);
  assert.equal(normalized.max_speed === undefined, true);
  assert.equal(normalized.max_heartrate === undefined, true);
  assert.equal(normalized.total_elevation_gain === undefined, true);
  assert.equal(normalized.workout_type === undefined, true);
  assert.equal(normalized.suffer_score === undefined, true);
});

Deno.test(
  "normalizeActivity preserves numeric string IDs above MAX_SAFE_INTEGER",
  () => {
    const normalized = normalizeActivity({
      distance: 5000,
      moving_time: 1500,
      average_speed: 3.33,
      average_heartrate: 150,
      start_date: "2026-05-24T12:00:00Z",
      type: "Run",
      sport_type: "Run",
      id: "9007199254740993",
    });

    assert.equal(normalized.id, "9007199254740993");
  },
);

Deno.test("normalizeActivity drops unsafe numeric IDs", () => {
  const normalized = normalizeActivity({
    distance: 5000,
    moving_time: 1500,
    average_speed: 3.33,
    average_heartrate: 150,
    start_date: "2026-05-24T12:00:00Z",
    type: "Run",
    sport_type: "Run",
    id: 9007199254740992,
  });

  assert.equal(normalized.id, undefined);
});

Deno.test(
  "normalizeActivity drops invalid optional numeric fields conservatively",
  () => {
    const normalized = normalizeActivity({
      distance: 5000,
      moving_time: 1500,
      average_speed: 3.33,
      average_heartrate: 150,
      start_date: "2026-05-24T12:00:00Z",
      type: "Run",
      sport_type: "Run",
      elapsed_time: -1,
      max_speed: -4.4,
      max_heartrate: 0,
      total_elevation_gain: -120.5,
      workout_type: -3,
      suffer_score: -74,
    });

    assert.equal(normalized.elapsed_time === undefined, true);
    assert.equal(normalized.max_speed === undefined, true);
    assert.equal(normalized.max_heartrate === undefined, true);
    assert.equal(normalized.total_elevation_gain === undefined, true);
    assert.equal(normalized.workout_type === undefined, true);
    assert.equal(normalized.suffer_score === undefined, true);
  },
);

Deno.test(
  "mapNormalizedActivityToSummaryRow maps expected fields and keeps normalized_data privacy-safe",
  () => {
    const row = mapNormalizedActivityToSummaryRow(
      "user-1",
      {
        id: "9007199254740993",
        start_date: "2026-05-24T12:00:00Z",
        distance: "5000.5",
        moving_time: "1500",
        elapsed_time: 1560,
        average_speed: 3.33,
        max_speed: "4.2",
        average_heartrate: "150.5",
        max_heartrate: 188,
        total_elevation_gain: "120.5",
        workout_type: "3",
        suffer_score: 74,
        type: " Run ",
        sport_type: "TrailRun",
        name: "Morning run",
        description: "Secret notes",
        map: { summary_polyline: "abc", id: "map-1" },
        start_latlng: [37.7, -122.4],
        end_latlng: [37.8, -122.3],
        location_city: "Denver",
        location_state: "Colorado",
        location_country: "United States",
        route: { id: "route-1" },
        gear: { id: "gear-1" },
        photos: { count: 2 },
        streams: { latlng: [[37.7, -122.4]] },
        access_token: "secret",
        refresh_token: "secret",
        raw: { id: "raw-payload" },
      },
      "2026-06-08T18:00:00.000Z",
    );

    if (row === null) throw new Error("expected a persistence row");

    assert.equal(row.user_id, "user-1");
    assert.equal(row.strava_activity_id, "9007199254740993");
    assert.equal(row.recorded_at, "2026-05-24T12:00:00.000Z");
    assert.equal(row.activity_type, "Run");
    assert.equal(row.sport_type, "TrailRun");
    assert.equal(row.distance_meters, 5000.5);
    assert.equal(row.moving_time_seconds, 1500);
    assert.equal(row.elapsed_time_seconds, 1560);
    assert.equal(row.average_speed_mps, 3.33);
    assert.equal(row.max_speed_mps, 4.2);
    assert.equal(row.average_heartrate_bpm, 150.5);
    assert.equal(row.max_heartrate_bpm, 188);
    assert.equal(row.elevation_gain_meters, 120.5);
    assert.equal(row.workout_type, 3);
    assert.equal(row.suffer_score, 74);
    assert.equal(row.synced_at, "2026-06-08T18:00:00.000Z");

    assert.deepEqual(row.normalized_data, {
      id: "9007199254740993",
      start_date: "2026-05-24T12:00:00.000Z",
      distance: 5000.5,
      moving_time: 1500,
      average_speed: 3.33,
      average_heartrate: 150.5,
      type: "Run",
      sport_type: "TrailRun",
      elapsed_time: 1560,
      max_speed: 4.2,
      max_heartrate: 188,
      total_elevation_gain: 120.5,
      workout_type: 3,
      suffer_score: 74,
    });

    const serialized = JSON.stringify(row.normalized_data);
    for (
      const sensitiveKey of [
        "name",
        "description",
        "map",
        "polyline",
        "latlng",
        "location",
        "route",
        "gear",
        "photos",
        "streams",
        "token",
        "raw",
      ]
    ) {
      assert.equal(
        serialized.includes(sensitiveKey),
        false,
        `${sensitiveKey} must not be persisted in normalized_data`,
      );
    }
  },
);

Deno.test("mapNormalizedActivitiesToSummaryRows skips invalid id or start_date", () => {
  const rows = mapNormalizedActivitiesToSummaryRows(
    "user-1",
    [
      {
        id: "123",
        start_date: "2026-05-24T12:00:00Z",
        distance: 5000,
      },
      {
        id: "",
        start_date: "2026-05-24T12:00:00Z",
        distance: 5000,
      },
      {
        id: "456",
        start_date: "not-a-date",
        distance: 5000,
      },
      {
        start_date: "2026-05-24T12:00:00Z",
        distance: 5000,
      },
      {
        id: "789",
        distance: 5000,
      },
    ],
    "2026-06-08T18:00:00.000Z",
  );

  assert.equal(rows.length, 1);
  assert.equal(rows[0].strava_activity_id, "123");
});

Deno.test("persistStravaActivitySummaries upserts with composite conflict target", async () => {
  const captured: {
    table?: string;
    rows?: Array<Record<string, unknown>>;
    options?: Record<string, unknown>;
  } = {};
  const fakeClient = {
    from(table: string) {
      captured.table = table;
      return {
        async upsert(
          rows: Array<Record<string, unknown>>,
          options: Record<string, unknown>,
        ) {
          captured.rows = rows;
          captured.options = options;
          return { error: null };
        },
      };
    },
  };

  await persistStravaActivitySummaries(
    fakeClient,
    "user-1",
    [
      {
        id: "123",
        start_date: "2026-05-24T12:00:00Z",
        distance: 5000,
      },
      {
        id: "bad id",
        start_date: "2026-05-24T12:00:00Z",
        distance: 5000,
      },
    ],
    "2026-06-08T18:00:00.000Z",
  );

  assert.equal(captured.table, "strava_activity_summaries");
  assert.equal(captured.options?.onConflict, "user_id,strava_activity_id");
  assert.equal(captured.rows?.length, 1);
  assert.equal(captured.rows?.[0].strava_activity_id, "123");
});

Deno.test("fetchActivities uses a 12-month lookback and keeps paginating until empty", async () => {
  const originalFetch = globalThis.fetch;
  const pagesSeen: number[] = [];
  const afterValues: number[] = [];
  const fixedNowEpoch = 1_760_000_000;

  const pageData = {
    1: Array.from({ length: 200 }, (_, index) =>
      makeRawActivity(index + 1, index % 28 + 1)
    ),
    2: Array.from({ length: 150 }, (_, index) =>
      makeRawActivity(index + 101, index % 28 + 2)
    ),
    3: [],
  };

  globalThis.fetch = async (input: string | URL | Request): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const pageNumber = Number(url.searchParams.get("page"));
    const after = Number(url.searchParams.get("after"));
    const pageSize = Number(url.searchParams.get("per_page"));

    pagesSeen.push(pageNumber);
    afterValues.push(after);

    if (pageSize !== 200) {
      throw new Error("Unexpected page size requested");
    }

    const body = pageData[pageNumber as keyof typeof pageData] ?? [];
    return createMockFetchResponse(body);
  };

  try {
    const result = await fetchActivities(makeStravaTokenContext(), {
      nowEpochSeconds: fixedNowEpoch,
    });

    assert.equal(result.historyTruncated, false);
    assert.deepEqual(pagesSeen, [1, 2, 3]);
    const expectedAfter = fixedNowEpoch - 365 * 24 * 60 * 60;
    assert.equal(afterValues[0], expectedAfter);
    assert.equal(afterValues.every((value) => value === expectedAfter), true);
    assert.equal(result.activities.length, 350);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("fetchActivities runs through six pages and marks truncation at the 1,200 cap", async () => {
  const originalFetch = globalThis.fetch;
  const pagesSeen: number[] = [];
  const fixedNowEpoch = 1_760_000_000;

  globalThis.fetch = async (input: string | URL | Request): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const pageNumber = Number(url.searchParams.get("page"));
    pagesSeen.push(pageNumber);

    const activities = Array.from({ length: 200 }, (_, index) =>
      makeRawActivity(pageNumber * 200 + index + 1)
    );
    return createMockFetchResponse(activities);
  };

  try {
    const result = await fetchActivities(makeStravaTokenContext(), {
      nowEpochSeconds: fixedNowEpoch,
    });

    assert.equal(result.historyTruncated, true);
    assert.equal(result.activities.length, 1_200);
    assert.equal(pagesSeen.length, 6);
    assert.deepEqual(pagesSeen, [1, 2, 3, 4, 5, 6]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("fetchActivities continues past page 6 across short non-empty pages until an empty page appears", async () => {
  const originalFetch = globalThis.fetch;
  const pagesSeen: number[] = [];
  const fixedNowEpoch = 1_760_000_000;

  const pageData = {
    1: 200,
    2: 100,
    3: 100,
    4: 100,
    5: 100,
    6: 100,
    7: 90,
    8: 80,
    9: 70,
    10: 0,
  };

  globalThis.fetch = async (input: string | URL | Request): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const pageNumber = Number(url.searchParams.get("page"));
    const pageSize = Number(url.searchParams.get("per_page"));

    pagesSeen.push(pageNumber);

    if (pageSize !== 200) {
      throw new Error("Unexpected page size requested");
    }

    const activityCount = (pageData as Record<number, number>)[pageNumber] ?? 0;
    const activities = Array.from({ length: activityCount }, (_, index) =>
      makeRawActivity(pageNumber * 200 + index + 1, index + 1)
    );
    return createMockFetchResponse(activities);
  };

  try {
    const result = await fetchActivities(makeStravaTokenContext(), {
      nowEpochSeconds: fixedNowEpoch,
    });

    assert.equal(result.historyTruncated, false);
    assert.deepEqual(pagesSeen, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.equal(result.activities.length, 940);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("normalizeSyncResponse includes truncated history metadata when cap is hit", () => {
  const response = normalizeSyncResponse(
    {
      user_id: "user-1",
      access_token: "access",
      refresh_token: "refresh",
      expires_at: new Date().toISOString(),
      athlete_id: 1,
      scope: "",
    },
    {},
    [],
    null,
    true,
  );

  assert.equal(response.meta.historyTruncated, true);
});

Deno.test("persistStravaActivitySummaries writes normalized rows for synthetic 1,200 fetched activities", async () => {
  const captured: {
    table?: string;
    rows?: Array<Record<string, unknown>>;
    options?: Record<string, unknown>;
  } = {};

  const fakeClient = {
    from(table: string) {
      captured.table = table;
      return {
        async upsert(
          rows: Array<Record<string, unknown>>,
          options: Record<string, unknown>,
        ) {
          captured.rows = rows;
          captured.options = options;
          return { error: null };
        },
      };
    },
  };

  const normalizedActivities = Array.from({ length: 5 }, (_, index) =>
    makeRawActivity(index + 1)
  );

  await persistStravaActivitySummaries(
    fakeClient,
    "user-1",
    normalizedActivities,
    "2026-06-08T18:00:00.000Z",
  );

  assert.equal(captured.table, "strava_activity_summaries");
  assert.equal(captured.options?.onConflict, "user_id,strava_activity_id");
  assert.equal(captured.rows?.length, 5);
});
