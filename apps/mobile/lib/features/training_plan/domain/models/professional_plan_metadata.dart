import 'model_json_utils.dart';

enum CoachingReadinessLevel {
  raceReady('raceReady'),
  prepared('prepared'),
  developing('developing'),
  underprepared('underprepared'),
  unsupported('unsupported');

  const CoachingReadinessLevel(this.key);
  final String key;

  static CoachingReadinessLevel? fromKey(String? key) =>
      enumFromKey(key, values, (value) => value.key);
}

enum CoachingConfidence {
  high('high'),
  medium('medium'),
  limited('limited');

  const CoachingConfidence(this.key);
  final String key;

  static CoachingConfidence? fromKey(String? key) =>
      enumFromKey(key, values, (value) => value.key);
}

enum CoachingSource {
  strava('strava'),
  manual('manual'),
  mixed('mixed'),
  unknown('unknown');

  const CoachingSource(this.key);
  final String key;

  static CoachingSource? fromKey(String? key) =>
      enumFromKey(key, values, (value) => value.key);
}

enum CoachingPhase {
  base('base'),
  build('build'),
  specific('specific'),
  peak('peak'),
  taperRace('taperRace'),
  safeBuild('safeBuild'),
  unsupportedFallback('unsupportedFallback');

  const CoachingPhase(this.key);
  final String key;

  static CoachingPhase? fromKey(String? key) =>
      enumFromKey(key, values, (value) => value.key);
}

class CoachingTarget {
  const CoachingTarget({
    this.distanceKm,
    this.time,
    this.paceSecPerKm,
    this.confidence,
    this.source,
    this.supported,
    this.reason,
  });

  final double? distanceKm;
  final Duration? time;
  final int? paceSecPerKm;
  final CoachingConfidence? confidence;
  final CoachingSource? source;
  final bool? supported;
  final String? reason;

  Map<String, dynamic> toJson() {
    return removeNullValues({
          'distanceKm': distanceKm,
          'timeSec': time?.inSeconds,
          'paceSecPerKm': paceSecPerKm,
          'confidence': confidence?.key,
          'source': source?.key,
          'supported': supported,
          'reason': reason,
        })
        as Map<String, dynamic>;
  }

  static CoachingTarget fromJson(Map<String, dynamic> json) {
    final distanceKm = optionalDouble(json['distanceKm']);
    final timeSec = optionalInt(json['timeSec']);
    final paceSecPerKm = optionalInt(json['paceSecPerKm']);
    return CoachingTarget(
      distanceKm: distanceKm != null && distanceKm > 0 ? distanceKm : null,
      time: timeSec != null && timeSec > 0 ? Duration(seconds: timeSec) : null,
      paceSecPerKm: paceSecPerKm != null && paceSecPerKm > 0
          ? paceSecPerKm
          : null,
      confidence: CoachingConfidence.fromKey(stringOrNull(json['confidence'])),
      source: CoachingSource.fromKey(stringOrNull(json['source'])),
      supported: json['supported'] is bool ? json['supported'] as bool : null,
      reason: stringOrNull(json['reason']),
    );
  }
}

class PhaseStrategy {
  const PhaseStrategy({required this.phase, required this.weeks, this.focus});

  final CoachingPhase phase;
  final int weeks;
  final String? focus;

  Map<String, dynamic> toJson() {
    return removeNullValues({
          'phase': phase.key,
          'weeks': weeks,
          'focus': focus,
        })
        as Map<String, dynamic>;
  }

  static PhaseStrategy fromJson(Map<String, dynamic> json) {
    final phase = CoachingPhase.fromKey(stringOrNull(json['phase']));
    final weeks = optionalInt(json['weeks']);
    if (phase == null || weeks == null || weeks <= 0) {
      throw const FormatException('Invalid phase strategy.');
    }
    return PhaseStrategy(
      phase: phase,
      weeks: weeks,
      focus: stringOrNull(json['focus']),
    );
  }
}

class CoachingTaper {
  const CoachingTaper({
    this.weeks,
    this.volumeReductionPercent,
    this.finalWeekFocus,
    this.finalWeekFocusKey,
    this.finalWeekFocusArgs = const {},
  });

  final int? weeks;
  final int? volumeReductionPercent;

  /// Legacy generated prose. Canonical plans use [finalWeekFocusKey] and
  /// [finalWeekFocusArgs], then resolve the translated copy at presentation.
  final String? finalWeekFocus;
  final String? finalWeekFocusKey;
  final Map<String, Object?> finalWeekFocusArgs;

  Map<String, dynamic> toJson() {
    return removeNullValues({
          'weeks': weeks,
          'volumeReductionPercent': volumeReductionPercent,
          if (finalWeekFocus != null) 'finalWeekFocus': finalWeekFocus,
          'finalWeekFocusKey': finalWeekFocusKey,
          if (finalWeekFocusArgs.isNotEmpty)
            'finalWeekFocusArgs': finalWeekFocusArgs,
        })
        as Map<String, dynamic>;
  }

  static CoachingTaper fromJson(Map<String, dynamic> json) {
    return CoachingTaper(
      weeks: optionalInt(json['weeks']),
      volumeReductionPercent: optionalInt(json['volumeReductionPercent']),
      finalWeekFocus: stringOrNull(json['finalWeekFocus']),
      finalWeekFocusKey: stringOrNull(json['finalWeekFocusKey']),
      finalWeekFocusArgs: _localizedArgsOrEmpty(json['finalWeekFocusArgs']),
    );
  }
}

/// Optional persisted snapshot of the generator's training-intent policy.
/// Values are canonical keys or numeric policy outputs; localized copy is
/// resolved only at the presentation boundary.
class TrainingIntentPolicySnapshot {
  const TrainingIntentPolicySnapshot({
    this.raceType,
    this.requestedTier,
    this.appliedTier,
    this.downgradeReason,
    this.weeklyRampFactor,
    this.totalGrowthMultiplier18Weeks,
    this.acwrBound,
    this.maxQualitySessions,
    this.longRunTargetKm,
    this.longRunRampPercent,
    this.longRunShareAdvisoryPercent,
    this.deloadEveryWeeks,
    this.qualityCappedByHealth,
  });

  final String? raceType;
  final String? requestedTier;
  final String? appliedTier;
  final String? downgradeReason;
  final double? weeklyRampFactor;
  final double? totalGrowthMultiplier18Weeks;
  final double? acwrBound;
  final int? maxQualitySessions;
  final double? longRunTargetKm;
  final double? longRunRampPercent;
  final double? longRunShareAdvisoryPercent;
  final int? deloadEveryWeeks;
  final bool? qualityCappedByHealth;

  Map<String, dynamic> toJson() {
    return removeNullValues({
          'raceType': raceType,
          'requestedTier': requestedTier,
          'appliedTier': appliedTier,
          'downgradeReason': downgradeReason,
          'weeklyRampFactor': weeklyRampFactor,
          'totalGrowthMultiplier18Weeks': totalGrowthMultiplier18Weeks,
          'acwrBound': acwrBound,
          'maxQualitySessions': maxQualitySessions,
          'longRunTargetKm': longRunTargetKm,
          'longRunRampPercent': longRunRampPercent,
          'longRunShareAdvisoryPercent': longRunShareAdvisoryPercent,
          'deloadEveryWeeks': deloadEveryWeeks,
          'qualityCappedByHealth': qualityCappedByHealth,
        })
        as Map<String, dynamic>;
  }

  static TrainingIntentPolicySnapshot fromJson(Map<String, dynamic> json) {
    final qualityCappedByHealth = json['qualityCappedByHealth'];
    if (qualityCappedByHealth != null && qualityCappedByHealth is! bool) {
      throw const FormatException(
        'Invalid training intent policy: qualityCappedByHealth must be a bool.',
      );
    }

    return TrainingIntentPolicySnapshot(
      raceType: stringOrNull(json['raceType']),
      requestedTier: stringOrNull(json['requestedTier']),
      appliedTier: stringOrNull(json['appliedTier']),
      downgradeReason: stringOrNull(json['downgradeReason']),
      weeklyRampFactor: optionalDouble(json['weeklyRampFactor']),
      totalGrowthMultiplier18Weeks: optionalDouble(
        json['totalGrowthMultiplier18Weeks'],
      ),
      acwrBound: optionalDouble(json['acwrBound']),
      maxQualitySessions: optionalInt(json['maxQualitySessions']),
      longRunTargetKm: optionalDouble(json['longRunTargetKm']),
      longRunRampPercent: optionalDouble(json['longRunRampPercent']),
      longRunShareAdvisoryPercent: optionalDouble(
        json['longRunShareAdvisoryPercent'],
      ),
      deloadEveryWeeks: optionalInt(json['deloadEveryWeeks']),
      qualityCappedByHealth: qualityCappedByHealth as bool?,
    );
  }
}

class CoachingBriefSnapshot {
  const CoachingBriefSnapshot({
    this.raceType,
    this.readinessLevel,
    this.confidence,
    this.source,
    this.currentVolumeKmPerWeek,
    this.currentRunsPerWeek,
    this.recentLongRunKm,
    this.planLengthWeeks,
    this.phaseStrategy = const [],
    this.maxWeeklyVolumeKm,
    this.longRunCeilingKm,
    this.weeklyRunDays,
    this.trainingIntent,
    this.taper,
    this.workoutEmphasis = const [],
    this.evidenceTarget,
    this.ambitiousTarget,
    this.constraints = const [],
    this.rationale = const [],
  });

  final String? raceType;
  final CoachingReadinessLevel? readinessLevel;
  final CoachingConfidence? confidence;
  final CoachingSource? source;
  final double? currentVolumeKmPerWeek;
  final double? currentRunsPerWeek;
  final double? recentLongRunKm;
  final int? planLengthWeeks;
  final List<PhaseStrategy> phaseStrategy;
  final double? maxWeeklyVolumeKm;
  final double? longRunCeilingKm;
  final int? weeklyRunDays;
  final TrainingIntentPolicySnapshot? trainingIntent;
  final CoachingTaper? taper;
  final List<String> workoutEmphasis;
  final CoachingTarget? evidenceTarget;
  final CoachingTarget? ambitiousTarget;
  final List<String> constraints;
  final List<String> rationale;

  Map<String, dynamic> toJson() {
    return removeNullValues({
          'raceType': raceType,
          'readinessLevel': readinessLevel?.key,
          'confidence': confidence?.key,
          'source': source?.key,
          'currentVolumeKmPerWeek': currentVolumeKmPerWeek,
          'currentRunsPerWeek': currentRunsPerWeek,
          'recentLongRunKm': recentLongRunKm,
          'planLengthWeeks': planLengthWeeks,
          'phaseStrategy': phaseStrategy
              .map((phase) => phase.toJson())
              .toList(),
          'maxWeeklyVolumeKm': maxWeeklyVolumeKm,
          'longRunCeilingKm': longRunCeilingKm,
          'weeklyRunDays': weeklyRunDays,
          'trainingIntent': trainingIntent?.toJson(),
          'taper': taper?.toJson(),
          'workoutEmphasis': workoutEmphasis,
          'evidenceTarget': evidenceTarget?.toJson(),
          'ambitiousTarget': ambitiousTarget?.toJson(),
          'constraints': constraints,
          'rationale': rationale,
        })
        as Map<String, dynamic>;
  }

  static CoachingBriefSnapshot fromJson(Map<String, dynamic> json) {
    return CoachingBriefSnapshot(
      raceType: stringOrNull(json['raceType']),
      readinessLevel: CoachingReadinessLevel.fromKey(
        stringOrNull(json['readinessLevel']),
      ),
      confidence: CoachingConfidence.fromKey(stringOrNull(json['confidence'])),
      source: CoachingSource.fromKey(stringOrNull(json['source'])),
      currentVolumeKmPerWeek: optionalDouble(json['currentVolumeKmPerWeek']),
      currentRunsPerWeek: optionalDouble(json['currentRunsPerWeek']),
      recentLongRunKm: optionalDouble(json['recentLongRunKm']),
      planLengthWeeks: optionalInt(json['planLengthWeeks']),
      phaseStrategy: _phaseStrategyList(json['phaseStrategy']),
      maxWeeklyVolumeKm: optionalDouble(json['maxWeeklyVolumeKm']),
      longRunCeilingKm: optionalDouble(json['longRunCeilingKm']),
      weeklyRunDays: optionalInt(json['weeklyRunDays']),
      trainingIntent: trainingIntentPolicyOrNull(json['trainingIntent']),
      taper: _optionalTaper(json['taper']),
      workoutEmphasis: stringListOrEmpty(json['workoutEmphasis']),
      evidenceTarget: _optionalTarget(json['evidenceTarget']),
      ambitiousTarget: _optionalTarget(json['ambitiousTarget']),
      constraints: stringListOrEmpty(json['constraints']),
      rationale: stringListOrEmpty(json['rationale']),
    );
  }
}

TrainingIntentPolicySnapshot? trainingIntentPolicyOrNull(Object? value) {
  try {
    if (value is Map<String, dynamic>) {
      return TrainingIntentPolicySnapshot.fromJson(value);
    }
    if (value is Map) {
      return TrainingIntentPolicySnapshot.fromJson(
        value.map((key, item) => MapEntry('$key', item)),
      );
    }
  } on FormatException {
    return null;
  }
  return null;
}

CoachingBriefSnapshot? coachingBriefSnapshotOrNull(Object? value) {
  try {
    if (value is Map<String, dynamic>) {
      return CoachingBriefSnapshot.fromJson(value);
    }
    if (value is Map) {
      return CoachingBriefSnapshot.fromJson(
        value.map((key, item) => MapEntry('$key', item)),
      );
    }
  } on FormatException {
    return null;
  }
  return null;
}

CoachingTarget? coachingTargetOrNull(Object? value) {
  try {
    if (value is Map<String, dynamic>) return CoachingTarget.fromJson(value);
    if (value is Map) {
      return CoachingTarget.fromJson(
        value.map((key, item) => MapEntry('$key', item)),
      );
    }
  } on FormatException {
    return null;
  }
  return null;
}

List<PhaseStrategy> phaseStrategyListOrEmpty(Object? value) {
  try {
    return _phaseStrategyList(value);
  } on FormatException {
    return const [];
  }
}

List<PhaseStrategy> _phaseStrategyList(Object? value) {
  if (value is! List) return const [];
  return value
      .map((entry) {
        if (entry is Map<String, dynamic>) return PhaseStrategy.fromJson(entry);
        if (entry is Map) {
          return PhaseStrategy.fromJson(
            entry.map((key, item) => MapEntry('$key', item)),
          );
        }
        throw const FormatException('Invalid phase strategy entry.');
      })
      .toList(growable: false);
}

CoachingTaper? _optionalTaper(Object? value) {
  if (value is Map<String, dynamic>) return CoachingTaper.fromJson(value);
  if (value is Map) {
    return CoachingTaper.fromJson(
      value.map((key, item) => MapEntry('$key', item)),
    );
  }
  return null;
}

CoachingTarget? _optionalTarget(Object? value) => coachingTargetOrNull(value);

Map<String, Object?> _localizedArgsOrEmpty(Object? value) {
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
    if (argument is num && argument.isFinite) args[key] = argument;
  }
  return Map.unmodifiable(args);
}
