import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_radius.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/utils/unit_formatter.dart';
import '../../../../core/widgets/app_header_bar.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/app_progress_bar.dart';
import '../../../user_preferences/domain/user_preferences.dart';
import '../../../user_preferences/presentation/user_preferences_provider.dart';
import '../../domain/training_plan_preview.dart';
import '../onboarding_provider.dart';
import '../onboarding_values.dart';
import '../training_plan_preview_provider.dart';
import '../../../profile/domain/models/runner_profile.dart';
import '../../../../l10n/app_localizations.dart';

enum TrainingPreferencesFlowMode { onboarding, editGoal, newGoal }

class TrainingPreferencesScreen extends ConsumerStatefulWidget {
  const TrainingPreferencesScreen({
    super.key,
    this.mode = TrainingPreferencesFlowMode.onboarding,
  });

  final TrainingPreferencesFlowMode mode;

  @override
  ConsumerState<TrainingPreferencesScreen> createState() =>
      _TrainingPreferencesScreenState();
}

class _TrainingPreferencesScreenState
    extends ConsumerState<TrainingPreferencesScreen> {
  bool _initialized = false;
  String? _planPreference;

  @override
  void initState() {
    super.initState();
    final draft = ref.read(onboardingProvider).value;
    if (draft != null) {
      _planPreference = draft.trainingPreferences.planPreferenceKey;
      _initialized = true;
    }
  }

  bool get _isComplete => _planPreference != null;

  @override
  Widget build(BuildContext context) {
    ref.listen<AsyncValue<RunnerProfileDraft>>(onboardingProvider, (_, next) {
      if (!_initialized && next.hasValue) {
        setState(() {
          _planPreference = next.value!.trainingPreferences.planPreferenceKey;
          _initialized = true;
        });
      }
    });
    if (!_initialized) {
      return const Scaffold(
        backgroundColor: AppColors.backgroundPrimary,
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final l10n = AppLocalizations.of(context)!;
    final previewState = ref.watch(trainingPlanPreviewProvider);
    final unitSystem =
        ref.watch(userPreferencesProvider).value?.unitSystem ?? UnitSystem.km;
    final isSettingsFlow =
        widget.mode != TrainingPreferencesFlowMode.onboarding;
    final nextRoute = switch (widget.mode) {
      TrainingPreferencesFlowMode.onboarding => RouteNames.device,
      TrainingPreferencesFlowMode.editGoal =>
        RouteNames.settingsUpdatePlanEditGoalSummary,
      TrainingPreferencesFlowMode.newGoal =>
        RouteNames.settingsUpdatePlanNewGoalSummary,
    };
    final planPreferenceOptions = [
      (
        key: OnboardingValues.planSafest,
        label: l10n.planSafest,
        subtitle: l10n.planSafestSub,
        preview: previewState.previewFor(OnboardingValues.planSafest),
      ),
      (
        key: OnboardingValues.planBalanced,
        label: l10n.planBalanced,
        subtitle: l10n.planBalancedSub,
        preview: previewState.previewFor(OnboardingValues.planBalanced),
      ),
      (
        key: OnboardingValues.planPerformance,
        label: l10n.planPerformance,
        subtitle: l10n.planPerformanceSub,
        preview: previewState.previewFor(OnboardingValues.planPerformance),
      ),
    ];
    return Scaffold(
      backgroundColor: AppColors.backgroundPrimary,
      appBar: isSettingsFlow
          ? AppDetailHeaderBar(title: l10n.trainingPrefsTitle)
          : null,
      body: SafeArea(
        top: !isSettingsFlow,
        child: Column(
          children: [
            if (!isSettingsFlow)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.sm,
                  AppSpacing.xs,
                  AppSpacing.screen,
                  0,
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        GestureDetector(
                          onTap: () => context.pop(),
                          child: SizedBox(
                            width: 48,
                            height: 48,
                            child: Center(
                              child: SvgPicture.asset(
                                'assets/icons/chevron_left.svg',
                                width: 24,
                                height: 24,
                                colorFilter: const ColorFilter.mode(
                                  AppColors.textPrimary,
                                  BlendMode.srcIn,
                                ),
                              ),
                            ),
                          ),
                        ),
                        Text(
                          l10n.onboardingStep(7, 9),
                          style: AppTypography.caption.copyWith(
                            color: AppColors.textSecondary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    const Padding(
                      padding: EdgeInsets.only(left: AppSpacing.sm),
                      child: AppProgressBar(current: 7, total: 9),
                    ),
                  ],
                ),
              ),

            // ── Scrollable body ──────────────────────────────────────────────
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.screen,
                  AppSpacing.lg,
                  AppSpacing.screen,
                  AppSpacing.xl,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (!isSettingsFlow) ...[
                      Text(
                        l10n.trainingPrefsTitle,
                        style: AppTypography.headlineMedium,
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      Text(
                        l10n.trainingPrefsSubtitle,
                        style: AppTypography.bodyMedium.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.xl),
                    ],

                    // ── 1. Plan preference ───────────────────────────────────
                    Text(
                      l10n.planPreferenceLabel,
                      style: AppTypography.labelLarge,
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Text(
                      l10n.trainingPrefsPreviewTitle,
                      style: AppTypography.caption.copyWith(
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    ...planPreferenceOptions.asMap().entries.map((entry) {
                      final option = entry.value;
                      return Padding(
                        padding: EdgeInsets.only(
                          bottom: entry.key == planPreferenceOptions.length - 1
                              ? 0
                              : AppSpacing.sm,
                        ),
                        child: _SelectCard(
                          label: option.label,
                          subtitle: option.subtitle,
                          preview: option.preview,
                          unitSystem: unitSystem,
                          isSelected: _planPreference == option.key,
                          onTap: () =>
                              setState(() => _planPreference = option.key),
                        ),
                      );
                    }),
                    if (_planPreference != null) ...[
                      const SizedBox(height: AppSpacing.md),
                      _PreviewNotice(
                        preview: previewState.previewFor(_planPreference!),
                      ),
                    ],
                  ],
                ),
              ),
            ),

            // ── Continue button ──────────────────────────────────────────────
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.screen,
                AppSpacing.sm,
                AppSpacing.screen,
                AppSpacing.xl,
              ),
              child: AppButton(
                label: l10n.continueButton,
                onPressed: _isComplete
                    ? () {
                        ref
                            .read(onboardingProvider.notifier)
                            .setTraining(planPreference: _planPreference!);
                        context.push(nextRoute);
                      }
                    : null,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ─── Full-width select card ─────────────────────────────────────────────────

class _SelectCard extends StatelessWidget {
  const _SelectCard({
    required this.label,
    required this.subtitle,
    required this.preview,
    required this.unitSystem,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final String subtitle;
  final TrainingPlanPreview? preview;
  final UnitSystem unitSystem;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        width: double.infinity,
        padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.base,
          vertical: AppSpacing.base,
        ),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.accentMuted : AppColors.backgroundCard,
          borderRadius: AppRadius.borderLg,
          border: Border.all(
            color: isSelected
                ? AppColors.accentPrimary
                : AppColors.borderDefault,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: AppTypography.titleMedium.copyWith(
                color: AppColors.textPrimary,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              subtitle,
              style: AppTypography.bodyMedium.copyWith(
                color: AppColors.textSecondary,
              ),
            ),
            if (preview != null) ...[
              const SizedBox(height: AppSpacing.sm),
              _PreviewMetrics(preview: preview!, unitSystem: unitSystem),
            ],
          ],
        ),
      ),
    );
  }
}

class _PreviewMetrics extends StatelessWidget {
  const _PreviewMetrics({required this.preview, required this.unitSystem});

  final TrainingPlanPreview preview;
  final UnitSystem unitSystem;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Wrap(
      spacing: AppSpacing.lg,
      runSpacing: AppSpacing.sm,
      children: [
        _PreviewStat(
          label: l10n.trainingPrefsPreviewPeakWeek,
          value: l10n.trainingPrefsPreviewDistanceValue(
            UnitFormatter.formatDistanceCompactValue(
              preview.peakWeeklyDistanceKm,
              unitSystem,
            ),
            UnitFormatter.unitLabel(unitSystem, l10n),
          ),
        ),
        _PreviewStat(
          label: l10n.trainingPrefsPreviewLongestRun,
          value: l10n.trainingPrefsPreviewDistanceValue(
            UnitFormatter.formatDistanceCompactValue(
              preview.longestRunKm,
              unitSystem,
            ),
            UnitFormatter.unitLabel(unitSystem, l10n),
          ),
        ),
        _PreviewStat(
          label: l10n.trainingPrefsPreviewSessions,
          value: l10n.trainingPrefsPreviewSessionsValue(
            preview.sessionsPerWeek,
          ),
        ),
      ],
    );
  }
}

class _PreviewStat extends StatelessWidget {
  const _PreviewStat({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(value, style: AppTypography.labelLarge),
        const SizedBox(height: 2),
        Text(
          label,
          style: AppTypography.caption.copyWith(color: AppColors.textSecondary),
        ),
      ],
    );
  }
}

class _PreviewNotice extends StatelessWidget {
  const _PreviewNotice({required this.preview});

  final TrainingPlanPreview? preview;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    if (preview == null ||
        (!preview!.wasDowngraded && !preview!.hasLongRunShareAdvisory)) {
      return const SizedBox.shrink();
    }

    final notices = <Widget>[];
    if (preview!.wasDowngraded) {
      notices.add(
        _NoticeText(
          title: l10n.trainingPrefsDowngradeTitle,
          body: l10n.trainingPrefsDowngradeNotice(
            OnboardingValues.localizePlanPreference(
              preview!.requestedTierKey,
              l10n,
            ),
            OnboardingValues.localizePlanPreference(
              preview!.appliedTierKey,
              l10n,
            ),
            _downgradeReasonLabel(preview!.downgradeReasonKey!, l10n),
          ),
        ),
      );
    }
    if (preview!.hasLongRunShareAdvisory) {
      notices.add(
        _NoticeText(
          title: l10n.trainingPrefsLongRunShareTitle,
          body: l10n.trainingPrefsLongRunShareNotice(
            (preview!.longRunShare * 100).round(),
          ),
        ),
      );
    }

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(AppSpacing.base),
      decoration: BoxDecoration(
        color: AppColors.backgroundSecondary,
        borderRadius: AppRadius.borderLg,
        border: Border.all(color: AppColors.borderDefault),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (var index = 0; index < notices.length; index++) ...[
            notices[index],
            if (index < notices.length - 1)
              const SizedBox(height: AppSpacing.base),
          ],
        ],
      ),
    );
  }
}

class _NoticeText extends StatelessWidget {
  const _NoticeText({required this.title, required this.body});

  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: AppTypography.labelLarge),
        const SizedBox(height: AppSpacing.xs),
        Text(
          body,
          style: AppTypography.bodyMedium.copyWith(
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}

String _downgradeReasonLabel(String key, AppLocalizations l10n) {
  return switch (key) {
    TrainingIntentPreviewReason.readinessUnderprepared =>
      l10n.trainingPrefsDowngradeReadinessUnderprepared,
    TrainingIntentPreviewReason.readinessUnsupported =>
      l10n.trainingPrefsDowngradeReadinessUnsupported,
    TrainingIntentPreviewReason.stravaRecoveryGuardrail =>
      l10n.trainingPrefsDowngradeStravaRecovery,
    TrainingIntentPreviewReason.healthCurrentPain =>
      l10n.trainingPrefsDowngradeCurrentPain,
    TrainingIntentPreviewReason.healthMultipleInjuries =>
      l10n.trainingPrefsDowngradeMultipleInjuries,
    TrainingIntentPreviewReason.healthConditionReported =>
      l10n.trainingPrefsDowngradeHealthCondition,
    _ => l10n.trainingPrefsDowngradeGeneric,
  };
}
