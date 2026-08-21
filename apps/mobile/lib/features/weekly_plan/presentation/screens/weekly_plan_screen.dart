import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/router/route_names.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../session_detail/presentation/screens/session_detail_screen.dart';
import '../../../../core/theme/app_radius.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/utils/unit_formatter.dart';
import '../../../../core/widgets/section_label.dart';
import '../../../../core/widgets/session_row.dart';
import '../../../../core/widgets/stat_column.dart';
import '../../../../l10n/app_localizations.dart';
import '../../../training_plan/domain/models/session_type.dart';
import '../../../training_plan/domain/models/training_plan.dart';
import '../../../training_plan/domain/models/training_session.dart';
import '../../../training_plan/domain/models/week_progress.dart';
import '../../../training_plan/presentation/training_plan_localization.dart';
import '../../../training_plan/presentation/training_plan_provider.dart';
import '../../../user_preferences/domain/user_preferences.dart';
import '../../../user_preferences/presentation/user_preferences_provider.dart';

// ── Screen ────────────────────────────────────────────────────────────────────

class WeeklyPlanScreen extends ConsumerWidget {
  const WeeklyPlanScreen({super.key});

  String _sessionTitle(SessionType type, AppLocalizations l10n) {
    switch (type) {
      // Rest
      case SessionType.restDay:
        return l10n.sessionTypeRestDay;
      case SessionType.raceDay:
        return l10n.raceDayInfoTitle;
      // Endurance
      case SessionType.easyRun:
        return l10n.weeklyPlanSessionEasyRun;
      case SessionType.longRun:
        return l10n.weeklyPlanSessionLongRun;
      case SessionType.progressionRun:
        return l10n.sessionTypeProgressionRun;
      // Speed Work
      case SessionType.intervals:
        return l10n.weeklyPlanSessionIntervals;
      case SessionType.hillRepeats:
        return l10n.sessionTypeHillRepeats;
      case SessionType.fartlek:
        return l10n.sessionTypeFartlek;
      // Threshold
      case SessionType.tempoRun:
        return l10n.sessionTypeTempoRun;
      case SessionType.thresholdRun:
        return l10n.sessionTypeThresholdRun;
      // Race Specific
      case SessionType.racePaceRun:
        return l10n.sessionTypeRacePaceRun;
      // Recovery
      case SessionType.recoveryRun:
        return l10n.weeklyPlanSessionRecoveryRun;
      case SessionType.crossTraining:
        return l10n.sessionTypeCrossTraining;
    }
  }

  bool _isTodayDate(DateTime date) {
    final now = DateTime.now();
    return date.year == now.year &&
        date.month == now.month &&
        date.day == now.day;
  }

  /// Short weekday label for the date badge, e.g. 'MON', 'TUE'.
  /// Uses 'TODAY' when the session date matches today, regardless of status.
  String _dayLabel(TrainingSession s, AppLocalizations l10n) {
    if (_isTodayDate(s.date)) return l10n.weeklyPlanDayToday;
    switch (s.date.weekday) {
      case 1:
        return l10n.weeklyPlanDayMon;
      case 2:
        return l10n.weeklyPlanDayTue;
      case 3:
        return l10n.weeklyPlanDayWed;
      case 4:
        return l10n.weeklyPlanDayThu;
      case 5:
        return l10n.weeklyPlanDayFri;
      case 6:
        return l10n.weeklyPlanDaySat;
      default:
        return l10n.weeklyPlanDaySun;
    }
  }

  List<_SessionRowData> _buildRows(TrainingPlan? plan) {
    if (plan == null) return const [];

    final rows = <_SessionRowData>[
      ...plan.currentWeekSessions.map(
        (session) => _SessionRowData.run(session),
      ),
    ];

    rows.sort((a, b) {
      return a.date.compareTo(b.date);
    });

    return rows;
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    final plan = ref.watch(trainingPlanProvider).value;
    final progress = ref.watch(weekProgressProvider);
    final unitSystem =
        ref.watch(userPreferencesProvider).value?.unitSystem ?? UnitSystem.km;
    final rows = _buildRows(plan);
    final weekStart = rows.isNotEmpty ? rows.first.date.day.toString() : '';

    return Scaffold(
      backgroundColor: AppColors.backgroundPrimary,
      body: SafeArea(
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
              // ── Title ─────────────────────────────────────────────
              Text(
                l10n.weeklyPlanTitle(
                  (plan?.currentWeekNumber ?? 1).toString(),
                  weekStart,
                ),
                style: AppTypography.titleLarge,
              ),

              const SizedBox(height: AppSpacing.xl),

              // Week stats card
              _WeekStatsSummary(
                l10n: l10n,
                progress: progress,
                unitSystem: unitSystem,
              ),

              const SizedBox(height: AppSpacing.xl),

              // Schedule section label
              SectionLabel(label: l10n.weeklyPlanScheduleLabel),

              const SizedBox(height: AppSpacing.md),

              // Session rows
              ...rows.map(
                (row) => Padding(
                  padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                  child: SessionRow(
                    dayLabel: _dayLabel(row.session, l10n),
                    dateNumber: row.date.day.toString(),
                    sessionDate: row.date,
                    title: _sessionTitle(row.session.type, l10n),
                    subtitle: row.session.type.isRaceDayInfo
                        ? l10n.raceDayInfoSubtitle
                        : row.session.type.isRest
                        ? l10n.weeklyPlanRestSubtitle
                        : null,
                    changeReason: localizedTrainingSessionChangeReason(
                      row.session,
                      l10n,
                    ),
                    distance: row.session.distanceKm != null
                        ? UnitFormatter.formatDistanceLabel(
                            row.session.distanceKm!,
                            unitSystem,
                            l10n,
                          )
                        : null,
                    duration: row.session.durationMinutes != null
                        ? UnitFormatter.formatDuration(
                            row.session.durationMinutes!,
                            l10n,
                          )
                        : null,
                    status: row.session.status,
                    isRest: row.session.type.isRest,
                    trailingIcon: row.session.type.iconAsset,
                    nowLabel: l10n.weeklyPlanNowBadge,
                    onTap: row.session.type.isRest
                        ? null
                        : () => context.push(
                            RouteNames.sessionDetail,
                            extra: SessionDetailArgs(
                              session: row.session,
                              planVersionId: plan?.id,
                            ),
                          ),
                  ),
                ),
              ),

              const SizedBox(height: AppSpacing.md),

              // View Full Plan button
              _ViewFullPlanButton(
                label: l10n.weeklyPlanViewFullPlan,
                onTap: () => context.push(RouteNames.fullPlan),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SessionRowData {
  _SessionRowData.run(this.session) : date = session.date;

  final TrainingSession session;
  final DateTime date;
}

// ── Week stats summary card ───────────────────────────────────────────────────

class _WeekStatsSummary extends StatelessWidget {
  const _WeekStatsSummary({
    required this.l10n,
    required this.progress,
    required this.unitSystem,
  });

  final AppLocalizations l10n;
  final WeekProgress progress;
  final UnitSystem unitSystem;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 68,
      decoration: BoxDecoration(
        color: AppColors.backgroundSecondary,
        borderRadius: AppRadius.borderLg,
        border: Border.all(color: AppColors.backgroundCard),
      ),
      child: Row(
        children: [
          StatColumn(
            label: l10n.weeklyPlanDistanceLabel,
            value: UnitFormatter.formatDistanceLabel(
              progress.totalVolumeKm,
              unitSystem,
              l10n,
            ),
          ),
          StatColumn(
            label: l10n.weeklyPlanTimeLabel,
            value: UnitFormatter.formatDuration(
              progress.totalDurationMinutes,
              l10n,
            ),
            hasDivider: true,
          ),
          StatColumn(
            label: l10n.weeklyPlanRunsLabel,
            value: progress.totalSessions.toString(),
            hasDivider: true,
          ),
        ],
      ),
    );
  }
}

// ── View Full Plan button ─────────────────────────────────────────────────────

class _ViewFullPlanButton extends StatelessWidget {
  const _ViewFullPlanButton({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 56,
        decoration: BoxDecoration(
          color: AppColors.backgroundSecondary,
          borderRadius: AppRadius.borderLg,
          border: Border.all(
            color: AppColors.accentPrimary.withValues(alpha: 0.2),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            SvgPicture.asset(
              'assets/icons/calendar.svg',
              width: 20,
              height: 20,
              colorFilter: const ColorFilter.mode(
                AppColors.accentPrimary,
                BlendMode.srcIn,
              ),
            ),
            const SizedBox(width: AppSpacing.sm),
            Text(
              label,
              style: AppTypography.titleMedium.copyWith(
                color: AppColors.accentPrimary,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
