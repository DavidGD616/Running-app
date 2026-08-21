export const CLUB_RUN_DAY_KEYS = [
  "day_sun",
  "day_mon",
  "day_tue",
  "day_wed",
  "day_thu",
  "day_fri",
  "day_sat",
] as const;

export const CLUB_RUN_EFFORTS = [
  "easy_social",
  "steady",
  "workout",
  "varies",
] as const;

export type ClubRunDayKey = typeof CLUB_RUN_DAY_KEYS[number];
export type ClubRunEffort = typeof CLUB_RUN_EFFORTS[number];
export type ClubRunAnchorKind = "easy" | "steady" | "quality";
export type ClubRunSessionTypeHint =
  | "easyRun"
  | "progressionRun"
  | "tempoRun";
export type ClubRunTargetZoneHint = "easy" | "steady" | "tempo";
export type ClubRunStressLevel = "low" | "moderate" | "high";

export type ClubRunMetadata = {
  isClubRun: true;
  isProtectedClubRun: boolean;
  isClubWorkout: boolean;
  countsTowardMaxStressDays: boolean;
};

export type ClubRunSemantics = ClubRunMetadata & {
  anchorKind: ClubRunAnchorKind;
  sessionTypeHint: ClubRunSessionTypeHint;
  targetZoneHint: ClubRunTargetZoneHint;
  stressLevel: ClubRunStressLevel;
  isStressful: boolean;
};

export type ClubRunAnchor = ClubRunSemantics & {
  commitmentIndex: number;
  name?: string;
  days: ClubRunDayKey[];
  distanceKm: number;
  effort: ClubRunEffort;
  isProtected: boolean;
};

export type ClubRunCalendarDay = {
  date: string;
  dayKey: ClubRunDayKey;
  weekNumber: number;
  isLowStress?: boolean;
  hasStressfulSession?: boolean;
  isLegStrengthDay?: boolean;
  isRaceDay?: boolean;
};

export type ProtectedClubRunAnchor = ClubRunSemantics & {
  anchorId: string;
  commitmentIndex: number;
  name?: string;
  date: string;
  dayKey: ClubRunDayKey;
  weekNumber: number;
  distanceKm: number;
  effort: ClubRunEffort;
  isProtected: true;
};

export type ExistingWeekSession = {
  date: string;
  weekNumber: number;
  isLowStress?: boolean;
  isStressful?: boolean;
  isRaceDay?: boolean;
};

export type LongRunMergeSelectionOptions = {
  weekNumber: number;
  preferredLongRunDay: ClubRunDayKey | null | undefined;
  longRunDistanceKm: number;
  toleranceKm?: number;
  distanceToleranceKm?: number;
  preferredDayToleranceDays?: number;
  dayToleranceDays?: number;
  legStrengthDays?: readonly ClubRunDayKey[];
  raceDate?: string | null;
  weekCalendar?: readonly ClubRunCalendarDay[];
  existingWeekSessions?: readonly ExistingWeekSession[];
};

export type LongRunClubRunMerge = ProtectedClubRunAnchor & {
  distanceDifferenceKm: number;
  preferredDayDifferenceDays: number;
};

export type LongRunMergeRejectionReason =
  | "invalid_options"
  | "not_protected"
  | "wrong_week"
  | "preferred_day_outside_tolerance"
  | "distance_outside_tolerance"
  | "anchor_is_stressful"
  | "leg_strength_day"
  | "race_day"
  | "calendar_not_low_stress"
  | "existing_stress_on_day"
  | "adjacent_stress";

export type LongRunMergeEvaluation =
  | { canMerge: true; merge: LongRunClubRunMerge }
  | { canMerge: false; reason: LongRunMergeRejectionReason };

type UnknownRecord = Record<string, unknown>;

export function clubRunSemanticsForEffort(
  effort: ClubRunEffort,
  isProtectedClubRun = false,
): ClubRunSemantics {
  switch (effort) {
    case "easy_social":
      return {
        anchorKind: "easy",
        sessionTypeHint: "easyRun",
        targetZoneHint: "easy",
        stressLevel: "low",
        isStressful: false,
        isClubRun: true,
        isProtectedClubRun,
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      };
    case "steady":
      return {
        anchorKind: "steady",
        // This is a single moderate club effort, not a three-part progression
        // workout. Keeping its type easy preserves the runner's stated club
        // commitment without consuming the plan's quality-volume budget.
        sessionTypeHint: "easyRun",
        targetZoneHint: "steady",
        stressLevel: "moderate",
        isStressful: false,
        isClubRun: true,
        isProtectedClubRun,
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      };
    case "workout":
      return {
        anchorKind: "quality",
        sessionTypeHint: "tempoRun",
        targetZoneHint: "tempo",
        stressLevel: "high",
        isStressful: true,
        isClubRun: true,
        isProtectedClubRun,
        isClubWorkout: true,
        countsTowardMaxStressDays: true,
      };
    case "varies":
      return {
        // A variable club run is intentionally conservative, but it has the
        // same moderate, non-quality scheduling semantics as a steady run.
        anchorKind: "steady",
        sessionTypeHint: "easyRun",
        targetZoneHint: "steady",
        stressLevel: "moderate",
        isStressful: false,
        isClubRun: true,
        isProtectedClubRun,
        isClubWorkout: false,
        countsTowardMaxStressDays: false,
      };
  }
}

export function clubRunMetadataForEffort(
  effort: ClubRunEffort,
  isProtectedClubRun = false,
): ClubRunMetadata {
  const semantics = clubRunSemanticsForEffort(effort, isProtectedClubRun);
  return {
    isClubRun: semantics.isClubRun,
    isProtectedClubRun: semantics.isProtectedClubRun,
    isClubWorkout: semantics.isClubWorkout,
    countsTowardMaxStressDays: semantics.countsTowardMaxStressDays,
  };
}

export function parseClubRunAnchors(
  profileData: Record<string, unknown> | null | undefined,
): ClubRunAnchor[] {
  const schedule = isRecord(profileData?.schedule)
    ? profileData.schedule
    : undefined;
  return parseClubRunAnchorsFromSchedule(schedule);
}

export function parseClubAnchors(
  profileData: Record<string, unknown> | null | undefined,
): ClubRunAnchor[] {
  return parseClubRunAnchors(profileData);
}

export function parseClubRunAnchorsFromSchedule(
  schedule: Record<string, unknown> | null | undefined,
): ClubRunAnchor[] {
  const clubRuns = schedule?.clubRuns;
  if (!Array.isArray(clubRuns)) return [];

  return clubRuns.flatMap((clubRun, commitmentIndex) => {
    const anchor = parseClubRunAnchor(clubRun, commitmentIndex);
    return anchor == null ? [] : [anchor];
  });
}

export function flexibleClubRunPreferences(
  clubRuns: readonly ClubRunAnchor[],
): ClubRunAnchor[] {
  return clubRuns
    .filter((clubRun) => !clubRun.isProtectedClubRun)
    .map(cloneClubRunAnchor);
}

export function expandProtectedClubRunAnchors(
  clubRuns: readonly ClubRunAnchor[],
  weekCalendar: readonly ClubRunCalendarDay[],
): ProtectedClubRunAnchor[] {
  const calendarDays = normalizedCalendarDays(weekCalendar);
  const anchors: ProtectedClubRunAnchor[] = [];

  for (const clubRun of clubRuns) {
    if (!isUsableProtectedClubRun(clubRun)) continue;

    for (const calendarDay of calendarDays) {
      if (!clubRun.days.includes(calendarDay.dayKey)) continue;

      const semantics = clubRunSemanticsForEffort(clubRun.effort, true);
      anchors.push({
        anchorId: `club-run-${clubRun.commitmentIndex}-${calendarDay.date}`,
        commitmentIndex: clubRun.commitmentIndex,
        ...(clubRun.name === undefined ? {} : { name: clubRun.name }),
        date: calendarDay.date,
        dayKey: calendarDay.dayKey,
        weekNumber: calendarDay.weekNumber,
        distanceKm: clubRun.distanceKm,
        effort: clubRun.effort,
        isProtected: true,
        ...semantics,
      });
    }
  }

  return anchors.sort(compareProtectedClubRunAnchors);
}

export function protectedClubRunAnchorsForWeek(
  anchors: readonly ProtectedClubRunAnchor[],
  weekNumber: number,
): ProtectedClubRunAnchor[] {
  if (!isWeekNumber(weekNumber)) return [];

  return anchors
    .filter((anchor) => anchor.weekNumber === weekNumber)
    .map(cloneProtectedClubRunAnchor)
    .sort(compareProtectedClubRunAnchors);
}

export function clubRunMetadataForAnchor(
  anchor: Pick<
    ClubRunSemantics,
    | "isClubRun"
    | "isProtectedClubRun"
    | "isClubWorkout"
    | "countsTowardMaxStressDays"
  >,
): ClubRunMetadata {
  return {
    isClubRun: anchor.isClubRun,
    isProtectedClubRun: anchor.isProtectedClubRun,
    isClubWorkout: anchor.isClubWorkout,
    countsTowardMaxStressDays: anchor.countsTowardMaxStressDays,
  };
}

export function evaluateLongRunClubRunMerge(
  anchor: ProtectedClubRunAnchor,
  options: LongRunMergeSelectionOptions,
): LongRunMergeEvaluation {
  const toleranceKm = toleranceKmFor(options);
  const preferredDayToleranceDays = preferredDayToleranceDaysFor(options);
  if (
    !isWeekNumber(options.weekNumber) ||
    !isDayKey(options.preferredLongRunDay) ||
    !isPositiveFiniteNumber(options.longRunDistanceKm) ||
    toleranceKm == null ||
    preferredDayToleranceDays == null
  ) {
    return { canMerge: false, reason: "invalid_options" };
  }
  if (!isUsableProtectedAnchor(anchor)) {
    return { canMerge: false, reason: "not_protected" };
  }
  if (anchor.weekNumber !== options.weekNumber) {
    return { canMerge: false, reason: "wrong_week" };
  }
  const preferredDayDifferenceDays = dayDifferenceDays(
    anchor.dayKey,
    options.preferredLongRunDay,
  );
  if (preferredDayDifferenceDays > preferredDayToleranceDays) {
    return { canMerge: false, reason: "preferred_day_outside_tolerance" };
  }

  const distanceDifferenceKm = Math.abs(
    anchor.distanceKm - options.longRunDistanceKm,
  );
  if (distanceDifferenceKm > toleranceKm) {
    return { canMerge: false, reason: "distance_outside_tolerance" };
  }
  const semantics = clubRunSemanticsForEffort(anchor.effort, true);
  if (semantics.isStressful || semantics.countsTowardMaxStressDays) {
    return { canMerge: false, reason: "anchor_is_stressful" };
  }

  const legStrengthDays = new Set(
    (options.legStrengthDays ?? []).filter(isDayKey),
  );
  if (legStrengthDays.has(anchor.dayKey)) {
    return { canMerge: false, reason: "leg_strength_day" };
  }

  const raceDate = normalizedDateOnly(options.raceDate);
  if (raceDate === anchor.date) {
    return { canMerge: false, reason: "race_day" };
  }

  const calendarByDate = new Map(
    normalizedCalendarDays(options.weekCalendar ?? []).map((calendarDay) => [
      calendarDay.date,
      calendarDay,
    ]),
  );
  const calendarDay = calendarByDate.get(anchor.date);
  if (
    calendarDay?.isLegStrengthDay === true ||
    calendarDay?.isRaceDay === true
  ) {
    return {
      canMerge: false,
      reason: calendarDay.isRaceDay ? "race_day" : "leg_strength_day",
    };
  }
  if (
    calendarDay?.isLowStress === false ||
    calendarDay?.hasStressfulSession === true
  ) {
    return { canMerge: false, reason: "calendar_not_low_stress" };
  }

  const sessions = normalizedExistingWeekSessions(
    options.existingWeekSessions ?? [],
    options.weekNumber,
  );
  for (const session of sessions) {
    if (session.date === anchor.date) {
      if (session.isRaceDay) {
        return { canMerge: false, reason: "race_day" };
      }
      if (session.isStressful || session.isLowStress === false) {
        return { canMerge: false, reason: "existing_stress_on_day" };
      }
      continue;
    }

    if (
      areAdjacentDates(anchor.date, session.date) &&
      (session.isStressful || session.isRaceDay)
    ) {
      return { canMerge: false, reason: "adjacent_stress" };
    }
  }

  for (const candidateDay of calendarByDate.values()) {
    if (
      candidateDay.weekNumber === options.weekNumber &&
      candidateDay.date !== anchor.date &&
      areAdjacentDates(anchor.date, candidateDay.date) &&
      (candidateDay.hasStressfulSession === true ||
        candidateDay.isRaceDay === true)
    ) {
      return { canMerge: false, reason: "adjacent_stress" };
    }
  }

  return {
    canMerge: true,
    merge: {
      ...cloneProtectedClubRunAnchor(anchor),
      ...semantics,
      distanceDifferenceKm,
      preferredDayDifferenceDays,
    },
  };
}

export function selectLongRunClubRunMerge(
  anchors: readonly ProtectedClubRunAnchor[],
  options: LongRunMergeSelectionOptions,
): LongRunClubRunMerge | null {
  const eligible = anchors.flatMap((anchor) => {
    const evaluation = evaluateLongRunClubRunMerge(anchor, options);
    return evaluation.canMerge ? [evaluation.merge] : [];
  });

  eligible.sort((a, b) => {
    const preferredDayDifference = a.preferredDayDifferenceDays -
      b.preferredDayDifferenceDays;
    if (preferredDayDifference !== 0) return preferredDayDifference;

    const distanceDifference = a.distanceDifferenceKm - b.distanceDifferenceKm;
    if (distanceDifference !== 0) return distanceDifference;

    const dateDifference = a.date.localeCompare(b.date);
    if (dateDifference !== 0) return dateDifference;

    const commitmentDifference = a.commitmentIndex - b.commitmentIndex;
    if (commitmentDifference !== 0) return commitmentDifference;

    return a.anchorId.localeCompare(b.anchorId);
  });

  return eligible[0] ?? null;
}

export function selectLongRunMerge(
  anchors: readonly ProtectedClubRunAnchor[],
  options: LongRunMergeSelectionOptions,
): LongRunClubRunMerge | null {
  return selectLongRunClubRunMerge(anchors, options);
}

function parseClubRunAnchor(
  value: unknown,
  commitmentIndex: number,
): ClubRunAnchor | null {
  if (!isRecord(value)) return null;

  const rawDays = value.days;
  if (
    !Array.isArray(rawDays) || rawDays.length === 0 || !rawDays.every(isDayKey)
  ) {
    return null;
  }

  const distanceKm = value.distanceKm;
  if (!isPositiveFiniteNumber(distanceKm)) return null;

  const effort = value.effort;
  if (!isClubRunEffort(effort)) return null;

  const isProtected = value.isProtected === undefined
    ? false
    : typeof value.isProtected === "boolean"
    ? value.isProtected
    : null;
  if (isProtected == null) return null;

  const name = value.name;
  if (name !== undefined && typeof name !== "string") return null;

  const days = CLUB_RUN_DAY_KEYS.filter((day) => rawDays.includes(day));
  const semantics = clubRunSemanticsForEffort(effort, isProtected);
  return {
    commitmentIndex,
    ...(name === undefined ? {} : { name }),
    days,
    distanceKm,
    effort,
    isProtected,
    ...semantics,
  };
}

function normalizedCalendarDays(
  calendar: readonly ClubRunCalendarDay[],
): ClubRunCalendarDay[] {
  const uniqueDays = new Map<string, ClubRunCalendarDay>();

  for (const day of calendar) {
    if (!isUsableCalendarDay(day) || uniqueDays.has(day.date)) continue;
    uniqueDays.set(day.date, { ...day });
  }

  return [...uniqueDays.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function normalizedExistingWeekSessions(
  sessions: readonly ExistingWeekSession[],
  weekNumber: number,
): ExistingWeekSession[] {
  return sessions.filter((session) =>
    isDateOnly(session.date) &&
    session.weekNumber === weekNumber
  );
}

function toleranceKmFor(
  options: LongRunMergeSelectionOptions,
): number | null {
  const toleranceKm = options.toleranceKm ?? options.distanceToleranceKm ?? 0;
  return Number.isFinite(toleranceKm) && toleranceKm >= 0 ? toleranceKm : null;
}

function preferredDayToleranceDaysFor(
  options: LongRunMergeSelectionOptions,
): number | null {
  const toleranceDays = options.preferredDayToleranceDays ??
    options.dayToleranceDays ??
    0;
  return Number.isInteger(toleranceDays) && toleranceDays >= 0 &&
      toleranceDays <= 6
    ? toleranceDays
    : null;
}

function isUsableProtectedClubRun(
  clubRun: ClubRunAnchor,
): boolean {
  return (
    clubRun.isClubRun === true &&
    clubRun.isProtected === true &&
    clubRun.isProtectedClubRun === true &&
    isPositiveFiniteNumber(clubRun.distanceKm) &&
    isClubRunEffort(clubRun.effort) &&
    Array.isArray(clubRun.days) &&
    clubRun.days.length > 0 &&
    clubRun.days.every(isDayKey)
  );
}

function isUsableProtectedAnchor(
  anchor: ProtectedClubRunAnchor,
): boolean {
  return (
    anchor.isClubRun === true &&
    anchor.isProtected === true &&
    anchor.isProtectedClubRun === true &&
    isDateOnly(anchor.date) &&
    isDayKey(anchor.dayKey) &&
    dayKeyForDate(anchor.date) === anchor.dayKey &&
    isWeekNumber(anchor.weekNumber) &&
    isPositiveFiniteNumber(anchor.distanceKm) &&
    isClubRunEffort(anchor.effort)
  );
}

function isUsableCalendarDay(day: ClubRunCalendarDay): boolean {
  return (
    isDateOnly(day.date) &&
    isDayKey(day.dayKey) &&
    dayKeyForDate(day.date) === day.dayKey &&
    isWeekNumber(day.weekNumber)
  );
}

function cloneClubRunAnchor(anchor: ClubRunAnchor): ClubRunAnchor {
  return { ...anchor, days: [...anchor.days] };
}

function cloneProtectedClubRunAnchor(
  anchor: ProtectedClubRunAnchor,
): ProtectedClubRunAnchor {
  return { ...anchor };
}

function compareProtectedClubRunAnchors(
  a: ProtectedClubRunAnchor,
  b: ProtectedClubRunAnchor,
): number {
  const dateDifference = a.date.localeCompare(b.date);
  if (dateDifference !== 0) return dateDifference;

  const commitmentDifference = a.commitmentIndex - b.commitmentIndex;
  if (commitmentDifference !== 0) return commitmentDifference;

  return a.anchorId.localeCompare(b.anchorId);
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDayKey(value: unknown): value is ClubRunDayKey {
  return typeof value === "string" &&
    (CLUB_RUN_DAY_KEYS as readonly string[]).includes(value);
}

function isClubRunEffort(value: unknown): value is ClubRunEffort {
  return typeof value === "string" &&
    (CLUB_RUN_EFFORTS as readonly string[]).includes(value);
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isWeekNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = dateFromDateOnly(value);
  return parsed != null && parsed.toISOString().slice(0, 10) === value;
}

function normalizedDateOnly(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const date = value.slice(0, 10);
  return isDateOnly(date) ? date : null;
}

function dayKeyForDate(date: string): ClubRunDayKey | null {
  const parsed = dateFromDateOnly(date);
  if (parsed == null) return null;
  return CLUB_RUN_DAY_KEYS[parsed.getUTCDay()] ?? null;
}

function areAdjacentDates(left: string, right: string): boolean {
  const leftDate = dateFromDateOnly(left);
  const rightDate = dateFromDateOnly(right);
  if (leftDate == null || rightDate == null) return false;

  return Math.abs(leftDate.getTime() - rightDate.getTime()) === 86_400_000;
}

function dayDifferenceDays(
  left: ClubRunDayKey,
  right: ClubRunDayKey,
): number {
  return Math.abs(dayOffsetFromMonday(left) - dayOffsetFromMonday(right));
}

function dayOffsetFromMonday(dayKey: ClubRunDayKey): number {
  switch (dayKey) {
    case "day_mon":
      return 0;
    case "day_tue":
      return 1;
    case "day_wed":
      return 2;
    case "day_thu":
      return 3;
    case "day_fri":
      return 4;
    case "day_sat":
      return 5;
    case "day_sun":
      return 6;
  }
}

function dateFromDateOnly(value: string): Date | null {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day));
}
