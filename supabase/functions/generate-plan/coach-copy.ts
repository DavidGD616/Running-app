/**
 * Canonical coach-copy selection.
 *
 * Plans persist keys and structured arguments only. Rendering is deliberately
 * deferred to the mobile localization layer, so no translated prose, locale,
 * or user-entered club-run names can leak into generated data here.
 */
import type {
  DeterministicRaceType,
  SessionParameterFields,
  SessionParameterPhase,
  SessionSlotKind,
} from "./session-params.ts";

export type CoachCopyArgument = string | number | boolean;

export type CoachCopyArgs = Readonly<Record<string, CoachCopyArgument>>;

export type CanonicalCoachCopy = {
  cueKey: CoachCueKey;
  args: CoachCopyArgs;
};

export type CoachCueKey =
  | "coachCueRestDay"
  | "coachCueCrossTraining"
  | "coachCueEasy"
  | "coachCueEasyWithStrides"
  | "coachCueRecovery"
  | "coachCueLongRun"
  | "coachCueShortLongRun"
  | "coachCueProgression"
  | "coachCueTempo"
  | "coachCueThreshold"
  | "coachCueIntervals"
  | "coachCueHillRepeats"
  | "coachCueFartlek"
  | "coachCueRacePace"
  | "coachCueSharpener"
  | "coachCueClubRun"
  | "coachCueProtectedClubRun";

export type ClubRunCopyContext = {
  isProtected: boolean;
  effort: "easy_social" | "steady" | "workout" | "varies";
};

export type BuildCoachCopyInput = {
  raceType: DeterministicRaceType;
  phase: SessionParameterPhase;
  slot: SessionSlotKind;
  session: Pick<
    SessionParameterFields,
    | "type"
    | "distanceKm"
    | "durationMinutes"
    | "targetZone"
    | "intervalReps"
    | "intervalRepDistanceMeters"
    | "intervalRecoverySeconds"
    | "strideReps"
    | "strideSeconds"
    | "strideRecoverySeconds"
    | "workoutTarget"
  >;
  /**
   * Deliberately omits a club name. Names are free user input, not coach copy.
   */
  clubRun?: ClubRunCopyContext;
};

/**
 * Return the stable cue identifier and only the canonical values needed for
 * localized interpolation. The same input always returns a byte-identical
 * result, independent of the user's current app language.
 */
export function coachCopyForSession(
  input: BuildCoachCopyInput,
): CanonicalCoachCopy {
  const cueKey = cueKeyFor(input);
  const args: Record<string, CoachCopyArgument> = {
    raceType: input.raceType,
    phase: input.phase,
  };

  addNumber(args, "distanceKm", input.session.distanceKm);
  addNumber(args, "durationMinutes", input.session.durationMinutes);
  addString(args, "targetZone", input.session.targetZone);
  addNumber(args, "intervalReps", input.session.intervalReps);
  addNumber(
    args,
    "intervalRepDistanceMeters",
    input.session.intervalRepDistanceMeters,
  );
  addNumber(
    args,
    "intervalRecoverySeconds",
    input.session.intervalRecoverySeconds,
  );
  addNumber(args, "strideReps", input.session.strideReps);
  addNumber(args, "strideSeconds", input.session.strideSeconds);
  addNumber(
    args,
    "strideRecoverySeconds",
    input.session.strideRecoverySeconds,
  );

  if (input.session.workoutTarget != null) {
    args.targetType = input.session.workoutTarget.type;
  }
  if (input.clubRun != null) {
    args.isProtectedClubRun = input.clubRun.isProtected;
    args.clubRunEffort = input.clubRun.effort;
  }

  return { cueKey, args };
}

function cueKeyFor(input: BuildCoachCopyInput): CoachCueKey {
  if (input.clubRun != null) {
    return input.clubRun.isProtected
      ? "coachCueProtectedClubRun"
      : "coachCueClubRun";
  }

  switch (input.session.type) {
    case "restDay":
      return "coachCueRestDay";
    case "crossTraining":
      return "coachCueCrossTraining";
    case "easyRun":
      return input.session.strideReps != null && input.session.strideReps > 0
        ? "coachCueEasyWithStrides"
        : "coachCueEasy";
    case "recoveryRun":
      return "coachCueRecovery";
    case "longRun":
      return input.slot === "shortLongRun"
        ? "coachCueShortLongRun"
        : "coachCueLongRun";
    case "progressionRun":
      return "coachCueProgression";
    case "tempoRun":
      return "coachCueTempo";
    case "thresholdRun":
      return "coachCueThreshold";
    case "hillRepeats":
      return "coachCueHillRepeats";
    case "fartlek":
      return "coachCueFartlek";
    case "racePaceRun":
      return "coachCueRacePace";
    case "intervals":
      return input.slot === "sharpener"
        ? "coachCueSharpener"
        : "coachCueIntervals";
    case "raceDay":
      // The builder uses a separate race-guidance surface for race-day copy.
      return "coachCueRestDay";
    default:
      return "coachCueEasy";
  }
}

function addNumber(
  args: Record<string, CoachCopyArgument>,
  key: string,
  value: number | null | undefined,
): void {
  if (typeof value === "number" && Number.isFinite(value)) {
    args[key] = value;
  }
}

function addString(
  args: Record<string, CoachCopyArgument>,
  key: string,
  value: string | null | undefined,
): void {
  if (typeof value === "string" && value.length > 0) args[key] = value;
}
