import 'model_json_utils.dart';
import 'session_type.dart';
import 'workout_step.dart';
import 'workout_target.dart';

enum WorkoutPhaseType { warmUp, main, coolDown }

enum TrainingSessionEffort { easy, moderate, hard, veryEasy }

class WorkoutPhase {
  const WorkoutPhase({
    required this.type,
    required this.iconAsset,
    required this.title,
    required this.duration,
    required this.note,
    this.recoveryNote,
  });

  final WorkoutPhaseType type;
  final String iconAsset;
  final String title;
  final String duration;
  final String note;
  final String? recoveryNote;
}

class TrainingSession {
  const TrainingSession({
    required this.id,
    required this.date,
    required this.type,
    required this.status,
    this.weekNumber = 1,
    this.phase,
    this.distanceKm,
    this.durationMinutes,
    this.description,
    this.coachNoteKey,
    this.coachNoteArgs = const {},
    this.changeReasonKey,
    this.changeReasonArgs = const {},
    this.effort,
    this.phases = const [],
    this.workoutTarget,
    this.workoutSteps = const [],
    this.supplementalType,
    this.elevationGainMeters,
    this.intervalReps,
    this.intervalRepDistanceMeters,
    this.intervalRecoverySeconds,
    this.warmUpMinutes,
    this.coolDownMinutes,
  });

  final String id;
  final DateTime date;
  final SessionType type;
  final SessionStatus status;
  final int weekNumber;
  final String? phase;
  final double? distanceKm;
  final int? durationMinutes;

  /// Legacy display prose from locally seeded and previously generated plans.
  final String? description;

  /// Stable, backend-owned message identifier for newly generated coach copy.
  final String? coachNoteKey;

  /// JSON-safe interpolation values paired with [coachNoteKey].
  final Map<String, Object?> coachNoteArgs;

  /// Stable, backend-owned explanation for a generated schedule adjustment.
  final String? changeReasonKey;

  /// JSON-safe interpolation values paired with [changeReasonKey].
  final Map<String, Object?> changeReasonArgs;
  final TrainingSessionEffort? effort;
  final List<WorkoutPhase> phases;
  final WorkoutTarget? workoutTarget;
  final List<WorkoutStep> workoutSteps;
  final SupplementalSessionType? supplementalType;
  final int? elevationGainMeters;
  final int? intervalReps;
  final int? intervalRepDistanceMeters;
  final int? intervalRecoverySeconds;
  final int? warmUpMinutes;
  final int? coolDownMinutes;

  static const int schemaVersion = 1;

  Map<String, dynamic> toJson() => {
    'schemaVersion': schemaVersion,
    'id': id,
    'date': dateTimeToJson(date),
    'type': type.name,
    'status': status.name,
    'weekNumber': weekNumber,
    'phase': phase,
    'distanceKm': distanceKm,
    'durationMinutes': durationMinutes,
    'description': description,
    if (coachNoteKey != null) 'coachNoteKey': coachNoteKey,
    if (coachNoteArgs.isNotEmpty) 'coachNoteArgs': coachNoteArgs,
    if (changeReasonKey != null) 'changeReasonKey': changeReasonKey,
    if (changeReasonArgs.isNotEmpty) 'changeReasonArgs': changeReasonArgs,
    'effort': effort?.name,
    'workoutTarget': workoutTarget?.toJson(),
    'workoutSteps': workoutSteps.map((s) => s.toJson()).toList(),
    'supplementalType': supplementalType?.key,
    'elevationGainMeters': elevationGainMeters,
    'intervalReps': intervalReps,
    'intervalRepDistanceMeters': intervalRepDistanceMeters,
    'intervalRecoverySeconds': intervalRecoverySeconds,
    'warmUpMinutes': warmUpMinutes,
    'coolDownMinutes': coolDownMinutes,
    // phases intentionally excluded — rebuilt from structural fields
  };

  static TrainingSession? fromJson(Map<String, dynamic> json) {
    final id = stringOrNull(json['id']);
    final date = dateTimeFromJson(json['date']);
    final type = _sessionTypeFromName(stringOrNull(json['type']));
    final status =
        _sessionStatusFromName(stringOrNull(json['status'])) ??
        _deriveStatus(date);
    if (id == null || id.isEmpty || date == null || type == null) {
      return null;
    }

    final rawSteps = json['workoutSteps'];
    final workoutSteps = <WorkoutStep>[];
    if (rawSteps is List) {
      for (final item in rawSteps) {
        if (item is Map<String, dynamic>) {
          final step = WorkoutStep.fromJson(item);
          if (step != null) workoutSteps.add(step);
        }
      }
    }

    WorkoutTarget? workoutTarget;
    final rawTarget = json['workoutTarget'];
    if (rawTarget is Map<String, dynamic>) {
      workoutTarget = WorkoutTarget.fromJson(rawTarget);
    }

    return TrainingSession(
      id: id,
      date: date,
      type: type,
      status: status,
      weekNumber: intOrNull(json['weekNumber']) ?? 1,
      phase: stringOrNull(json['phase']),
      distanceKm: _doubleOrNull(json['distanceKm']),
      durationMinutes: intOrNull(json['durationMinutes']),
      description: _legacyCoachNoteFromJson(json),
      coachNoteKey: _canonicalMessageKeyOrNull(json['coachNoteKey']),
      coachNoteArgs: _canonicalMessageArgsOrEmpty(json['coachNoteArgs']),
      changeReasonKey: _canonicalMessageKeyOrNull(json['changeReasonKey']),
      changeReasonArgs: _canonicalMessageArgsOrEmpty(json['changeReasonArgs']),
      effort: _effortFromName(stringOrNull(json['effort'])),
      workoutTarget: workoutTarget,
      workoutSteps: workoutSteps,
      supplementalType: supplementalSessionTypeFromKey(
        stringOrNull(json['supplementalType']),
      ),
      elevationGainMeters: intOrNull(json['elevationGainMeters']),
      intervalReps: intOrNull(json['intervalReps']),
      intervalRepDistanceMeters: intOrNull(json['intervalRepDistanceMeters']),
      intervalRecoverySeconds: intOrNull(json['intervalRecoverySeconds']),
      warmUpMinutes: intOrNull(json['warmUpMinutes']),
      coolDownMinutes: intOrNull(json['coolDownMinutes']),
      // phases always empty on deserialization — rebuilt from structural fields
    );
  }

  bool get hasStructuredWorkout =>
      workoutTarget != null || workoutSteps.isNotEmpty;

  bool get hasCanonicalCoachNote => coachNoteKey != null;

  bool get hasCanonicalChangeReason => changeReasonKey != null;

  bool get hasStructuredPaceTarget =>
      workoutTarget?.paceMinSecPerKm != null &&
      workoutTarget?.paceMaxSecPerKm != null;

  bool get isSupportSession => supplementalType != null;

  bool get isRunSession => !isSupportSession && type.isRunSession;

  bool get countsAsRun => !isSupportSession && type.countsAsRun;

  SessionCategory get category =>
      isSupportSession ? SessionCategory.recovery : type.category;

  TrainingSession copyWith({
    String? id,
    DateTime? date,
    SessionType? type,
    SessionStatus? status,
    int? weekNumber,
    String? phase,
    double? distanceKm,
    int? durationMinutes,
    String? description,
    String? coachNoteKey,
    Map<String, Object?>? coachNoteArgs,
    String? changeReasonKey,
    Map<String, Object?>? changeReasonArgs,
    TrainingSessionEffort? effort,
    List<WorkoutPhase>? phases,
    WorkoutTarget? workoutTarget,
    List<WorkoutStep>? workoutSteps,
    SupplementalSessionType? supplementalType,
    int? elevationGainMeters,
    int? intervalReps,
    int? intervalRepDistanceMeters,
    int? intervalRecoverySeconds,
    int? warmUpMinutes,
    int? coolDownMinutes,
  }) {
    return TrainingSession(
      id: id ?? this.id,
      date: date ?? this.date,
      type: type ?? this.type,
      status: status ?? this.status,
      weekNumber: weekNumber ?? this.weekNumber,
      phase: phase ?? this.phase,
      distanceKm: distanceKm ?? this.distanceKm,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      description: description ?? this.description,
      coachNoteKey: coachNoteKey ?? this.coachNoteKey,
      coachNoteArgs: coachNoteArgs ?? this.coachNoteArgs,
      changeReasonKey: changeReasonKey ?? this.changeReasonKey,
      changeReasonArgs: changeReasonArgs ?? this.changeReasonArgs,
      effort: effort ?? this.effort,
      phases: phases ?? this.phases,
      workoutTarget: workoutTarget ?? this.workoutTarget,
      workoutSteps: workoutSteps ?? this.workoutSteps,
      supplementalType: supplementalType ?? this.supplementalType,
      elevationGainMeters: elevationGainMeters ?? this.elevationGainMeters,
      intervalReps: intervalReps ?? this.intervalReps,
      intervalRepDistanceMeters:
          intervalRepDistanceMeters ?? this.intervalRepDistanceMeters,
      intervalRecoverySeconds:
          intervalRecoverySeconds ?? this.intervalRecoverySeconds,
      warmUpMinutes: warmUpMinutes ?? this.warmUpMinutes,
      coolDownMinutes: coolDownMinutes ?? this.coolDownMinutes,
    );
  }
}

SessionType? _sessionTypeFromName(String? name) {
  if (name == null || name.isEmpty) return null;
  for (final v in SessionType.values) {
    if (v.name == name) return v;
  }
  return null;
}

SessionStatus? _sessionStatusFromName(String? name) {
  if (name == null || name.isEmpty) return null;
  for (final v in SessionStatus.values) {
    if (v.name == name) return v;
  }
  return null;
}

SessionStatus _deriveStatus(DateTime? date) {
  if (date == null) return SessionStatus.upcoming;
  final today = DateTime.now();
  final sessionDay = DateTime(date.year, date.month, date.day);
  final todayDay = DateTime(today.year, today.month, today.day);
  if (sessionDay == todayDay) return SessionStatus.today;
  return SessionStatus.upcoming;
}

TrainingSessionEffort? _effortFromName(String? name) {
  if (name == null || name.isEmpty) return null;
  for (final v in TrainingSessionEffort.values) {
    if (v.name == name) return v;
  }
  return null;
}

double? _doubleOrNull(Object? value) {
  if (value is double) return value;
  if (value is int) return value.toDouble();
  if (value is String) return double.tryParse(value);
  return null;
}

String? _legacyCoachNoteFromJson(Map<String, dynamic> json) {
  return _nonEmptyStringOrNull(json['description']) ??
      _nonEmptyStringOrNull(json['coachNote']);
}

String? _canonicalMessageKeyOrNull(Object? value) {
  return _nonEmptyStringOrNull(value);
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

String? _nonEmptyStringOrNull(Object? value) {
  if (value is! String) return null;
  final trimmed = value.trim();
  return trimmed.isEmpty ? null : trimmed;
}
