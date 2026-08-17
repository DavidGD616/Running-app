import 'dart:math' as math;

import '../../profile/domain/models/runner_profile.dart';

/// Canonical reasons emitted by the generator when the requested All-In tier
/// cannot be applied safely. These are keys, not localized presentation copy.
abstract final class TrainingIntentPreviewReason {
  static const readinessUnderprepared = 'readiness_underprepared';
  static const readinessUnsupported = 'readiness_unsupported';
  static const stravaRecoveryGuardrail = 'strava_recovery_guardrail';
  static const healthCurrentPain = 'health_current_pain';
  static const healthMultipleInjuries = 'health_multiple_injuries';
  static const healthConditionReported = 'health_condition_reported';
}

/// A policy-shaped preview of the plan that the generator will build.
///
/// Distances remain metric internally. The onboarding screen converts them at
/// the presentation boundary according to the user's unit preference.
class TrainingPlanPreview {
  const TrainingPlanPreview({
    required this.requestedTierKey,
    required this.appliedTierKey,
    required this.peakWeeklyDistanceKm,
    required this.longestRunKm,
    required this.sessionsPerWeek,
    required this.longRunShare,
    required this.longRunShareThreshold,
    this.downgradeReasonKey,
  });

  final String requestedTierKey;
  final String appliedTierKey;
  final double peakWeeklyDistanceKm;
  final double longestRunKm;
  final int sessionsPerWeek;
  final double longRunShare;
  final double longRunShareThreshold;
  final String? downgradeReasonKey;

  bool get wasDowngraded => downgradeReasonKey != null;

  bool get hasLongRunShareAdvisory =>
      peakWeeklyDistanceKm > 0 &&
      longRunShare > longRunShareThreshold + 0.000001;
}

/// Calculates the preference preview from the same policy constants and
/// guardrail order used by the deterministic generator.
///
/// The preview intentionally exposes the generator's projected weekly ceiling
/// (`maxWeeklyVolumeKm`) as the peak-week value. This keeps the screen honest
/// about the policy contract before the generated session allocation exists.
abstract final class TrainingPlanPreviewCalculator {
  static const _defaultPlanWeeks = <RunnerGoalRace, int>{
    RunnerGoalRace.fiveK: 8,
    RunnerGoalRace.tenK: 10,
    RunnerGoalRace.halfMarathon: 14,
    RunnerGoalRace.marathon: 18,
  };

  static const _tierPolicies = <String, _TierPolicy>{
    'plan_safest': _TierPolicy(
      growthMultiplierAt18Weeks: 1.6,
      weeklyRampFactor: 1.05,
      acwrBound: 1.15,
      deloadEveryWeeks: 3,
      longRunShareAdvisory: 0.25,
    ),
    'plan_balanced': _TierPolicy(
      growthMultiplierAt18Weeks: 2.0,
      weeklyRampFactor: 1.075,
      acwrBound: 1.3,
      deloadEveryWeeks: 4,
      longRunShareAdvisory: 0.30,
    ),
    'plan_performance': _TierPolicy(
      growthMultiplierAt18Weeks: 2.3,
      weeklyRampFactor: 1.1,
      acwrBound: 1.35,
      deloadEveryWeeks: 4,
      longRunShareAdvisory: 0.35,
    ),
  };

  static const _racePolicies = <RunnerGoalRace, _RacePolicy>{
    RunnerGoalRace.fiveK: _RacePolicy(
      readyVolume: 18,
      preparedVolume: 10,
      readyRuns: 3,
      preparedRuns: 2,
      readyLongRun: 6,
      preparedLongRun: 4,
      maxVolume: 42,
      longRunCeiling: 12,
      longRunTargets: {
        'plan_safest': 10,
        'plan_balanced': 11,
        'plan_performance': 12,
      },
      underpreparedFloor: 8,
    ),
    RunnerGoalRace.tenK: _RacePolicy(
      readyVolume: 28,
      preparedVolume: 18,
      readyRuns: 3,
      preparedRuns: 3,
      readyLongRun: 10,
      preparedLongRun: 7,
      maxVolume: 58,
      longRunCeiling: 18,
      longRunTargets: {
        'plan_safest': 14,
        'plan_balanced': 15,
        'plan_performance': 16.5,
      },
      underpreparedFloor: 10,
    ),
    RunnerGoalRace.halfMarathon: _RacePolicy(
      readyVolume: 38,
      preparedVolume: 26,
      readyRuns: 4,
      preparedRuns: 3,
      readyLongRun: 16,
      preparedLongRun: 12,
      maxVolume: 76,
      longRunCeiling: 24,
      longRunTargets: {
        'plan_safest': 19.5,
        'plan_balanced': 21,
        'plan_performance': 23,
      },
      underpreparedFloor: 12,
    ),
    RunnerGoalRace.marathon: _RacePolicy(
      readyVolume: 58,
      preparedVolume: 38,
      readyRuns: 4,
      preparedRuns: 4,
      readyLongRun: 26,
      preparedLongRun: 20,
      maxVolume: 96,
      longRunCeiling: 34,
      longRunTargets: {
        'plan_safest': 30,
        'plan_balanced': 32,
        'plan_performance': 35,
      },
      underpreparedFloor: 14,
    ),
  };

  static const _tierSafest = 'plan_safest';
  static const _tierStandard = 'plan_balanced';
  static const _tierAllIn = 'plan_performance';

  static Map<String, TrainingPlanPreview> forDraft(
    RunnerProfileDraft draft, {
    DateTime? now,
  }) {
    final previews = <String, TrainingPlanPreview>{};
    for (final tierKey in const [_tierSafest, _tierStandard, _tierAllIn]) {
      final preview = forPreference(draft, tierKey, now: now);
      if (preview != null) previews[tierKey] = preview;
    }
    return Map.unmodifiable(previews);
  }

  static TrainingPlanPreview? forPreference(
    RunnerProfileDraft draft,
    String requestedTierKey, {
    DateTime? now,
  }) {
    final race = draft.goal.race;
    final racePolicy = race == null ? null : _racePolicies[race];
    final requestedPolicy = _tierPolicies[requestedTierKey];
    if (race == null || racePolicy == null || requestedPolicy == null) {
      return null;
    }

    final startDate = draft.schedule.planStartDate ?? now ?? DateTime.now();
    final weeksUntilRace = _weeksUntil(startDate, draft.goal.raceDate);
    final planWeeks = _planWeeks(race, weeksUntilRace);
    final currentVolumeKm = _currentVolumeKm(draft.fitness);
    final currentRunsPerWeek = _currentRunsPerWeek(draft.fitness);
    final recentLongRunKm = _recentLongRunKm(draft.fitness);
    final readiness = _readinessFor(
      racePolicy: racePolicy,
      currentVolumeKm: currentVolumeKm,
      currentRunsPerWeek: currentRunsPerWeek,
      recentLongRunKm: recentLongRunKm,
      weeksUntilRace: weeksUntilRace,
    );
    final downgradeReason = _downgradeReasonFor(
      draft: draft,
      requestedTierKey: requestedTierKey,
      readiness: readiness,
    );
    final appliedTierKey = downgradeReason == null
        ? requestedTierKey
        : _tierStandard;
    final appliedPolicy = _tierPolicies[appliedTierKey]!;
    final maxWeeklyVolumeKm = _maxWeeklyVolumeKm(
      racePolicy: racePolicy,
      readiness: readiness,
      currentVolumeKm: currentVolumeKm,
      planWeeks: planWeeks,
      growthMultiplierAt18Weeks: appliedPolicy.growthMultiplierAt18Weeks,
    );
    final peakWeeklyDistanceKm = _peakWeeklyDistanceKm(
      race: race,
      racePolicy: racePolicy,
      readiness: readiness,
      currentVolumeKm: currentVolumeKm,
      planWeeks: planWeeks,
      maxWeeklyVolumeKm: maxWeeklyVolumeKm,
      tierPolicy: appliedPolicy,
    );
    final longestRunKm = _longestRunKm(
      racePolicy: racePolicy,
      appliedTierKey: appliedTierKey,
      readiness: readiness,
      recentLongRunKm: recentLongRunKm,
      planWeeks: planWeeks,
    );
    final sessionsPerWeek = _sessionsPerWeek(draft, currentRunsPerWeek);
    final longRunShare = peakWeeklyDistanceKm <= 0
        ? 0.0
        : longestRunKm / peakWeeklyDistanceKm;

    return TrainingPlanPreview(
      requestedTierKey: requestedTierKey,
      appliedTierKey: appliedTierKey,
      peakWeeklyDistanceKm: peakWeeklyDistanceKm,
      longestRunKm: longestRunKm,
      sessionsPerWeek: sessionsPerWeek,
      longRunShare: longRunShare,
      longRunShareThreshold: appliedPolicy.longRunShareAdvisory,
      downgradeReasonKey: downgradeReason,
    );
  }

  static String? _downgradeReasonFor({
    required RunnerProfileDraft draft,
    required String requestedTierKey,
    required String readiness,
  }) {
    if (requestedTierKey != _tierAllIn) return null;
    if (readiness == 'underprepared') {
      return TrainingIntentPreviewReason.readinessUnderprepared;
    }
    if (readiness == 'unsupported') {
      return TrainingIntentPreviewReason.readinessUnsupported;
    }
    if (draft.fitness.stravaCoachingProfile?.recoveryGuardrails.isNotEmpty ==
        true) {
      return TrainingIntentPreviewReason.stravaRecoveryGuardrail;
    }
    if (draft.health.painLevel != null &&
        draft.health.painLevel != PainLevelChoice.none) {
      return TrainingIntentPreviewReason.healthCurrentPain;
    }
    if (draft.health.injuryHistory == InjuryHistoryChoice.multiple) {
      return TrainingIntentPreviewReason.healthMultipleInjuries;
    }
    if (draft.health.hasHealthConditions == BinaryChoice.yes) {
      return TrainingIntentPreviewReason.healthConditionReported;
    }
    return null;
  }

  static String _readinessFor({
    required _RacePolicy racePolicy,
    required double currentVolumeKm,
    required double currentRunsPerWeek,
    required double recentLongRunKm,
    required int? weeksUntilRace,
  }) {
    if (currentVolumeKm >= racePolicy.readyVolume &&
        currentRunsPerWeek >= racePolicy.readyRuns &&
        recentLongRunKm >= racePolicy.readyLongRun) {
      return 'raceReady';
    }

    final raceIsVeryNear = weeksUntilRace != null && weeksUntilRace <= 2;
    if (currentVolumeKm >= racePolicy.preparedVolume &&
        currentRunsPerWeek >= racePolicy.preparedRuns &&
        recentLongRunKm >= racePolicy.preparedLongRun) {
      return raceIsVeryNear ? 'developing' : 'prepared';
    }

    final raceIsNear = weeksUntilRace != null && weeksUntilRace <= 4;
    final hasSomeBase =
        currentVolumeKm >= racePolicy.preparedVolume * 0.5 &&
        currentRunsPerWeek >= 2 &&
        recentLongRunKm >= racePolicy.preparedLongRun * 0.5;
    if (hasSomeBase && !raceIsNear) return 'developing';
    return 'underprepared';
  }

  static double _maxWeeklyVolumeKm({
    required _RacePolicy racePolicy,
    required String readiness,
    required double currentVolumeKm,
    required int planWeeks,
    required double growthMultiplierAt18Weeks,
  }) {
    final growthMultiplier = math
        .pow(growthMultiplierAt18Weeks, planWeeks / 18)
        .toDouble();
    final cap = readiness == 'underprepared'
        ? math.min(racePolicy.maxVolume, racePolicy.preparedVolume * 1.05)
        : racePolicy.maxVolume;
    final floor = readiness == 'underprepared'
        ? racePolicy.underpreparedFloor
        : 0;
    return _round1(
      math
          .max(
            currentVolumeKm,
            math.max(
              math.min(cap, floor.toDouble()),
              math.min(cap, currentVolumeKm * growthMultiplier),
            ),
          )
          .toDouble(),
    );
  }

  static double _peakWeeklyDistanceKm({
    required RunnerGoalRace race,
    required _RacePolicy racePolicy,
    required String readiness,
    required double currentVolumeKm,
    required int planWeeks,
    required double maxWeeklyVolumeKm,
    required _TierPolicy tierPolicy,
  }) {
    final taperWeeks = _taperWeeksFor(race, planWeeks);
    final loadingWeeksBeforeDeload = readiness == 'underprepared'
        ? 2
        : tierPolicy.deloadEveryWeeks - 1;
    final cycleLength = loadingWeeksBeforeDeload + 1;
    final anchor = currentVolumeKm > 0
        ? math.min(currentVolumeKm, maxWeeklyVolumeKm)
        : math.min(_zeroVolumeAnchorFor(race), maxWeeklyVolumeKm);
    final trailingVolumes = List<double>.filled(4, anchor, growable: true);
    var previousVolumeKm = anchor;
    var cyclePeakKm = anchor;
    var previousWeekWasDeload = false;
    double? taperAnchorKm;
    final curve = <double>[];

    for (var weekIndex = 0; weekIndex < planWeeks; weekIndex++) {
      final isTaperWeek = weekIndex >= planWeeks - taperWeeks;
      final activeWeekNumber = weekIndex + 1;
      final isDeloadWeek =
          !isTaperWeek &&
          weekIndex != planWeeks - taperWeeks - 1 &&
          activeWeekNumber % cycleLength == 0;
      late double targetVolumeKm;

      if (isTaperWeek) {
        taperAnchorKm ??= math.max(cyclePeakKm, previousVolumeKm).toDouble();
        final taperWeekNumber = weekIndex - (planWeeks - taperWeeks) + 1;
        final steppedReduction = 0.5 * (taperWeekNumber / taperWeeks);
        targetVolumeKm = math
            .min(
              previousVolumeKm,
              taperAnchorKm * math.max(0, 1 - steppedReduction),
            )
            .toDouble();
      } else if (isDeloadWeek) {
        targetVolumeKm = cyclePeakKm * 0.75;
      } else if (previousWeekWasDeload) {
        targetVolumeKm = cyclePeakKm * tierPolicy.weeklyRampFactor;
      } else {
        targetVolumeKm = previousVolumeKm * tierPolicy.weeklyRampFactor;
      }

      final boundedVolumeKm = _acwrBoundedVolumeKm(
        targetVolumeKm: targetVolumeKm,
        maxWeeklyVolumeKm: maxWeeklyVolumeKm,
        trailingVolumes: trailingVolumes,
        acwrBound: tierPolicy.acwrBound,
        minimumVolumeKm: isDeloadWeek ? targetVolumeKm : null,
      );
      curve.add(boundedVolumeKm);
      trailingVolumes.add(boundedVolumeKm);
      previousVolumeKm = boundedVolumeKm;

      if (!isTaperWeek) {
        if (isDeloadWeek) {
          previousWeekWasDeload = true;
        } else {
          cyclePeakKm = previousWeekWasDeload
              ? boundedVolumeKm
              : math.max(cyclePeakKm, boundedVolumeKm).toDouble();
          previousWeekWasDeload = false;
        }
      }
    }

    var peakVolumeKm = currentVolumeKm;
    for (final volumeKm in curve) {
      peakVolumeKm = math.max(peakVolumeKm, volumeKm).toDouble();
    }
    return _round1(peakVolumeKm);
  }

  static double _acwrBoundedVolumeKm({
    required double targetVolumeKm,
    required double maxWeeklyVolumeKm,
    required List<double> trailingVolumes,
    required double acwrBound,
    required double? minimumVolumeKm,
  }) {
    final withinPlanCap = math
        .min(math.max(0.0, targetVolumeKm), maxWeeklyVolumeKm)
        .toDouble();
    final trailingFourWeeks = trailingVolumes.length <= 4
        ? trailingVolumes
        : trailingVolumes.sublist(trailingVolumes.length - 4);
    final trailingMean = trailingFourWeeks.isEmpty
        ? withinPlanCap
        : trailingFourWeeks.reduce((sum, volume) => sum + volume) /
              trailingFourWeeks.length;
    final acwrCap = trailingMean * acwrBound;
    final safeUpperBound = minimumVolumeKm != null
        ? math.min(maxWeeklyVolumeKm, acwrCap).toDouble()
        : math.min(withinPlanCap, acwrCap).toDouble();

    if (minimumVolumeKm != null) {
      final serializedMinimum = _ceil1(minimumVolumeKm);
      return serializedMinimum <= safeUpperBound
          ? serializedMinimum
          : math.min(safeUpperBound, minimumVolumeKm).toDouble();
    }
    return _floor1(safeUpperBound);
  }

  static int _taperWeeksFor(RunnerGoalRace race, int planWeeks) {
    return switch (race) {
      RunnerGoalRace.fiveK => 1,
      RunnerGoalRace.tenK => planWeeks >= 10 ? 2 : 1,
      RunnerGoalRace.halfMarathon => planWeeks >= 8 ? 2 : 1,
      RunnerGoalRace.marathon =>
        planWeeks >= 12
            ? 3
            : planWeeks >= 6
            ? 2
            : 1,
      RunnerGoalRace.other => 1,
    };
  }

  static double _zeroVolumeAnchorFor(RunnerGoalRace race) {
    return switch (race) {
      RunnerGoalRace.fiveK => 4,
      RunnerGoalRace.tenK => 6,
      RunnerGoalRace.halfMarathon => 8,
      RunnerGoalRace.marathon => 10,
      RunnerGoalRace.other => 4,
    };
  }

  static double _longestRunKm({
    required _RacePolicy racePolicy,
    required String appliedTierKey,
    required String readiness,
    required double recentLongRunKm,
    required int planWeeks,
  }) {
    if (readiness == 'underprepared') {
      final growth = math.min(6.0, planWeeks * 1.5);
      final raceCap = math.min(
        racePolicy.longRunCeiling,
        racePolicy.preparedLongRun * 0.9,
      );
      return _round1(
        math
            .max(recentLongRunKm, math.min(raceCap, recentLongRunKm + growth))
            .toDouble(),
      );
    }

    return racePolicy.longRunTargets[appliedTierKey]!;
  }

  static int _sessionsPerWeek(
    RunnerProfileDraft draft,
    double currentRunsPerWeek,
  ) {
    final selectedDays = draft.schedule.runningDays.length;
    if (selectedDays > 0) return selectedDays.clamp(1, 7).toInt();
    final scheduleDays = draft.schedule.trainingDays;
    if (scheduleDays != null) return scheduleDays.clamp(1, 7).toInt();
    return currentRunsPerWeek.round().clamp(1, 7).toInt();
  }

  static double _currentVolumeKm(FitnessProfileDraft fitness) {
    final evidenceVolume =
        fitness.athleteSummary?.weeklyVolumeKm ?? fitness.stravaWeeklyVolumeKm;
    if (evidenceVolume != null) {
      return math.max(0.0, evidenceVolume).toDouble();
    }

    return switch (fitness.weeklyVolume) {
      WeeklyVolumeRange.volume0 => 0,
      WeeklyVolumeRange.volume1 => 7,
      WeeklyVolumeRange.volume2 => 13,
      WeeklyVolumeRange.volume3 => 20.5,
      WeeklyVolumeRange.volume4 => 28.5,
      WeeklyVolumeRange.volume5 => 40.5,
      WeeklyVolumeRange.volume6 => 55,
      null => 0,
    };
  }

  static double _currentRunsPerWeek(FitnessProfileDraft fitness) {
    final evidenceRuns =
        fitness.athleteSummary?.runsPerWeek ?? fitness.stravaRunsPerWeek;
    if (evidenceRuns != null) return evidenceRuns.clamp(1, 7).toDouble();
    return (fitness.runningDays ?? 3).clamp(1, 7).toDouble();
  }

  static double _recentLongRunKm(FitnessProfileDraft fitness) {
    final evidenceLongRun =
        fitness.athleteSummary?.longestRecentRunKm ??
        fitness.stravaLongestRecentRunKm;
    if (evidenceLongRun != null) {
      return math.max(0.0, evidenceLongRun).toDouble();
    }

    return switch (fitness.longestRun) {
      LongestRunRange.run0 => 0,
      LongestRunRange.run1 => 3,
      LongestRunRange.run2 => 6.5,
      LongestRunRange.run3 => 11,
      LongestRunRange.run4 => 15,
      LongestRunRange.run5 => 19,
      LongestRunRange.run6 => 23,
      null => 0,
    };
  }

  static int _planWeeks(RunnerGoalRace race, int? weeksUntilRace) {
    final defaultWeeks = _defaultPlanWeeks[race]!;
    if (weeksUntilRace == null) return defaultWeeks;
    return weeksUntilRace.clamp(1, defaultWeeks).toInt();
  }

  static int? _weeksUntil(DateTime startDate, DateTime? raceDate) {
    if (raceDate == null) return null;
    final start = DateTime(startDate.year, startDate.month, startDate.day);
    final race = DateTime(raceDate.year, raceDate.month, raceDate.day);
    return (race.difference(start).inDays / 7).ceil();
  }

  static double _round1(double value) => (value * 10).round() / 10;

  static double _ceil1(double value) => (value * 10).ceil() / 10;

  static double _floor1(double value) => (value * 10).floor() / 10;
}

class _TierPolicy {
  const _TierPolicy({
    required this.growthMultiplierAt18Weeks,
    required this.weeklyRampFactor,
    required this.acwrBound,
    required this.deloadEveryWeeks,
    required this.longRunShareAdvisory,
  });

  final double growthMultiplierAt18Weeks;
  final double weeklyRampFactor;
  final double acwrBound;
  final int deloadEveryWeeks;
  final double longRunShareAdvisory;
}

class _RacePolicy {
  const _RacePolicy({
    required this.readyVolume,
    required this.preparedVolume,
    required this.readyRuns,
    required this.preparedRuns,
    required this.readyLongRun,
    required this.preparedLongRun,
    required this.maxVolume,
    required this.longRunCeiling,
    required this.longRunTargets,
    required this.underpreparedFloor,
  });

  final double readyVolume;
  final double preparedVolume;
  final int readyRuns;
  final int preparedRuns;
  final double readyLongRun;
  final double preparedLongRun;
  final double maxVolume;
  final double longRunCeiling;
  final Map<String, double> longRunTargets;
  final int underpreparedFloor;
}
