import 'dart:math' as math;

import 'package:intl/intl.dart';

import '../../../l10n/app_localizations.dart';
import '../domain/models/professional_plan_metadata.dart';
import '../domain/models/session_type.dart';
import '../domain/models/training_plan.dart';
import 'training_plan_localization.dart';

class ProfessionalPlanMetadataRow {
  const ProfessionalPlanMetadataRow({required this.label, required this.value});

  final String label;
  final String value;
}

List<ProfessionalPlanMetadataRow> professionalPlanMetadataRows({
  required TrainingPlan plan,
  required AppLocalizations l10n,
}) {
  final rows = <ProfessionalPlanMetadataRow>[];
  final brief = plan.coachingBriefSnapshot;
  final trainingIntent = brief?.trainingIntent;
  final readiness = brief?.readinessLevel;
  final confidence = plan.confidence ?? brief?.confidence;
  final source = brief?.source;
  final currentVolume = brief?.currentVolumeKmPerWeek;
  final runsPerWeek = brief?.currentRunsPerWeek;
  final phaseStrategy = plan.phaseStrategy.isNotEmpty
      ? plan.phaseStrategy
      : brief?.phaseStrategy ?? const <PhaseStrategy>[];
  final taperFocus = localizedCoachingTaperFocus(brief?.taper, l10n);
  final evidenceTarget = plan.evidenceTarget ?? brief?.evidenceTarget;
  final ambitiousTarget = plan.ambitiousTarget ?? brief?.ambitiousTarget;
  final rationale = plan.planRationale.isNotEmpty
      ? plan.planRationale.first
      : brief != null && brief.rationale.isNotEmpty
      ? brief.rationale.first
      : null;

  if (readiness != null) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataReadinessLabel,
        value: _readinessLabel(readiness, l10n),
      ),
    );
  }

  if (confidence != null || source != null) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataConfidenceLabel,
        value: [
          if (confidence != null) _confidenceLabel(confidence, l10n),
          if (source != null) _sourceLabel(source, l10n),
        ].join(' · '),
      ),
    );
  }

  if (currentVolume != null || runsPerWeek != null) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataCurrentVolumeLabel,
        value: _currentVolumeLabel(
          volumeKm: currentVolume,
          runsPerWeek: runsPerWeek,
          l10n: l10n,
        ),
      ),
    );
  }

  if (evidenceTarget != null || ambitiousTarget != null) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataTargetsLabel,
        value: _targetsLabel(
          evidenceTarget: evidenceTarget,
          ambitiousTarget: ambitiousTarget,
          l10n: l10n,
        ),
      ),
    );
  }

  if (phaseStrategy.isNotEmpty) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataPhaseStrategyLabel,
        value: phaseStrategy
            .take(4)
            .map(
              (phase) => l10n.planMetadataPhaseWeeks(
                coachingPhaseLabel(phase.phase, l10n),
                phase.weeks,
              ),
            )
            .join(' · '),
      ),
    );
  }

  if (taperFocus != null) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataTaperFocusLabel,
        value: taperFocus,
      ),
    );
  }

  final trainingIntentRow = _trainingIntentRow(trainingIntent, l10n);
  if (trainingIntentRow != null) rows.add(trainingIntentRow);

  final longRunAdvisoryRow = _longRunAdvisoryRow(
    plan: plan,
    trainingIntent: trainingIntent,
    l10n: l10n,
  );
  if (longRunAdvisoryRow != null) rows.add(longRunAdvisoryRow);

  if (rationale != null && rationale.trim().isNotEmpty) {
    rows.add(
      ProfessionalPlanMetadataRow(
        label: l10n.planMetadataRationaleLabel,
        value: rationale.trim(),
      ),
    );
  }

  return rows;
}

ProfessionalPlanMetadataRow? _trainingIntentRow(
  TrainingIntentPolicySnapshot? trainingIntent,
  AppLocalizations l10n,
) {
  if (trainingIntent == null ||
      trainingIntent.requestedTier == null ||
      trainingIntent.appliedTier == null ||
      trainingIntent.requestedTier == trainingIntent.appliedTier) {
    return null;
  }

  return ProfessionalPlanMetadataRow(
    label: l10n.planMetadataTrainingIntentLabel,
    value: l10n.planMetadataTrainingIntentDowngrade(
      _planPreferenceLabel(trainingIntent.requestedTier, l10n),
      _planPreferenceLabel(trainingIntent.appliedTier, l10n),
      _trainingIntentReasonLabel(trainingIntent.downgradeReason, l10n),
    ),
  );
}

ProfessionalPlanMetadataRow? _longRunAdvisoryRow({
  required TrainingPlan plan,
  required TrainingIntentPolicySnapshot? trainingIntent,
  required AppLocalizations l10n,
}) {
  final threshold = trainingIntent?.longRunShareAdvisoryPercent;
  if (threshold == null || threshold <= 0) return null;

  final weeklyDistances = <int, double>{};
  var longestRunKm = 0.0;
  for (final session in plan.sessions) {
    final distanceKm = session.distanceKm;
    if (distanceKm == null || distanceKm <= 0 || !session.type.isRunSession) {
      continue;
    }
    weeklyDistances.update(
      session.weekNumber,
      (value) => value + distanceKm,
      ifAbsent: () => distanceKm,
    );
    if (session.type == SessionType.longRun) {
      longestRunKm = math.max(longestRunKm, distanceKm).toDouble();
    }
  }

  if (longestRunKm <= 0 || weeklyDistances.isEmpty) return null;
  var peakWeekKm = 0.0;
  for (final distanceKm in weeklyDistances.values) {
    peakWeekKm = math.max(peakWeekKm, distanceKm).toDouble();
  }
  if (peakWeekKm <= 0) return null;
  final sharePercent = (longestRunKm / peakWeekKm * 100).round();
  if (sharePercent <= (threshold * 100).round()) return null;

  return ProfessionalPlanMetadataRow(
    label: l10n.planMetadataLongRunAdvisoryLabel,
    value: l10n.planMetadataLongRunAdvisory(sharePercent),
  );
}

String _planPreferenceLabel(String? key, AppLocalizations l10n) {
  return switch (key) {
    'plan_safest' => l10n.planSafest,
    'plan_balanced' => l10n.planBalanced,
    'plan_performance' => l10n.planPerformance,
    _ => l10n.planBalanced,
  };
}

String _trainingIntentReasonLabel(String? key, AppLocalizations l10n) {
  return switch (key) {
    'readiness_underprepared' =>
      l10n.planMetadataDowngradeReadinessUnderprepared,
    'readiness_unsupported' => l10n.planMetadataDowngradeReadinessUnsupported,
    'strava_recovery_guardrail' => l10n.planMetadataDowngradeStravaRecovery,
    'health_current_pain' => l10n.planMetadataDowngradeCurrentPain,
    'health_multiple_injuries' => l10n.planMetadataDowngradeMultipleInjuries,
    'health_condition_reported' => l10n.planMetadataDowngradeHealthCondition,
    _ => l10n.planMetadataDowngradeGeneric,
  };
}

String _currentVolumeLabel({
  required double? volumeKm,
  required double? runsPerWeek,
  required AppLocalizations l10n,
}) {
  final parts = <String>[];
  if (volumeKm != null) {
    parts.add(
      l10n.planMetadataVolumeValue(_formatNumber(volumeKm, l10n.localeName)),
    );
  }
  if (runsPerWeek != null) {
    parts.add(
      l10n.planMetadataRunsValue(_formatNumber(runsPerWeek, l10n.localeName)),
    );
  }
  return parts.join(' · ');
}

String _targetsLabel({
  required CoachingTarget? evidenceTarget,
  required CoachingTarget? ambitiousTarget,
  required AppLocalizations l10n,
}) {
  final parts = <String>[];
  final evidence = _targetLabel(evidenceTarget, l10n);
  if (evidence != null) {
    parts.add(l10n.planMetadataEvidenceTargetValue(evidence));
  }
  final ambitious = _targetLabel(ambitiousTarget, l10n);
  if (ambitious != null) {
    parts.add(l10n.planMetadataAmbitiousTargetValue(ambitious));
  }
  return parts.join(' · ');
}

String? _targetLabel(CoachingTarget? target, AppLocalizations l10n) {
  if (target == null) return null;
  if (target.supported == false) {
    return l10n.planMetadataUnsupportedTarget;
  }
  if (target.time != null) return _formatDuration(target.time!);
  if (target.paceSecPerKm != null) {
    return l10n.planMetadataPaceValue(_formatPace(target.paceSecPerKm!));
  }
  return target.reason;
}

String _formatDuration(Duration duration) {
  final hours = duration.inHours;
  final minutes = duration.inMinutes.remainder(60).toString().padLeft(2, '0');
  final seconds = duration.inSeconds.remainder(60).toString().padLeft(2, '0');
  return hours > 0 ? '$hours:$minutes:$seconds' : '$minutes:$seconds';
}

String _formatPace(int secPerKm) {
  final minutes = secPerKm ~/ 60;
  final seconds = (secPerKm % 60).toString().padLeft(2, '0');
  return '$minutes:$seconds';
}

String _formatNumber(double value, String locale) {
  final formatter = NumberFormat.decimalPattern(locale);
  if (value == value.roundToDouble()) {
    formatter
      ..minimumFractionDigits = 0
      ..maximumFractionDigits = 0;
  } else {
    formatter
      ..minimumFractionDigits = 1
      ..maximumFractionDigits = 1;
  }
  return formatter.format(value);
}

String _readinessLabel(CoachingReadinessLevel value, AppLocalizations l10n) {
  return switch (value) {
    CoachingReadinessLevel.raceReady => l10n.planMetadataReadinessRaceReady,
    CoachingReadinessLevel.prepared => l10n.planMetadataReadinessPrepared,
    CoachingReadinessLevel.developing => l10n.planMetadataReadinessDeveloping,
    CoachingReadinessLevel.underprepared =>
      l10n.planMetadataReadinessUnderprepared,
    CoachingReadinessLevel.unsupported => l10n.planMetadataReadinessUnsupported,
  };
}

String _confidenceLabel(CoachingConfidence value, AppLocalizations l10n) {
  return switch (value) {
    CoachingConfidence.high => l10n.planMetadataConfidenceHigh,
    CoachingConfidence.medium => l10n.planMetadataConfidenceMedium,
    CoachingConfidence.limited => l10n.planMetadataConfidenceLimited,
  };
}

String _sourceLabel(CoachingSource value, AppLocalizations l10n) {
  return switch (value) {
    CoachingSource.strava => l10n.planMetadataSourceStrava,
    CoachingSource.manual => l10n.planMetadataSourceManual,
    CoachingSource.mixed => l10n.planMetadataSourceMixed,
    CoachingSource.unknown => l10n.planMetadataSourceUnknown,
  };
}
