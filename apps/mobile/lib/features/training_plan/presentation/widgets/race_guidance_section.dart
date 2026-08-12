import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_radius.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/section_label.dart';
import '../../../../l10n/app_localizations.dart';
import '../../domain/models/race_guidance.dart';
import '../canonical_training_copy_resolver.dart';

class RaceGuidanceSection extends StatelessWidget {
  const RaceGuidanceSection({
    super.key,
    required this.guidance,
    required this.l10n,
  });

  final RaceGuidance guidance;
  final AppLocalizations l10n;

  @override
  Widget build(BuildContext context) {
    final raceDayExecution = CanonicalTrainingCopyResolver.raceDayExecution(
      guidance,
      l10n,
    );
    final warmup = CanonicalTrainingCopyResolver.warmup(guidance, l10n);
    final target = CanonicalTrainingCopyResolver.target(guidance, l10n);
    final splitPlan = CanonicalTrainingCopyResolver.splitPlan(guidance, l10n);
    final whenToPress = CanonicalTrainingCopyResolver.whenToPress(
      guidance,
      l10n,
    );
    final whatToAvoid = CanonicalTrainingCopyResolver.whatToAvoid(
      guidance,
      l10n,
    );
    final coachingNotes = CanonicalTrainingCopyResolver.coachingNotes(
      guidance,
      l10n,
    );
    final sleepNotes = CanonicalTrainingCopyResolver.sleepNotes(guidance, l10n);
    final fuelingNotes = CanonicalTrainingCopyResolver.fuelingNotes(
      guidance,
      l10n,
    );
    final hydrationNotes = CanonicalTrainingCopyResolver.hydrationNotes(
      guidance,
      l10n,
    );
    final taperReminders = CanonicalTrainingCopyResolver.taperReminders(
      guidance,
      l10n,
    );
    final weatherCourseNotes = CanonicalTrainingCopyResolver.weatherCourseNotes(
      guidance,
      l10n,
    );

    return Container(
      decoration: BoxDecoration(
        color: AppColors.backgroundSecondary,
        borderRadius: AppRadius.borderLg,
        border: Border.all(color: AppColors.backgroundCard),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.all(AppSpacing.base),
            child: SectionLabel(label: l10n.planGuidanceRaceGuidanceTitle),
          ),
          const Divider(height: 1, color: AppColors.backgroundCard),
          if (raceDayExecution != null)
            _GuidanceField(
              label: l10n.planGuidanceRaceDayExecutionLabel,
              value: raceDayExecution,
              l10n: l10n,
            ),
          if (warmup != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceWarmupLabel,
              value: warmup,
              l10n: l10n,
            ),
          ],
          if (target != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidancePrimaryTargetLabel,
              value: target,
              l10n: l10n,
            ),
          ],
          if (target == null && guidance.primaryTarget != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidancePrimaryTargetLabel,
              value: CanonicalTrainingCopyResolver.formatRaceTargetTime(
                guidance.primaryTarget!,
                l10n,
              ),
              l10n: l10n,
            ),
          ],
          if (target == null && guidance.stretchTarget != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceStretchTargetLabel,
              value: CanonicalTrainingCopyResolver.formatRaceTargetTime(
                guidance.stretchTarget!,
                l10n,
              ),
              l10n: l10n,
            ),
          ],
          if (splitPlan != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceSplitPlanLabel,
              value: splitPlan,
              l10n: l10n,
            ),
          ],
          if (whenToPress != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceWhenToPressLabel,
              value: whenToPress,
              l10n: l10n,
            ),
          ],
          if (whatToAvoid != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceWhatToAvoidLabel,
              value: whatToAvoid,
              l10n: l10n,
            ),
          ],
          if (coachingNotes != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceCoachingNotesLabel,
              value: coachingNotes,
              l10n: l10n,
            ),
          ],
          if (sleepNotes != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceSleepNotesLabel,
              value: sleepNotes,
              l10n: l10n,
            ),
          ],
          if (fuelingNotes != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceFuelingNotesLabel,
              value: fuelingNotes,
              l10n: l10n,
            ),
          ],
          if (hydrationNotes != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceHydrationNotesLabel,
              value: hydrationNotes,
              l10n: l10n,
            ),
          ],
          if (taperReminders != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceTaperRemindersLabel,
              value: taperReminders,
              l10n: l10n,
            ),
          ],
          if (weatherCourseNotes != null) ...[
            const Divider(height: 1, color: AppColors.backgroundCard),
            _GuidanceField(
              label: l10n.planGuidanceWeatherCourseNotesLabel,
              value: weatherCourseNotes,
              l10n: l10n,
            ),
          ],
        ],
      ),
    );
  }
}

class _GuidanceField extends StatelessWidget {
  const _GuidanceField({
    required this.label,
    required this.value,
    required this.l10n,
  });

  final String label;
  final String value;
  final AppLocalizations l10n;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.base,
        AppSpacing.md,
        AppSpacing.base,
        AppSpacing.md,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: AppTypography.caption.copyWith(
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: 4),
          Text(value, style: AppTypography.bodyMedium),
        ],
      ),
    );
  }
}
