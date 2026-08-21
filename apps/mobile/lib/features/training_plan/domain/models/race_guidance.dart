import 'model_json_utils.dart';

class RaceGuidance {
  const RaceGuidance({
    String? raceDayExecution,
    this.raceDayExecutionKey,
    this.raceDayExecutionArgs = const {},
    this.warmup,
    this.warmupKey,
    this.warmupArgs = const {},
    this.target,
    this.targetKey,
    this.targetArgs = const {},
    this.primaryTarget,
    this.stretchTarget,
    this.splitPlan,
    this.splitPlanKey,
    this.splitPlanArgs = const {},
    this.whenToPress,
    this.whenToPressKey,
    this.whenToPressArgs = const {},
    this.whatToAvoid,
    this.whatToAvoidKey,
    this.whatToAvoidArgs = const {},
    this.coachingNotes,
    this.coachingNotesKey,
    this.coachingNotesArgs = const {},
    this.sleepNotes,
    this.sleepNotesKey,
    this.sleepNotesArgs = const {},
    this.fuelingNotes,
    this.fuelingNotesKey,
    this.fuelingNotesArgs = const {},
    this.hydrationNotes,
    this.hydrationNotesKey,
    this.hydrationNotesArgs = const {},
    this.taperReminders,
    this.taperRemindersKey,
    this.taperRemindersArgs = const {},
    this.weatherCourseNotes,
    this.weatherCourseNotesKey,
    this.weatherCourseNotesArgs = const {},
  }) : _raceDayExecution = raceDayExecution;

  /// Legacy generated prose. Canonical plans use the matching key and args.
  final String? _raceDayExecution;

  /// Preserves the pre-canonical non-null model API for existing callers.
  ///
  /// Canonical payloads can omit legacy prose, represented here as an empty
  /// string. Presentation must use [raceDayExecutionKey] through the resolver.
  String get raceDayExecution => _raceDayExecution ?? '';
  final String? raceDayExecutionKey;
  final Map<String, Object?> raceDayExecutionArgs;
  final String? warmup;
  final String? warmupKey;
  final Map<String, Object?> warmupArgs;
  final String? target;
  final String? targetKey;
  final Map<String, Object?> targetArgs;
  final Duration? primaryTarget;
  final Duration? stretchTarget;
  final String? splitPlan;
  final String? splitPlanKey;
  final Map<String, Object?> splitPlanArgs;
  final String? whenToPress;
  final String? whenToPressKey;
  final Map<String, Object?> whenToPressArgs;
  final String? whatToAvoid;
  final String? whatToAvoidKey;
  final Map<String, Object?> whatToAvoidArgs;
  final String? coachingNotes;
  final String? coachingNotesKey;
  final Map<String, Object?> coachingNotesArgs;
  final String? sleepNotes;
  final String? sleepNotesKey;
  final Map<String, Object?> sleepNotesArgs;
  final String? fuelingNotes;
  final String? fuelingNotesKey;
  final Map<String, Object?> fuelingNotesArgs;
  final String? hydrationNotes;
  final String? hydrationNotesKey;
  final Map<String, Object?> hydrationNotesArgs;
  final String? taperReminders;
  final String? taperRemindersKey;
  final Map<String, Object?> taperRemindersArgs;
  final String? weatherCourseNotes;
  final String? weatherCourseNotesKey;
  final Map<String, Object?> weatherCourseNotesArgs;

  static const int schemaVersion = 1;

  Map<String, dynamic> toJson() {
    final json = <String, dynamic>{
      'schemaVersion': schemaVersion,
      if (_raceDayExecution != null) 'raceDayExecution': _raceDayExecution,
      if (warmup != null) 'warmup': warmup,
      if (target != null) 'target': target,
      if (primaryTarget != null) 'primaryTargetSec': primaryTarget!.inSeconds,
      if (stretchTarget != null) 'stretchTargetSec': stretchTarget!.inSeconds,
      if (splitPlan != null) 'splitPlan': splitPlan,
      if (whenToPress != null) 'whenToPress': whenToPress,
      if (whatToAvoid != null) 'whatToAvoid': whatToAvoid,
      if (coachingNotes != null) 'coachingNotes': coachingNotes,
      if (sleepNotes != null) 'sleepNotes': sleepNotes,
      if (fuelingNotes != null) 'fuelingNotes': fuelingNotes,
      if (hydrationNotes != null) 'hydrationNotes': hydrationNotes,
      if (taperReminders != null) 'taperReminders': taperReminders,
      if (weatherCourseNotes != null) 'weatherCourseNotes': weatherCourseNotes,
    };

    _writeCanonicalMessage(
      json,
      concept: 'raceDayExecution',
      key: raceDayExecutionKey,
      args: raceDayExecutionArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'warmup',
      key: warmupKey,
      args: warmupArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'target',
      key: targetKey,
      args: targetArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'splitPlan',
      key: splitPlanKey,
      args: splitPlanArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'whenToPress',
      key: whenToPressKey,
      args: whenToPressArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'whatToAvoid',
      key: whatToAvoidKey,
      args: whatToAvoidArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'coachingNotes',
      key: coachingNotesKey,
      args: coachingNotesArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'sleepNotes',
      key: sleepNotesKey,
      args: sleepNotesArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'fuelingNotes',
      key: fuelingNotesKey,
      args: fuelingNotesArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'hydrationNotes',
      key: hydrationNotesKey,
      args: hydrationNotesArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'taperReminders',
      key: taperRemindersKey,
      args: taperRemindersArgs,
    );
    _writeCanonicalMessage(
      json,
      concept: 'weatherCourseNotes',
      key: weatherCourseNotesKey,
      args: weatherCourseNotesArgs,
    );
    return json;
  }

  factory RaceGuidance.fromJson(Map<String, dynamic> json) {
    const context = 'race guidance';
    final raceDayExecution = optionalString(
      json,
      'raceDayExecution',
      context: context,
    );
    final raceDayExecutionKey = _canonicalMessageKeyOrNull(
      json['raceDayExecutionKey'],
    );
    if (raceDayExecution == null && raceDayExecutionKey == null) {
      throw const FormatException(
        'Invalid race guidance: raceDayExecution or raceDayExecutionKey is required.',
      );
    }
    final primaryTarget = _optionalDurationSeconds(
      json,
      'primaryTargetSec',
      context: context,
    );
    final stretchTarget = _optionalDurationSeconds(
      json,
      'stretchTargetSec',
      context: context,
    );

    if (primaryTarget != null && primaryTarget <= Duration.zero) {
      throw const FormatException(
        'Invalid race guidance: primaryTargetSec must be > 0 when present.',
      );
    }
    if (stretchTarget != null && stretchTarget <= Duration.zero) {
      throw const FormatException(
        'Invalid race guidance: stretchTargetSec must be > 0 when present.',
      );
    }
    if (stretchTarget != null &&
        primaryTarget != null &&
        stretchTarget >= primaryTarget) {
      throw const FormatException(
        'stretchTarget must be less than primaryTarget',
      );
    }

    return RaceGuidance(
      raceDayExecution: raceDayExecution,
      raceDayExecutionKey: raceDayExecutionKey,
      raceDayExecutionArgs: _canonicalMessageArgsOrEmpty(
        json['raceDayExecutionArgs'],
      ),
      warmup: optionalString(json, 'warmup', context: context),
      warmupKey: _canonicalMessageKeyOrNull(json['warmupKey']),
      warmupArgs: _canonicalMessageArgsOrEmpty(json['warmupArgs']),
      target: optionalString(json, 'target', context: context),
      targetKey: _canonicalMessageKeyOrNull(json['targetKey']),
      targetArgs: _canonicalMessageArgsOrEmpty(json['targetArgs']),
      primaryTarget: primaryTarget,
      stretchTarget: stretchTarget,
      splitPlan: optionalString(json, 'splitPlan', context: context),
      splitPlanKey: _canonicalMessageKeyOrNull(json['splitPlanKey']),
      splitPlanArgs: _canonicalMessageArgsOrEmpty(json['splitPlanArgs']),
      whenToPress: optionalString(json, 'whenToPress', context: context),
      whenToPressKey: _canonicalMessageKeyOrNull(json['whenToPressKey']),
      whenToPressArgs: _canonicalMessageArgsOrEmpty(json['whenToPressArgs']),
      whatToAvoid: optionalString(json, 'whatToAvoid', context: context),
      whatToAvoidKey: _canonicalMessageKeyOrNull(json['whatToAvoidKey']),
      whatToAvoidArgs: _canonicalMessageArgsOrEmpty(json['whatToAvoidArgs']),
      coachingNotes: optionalString(json, 'coachingNotes', context: context),
      coachingNotesKey: _canonicalMessageKeyOrNull(json['coachingNotesKey']),
      coachingNotesArgs: _canonicalMessageArgsOrEmpty(
        json['coachingNotesArgs'],
      ),
      sleepNotes: optionalString(json, 'sleepNotes', context: context),
      sleepNotesKey: _canonicalMessageKeyOrNull(json['sleepNotesKey']),
      sleepNotesArgs: _canonicalMessageArgsOrEmpty(json['sleepNotesArgs']),
      fuelingNotes: optionalString(json, 'fuelingNotes', context: context),
      fuelingNotesKey: _canonicalMessageKeyOrNull(json['fuelingNotesKey']),
      fuelingNotesArgs: _canonicalMessageArgsOrEmpty(json['fuelingNotesArgs']),
      hydrationNotes: optionalString(json, 'hydrationNotes', context: context),
      hydrationNotesKey: _canonicalMessageKeyOrNull(json['hydrationNotesKey']),
      hydrationNotesArgs: _canonicalMessageArgsOrEmpty(
        json['hydrationNotesArgs'],
      ),
      taperReminders: optionalString(json, 'taperReminders', context: context),
      taperRemindersKey: _canonicalMessageKeyOrNull(json['taperRemindersKey']),
      taperRemindersArgs: _canonicalMessageArgsOrEmpty(
        json['taperRemindersArgs'],
      ),
      weatherCourseNotes: optionalString(
        json,
        'weatherCourseNotes',
        context: context,
      ),
      weatherCourseNotesKey: _canonicalMessageKeyOrNull(
        json['weatherCourseNotesKey'],
      ),
      weatherCourseNotesArgs: _canonicalMessageArgsOrEmpty(
        json['weatherCourseNotesArgs'],
      ),
    );
  }
}

void _writeCanonicalMessage(
  Map<String, dynamic> json, {
  required String concept,
  required String? key,
  required Map<String, Object?> args,
}) {
  if (key == null) return;
  json['${concept}Key'] = key;
  if (args.isNotEmpty) json['${concept}Args'] = args;
}

Duration? _optionalDurationSeconds(
  Map<String, dynamic> json,
  String key, {
  required String context,
}) {
  final raw = json[key];
  if (raw == null) return null;
  final seconds = optionalInt(raw);
  if (seconds != null) return Duration(seconds: seconds);
  throw FormatException('Invalid $context: $key must be an int duration.');
}

String? _canonicalMessageKeyOrNull(Object? value) {
  if (value is! String) return null;
  final trimmed = value.trim();
  return trimmed.isEmpty ? null : trimmed;
}

Map<String, Object?> _canonicalMessageArgsOrEmpty(Object? value) {
  if (value is! Map) return const {};

  final args = <String, Object?>{};
  for (final entry in value.entries) {
    final key = entry.key;
    final argument = entry.value;
    if (key is! String || key.trim().isEmpty) continue;
    if (argument == null || argument is String || argument is bool) {
      args[key] = argument;
      continue;
    }
    if (argument is num && argument.isFinite) {
      args[key] = argument;
    }
  }
  return Map.unmodifiable(args);
}
