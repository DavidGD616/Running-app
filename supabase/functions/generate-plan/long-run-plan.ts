import type { CoachingPhase, StandardRaceType } from "./coaching-brief.ts";

export const LONG_RUN_TARGETS: Record<
  StandardRaceType,
  { targetKm: number; maxMinutes: number }
> = {
  marathon: { targetKm: 32, maxMinutes: 180 },
  halfMarathon: { targetKm: 20, maxMinutes: 150 },
  tenK: { targetKm: 15, maxMinutes: 105 },
  fiveK: { targetKm: 11, maxMinutes: 90 },
};

type LongRunCeilingInput = {
  raceType: StandardRaceType;
  weeklyTargetKm: number;
  phase: CoachingPhase;
  longRunShareMax: number;
  paceSecPerKm: number;
  evidenceCeilingKm: number;
};

export function longRunCeilingForWeek(
  input: LongRunCeilingInput,
): number {
  const target = LONG_RUN_TARGETS[input.raceType];
  if (target == null) {
    throw new RangeError(`Unsupported race type: ${input.raceType}.`);
  }

  assertFinitePositive(input.weeklyTargetKm, "weeklyTargetKm");
  assertShare(input.longRunShareMax, "longRunShareMax");
  assertFinitePositive(input.paceSecPerKm, "paceSecPerKm");
  assertFiniteNonNegative(input.evidenceCeilingKm, "evidenceCeilingKm");

  // Keep the canonical phase in the API for the taper and ladder behavior that
  // will consume this ceiling next. Task 2.1 applies static caps only.
  const distanceCeiling = target.targetKm;
  const durationCeiling = target.maxMinutes * 60 / input.paceSecPerKm;
  const weeklyShareCeiling = input.weeklyTargetKm * input.longRunShareMax;
  const minimumCeiling = Math.min(
    distanceCeiling,
    durationCeiling,
    weeklyShareCeiling,
    input.evidenceCeilingKm,
  );

  return roundDownToHalf(minimumCeiling);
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
