import type { CoachingPhase, StandardRaceType } from "./coaching-brief.ts";

export const LONG_RUN_TARGETS: Record<
  StandardRaceType,
  { targetKm: number }
> = {
  marathon: { targetKm: 32 },
  halfMarathon: { targetKm: 21 },
  tenK: { targetKm: 15 },
  fiveK: { targetKm: 11 },
};

type LongRunCeilingInput = {
  raceType: StandardRaceType;
  weeklyTargetKm: number;
  phase: CoachingPhase;
  longRunShareMax: number;
  evidenceCeilingKm: number;
  targetKm?: number;
};

export type LongRunPhaseForWeek = (
  weekNumber: number,
  planLengthWeeks: number,
) => CoachingPhase;

export type LongRunCeilingForWeekInput = {
  raceType: StandardRaceType;
  weekNumber: number;
  planLengthWeeks: number;
  phase: CoachingPhase;
  weeklyTargetKm: number;
  targetKm?: number;
};

export type LongRunCeilingForWeek = (
  input: LongRunCeilingForWeekInput,
) => number;

export type LongRunCurveInput = {
  raceType: StandardRaceType;
  planLengthWeeks: number;
  recentLongRunKm: number;
  /** Longest single run observed in the preceding 30 days, when available. */
  longestPrior30DaysKm?: number | null;
  /** Intent-specific bound for a new long-run step. */
  longRunRampPercent?: number;
  /** Intent-specific race target; Standard is the compatibility default. */
  targetKm?: number;
  volumeCurve: readonly number[];
  phaseForWeek: LongRunPhaseForWeek;
  ceilingForWeek: LongRunCeilingForWeek;
  /** Integration callers may opt out only after an explicit feasibility check. */
  enforcePeakWindow?: boolean;
};

export type LongRunPeakWindowPolicy = {
  enforcePeakWindow: boolean;
  maximumWindowCeilingKm: number;
  reason:
    | "target_reachable"
    | "ceiling_below_target"
    | "ladder_cannot_reach_window";
};

const DELOAD_VOLUME_RATIO = 0.75;
// Use the upper edge of the approximate 65%-75% deload band so short loading
// blocks have the best safe chance of regaining their prior peak.
const DELOAD_LONG_RUN_RATIO = 0.75;
const LADDER_TOLERANCE = 0.00000001;
const MAX_HOLD_WEEKS = 2;

export function longRunCeilingForWeek(
  input: LongRunCeilingInput,
): number {
  const target = LONG_RUN_TARGETS[input.raceType];
  if (target == null) {
    throw new RangeError(`Unsupported race type: ${input.raceType}.`);
  }

  assertFinitePositive(input.weeklyTargetKm, "weeklyTargetKm");
  assertShare(input.longRunShareMax, "longRunShareMax");
  assertFiniteNonNegative(input.evidenceCeilingKm, "evidenceCeilingKm");
  const targetKm = finitePositiveOrDefault(
    input.targetKm,
    LONG_RUN_TARGETS[input.raceType].targetKm,
  );

  // Keep the canonical phase in the API for the taper and ladder behavior that
  // will consume this ceiling next. Task 2.1 applies static caps only.
  const distanceCeiling = targetKm;
  const minimumCeiling = Math.min(
    distanceCeiling,
    input.evidenceCeilingKm,
  );

  return roundDownToHalf(minimumCeiling);
}

/**
 * The peak-window invariant is enforceable when the requested window can reach
 * the race-specific target and the exact ladder can place its loading peak
 * there. A lower ceiling is an explicit, data-derived low-volume exception;
 * this is not a blanket production bypass.
 */
export function longRunPeakWindowPolicyFor(
  input: LongRunCurveInput,
): LongRunPeakWindowPolicy {
  const standardTarget = LONG_RUN_TARGETS[input.raceType];
  if (standardTarget == null) {
    throw new RangeError(`Unsupported race type: ${input.raceType}.`);
  }
  const targetKm = finitePositiveOrDefault(input.targetKm, standardTarget.targetKm);
  const totalWeeks = finiteIntegerAtLeast(
    input.planLengthWeeks,
    "planLengthWeeks",
  );
  if (input.volumeCurve.length < totalWeeks) {
    throw new RangeError(
      `volumeCurve must contain at least ${totalWeeks} weeks.`,
    );
  }

  const peakWindow = peakWindowFor(totalWeeks);
  const maximumWindowCeilingKm = roundDownToHalf(
    Math.max(
      ...Array.from(
        { length: peakWindow.endIndex - peakWindow.startIndex + 1 },
        (_, offset) => {
          const weekNumber = peakWindow.startIndex + offset + 1;
          const phase = input.phaseForWeek(weekNumber, totalWeeks);
          const callbackCeilingKm = input.ceilingForWeek({
            raceType: input.raceType,
            weekNumber,
            planLengthWeeks: totalWeeks,
            phase,
            weeklyTargetKm: input.volumeCurve[weekNumber - 1],
          });
          return Math.min(
            targetKm,
            finiteNonNegativeOrZero(callbackCeilingKm),
          );
        },
      ),
    ),
  );
  const unconstrainedCurve = longRunCurveFor({
    ...input,
    enforcePeakWindow: false,
  });
  const callbackTaperStartIndex = Array.from(
    { length: totalWeeks },
    (_, index) => input.phaseForWeek(index + 1, totalWeeks),
  ).findIndex((phase) => phase === "taperRace");
  const taperStartIndex = callbackTaperStartIndex === -1
    ? -1
    : Math.max(callbackTaperStartIndex, peakWindow.endIndex);
  const loadingEndIndex = taperStartIndex === -1
    ? totalWeeks - 1
    : Math.max(-1, taperStartIndex - 1);
  const loadingPeakKm = loadingEndIndex < 0
    ? 0
    : Math.max(...unconstrainedCurve.slice(0, loadingEndIndex + 1));
  const windowPeakKm = loadingEndIndex < peakWindow.startIndex ? 0 : Math.max(
    ...unconstrainedCurve.slice(
      peakWindow.startIndex,
      Math.min(peakWindow.endIndex, loadingEndIndex) + 1,
    ),
  );
  const targetReachable = maximumWindowCeilingKm + LADDER_TOLERANCE >= targetKm;
  const peakCanBePlaced = windowPeakKm + LADDER_TOLERANCE >= loadingPeakKm;

  return {
    enforcePeakWindow: targetReachable && peakCanBePlaced,
    maximumWindowCeilingKm,
    reason: !targetReachable
      ? "ceiling_below_target"
      : peakCanBePlaced
      ? "target_reachable"
      : "ladder_cannot_reach_window",
  };
}

/**
 * Builds the deterministic long-run ladder consumed by the plan builder in a
 * later task. The callback owns phase and evidence-specific ceiling policy;
 * this function owns progression, recovery, taper, and rounding.
 */
export function longRunCurveFor(input: LongRunCurveInput): number[] {
  const standardTarget = LONG_RUN_TARGETS[input.raceType];
  if (standardTarget == null) {
    throw new RangeError(`Unsupported race type: ${input.raceType}.`);
  }
  const targetKm = finitePositiveOrDefault(input.targetKm, standardTarget.targetKm);

  const totalWeeks = finiteIntegerAtLeast(
    input.planLengthWeeks,
    "planLengthWeeks",
  );
  assertFiniteNonNegative(input.recentLongRunKm, "recentLongRunKm");
  const longestPrior30DaysKm = input.longestPrior30DaysKm == null
    ? input.recentLongRunKm
    : input.longestPrior30DaysKm;
  assertFiniteNonNegative(longestPrior30DaysKm, "longestPrior30DaysKm");
  const longRunRampPercent = input.longRunRampPercent ?? 0.1;
  if (!Number.isFinite(longRunRampPercent) || longRunRampPercent <= 0 || longRunRampPercent > 1) {
    throw new RangeError("longRunRampPercent must be greater than 0 and at most 1.");
  }
  if (input.volumeCurve.length < totalWeeks) {
    throw new RangeError(
      `volumeCurve must contain at least ${totalWeeks} weeks.`,
    );
  }

  const weeks = Array.from({ length: totalWeeks }, (_, index) => {
    const weekNumber = index + 1;
    const weeklyTargetKm = input.volumeCurve[index];
    assertFiniteNonNegative(weeklyTargetKm, `volumeCurve[${index}]`);
    const phase = input.phaseForWeek(weekNumber, totalWeeks);
    const callbackCeilingKm = input.ceilingForWeek({
      raceType: input.raceType,
      weekNumber,
      planLengthWeeks: totalWeeks,
      phase,
      weeklyTargetKm,
    });

    return {
      weekNumber,
      phase,
      weeklyTargetKm,
      ceilingKm: roundDownToHalf(
        Math.min(
          targetKm,
          finiteNonNegativeOrZero(callbackCeilingKm),
        ),
      ),
    };
  });

  const callbackTaperStartIndex = weeks.findIndex((week) =>
    week.phase === "taperRace"
  );
  const peakWindow = peakWindowFor(totalWeeks);
  // A callback may label five or more weeks as taper. Keep the ladder loading
  // through the explicit peak window, then apply the final taper reduction.
  const taperStartIndex = callbackTaperStartIndex === -1
    ? -1
    : Math.max(callbackTaperStartIndex, peakWindow.endIndex);
  const loadingEndIndex = taperStartIndex === -1
    ? totalWeeks - 1
    : taperStartIndex - 1;
  const taperWeeks = taperStartIndex === -1 ? 0 : totalWeeks - taperStartIndex;
  const peakIndexes = relevantPeakIndexes(
    weeks,
    loadingEndIndex,
    peakWindow,
  );
  const holdIndexes = peakIndexes.slice(-MAX_HOLD_WEEKS);
  const holdStartIndex = holdIndexes.length === 0
    ? Number.POSITIVE_INFINITY
    : holdIndexes[0];
  const holdTargetKm = holdIndexes.length === 0 ? 0 : Math.min(
    targetKm,
    Math.max(...peakIndexes.map((index) => weeks[index].ceilingKm)),
  );
  const initialCeilingKm = weeks[0]?.ceilingKm ?? 0;
  const initialRungKm = initialRungFor(
    Math.min(input.recentLongRunKm, longestPrior30DaysKm),
    initialCeilingKm,
  );
  const peakCeilingKm = peakIndexes.length === 0
    ? weeks.slice(0, loadingEndIndex + 1).reduce(
      (peak, week) => Math.max(peak, week.ceilingKm),
      0,
    )
    : holdTargetKm;
  const effectivePeakCeilingKm = Math.min(
    targetKm,
    peakCeilingKm,
  );
  const deloadCandidates = deloadCandidatesFor(weeks, loadingEndIndex);
  const deloadIndexes = new Set(deloadCandidates);
  const progressionEndIndex = Number.isFinite(holdStartIndex)
    ? holdStartIndex
    : peakWindow.endIndex;
  const curve: number[] = [];
  let previousRungKm = initialRungKm;
  let currentCyclePeakKm = 0;
  let priorCyclePeakKm: number | null = null;
  // A short loading block can be a recovery extension rather than a new
  // non-regressing cycle. Keep its prior peak as the anchor until it is
  // regained, while preserving the upward-step and deload bounds.
  let recoveryActive = false;

  for (const week of weeks) {
    const index = week.weekNumber - 1;
    let rungKm: number;

    if (index >= taperStartIndex && taperStartIndex !== -1) {
      const taperWeekNumber = index - taperStartIndex + 1;
      const taperRatio = taperRatioFor(taperWeekNumber, taperWeeks);
      const taperAnchorKm = Math.max(...curve.slice(0, taperStartIndex), 0);
      rungKm = Math.min(
        previousRungKm,
        taperAnchorKm * taperRatio,
        week.ceilingKm,
      );
    } else if (deloadIndexes.has(index) && !recoveryActive) {
      priorCyclePeakKm ??= currentCyclePeakKm;
      assertRemainingCeilingCanRecover({
        currentIndex: index,
        loadingEndIndex,
        priorCyclePeakKm,
        weeks,
      });
      currentCyclePeakKm = 0;
      rungKm = Math.min(
        week.ceilingKm,
        Math.max(
          minimumSafeRungKm(week.ceilingKm),
          (priorCyclePeakKm ?? 0) * DELOAD_LONG_RUN_RATIO,
        ),
      );
      recoveryActive = priorCyclePeakKm != null && priorCyclePeakKm > 0;
    } else {
      assertRemainingCeilingCanRecover({
        currentIndex: index,
        loadingEndIndex,
        priorCyclePeakKm,
        weeks,
      });
      const scheduledRungKm = initialRungKm +
        (effectivePeakCeilingKm - initialRungKm) *
          Math.min(1, index / Math.max(1, progressionEndIndex));
      const cycleAwareRungKm = priorCyclePeakKm == null
        ? scheduledRungKm
        : Math.max(scheduledRungKm, priorCyclePeakKm);
      const holdAwareRungKm = index >= holdStartIndex
        ? Math.max(cycleAwareRungKm, holdTargetKm)
        : cycleAwareRungKm;
      const recoveryAwareRungKm = recoveryActive && priorCyclePeakKm != null
        ? Math.min(holdAwareRungKm, priorCyclePeakKm)
        : holdAwareRungKm;
      rungKm = ladderRungFor(
        recoveryAwareRungKm,
        week.ceilingKm,
        previousRungKm,
        longRunRampPercent,
        recoveryActive ? priorCyclePeakKm : null,
      );
    }

    rungKm = ladderRungFor(
      rungKm,
      week.ceilingKm,
      previousRungKm,
      longRunRampPercent,
      recoveryActive ? priorCyclePeakKm : null,
    );

    curve.push(rungKm);
    previousRungKm = rungKm;

    if (index < taperStartIndex || taperStartIndex === -1) {
      currentCyclePeakKm = Math.max(currentCyclePeakKm, rungKm);
      if (recoveryActive && priorCyclePeakKm != null) {
        if (currentCyclePeakKm + LADDER_TOLERANCE >= priorCyclePeakKm) {
          recoveryActive = false;
        }
      }
      if (!recoveryActive && priorCyclePeakKm != null) {
        priorCyclePeakKm = Math.max(priorCyclePeakKm, currentCyclePeakKm);
      }
    }
  }

  if (input.enforcePeakWindow !== false) {
    assertPeakInWindow(curve, peakWindow, taperStartIndex);
  }
  return curve;
}

function deloadCandidatesFor(
  weeks: Array<{
    phase: CoachingPhase;
    weeklyTargetKm: number;
  }>,
  loadingEndIndex: number,
): number[] {
  const candidates: number[] = [];
  let cycleStartIndex = 0;

  for (let index = 1; index <= loadingEndIndex; index += 1) {
    const precedingVolumes = weeks
      .slice(cycleStartIndex, index)
      .map((week) => week.weeklyTargetKm);
    const precedingPeakKm = Math.max(...precedingVolumes);
    const currentVolumeKm = weeks[index].weeklyTargetKm;
    const isLoadingDrop = precedingVolumes.length >= 2 &&
      atMostWithTolerance(
        currentVolumeKm,
        precedingPeakKm * DELOAD_VOLUME_RATIO,
      ) &&
      atMostWithTolerance(
        currentVolumeKm,
        weeks[index - 1].weeklyTargetKm * 0.9,
      );

    if (isLoadingDrop) {
      candidates.push(index);
      cycleStartIndex = index + 1;
    }
  }

  return candidates;
}

function relevantPeakIndexes(
  weeks: Array<{
    phase: CoachingPhase;
    ceilingKm: number;
  }>,
  loadingEndIndex: number,
  peakWindow: { startIndex: number; endIndex: number },
): number[] {
  if (loadingEndIndex < 0) return [];

  const indexes = new Set<number>();
  for (let index = 0; index <= loadingEndIndex; index += 1) {
    if (weeks[index].phase === "specific" || weeks[index].phase === "peak") {
      indexes.add(index);
    }
  }

  for (
    let index = peakWindow.startIndex;
    index <= Math.min(peakWindow.endIndex, loadingEndIndex);
    index += 1
  ) {
    indexes.add(index);
  }

  if (indexes.size === 0) {
    for (let index = 0; index <= loadingEndIndex; index += 1) {
      indexes.add(index);
    }
  }

  return [...indexes].sort((left, right) => left - right);
}

function peakWindowFor(
  totalWeeks: number,
): { startIndex: number; endIndex: number } {
  const lastIndex = totalWeeks - 1;
  const startIndex = Math.max(0, totalWeeks - 5);
  const endIndex = Math.max(
    startIndex,
    Math.min(lastIndex, totalWeeks - 3),
  );
  return { startIndex, endIndex };
}

function ladderRungFor(
  desiredRungKm: number,
  ceilingKm: number,
  previousRungKm: number,
  rampPercent: number,
  recoveryAnchorKm: number | null = null,
): number {
  let rungKm = roundDownToHalf(Math.min(ceilingKm, desiredRungKm));
  if (rungKm > previousRungKm) {
    if (
      recoveryAnchorKm != null &&
      recoveryAnchorKm > previousRungKm &&
      rungKm <= recoveryAnchorKm + LADDER_TOLERANCE
    ) {
      return rungKm;
    }
    rungKm = roundDownToHalf(
      Math.min(rungKm, previousRungKm + upwardStepLimitKm(previousRungKm, rampPercent)),
    );
  }
  if (rungKm <= 0 && ceilingKm > 0 && previousRungKm > 0) {
    rungKm = minimumSafeRungKm(ceilingKm);
  }
  return rungKm;
}

function assertRemainingCeilingCanRecover(input: {
  currentIndex: number;
  loadingEndIndex: number;
  priorCyclePeakKm: number | null;
  weeks: Array<{ ceilingKm: number }>;
}): void {
  if (
    input.priorCyclePeakKm == null || input.loadingEndIndex < input.currentIndex
  ) {
    return;
  }

  const maximumRemainingCeilingKm = Math.max(
    ...input.weeks
      .slice(input.currentIndex, input.loadingEndIndex + 1)
      .map((week) => week.ceilingKm),
  );
  if (
    maximumRemainingCeilingKm + LADDER_TOLERANCE >= input.priorCyclePeakKm
  ) {
    return;
  }

  throw new RangeError(
    `Long-run loading-cycle peak cannot recover: its callback ceiling reaches only ${maximumRemainingCeilingKm} km, below the prior cycle peak of ${input.priorCyclePeakKm} km.`,
  );
}

function assertPeakInWindow(
  curve: readonly number[],
  peakWindow: { startIndex: number; endIndex: number },
  taperStartIndex: number,
): void {
  if (curve.length <= 3) return;

  const loadingEndIndex = taperStartIndex === -1
    ? curve.length - 1
    : Math.max(-1, taperStartIndex - 1);
  const loadingPeakKm = loadingEndIndex < 0
    ? 0
    : Math.max(...curve.slice(0, loadingEndIndex + 1));
  const hasWindowPeak = curve.some((value, index) =>
    index >= peakWindow.startIndex &&
    index <= peakWindow.endIndex &&
    index <= loadingEndIndex &&
    Math.abs(value - loadingPeakKm) <= LADDER_TOLERANCE
  );

  if (!hasWindowPeak && curve.length > 1) {
    throw new RangeError(
      `Long-run loading peak of ${loadingPeakKm} km cannot be placed in the ${
        peakWindow.startIndex + 1
      }-${peakWindow.endIndex + 1} week pre-race window.`,
    );
  }
}

function atMostWithTolerance(value: number, limit: number): boolean {
  return value <=
    limit + Math.max(LADDER_TOLERANCE, Math.abs(limit) * LADDER_TOLERANCE);
}

function initialRungFor(recentLongRunKm: number, ceilingKm: number): number {
  const boundedRecent = Math.min(recentLongRunKm, ceilingKm);
  if (boundedRecent > 0) return roundDownToHalf(boundedRecent);
  return minimumSafeRungKm(ceilingKm);
}

function upwardStepLimitKm(previousRungKm: number, rampPercent: number): number {
  // Preserve the stated smaller-of-2-km-or-tier-percentage rule. If no half-kilometre rung
  // fits under that bound, the ladder holds until a later legal rung exists.
  return Math.min(2, previousRungKm * rampPercent);
}

function minimumSafeRungKm(ceilingKm: number): number {
  return ceilingKm >= 0.5 ? 0.5 : 0;
}

function taperRatioFor(taperWeekNumber: number, taperWeeks: number): number {
  if (taperWeeks <= 0) return 1;
  return Math.max(
    0.4,
    1 - 0.6 * (taperWeekNumber / taperWeeks),
  );
}

function finiteIntegerAtLeast(value: number, name: string): number {
  if (!Number.isFinite(value) || value < 1 || !Number.isInteger(value)) {
    throw new RangeError(`${name} must be a finite integer of at least 1.`);
  }
  return value;
}

function finiteNonNegativeOrZero(value: number): number {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function targetKmFor(
  raceType: StandardRaceType,
  targetKm: number | undefined,
): number {
  const standardTarget = LONG_RUN_TARGETS[raceType];
  if (standardTarget == null) {
    throw new RangeError(`Unsupported race type: ${raceType}.`);
  }
  return finitePositiveOrDefault(targetKm, standardTarget.targetKm);
}

function finitePositiveOrDefault(value: number | undefined, fallback: number): number {
  return value != null && Number.isFinite(value) && value > 0 ? value : fallback;
}

function roundDownToHalf(value: number): number {
  return Math.floor(value * 2) / 2;
}

function assertFinitePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite positive number.`);
  }
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number.`);
  }
}

function assertShare(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0 || value > 1) {
    throw new RangeError(`${name} must be greater than 0 and at most 1.`);
  }
}
