import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_radius.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/app_header_bar.dart';
import '../../../../core/widgets/app_bottom_sheet.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/app_progress_bar.dart';
import '../../../../core/utils/unit_formatter.dart';
import '../../../../core/utils/time_source.dart';
import '../onboarding_provider.dart';
import '../onboarding_values.dart';
import '../../../profile/domain/models/runner_profile.dart';
import '../../../user_preferences/domain/user_preferences.dart';
import '../../../user_preferences/presentation/user_preferences_provider.dart';
import '../../../../l10n/app_localizations.dart';

const _startDateOptionToday = 'planStartToday';
const _startDateOptionTomorrow = 'planStartTomorrow';
const _startDateOptionNextMonday = 'planStartNextMonday';

class PlanStartDateCandidate {
  const PlanStartDateCandidate({required this.key, required this.date});

  final String key;
  final DateTime date;
}

DateTime planStartDateOnly(DateTime date) {
  return DateTime(date.year, date.month, date.day);
}

DateTime addDaysDateOnly(DateTime date, int days) {
  final dateOnly = planStartDateOnly(date);
  return DateTime(dateOnly.year, dateOnly.month, dateOnly.day + days);
}

DateTime resolveNextMondayDate(DateTime date) {
  final dateOnly = planStartDateOnly(date);
  var daysUntilMonday = (DateTime.monday - dateOnly.weekday + 7) % 7;
  if (daysUntilMonday == 0) {
    daysUntilMonday = 7;
  }
  return addDaysDateOnly(dateOnly, daysUntilMonday);
}

List<PlanStartDateCandidate> buildPlanStartDateCandidates(DateTime date) {
  final today = planStartDateOnly(date);

  return [
    PlanStartDateCandidate(key: _startDateOptionToday, date: today),
    PlanStartDateCandidate(
      key: _startDateOptionTomorrow,
      date: addDaysDateOnly(today, 1),
    ),
    PlanStartDateCandidate(
      key: _startDateOptionNextMonday,
      date: resolveNextMondayDate(today),
    ),
  ];
}

bool isLateWeekPlanStartDate(DateTime date) {
  return date.weekday == DateTime.friday ||
      date.weekday == DateTime.saturday ||
      date.weekday == DateTime.sunday;
}

DateTime effectivePlanStartDate(DateTime date) {
  return isLateWeekPlanStartDate(date) ? resolveNextMondayDate(date) : date;
}

String _startDateOptionLocalizedLabel({
  required String key,
  required AppLocalizations l10n,
}) {
  return switch (key) {
    _startDateOptionToday => l10n.scheduleStartDateToday,
    _startDateOptionTomorrow => l10n.scheduleStartDateTomorrow,
    _ => l10n.scheduleStartDateNextMonday,
  };
}

PlanStartDateCandidate? _findPlanStartDateCandidateByKey({
  required String? key,
  required List<PlanStartDateCandidate> candidates,
}) {
  if (key == null) {
    return null;
  }

  for (final candidate in candidates) {
    if (candidate.key == key) {
      return candidate;
    }
  }

  return null;
}

String? _selectedStartDateKeyFromDate({
  required DateTime? selectedDate,
  required List<PlanStartDateCandidate> candidates,
}) {
  if (selectedDate == null) {
    return null;
  }

  for (final candidate in candidates) {
    if (candidate.date == selectedDate) {
      return candidate.key;
    }
  }
  return null;
}

enum ScheduleFlowMode { onboarding, changeSchedule, editGoal, newGoal }

class ScheduleScreen extends ConsumerStatefulWidget {
  const ScheduleScreen({super.key, this.mode = ScheduleFlowMode.onboarding});

  final ScheduleFlowMode mode;

  @override
  ConsumerState<ScheduleScreen> createState() => _ScheduleScreenState();
}

class _ScheduleScreenState extends ConsumerState<ScheduleScreen> {
  bool _initialized = false;
  String? _longRunDay;
  String? _weekdayTime;
  String? _weekendTime;
  DateTime? _planStartDate;
  String? _selectedStartDateKey;
  final Set<String> _manualRunningDays = {};
  final Set<String> _legacyHardDays = {};
  final List<ClubRunCommitment> _clubRuns = [];

  final _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    final draft = ref.read(onboardingProvider).value;
    if (draft != null) {
      _initFromDraft(draft);
      _initialized = true;
    }
  }

  void _initFromDraft(RunnerProfileDraft draft) {
    _longRunDay = draft.schedule.longRunDayKey;
    _weekdayTime = draft.schedule.weekdayTimeKey;
    _weekendTime = draft.schedule.weekendTimeKey;
    _planStartDate = draft.schedule.planStartDate == null
        ? null
        : planStartDateOnly(draft.schedule.planStartDate!);
    _selectedStartDateKey = null;
    _clubRuns
      ..clear()
      ..addAll(draft.schedule.clubRuns);
    _legacyHardDays
      ..clear()
      ..addAll(draft.schedule.hardDayKeys);
    final storedRunningDays = draft.schedule.runningDayKeys.toSet();
    _manualRunningDays
      ..clear()
      ..addAll(
        storedRunningDays.isEmpty && draft.schedule.trainingDays != null
            ? _legacyRunningDayKeys(draft.schedule)
            : storedRunningDays.where((day) => !_clubRunDayKeys.contains(day)),
      );
  }

  Set<String> _legacyRunningDayKeys(ScheduleProfileDraft schedule) {
    const days = [
      OnboardingValues.dayMon,
      OnboardingValues.dayTue,
      OnboardingValues.dayWed,
      OnboardingValues.dayThu,
      OnboardingValues.dayFri,
      OnboardingValues.daySat,
      OnboardingValues.daySun,
    ];
    final hardDays = schedule.hardDayKeys.toSet();
    final longRunDay = schedule.longRunDayKey;
    final availableDays = [
      if (longRunDay != null && days.contains(longRunDay)) longRunDay,
      ...days.where((day) => day != longRunDay && !hardDays.contains(day)),
      ...days.where((day) => day != longRunDay && hardDays.contains(day)),
    ];
    final legacyDayCount = schedule.trainingDays ?? 1;
    final desiredDayCount = legacyDayCount.clamp(1, days.length).toInt();
    return availableDays.take(desiredDayCount).toSet();
  }

  bool _isComplete({
    required bool requirePlanStartDate,
    String? selectedStartDateKey,
  }) =>
      _selectedRunningDayKeys.isNotEmpty &&
      _longRunDay != null &&
      _weekdayTime != null &&
      _weekendTime != null &&
      (!requirePlanStartDate || selectedStartDateKey != null);

  Set<String> get _clubRunDayKeys => {
    for (final clubRun in _clubRuns) ...clubRun.days.map((day) => day.key),
  };

  Set<String> get _selectedRunningDayKeys => {
    ..._manualRunningDays,
    ..._clubRunDayKeys,
  };

  Set<String> get _protectedClubDayKeys => {
    for (final clubRun in _clubRuns)
      if (clubRun.isProtected) ...clubRun.days.map((day) => day.key),
  };

  void _toggleRunningDay(String day) {
    if (_clubRunDayKeys.contains(day)) return;
    setState(() {
      if (_manualRunningDays.contains(day)) {
        _manualRunningDays.remove(day);
        if (_longRunDay == day) {
          _longRunDay = null;
        }
      } else {
        _manualRunningDays.add(day);
      }
    });
    _scrollToBottom();
  }

  Future<void> _editClubRun({
    required AppLocalizations l10n,
    required UnitSystem unitSystem,
    required String localeTag,
    int? index,
  }) async {
    final existing = index == null ? null : _clubRuns[index];
    final result = await showAppBottomSheet<ClubRunCommitment>(
      context: context,
      child: _ClubRunEditorSheet(
        existing: existing,
        unitSystem: unitSystem,
        localeTag: localeTag,
        l10n: l10n,
      ),
    );
    if (result == null || !mounted) return;

    setState(() {
      if (index == null) {
        _clubRuns.add(result);
      } else {
        _clubRuns[index] = result;
      }
    });
    _scrollToBottom();
  }

  void _removeClubRun(int index) {
    setState(() => _clubRuns.removeAt(index));
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 400),
        curve: Curves.easeOut,
      );
    });
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<AsyncValue<RunnerProfileDraft>>(onboardingProvider, (_, next) {
      if (!_initialized && next.hasValue) {
        setState(() {
          _initFromDraft(next.value!);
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
    final unitSystem =
        ref.watch(userPreferencesProvider).value?.unitSystem ?? UnitSystem.km;
    final isSettingsFlow = widget.mode != ScheduleFlowMode.onboarding;
    final isChangeSchedule = widget.mode == ScheduleFlowMode.changeSchedule;
    final isOnboardingMode = widget.mode == ScheduleFlowMode.onboarding;
    final nextRoute = switch (widget.mode) {
      ScheduleFlowMode.onboarding => RouteNames.health,
      ScheduleFlowMode.changeSchedule => null,
      ScheduleFlowMode.editGoal =>
        RouteNames.settingsUpdatePlanEditGoalTraining,
      ScheduleFlowMode.newGoal => RouteNames.settingsUpdatePlanNewGoalTraining,
    };

    final now = planStartDateOnly(ref.read(timeSourceProvider).now());
    final localeTag = Localizations.localeOf(context).toLanguageTag();
    final dateFormat = DateFormat.yMMMd(localeTag);
    final warningDateFormat = localeTag.startsWith('es')
        ? DateFormat("EEEE d 'de' MMMM", localeTag)
        : DateFormat('EEEE, MMMM d', localeTag);
    final planStartDateCandidates = buildPlanStartDateCandidates(now);
    final selectedStartDateKey = isOnboardingMode
        ? (_selectedStartDateKey ??
              _selectedStartDateKeyFromDate(
                selectedDate: _planStartDate,
                candidates: planStartDateCandidates,
              ))
        : null;
    final selectedStartDateCandidate = isOnboardingMode
        ? _findPlanStartDateCandidateByKey(
            key: selectedStartDateKey,
            candidates: planStartDateCandidates,
          )
        : null;
    final lateWeekStartDate =
        selectedStartDateCandidate != null &&
            isLateWeekPlanStartDate(selectedStartDateCandidate.date)
        ? effectivePlanStartDate(selectedStartDateCandidate.date)
        : null;
    final lateWeekStartDateWarning = lateWeekStartDate == null
        ? null
        : warningDateFormat.format(lateWeekStartDate);
    final lateWeekStartDateWarningText =
        lateWeekStartDateWarning == null || selectedStartDateCandidate == null
        ? null
        : switch (selectedStartDateCandidate.key) {
            _startDateOptionToday => l10n.scheduleStartDateLateWeekWarningToday(
              lateWeekStartDateWarning,
            ),
            _ => l10n.scheduleStartDateLateWeekWarning(
              lateWeekStartDateWarning,
            ),
          };
    final hasPlanDate = isOnboardingMode;
    final isComplete = _isComplete(
      requirePlanStartDate: hasPlanDate,
      selectedStartDateKey: selectedStartDateKey,
    );
    final selectedRunningDayKeys = _selectedRunningDayKeys;
    final onboardingPlanStartDate = _planStartDate == null
        ? null
        : effectivePlanStartDate(_planStartDate!);

    final days = [
      OnboardingValues.dayMon,
      OnboardingValues.dayTue,
      OnboardingValues.dayWed,
      OnboardingValues.dayThu,
      OnboardingValues.dayFri,
      OnboardingValues.daySat,
      OnboardingValues.daySun,
    ];
    final runningDays = [
      OnboardingValues.dayMon,
      OnboardingValues.dayTue,
      OnboardingValues.dayWed,
      OnboardingValues.dayThu,
      OnboardingValues.dayFri,
      OnboardingValues.daySat,
      OnboardingValues.daySun,
    ];

    final weekdayTimeOptions = [
      OnboardingValues.time20min,
      OnboardingValues.time30min,
      OnboardingValues.time45min,
      OnboardingValues.time60min,
      OnboardingValues.time75plusMin,
    ];

    final weekendTimeOptions = [
      OnboardingValues.time30min,
      OnboardingValues.time45min,
      OnboardingValues.time60min,
      OnboardingValues.time90min,
      OnboardingValues.time2plusHours,
    ];

    return Scaffold(
      backgroundColor: AppColors.backgroundPrimary,
      appBar: isSettingsFlow
          ? AppDetailHeaderBar(title: l10n.scheduleTitle)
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
                          l10n.onboardingStep(4, 9),
                          style: AppTypography.textTheme.labelSmall?.copyWith(
                            color: AppColors.textSecondary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    const Padding(
                      padding: EdgeInsets.only(left: AppSpacing.sm),
                      child: AppProgressBar(current: 4, total: 9),
                    ),
                  ],
                ),
              ),

            // ── Scrollable body ──────────────────────────────────────────────
            Expanded(
              child: SingleChildScrollView(
                controller: _scrollController,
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
                        l10n.scheduleTitle,
                        style: AppTypography.headlineMedium,
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      Text(
                        l10n.scheduleSubtitle,
                        style: AppTypography.bodyMedium.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.xl),
                    ],

                    if (isOnboardingMode) ...[
                      // ── 1. Plan start date (onboarding only) ─────────
                      Text(
                        l10n.scheduleStartDateLabel,
                        style: AppTypography.labelLarge,
                      ),
                      const SizedBox(height: AppSpacing.md),
                      ...planStartDateCandidates.map(
                        (option) => Padding(
                          padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                          child: _DateOptionCard(
                            label: _startDateOptionLocalizedLabel(
                              key: option.key,
                              l10n: l10n,
                            ),
                            date: dateFormat.format(option.date),
                            isSelected: selectedStartDateKey == option.key,
                            onTap: () {
                              setState(() {
                                _planStartDate = option.date;
                                _selectedStartDateKey = option.key;
                              });
                              _scrollToBottom();
                            },
                          ),
                        ),
                      ),
                      if (lateWeekStartDateWarningText != null) ...[
                        const SizedBox(height: AppSpacing.md),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpacing.base,
                            vertical: AppSpacing.sm,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.backgroundCard,
                            border: Border.all(color: AppColors.warning),
                            borderRadius: AppRadius.borderMd,
                          ),
                          child: Text(
                            lateWeekStartDateWarningText,
                            style: AppTypography.caption.copyWith(
                              color: AppColors.warning,
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: AppSpacing.xl),
                    ],

                    // ── 2. Running days ──────────────────────────────────────
                    Text(
                      l10n.scheduleRunningDaysLabel,
                      style: AppTypography.labelLarge,
                    ),
                    const SizedBox(height: AppSpacing.xs),
                    Text(
                      l10n.scheduleRunningDaysHelper,
                      style: AppTypography.bodyMedium.copyWith(
                        color: AppColors.textSecondary,
                      ),
                    ),
                    if (_clubRunDayKeys.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.xs),
                      Text(
                        l10n.scheduleRunningDaysClubHelper,
                        style: AppTypography.caption.copyWith(
                          color: AppColors.accentLight,
                        ),
                      ),
                    ],
                    const SizedBox(height: AppSpacing.md),
                    Wrap(
                      spacing: AppSpacing.sm,
                      runSpacing: AppSpacing.sm,
                      children: runningDays
                          .map((day) {
                            final label = OnboardingValues.localizeDay(
                              day,
                              l10n,
                            );
                            final isClubDay = _clubRunDayKeys.contains(day);
                            final isProtectedClubDay = _protectedClubDayKeys
                                .contains(day);
                            return _RunningDayChip(
                              key: ValueKey('schedule-running-day-$day'),
                              label: label,
                              semanticsLabel: isProtectedClubDay
                                  ? l10n.scheduleProtectedClubDaySemantics(
                                      label,
                                    )
                                  : isClubDay
                                  ? l10n.scheduleClubDaySemantics(label)
                                  : label,
                              isSelected: selectedRunningDayKeys.contains(day),
                              isManagedByClub: isClubDay,
                              isProtectedClubDay: isProtectedClubDay,
                              onTap: () => _toggleRunningDay(day),
                            );
                          })
                          .toList(growable: false),
                    ),

                    // ── 3. Preferred long run day ─────────────────────────────
                    if (selectedRunningDayKeys.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.xl),
                      Text(
                        l10n.longRunDayLabel,
                        style: AppTypography.labelLarge,
                      ),
                      const SizedBox(height: AppSpacing.xs),
                      Text(
                        l10n.longRunDayHelper,
                        style: AppTypography.bodyMedium.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.md),
                      Wrap(
                        spacing: AppSpacing.sm,
                        runSpacing: AppSpacing.sm,
                        children: days
                            .map(
                              (day) => _Chip(
                                key: ValueKey('schedule-long-run-day-$day'),
                                label: OnboardingValues.localizeDay(day, l10n),
                                isSelected: _longRunDay == day,
                                onTap: () {
                                  setState(() {
                                    _longRunDay = day;
                                    if (!_clubRunDayKeys.contains(day)) {
                                      _manualRunningDays.add(day);
                                    }
                                  });
                                  _scrollToBottom();
                                },
                              ),
                            )
                            .toList(),
                      ),
                    ],

                    // ── 4. Weekday time available ─────────────────────────────
                    if (_longRunDay != null) ...[
                      const SizedBox(height: AppSpacing.xl),
                      Text(
                        l10n.weekdayTimeLabel,
                        style: AppTypography.labelLarge,
                      ),
                      const SizedBox(height: AppSpacing.md),
                      Wrap(
                        spacing: AppSpacing.sm,
                        runSpacing: AppSpacing.sm,
                        children: weekdayTimeOptions
                            .map(
                              (t) => _Chip(
                                key: ValueKey('schedule-weekday-time-$t'),
                                label: OnboardingValues.localizeTimeSlot(
                                  t,
                                  l10n,
                                ),
                                isSelected: _weekdayTime == t,
                                onTap: () {
                                  setState(() {
                                    _weekdayTime = t;
                                  });
                                  _scrollToBottom();
                                },
                              ),
                            )
                            .toList(),
                      ),
                    ],

                    // ── 5. Weekend time available ─────────────────────────────
                    if (_weekdayTime != null) ...[
                      const SizedBox(height: AppSpacing.xl),
                      Text(
                        l10n.weekendTimeLabel,
                        style: AppTypography.labelLarge,
                      ),
                      const SizedBox(height: AppSpacing.md),
                      Wrap(
                        spacing: AppSpacing.sm,
                        runSpacing: AppSpacing.sm,
                        children: weekendTimeOptions
                            .map(
                              (t) => _Chip(
                                key: ValueKey('schedule-weekend-time-$t'),
                                label: OnboardingValues.localizeTimeSlot(
                                  t,
                                  l10n,
                                ),
                                isSelected: _weekendTime == t,
                                onTap: () {
                                  setState(() => _weekendTime = t);
                                  _scrollToBottom();
                                },
                              ),
                            )
                            .toList(),
                      ),
                    ],

                    // ── 6. Protected club runs ────────────────────────────────
                    if (_weekendTime != null) ...[
                      const SizedBox(height: AppSpacing.xl),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              l10n.scheduleRunningClubsTitle,
                              style: AppTypography.labelLarge,
                            ),
                          ),
                          TextButton.icon(
                            key: const ValueKey<String>(
                              'schedule-add-club-run',
                            ),
                            onPressed: () => _editClubRun(
                              l10n: l10n,
                              unitSystem: unitSystem,
                              localeTag: localeTag,
                            ),
                            icon: const Icon(Icons.add, size: 18),
                            label: Text(l10n.scheduleAddRunningClub),
                          ),
                        ],
                      ),
                      const SizedBox(height: AppSpacing.xs),
                      Text(
                        l10n.scheduleRunningClubsSubtitle,
                        style: AppTypography.bodyMedium.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                      if (_clubRuns.isNotEmpty) ...[
                        const SizedBox(height: AppSpacing.md),
                        ..._clubRuns.asMap().entries.map((entry) {
                          final index = entry.key;
                          final clubRun = entry.value;
                          return Padding(
                            padding: EdgeInsets.only(
                              bottom: index == _clubRuns.length - 1
                                  ? 0
                                  : AppSpacing.sm,
                            ),
                            child: _ClubRunCard(
                              clubRun: clubRun,
                              unitSystem: unitSystem,
                              localeTag: localeTag,
                              l10n: l10n,
                              editKey: ValueKey('club-run-edit-$index'),
                              removeKey: ValueKey('club-run-remove-$index'),
                              onEdit: () => _editClubRun(
                                l10n: l10n,
                                unitSystem: unitSystem,
                                localeTag: localeTag,
                                index: index,
                              ),
                              onRemove: () => _removeClubRun(index),
                            ),
                          );
                        }),
                      ],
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
                label: isChangeSchedule
                    ? l10n.saveChangesButton
                    : l10n.continueButton,
                onPressed: isComplete
                    ? () {
                        ref
                            .read(onboardingProvider.notifier)
                            .setSchedule(
                              trainingDays: selectedRunningDayKeys.length
                                  .toString(),
                              longRunDay: _longRunDay!,
                              weekdayTime: _weekdayTime!,
                              weekendTime: _weekendTime!,
                              runningDays: selectedRunningDayKeys.toList(
                                growable: false,
                              ),
                              hardDays: _legacyHardDays.toList(growable: false),
                              clubRuns: List.unmodifiable(_clubRuns),
                              planStartDate: isOnboardingMode
                                  ? onboardingPlanStartDate
                                  : null,
                              clearPlanStartDate: !isOnboardingMode,
                            );
                        if (isChangeSchedule) {
                          context.pop();
                        } else {
                          context.push(nextRoute!);
                        }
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

class _DateOptionCard extends StatelessWidget {
  const _DateOptionCard({
    required this.label,
    required this.date,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final String date;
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
          vertical: AppSpacing.md,
        ),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.accentPrimary
              : AppColors.backgroundCard,
          borderRadius: AppRadius.borderMd,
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
              softWrap: true,
              style: AppTypography.labelMedium.copyWith(
                color: isSelected
                    ? AppColors.backgroundPrimary
                    : AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.xs),
            Text(
              date,
              softWrap: true,
              style: AppTypography.caption.copyWith(
                color: isSelected
                    ? AppColors.backgroundPrimary
                    : AppColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _RunningDayChip extends StatelessWidget {
  const _RunningDayChip({
    super.key,
    required this.label,
    required this.semanticsLabel,
    required this.isSelected,
    required this.isManagedByClub,
    required this.isProtectedClubDay,
    required this.onTap,
  });

  final String label;
  final String semanticsLabel;
  final bool isSelected;
  final bool isManagedByClub;
  final bool isProtectedClubDay;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final foregroundColor = isSelected
        ? AppColors.backgroundPrimary
        : AppColors.textSecondary;
    return Semantics(
      button: true,
      enabled: !isManagedByClub,
      selected: isSelected,
      label: semanticsLabel,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: isManagedByClub ? null : onTap,
          borderRadius: BorderRadius.circular(100),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            height: 48,
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.base),
            decoration: BoxDecoration(
              color: isSelected
                  ? AppColors.accentPrimary
                  : AppColors.backgroundCard,
              borderRadius: BorderRadius.circular(100),
              border: Border.all(
                color: isSelected
                    ? AppColors.accentPrimary
                    : AppColors.borderDefault,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (isManagedByClub) ...[
                  Icon(
                    isProtectedClubDay
                        ? Icons.lock_outline
                        : Icons.groups_outlined,
                    size: 15,
                    color: foregroundColor,
                  ),
                  const SizedBox(width: AppSpacing.xs),
                ],
                Text(
                  label,
                  style: AppTypography.labelMedium.copyWith(
                    color: foregroundColor,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ClubRunCard extends StatelessWidget {
  const _ClubRunCard({
    required this.clubRun,
    required this.unitSystem,
    required this.localeTag,
    required this.l10n,
    required this.editKey,
    required this.removeKey,
    required this.onEdit,
    required this.onRemove,
  });

  final ClubRunCommitment clubRun;
  final UnitSystem unitSystem;
  final String localeTag;
  final AppLocalizations l10n;
  final Key editKey;
  final Key removeKey;
  final VoidCallback onEdit;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final name = clubRun.name?.trim();
    final days = _formatClubRunDays(clubRun, l10n);
    final distance = _formatClubRunDistance(
      clubRun.distanceKm,
      unitSystem,
      localeTag,
      l10n,
    );
    final commitmentLabel = clubRun.isProtected
        ? l10n.scheduleProtectedCommitment
        : l10n.scheduleClubFlexible;

    return Semantics(
      label:
          '${name?.isNotEmpty == true ? name : l10n.scheduleClubDefaultName}, '
          '${l10n.scheduleClubCardDetails(days, distance)}, $commitmentLabel',
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(AppSpacing.base),
        decoration: BoxDecoration(
          color: AppColors.backgroundCard,
          borderRadius: AppRadius.borderLg,
          border: Border.all(
            color: clubRun.isProtected
                ? AppColors.accentPrimary
                : AppColors.borderDefault,
          ),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: clubRun.isProtected
                    ? AppColors.accentMuted
                    : AppColors.backgroundElevated,
                borderRadius: AppRadius.borderMd,
              ),
              child: Icon(
                clubRun.isProtected
                    ? Icons.lock_outline
                    : Icons.groups_outlined,
                color: clubRun.isProtected
                    ? AppColors.accentPrimary
                    : AppColors.textSecondary,
                size: 19,
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    name?.isNotEmpty == true
                        ? name!
                        : l10n.scheduleClubDefaultName,
                    style: AppTypography.titleMedium,
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    l10n.scheduleClubCardDetails(days, distance),
                    style: AppTypography.bodyMedium.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.sm,
                      vertical: AppSpacing.xs,
                    ),
                    decoration: BoxDecoration(
                      color: clubRun.isProtected
                          ? AppColors.accentMuted
                          : AppColors.backgroundElevated,
                      borderRadius: AppRadius.borderFull,
                    ),
                    child: Text(
                      commitmentLabel,
                      style: AppTypography.caption.copyWith(
                        color: clubRun.isProtected
                            ? AppColors.accentLight
                            : AppColors.textSecondary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Column(
              children: [
                IconButton(
                  key: editKey,
                  tooltip: l10n.scheduleEditRunningClub,
                  onPressed: onEdit,
                  icon: const Icon(Icons.edit_outlined),
                  color: AppColors.textSecondary,
                ),
                IconButton(
                  key: removeKey,
                  tooltip: l10n.scheduleClubRemove,
                  onPressed: onRemove,
                  icon: const Icon(Icons.delete_outline),
                  color: AppColors.textSecondary,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _ClubRunEditorSheet extends StatefulWidget {
  const _ClubRunEditorSheet({
    required this.existing,
    required this.unitSystem,
    required this.localeTag,
    required this.l10n,
  });

  final ClubRunCommitment? existing;
  final UnitSystem unitSystem;
  final String localeTag;
  final AppLocalizations l10n;

  @override
  State<_ClubRunEditorSheet> createState() => _ClubRunEditorSheetState();
}

class _ClubRunEditorSheetState extends State<_ClubRunEditorSheet> {
  late final TextEditingController _nameController;
  late final TextEditingController _distanceController;
  final Set<String> _days = {};
  late bool _isProtected;
  late ClubRunEffort _effort;
  bool _showDayError = false;
  bool _showDistanceError = false;

  @override
  void initState() {
    super.initState();
    final existing = widget.existing;
    _nameController = TextEditingController(text: existing?.name ?? '');
    _distanceController = TextEditingController(
      text: existing == null
          ? ''
          : _formatClubRunDistanceValue(
              existing.distanceKm,
              widget.unitSystem,
              widget.localeTag,
            ),
    );
    _days.addAll(existing?.days.map((day) => day.key) ?? const []);
    _isProtected = existing?.isProtected ?? true;
    _effort = existing?.effort ?? ClubRunEffort.varies;
  }

  @override
  void dispose() {
    _nameController.dispose();
    _distanceController.dispose();
    super.dispose();
  }

  double? get _distance =>
      _parseClubRunDistance(_distanceController.text, widget.localeTag);

  bool get _canSave => _days.isNotEmpty && (_distance ?? 0) > 0;

  void _toggleDay(String day) {
    setState(() {
      if (_days.contains(day)) {
        _days.remove(day);
      } else {
        _days.add(day);
      }
      _showDayError = false;
    });
  }

  void _save() {
    final distance = _distance;
    setState(() {
      _showDayError = _days.isEmpty;
      _showDistanceError = distance == null || distance <= 0;
    });
    if (!_canSave || distance == null) return;

    final name = _nameController.text.trim();
    Navigator.of(context).pop(
      ClubRunCommitment(
        name: name.isEmpty ? null : name,
        days: {
          for (final day in WeekdayChoice.values)
            if (_days.contains(day.key)) day,
        },
        distanceKm: _distanceToKilometers(distance, widget.unitSystem),
        isProtected: _isProtected,
        effort: _effort,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = widget.l10n;
    final runDays = [
      OnboardingValues.dayMon,
      OnboardingValues.dayTue,
      OnboardingValues.dayWed,
      OnboardingValues.dayThu,
      OnboardingValues.dayFri,
      OnboardingValues.daySat,
      OnboardingValues.daySun,
    ];
    final effortOptions = [
      ClubRunEffort.easySocial,
      ClubRunEffort.steady,
      ClubRunEffort.workout,
      ClubRunEffort.varies,
    ];

    return ConstrainedBox(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.sizeOf(context).height * 0.72,
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              widget.existing == null
                  ? l10n.scheduleAddRunningClub
                  : l10n.scheduleEditRunningClub,
              style: AppTypography.titleLarge,
            ),
            const SizedBox(height: AppSpacing.lg),
            Text(l10n.scheduleClubNameLabel, style: AppTypography.labelLarge),
            const SizedBox(height: AppSpacing.sm),
            TextField(
              key: const ValueKey<String>('club-run-name-field'),
              controller: _nameController,
              textInputAction: TextInputAction.next,
              style: AppTypography.bodyLarge,
              decoration: _clubTextFieldDecoration(
                hint: l10n.scheduleClubNameHint,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            Text(l10n.scheduleClubDaysLabel, style: AppTypography.labelLarge),
            const SizedBox(height: AppSpacing.md),
            Wrap(
              spacing: AppSpacing.sm,
              runSpacing: AppSpacing.sm,
              children: runDays
                  .map(
                    (day) => _Chip(
                      key: ValueKey('club-run-day-$day'),
                      label: OnboardingValues.localizeDay(day, l10n),
                      isSelected: _days.contains(day),
                      onTap: () => _toggleDay(day),
                    ),
                  )
                  .toList(growable: false),
            ),
            if (_showDayError) ...[
              const SizedBox(height: AppSpacing.sm),
              Text(
                l10n.scheduleClubDayRequired,
                style: AppTypography.caption.copyWith(color: AppColors.error),
              ),
            ],
            const SizedBox(height: AppSpacing.xl),
            Text(
              l10n.scheduleClubDistanceLabel,
              style: AppTypography.labelLarge,
            ),
            const SizedBox(height: AppSpacing.sm),
            TextField(
              key: const ValueKey<String>('club-run-distance-field'),
              controller: _distanceController,
              keyboardType: const TextInputType.numberWithOptions(
                decimal: true,
              ),
              textInputAction: TextInputAction.done,
              onChanged: (_) => setState(() => _showDistanceError = false),
              onSubmitted: (_) => _save(),
              style: AppTypography.bodyLarge,
              decoration: _clubTextFieldDecoration(
                hint: l10n.scheduleClubDistanceHint,
                suffixText: UnitFormatter.unitLabel(widget.unitSystem, l10n),
                errorText: _showDistanceError
                    ? l10n.scheduleClubDistanceInvalid
                    : null,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            Text(
              l10n.scheduleClubFlexibilityLabel,
              style: AppTypography.labelLarge,
            ),
            const SizedBox(height: AppSpacing.md),
            Row(
              children: [
                Expanded(
                  child: _ClubFlexibilityToggle(
                    label: l10n.scheduleClubProtected,
                    isSelected: _isProtected,
                    onTap: () => setState(() => _isProtected = true),
                  ),
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: _ClubFlexibilityToggle(
                    label: l10n.scheduleClubFlexible,
                    isSelected: !_isProtected,
                    onTap: () => setState(() => _isProtected = false),
                  ),
                ),
              ],
            ),
            if (_isProtected) ...[
              const SizedBox(height: AppSpacing.sm),
              Text(
                l10n.scheduleClubProtectedHelper,
                style: AppTypography.caption.copyWith(
                  color: AppColors.accentLight,
                ),
              ),
            ],
            const SizedBox(height: AppSpacing.xl),
            Text(l10n.scheduleClubEffortLabel, style: AppTypography.labelLarge),
            const SizedBox(height: AppSpacing.md),
            Wrap(
              spacing: AppSpacing.sm,
              runSpacing: AppSpacing.sm,
              children: effortOptions
                  .map(
                    (effort) => _Chip(
                      label: _clubRunEffortLabel(effort, l10n),
                      isSelected: _effort == effort,
                      onTap: () => setState(() => _effort = effort),
                    ),
                  )
                  .toList(growable: false),
            ),
            const SizedBox(height: AppSpacing.xl),
            AppButton(
              key: const ValueKey<String>('club-run-save'),
              label: l10n.scheduleClubSave,
              onPressed: _canSave ? _save : null,
            ),
          ],
        ),
      ),
    );
  }
}

class _ClubFlexibilityToggle extends StatelessWidget {
  const _ClubFlexibilityToggle({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: isSelected,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: AppRadius.borderLg,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            height: 48,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: isSelected
                  ? AppColors.accentMuted
                  : AppColors.backgroundCard,
              borderRadius: AppRadius.borderLg,
              border: Border.all(
                color: isSelected
                    ? AppColors.accentPrimary
                    : AppColors.borderDefault,
              ),
            ),
            child: Text(
              label,
              style: AppTypography.labelLarge.copyWith(
                color: isSelected
                    ? AppColors.textPrimary
                    : AppColors.textSecondary,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

InputDecoration _clubTextFieldDecoration({
  required String hint,
  String? suffixText,
  String? errorText,
}) {
  return InputDecoration(
    hintText: hint,
    suffixText: suffixText,
    errorText: errorText,
    filled: true,
    fillColor: AppColors.backgroundSecondary,
    contentPadding: const EdgeInsets.all(AppSpacing.base),
    border: OutlineInputBorder(
      borderRadius: AppRadius.borderMd,
      borderSide: const BorderSide(color: AppColors.borderDefault),
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: AppRadius.borderMd,
      borderSide: const BorderSide(color: AppColors.borderDefault),
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: AppRadius.borderMd,
      borderSide: const BorderSide(color: AppColors.accentPrimary, width: 2),
    ),
    errorBorder: OutlineInputBorder(
      borderRadius: AppRadius.borderMd,
      borderSide: const BorderSide(color: AppColors.error),
    ),
    focusedErrorBorder: OutlineInputBorder(
      borderRadius: AppRadius.borderMd,
      borderSide: const BorderSide(color: AppColors.error, width: 2),
    ),
    hintStyle: AppTypography.bodyLarge.copyWith(color: AppColors.textDisabled),
    errorStyle: AppTypography.caption.copyWith(color: AppColors.error),
  );
}

String _formatClubRunDays(ClubRunCommitment clubRun, AppLocalizations l10n) {
  return WeekdayChoice.values
      .where(clubRun.days.contains)
      .map((day) => OnboardingValues.localizeDay(day.key, l10n))
      .join(', ');
}

String _formatClubRunDistance(
  double distanceKm,
  UnitSystem unitSystem,
  String localeTag,
  AppLocalizations l10n,
) {
  return '${_formatClubRunDistanceValue(distanceKm, unitSystem, localeTag)} '
      '${UnitFormatter.unitLabel(unitSystem, l10n)}';
}

String _formatClubRunDistanceValue(
  double distanceKm,
  UnitSystem unitSystem,
  String localeTag,
) {
  final value = UnitFormatter.distanceValue(distanceKm, unitSystem);
  final formatter = NumberFormat.decimalPattern(localeTag)
    ..minimumFractionDigits = value == value.roundToDouble() ? 0 : 1
    ..maximumFractionDigits = 1;
  return formatter.format(value);
}

double? _parseClubRunDistance(String rawValue, String localeTag) {
  final trimmed = rawValue.trim().replaceAll(' ', '');
  if (trimmed.isEmpty) return null;
  final direct = double.tryParse(trimmed.replaceAll(',', '.'));
  if (direct != null) return direct;
  try {
    return NumberFormat.decimalPattern(localeTag).parse(trimmed).toDouble();
  } on FormatException {
    return null;
  }
}

double _distanceToKilometers(double value, UnitSystem unitSystem) {
  return unitSystem == UnitSystem.km ? value : value * 1.609344;
}

String _clubRunEffortLabel(ClubRunEffort effort, AppLocalizations l10n) {
  return switch (effort) {
    ClubRunEffort.easySocial => l10n.clubRunEffortEasySocial,
    ClubRunEffort.steady => l10n.clubRunEffortSteady,
    ClubRunEffort.workout => l10n.clubRunEffortWorkout,
    ClubRunEffort.varies => l10n.clubRunEffortVaries,
  };
}

// ─── Pill chip ────────────────────────────────────────────────────────────────

class _Chip extends StatelessWidget {
  const _Chip({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: IntrinsicWidth(
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          height: 48,
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.base),
          decoration: BoxDecoration(
            color: isSelected
                ? AppColors.accentPrimary
                : AppColors.backgroundCard,
            borderRadius: BorderRadius.circular(100),
            border: Border.all(
              color: isSelected
                  ? AppColors.accentPrimary
                  : AppColors.borderDefault,
            ),
          ),
          child: Center(
            child: Text(
              label,
              style: AppTypography.labelMedium.copyWith(
                color: isSelected
                    ? AppColors.backgroundPrimary
                    : AppColors.textSecondary,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
