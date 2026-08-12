import '../../../core/utils/unit_formatter.dart';
import '../../../l10n/app_localizations.dart';
import '../../user_preferences/domain/user_preferences.dart';
import '../domain/models/race_guidance.dart';
import '../domain/models/training_session.dart';

/// Resolves backend-owned canonical training copy at the UI boundary.
///
/// A canonical key always takes precedence over stored prose. This keeps a
/// newly generated plan responsive to the active app locale and prevents an
/// unknown future key from leaking stale legacy copy into the UI.
class CanonicalTrainingCopyResolver {
  const CanonicalTrainingCopyResolver._();

  static String? sessionDescription({
    required TrainingSession session,
    required AppLocalizations l10n,
    required UnitSystem unitSystem,
  }) {
    return resolveCoachNote(
      key: session.coachNoteKey,
      args: session.coachNoteArgs,
      legacyDescription: session.description,
      l10n: l10n,
      unitSystem: unitSystem,
    );
  }

  static String? resolveCoachNote({
    required String? key,
    required Map<String, Object?> args,
    required String? legacyDescription,
    required AppLocalizations l10n,
    required UnitSystem unitSystem,
  }) {
    final canonicalKey = _nonEmpty(key);
    if (canonicalKey == null) return _nonEmpty(legacyDescription);

    return _resolveCoachCue(canonicalKey, args, l10n, unitSystem);
  }

  static String? raceDayExecution(
    RaceGuidance guidance,
    AppLocalizations l10n,
  ) => _raceMessage(
    key: guidance.raceDayExecutionKey,
    args: guidance.raceDayExecutionArgs,
    legacyValue: guidance.raceDayExecution,
    l10n: l10n,
  );

  static String? warmup(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.warmupKey,
        args: guidance.warmupArgs,
        legacyValue: guidance.warmup,
        l10n: l10n,
      );

  static String? target(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.targetKey,
        args: guidance.targetArgs,
        legacyValue: guidance.target,
        l10n: l10n,
      );

  static String? splitPlan(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.splitPlanKey,
        args: guidance.splitPlanArgs,
        legacyValue: guidance.splitPlan,
        l10n: l10n,
      );

  static String? whenToPress(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.whenToPressKey,
        args: guidance.whenToPressArgs,
        legacyValue: guidance.whenToPress,
        l10n: l10n,
      );

  static String? whatToAvoid(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.whatToAvoidKey,
        args: guidance.whatToAvoidArgs,
        legacyValue: guidance.whatToAvoid,
        l10n: l10n,
      );

  static String? coachingNotes(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.coachingNotesKey,
        args: guidance.coachingNotesArgs,
        legacyValue: guidance.coachingNotes,
        l10n: l10n,
      );

  static String? sleepNotes(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.sleepNotesKey,
        args: guidance.sleepNotesArgs,
        legacyValue: guidance.sleepNotes,
        l10n: l10n,
      );

  static String? fuelingNotes(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.fuelingNotesKey,
        args: guidance.fuelingNotesArgs,
        legacyValue: guidance.fuelingNotes,
        l10n: l10n,
      );

  static String? hydrationNotes(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.hydrationNotesKey,
        args: guidance.hydrationNotesArgs,
        legacyValue: guidance.hydrationNotes,
        l10n: l10n,
      );

  static String? taperReminders(RaceGuidance guidance, AppLocalizations l10n) =>
      _raceMessage(
        key: guidance.taperRemindersKey,
        args: guidance.taperRemindersArgs,
        legacyValue: guidance.taperReminders,
        l10n: l10n,
      );

  static String? weatherCourseNotes(
    RaceGuidance guidance,
    AppLocalizations l10n,
  ) => _raceMessage(
    key: guidance.weatherCourseNotesKey,
    args: guidance.weatherCourseNotesArgs,
    legacyValue: guidance.weatherCourseNotes,
    l10n: l10n,
  );

  static String? resolveRaceGuidanceMessage({
    required String? key,
    required Map<String, Object?> args,
    required String? legacyValue,
    required AppLocalizations l10n,
  }) =>
      _raceMessage(key: key, args: args, legacyValue: legacyValue, l10n: l10n);

  static String formatRaceTargetTime(Duration target, AppLocalizations l10n) {
    final hours = target.inHours;
    final minutes = target.inMinutes.remainder(60);
    final seconds = target.inSeconds.remainder(60);

    if (hours > 0 && seconds > 0) {
      return l10n.canonicalCopyTimeHoursMinutesSeconds(hours, minutes, seconds);
    }
    if (hours > 0 && minutes > 0) {
      return l10n.canonicalCopyTimeHoursMinutes(hours, minutes);
    }
    if (hours > 0) return l10n.canonicalCopyTimeHours(hours);
    if (minutes > 0 && seconds > 0) {
      return l10n.canonicalCopyTimeMinutesSeconds(minutes, seconds);
    }
    if (minutes > 0) return l10n.canonicalCopyTimeMinutes(minutes);
    return l10n.canonicalCopyTimeSeconds(seconds);
  }

  static String? _raceMessage({
    required String? key,
    required Map<String, Object?> args,
    required String? legacyValue,
    required AppLocalizations l10n,
  }) {
    final canonicalKey = _nonEmpty(key);
    if (canonicalKey == null) return _nonEmpty(legacyValue);

    return _resolveRaceGuidance(canonicalKey, args, l10n);
  }

  static String? _resolveCoachCue(
    String key,
    Map<String, Object?> args,
    AppLocalizations l10n,
    UnitSystem unitSystem,
  ) {
    switch (key) {
      case 'coachCueRestDay':
        return l10n.coachCueRestDay;
      case 'coachCueCrossTraining':
        return l10n.coachCueCrossTraining;
      case 'coachCueEasy':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueEasy(durationMinutes);
      case 'coachCueEasyWithStrides':
        final strideReps = _intArg(args, 'strideReps');
        final strideSeconds = _intArg(args, 'strideSeconds');
        return strideReps == null || strideSeconds == null
            ? null
            : l10n.coachCueEasyWithStrides(strideReps, strideSeconds);
      case 'coachCueRecovery':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueRecovery(durationMinutes);
      case 'coachCueLongRun':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueLongRun(durationMinutes);
      case 'coachCueShortLongRun':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueShortLongRun(durationMinutes);
      case 'coachCueProgression':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueProgression(durationMinutes);
      case 'coachCueTempo':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueTempo(durationMinutes);
      case 'coachCueThreshold':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueThreshold(durationMinutes);
      case 'coachCueIntervals':
        return _intervalCue(
          args,
          l10n,
          unitSystem,
          (reps, repDistance, recoverySeconds) =>
              l10n.coachCueIntervals(reps, repDistance, recoverySeconds),
        );
      case 'coachCueHillRepeats':
        final intervalReps = _intArg(args, 'intervalReps');
        return intervalReps == null
            ? null
            : l10n.coachCueHillRepeats(intervalReps);
      case 'coachCueFartlek':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueFartlek(durationMinutes);
      case 'coachCueRacePace':
        final durationMinutes = _intArg(args, 'durationMinutes');
        return durationMinutes == null
            ? null
            : l10n.coachCueRacePace(durationMinutes);
      case 'coachCueSharpener':
        return _intervalCue(
          args,
          l10n,
          unitSystem,
          (reps, repDistance, recoverySeconds) =>
              l10n.coachCueSharpener(reps, repDistance, recoverySeconds),
        );
      case 'coachCueClubRun':
        return l10n.coachCueClubRun;
      case 'coachCueProtectedClubRun':
        return l10n.coachCueProtectedClubRun;
    }
    return null;
  }

  static String? _intervalCue(
    Map<String, Object?> args,
    AppLocalizations l10n,
    UnitSystem unitSystem,
    String Function(int reps, String repDistance, int recoverySeconds) build,
  ) {
    final reps = _intArg(args, 'intervalReps');
    final repDistanceMeters = _intArg(args, 'intervalRepDistanceMeters');
    final recoverySeconds = _intArg(args, 'intervalRecoverySeconds');
    if (reps == null || repDistanceMeters == null || recoverySeconds == null) {
      return null;
    }
    return build(
      reps,
      UnitFormatter.formatWorkoutRepDistance(
        repDistanceMeters,
        unitSystem,
        l10n,
      ),
      recoverySeconds,
    );
  }

  static String? _resolveRaceGuidance(
    String key,
    Map<String, Object?> args,
    AppLocalizations l10n,
  ) {
    switch (key) {
      case 'raceGuidanceRaceDayExecutionFiveK':
        return l10n.raceGuidanceRaceDayExecutionFiveK;
      case 'raceGuidanceRaceDayExecutionTenK':
        return l10n.raceGuidanceRaceDayExecutionTenK;
      case 'raceGuidanceRaceDayExecutionHalfMarathon':
        return l10n.raceGuidanceRaceDayExecutionHalfMarathon;
      case 'raceGuidanceRaceDayExecutionMarathon':
        return l10n.raceGuidanceRaceDayExecutionMarathon;
      case 'raceGuidanceRaceDayExecutionOther':
        return l10n.raceGuidanceRaceDayExecutionOther;
      case 'raceGuidanceWarmupFiveK':
        return _warmupCue(args, l10n.raceGuidanceWarmupFiveK);
      case 'raceGuidanceWarmupTenK':
        return _warmupCue(args, l10n.raceGuidanceWarmupTenK);
      case 'raceGuidanceWarmupHalfMarathon':
        return _warmupCue(args, l10n.raceGuidanceWarmupHalfMarathon);
      case 'raceGuidanceWarmupMarathon':
        return _warmupCue(args, l10n.raceGuidanceWarmupMarathon);
      case 'raceGuidanceWarmupOther':
        return _warmupCue(args, l10n.raceGuidanceWarmupOther);
      case 'raceGuidanceTargetTime':
        final primaryTargetSec = _intArg(args, 'primaryTargetSec');
        if (primaryTargetSec == null) return null;
        final primaryTarget = formatRaceTargetTime(
          Duration(seconds: primaryTargetSec),
          l10n,
        );
        final stretchTargetSec = _intArg(args, 'stretchTargetSec');
        if (stretchTargetSec == null) {
          return l10n.raceGuidanceTargetTimePrimaryOnly(primaryTarget);
        }
        return l10n.raceGuidanceTargetTime(
          primaryTarget,
          formatRaceTargetTime(Duration(seconds: stretchTargetSec), l10n),
        );
      case 'raceGuidanceTargetByEffort':
        return l10n.raceGuidanceTargetByEffort;
      case 'raceGuidanceSplitEven':
        return l10n.raceGuidanceSplitEven;
      case 'raceGuidanceSplitRolling':
        return l10n.raceGuidanceSplitRolling;
      case 'raceGuidanceSplitHilly':
        return l10n.raceGuidanceSplitHilly;
      case 'raceGuidanceSplitByEffort':
        return l10n.raceGuidanceSplitByEffort;
      case 'raceGuidanceWhenToPressFiveK':
        return l10n.raceGuidanceWhenToPressFiveK;
      case 'raceGuidanceWhenToPressTenK':
        return l10n.raceGuidanceWhenToPressTenK;
      case 'raceGuidanceWhenToPressHalfMarathon':
        return l10n.raceGuidanceWhenToPressHalfMarathon;
      case 'raceGuidanceWhenToPressMarathon':
        return l10n.raceGuidanceWhenToPressMarathon;
      case 'raceGuidanceWhenToPressOther':
        return l10n.raceGuidanceWhenToPressOther;
      case 'raceGuidanceWhatToAvoidFiveK':
        return l10n.raceGuidanceWhatToAvoidFiveK;
      case 'raceGuidanceWhatToAvoidTenK':
        return l10n.raceGuidanceWhatToAvoidTenK;
      case 'raceGuidanceWhatToAvoidHalfMarathon':
        return l10n.raceGuidanceWhatToAvoidHalfMarathon;
      case 'raceGuidanceWhatToAvoidMarathon':
        return l10n.raceGuidanceWhatToAvoidMarathon;
      case 'raceGuidanceWhatToAvoidOther':
        return l10n.raceGuidanceWhatToAvoidOther;
      case 'raceGuidanceCoachingNotesFiveK':
        return l10n.raceGuidanceCoachingNotesFiveK;
      case 'raceGuidanceCoachingNotesTenK':
        return l10n.raceGuidanceCoachingNotesTenK;
      case 'raceGuidanceCoachingNotesHalfMarathon':
        return l10n.raceGuidanceCoachingNotesHalfMarathon;
      case 'raceGuidanceCoachingNotesMarathon':
        return l10n.raceGuidanceCoachingNotesMarathon;
      case 'raceGuidanceCoachingNotesOther':
        return l10n.raceGuidanceCoachingNotesOther;
      case 'raceGuidanceSleepNotes':
        return l10n.raceGuidanceSleepNotes;
      case 'raceGuidanceFuelingFiveK':
        return l10n.raceGuidanceFuelingFiveK;
      case 'raceGuidanceFuelingTenK':
        return l10n.raceGuidanceFuelingTenK;
      case 'raceGuidanceFuelingHalfMarathon':
        return _fuelingCue(args, l10n.raceGuidanceFuelingHalfMarathon);
      case 'raceGuidanceFuelingMarathon':
        return _fuelingCue(args, l10n.raceGuidanceFuelingMarathon);
      case 'raceGuidanceFuelingOther':
        return _fuelingCue(args, l10n.raceGuidanceFuelingOther);
      case 'raceGuidanceHydrationFlat':
        return l10n.raceGuidanceHydrationFlat;
      case 'raceGuidanceHydrationRolling':
        return l10n.raceGuidanceHydrationRolling;
      case 'raceGuidanceHydrationHilly':
        return l10n.raceGuidanceHydrationHilly;
      case 'raceGuidanceHydrationUnknown':
        return l10n.raceGuidanceHydrationUnknown;
      case 'raceGuidanceTaperFiveK':
        return l10n.raceGuidanceTaperFiveK;
      case 'raceGuidanceTaperTenK':
        return l10n.raceGuidanceTaperTenK;
      case 'raceGuidanceTaperHalfMarathon':
        return l10n.raceGuidanceTaperHalfMarathon;
      case 'raceGuidanceTaperMarathon':
        return l10n.raceGuidanceTaperMarathon;
      case 'raceGuidanceTaperOther':
        return l10n.raceGuidanceTaperOther;
      case 'raceGuidanceWeatherCourseFlat':
        return l10n.raceGuidanceWeatherCourseFlat;
      case 'raceGuidanceWeatherCourseRolling':
        return l10n.raceGuidanceWeatherCourseRolling;
      case 'raceGuidanceWeatherCourseHilly':
        return l10n.raceGuidanceWeatherCourseHilly;
      case 'raceGuidanceWeatherCourseUnknown':
        return l10n.raceGuidanceWeatherCourseUnknown;
    }
    return null;
  }

  static String? _warmupCue(
    Map<String, Object?> args,
    String Function(int warmupMinutes) build,
  ) {
    final warmupMinutes = _intArg(args, 'warmupMinutes');
    return warmupMinutes == null ? null : build(warmupMinutes);
  }

  static String? _fuelingCue(
    Map<String, Object?> args,
    String Function(int fuelingIntervalMinutes) build,
  ) {
    final fuelingIntervalMinutes = _intArg(args, 'fuelingIntervalMinutes');
    return fuelingIntervalMinutes == null
        ? null
        : build(fuelingIntervalMinutes);
  }

  static int? _intArg(Map<String, Object?> args, String name) {
    final value = args[name];
    if (value is int) return value;
    if (value is num && value.isFinite && value == value.roundToDouble()) {
      return value.toInt();
    }
    if (value is String) return int.tryParse(value.trim());
    return null;
  }

  static String? _nonEmpty(String? value) {
    final trimmed = value?.trim();
    return trimmed == null || trimmed.isEmpty ? null : trimmed;
  }
}
