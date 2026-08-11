import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/intl.dart';
import 'package:running_app/core/theme/app_colors.dart';
import 'package:running_app/core/widgets/app_button.dart';
import 'package:running_app/core/utils/time_source.dart';
import 'package:running_app/core/router/route_names.dart';
import 'package:running_app/features/onboarding/presentation/onboarding_provider.dart';
import 'package:running_app/features/onboarding/presentation/screens/schedule_screen.dart';
import 'package:running_app/features/profile/domain/models/runner_profile.dart';
import 'package:running_app/features/user_preferences/domain/user_preferences.dart';
import 'package:running_app/features/user_preferences/presentation/user_preferences_provider.dart';
import 'package:running_app/l10n/app_localizations.dart';

import '../../../helpers/runner_profile_fixtures.dart';

class _FixedTimeSource implements TimeSource {
  _FixedTimeSource(this.value);

  final DateTime value;

  @override
  DateTime now() => value;
}

class _TestOnboardingNotifier extends OnboardingNotifier {
  _TestOnboardingNotifier(this.value);

  final RunnerProfileDraft value;
  DateTime? lastPlanStartDate;
  List<String>? lastRunningDays;
  List<String>? lastHardDays;
  List<ClubRunCommitment>? lastClubRuns;

  @override
  Future<RunnerProfileDraft> build() async => value;

  @override
  void setSchedule({
    required String trainingDays,
    required String longRunDay,
    required String weekdayTime,
    required String weekendTime,
    List<String>? runningDays,
    List<String>? hardDays,
    String? preferredTimeOfDay,
    DateTime? planStartDate,
    List<ClubRunCommitment>? clubRuns,
    bool clearPlanStartDate = false,
  }) {
    lastPlanStartDate = planStartDate;
    lastRunningDays = runningDays;
    lastHardDays = hardDays;
    lastClubRuns = clubRuns;
    super.setSchedule(
      trainingDays: trainingDays,
      longRunDay: longRunDay,
      weekdayTime: weekdayTime,
      weekendTime: weekendTime,
      runningDays: runningDays,
      hardDays: hardDays,
      preferredTimeOfDay: preferredTimeOfDay,
      planStartDate: planStartDate,
      clubRuns: clubRuns,
      clearPlanStartDate: clearPlanStartDate,
    );
  }
}

class _TestUserPreferencesNotifier extends UserPreferencesNotifier {
  _TestUserPreferencesNotifier(this.unitSystem);

  final UnitSystem unitSystem;

  @override
  Future<UserPreferences> build() async =>
      UserPreferences(unitSystem: unitSystem);
}

Future<void> completeRequiredScheduleFields(WidgetTester tester) async {
  final runningDay = find.byKey(
    const ValueKey<String>('schedule-running-day-day_mon'),
  );
  await tester.scrollUntilVisible(
    runningDay,
    100,
    scrollable: find.byType(Scrollable),
  );
  await tester.tap(runningDay);
  await tester.pumpAndSettle();
  final longRunDay = find.byKey(
    const ValueKey<String>('schedule-long-run-day-day_mon'),
  );
  await tester.scrollUntilVisible(
    longRunDay,
    100,
    scrollable: find.byType(Scrollable),
  );
  await tester.tap(longRunDay);
  await tester.pumpAndSettle();
  final weekdayTime = find.byKey(
    const ValueKey<String>('schedule-weekday-time-time_45_min'),
  );
  await tester.scrollUntilVisible(
    weekdayTime,
    100,
    scrollable: find.byType(Scrollable),
  );
  await tester.tap(weekdayTime);
  await tester.pumpAndSettle();
  final weekendTime = find.byKey(
    const ValueKey<String>('schedule-weekend-time-time_90_min'),
  );
  await tester.scrollUntilVisible(
    weekendTime,
    100,
    scrollable: find.byType(Scrollable),
  );
  await tester.tap(weekendTime);
  await tester.pumpAndSettle();
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  Widget buildApp({
    required _TestOnboardingNotifier notifier,
    required ScheduleFlowMode mode,
    required DateTime now,
    Locale locale = const Locale('en'),
    UnitSystem unitSystem = UnitSystem.km,
  }) {
    final router = GoRouter(
      routes: [
        GoRoute(
          path: '/onboarding',
          builder: (context, state) =>
              const Scaffold(body: Center(child: Text('Onboarding home'))),
          routes: [
            GoRoute(
              path: 'schedule',
              builder: (context, state) => ScheduleScreen(mode: mode),
            ),
          ],
        ),
        GoRoute(
          path: RouteNames.health,
          builder: (context, state) =>
              const Scaffold(body: Center(child: Text('Health screen'))),
        ),
      ],
      initialLocation: '/onboarding/schedule',
    );

    return ProviderScope(
      overrides: [
        onboardingProvider.overrideWith(() => notifier),
        timeSourceProvider.overrideWithValue(_FixedTimeSource(now)),
        userPreferencesProvider.overrideWith(
          () => _TestUserPreferencesNotifier(unitSystem),
        ),
      ],
      child: MaterialApp.router(
        routerConfig: router,
        locale: locale,
        localizationsDelegates: const [
          AppLocalizations.delegate,
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        supportedLocales: const [Locale('en'), Locale('es')],
      ),
    );
  }

  Color dateOptionCardColor(WidgetTester tester, String label) {
    final finder = find.ancestor(
      of: find.text(label),
      matching: find.byType(AnimatedContainer),
    );
    final card = tester.firstWidget<AnimatedContainer>(finder);
    final decoration = card.decoration as BoxDecoration;
    return decoration.color ?? AppColors.backgroundPrimary;
  }

  test('buildPlanStartDateCandidates resolves Monday logic correctly', () {
    final monday = DateTime(2026, 6, 1);
    final sunday = DateTime(2026, 6, 7);
    final mondayCandidates = buildPlanStartDateCandidates(monday);

    expect(mondayCandidates[0].key, 'planStartToday');
    expect(mondayCandidates[0].date, DateTime(2026, 6, 1));
    expect(mondayCandidates[1].key, 'planStartTomorrow');
    expect(mondayCandidates[1].date, DateTime(2026, 6, 2));
    expect(mondayCandidates[2].key, 'planStartNextMonday');
    expect(mondayCandidates[2].date, DateTime(2026, 6, 8));

    final sundayCandidates = buildPlanStartDateCandidates(sunday);
    expect(sundayCandidates[2].date, DateTime(2026, 6, 8));
    expect(resolveNextMondayDate(sunday), DateTime(2026, 6, 8));

    expect(
      resolveNextMondayDate(DateTime(2026, 6, 1, 9, 30, 30)),
      DateTime(2026, 6, 8),
    );
    expect(resolveNextMondayDate(DateTime(2026, 6, 1, 9, 30, 30)).hour, 0);
    final monthBoundary = buildPlanStartDateCandidates(
      DateTime(2026, 5, 31, 23, 58),
    );
    expect(monthBoundary[1].date, DateTime(2026, 6, 1));
  });

  testWidgets('restored stale plan start date does not satisfy continue', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: ScheduleProfileDraft(planStartDate: DateTime(2026, 5, 30)),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.onboarding,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final dateFormat = DateFormat.yMMMd(const Locale('en').toLanguageTag());

    final staleDateLabel = dateFormat.format(DateTime(2026, 5, 30));
    expect(find.textContaining(staleDateLabel), findsNothing);
    expect(
      tester
          .widget<AppButton>(
            find.widgetWithText(AppButton, l10n.continueButton),
          )
          .onPressed,
      isNull,
    );

    await completeRequiredScheduleFields(tester);

    expect(
      tester
          .widget<AppButton>(
            find.widgetWithText(AppButton, l10n.continueButton),
          )
          .onPressed,
      isNull,
    );

    final todayLabel = l10n.scheduleStartDateToday;
    await tester.scrollUntilVisible(
      find.text(todayLabel),
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(find.text(todayLabel));
    await tester.pumpAndSettle();

    expect(
      tester
          .widget<AppButton>(
            find.widgetWithText(AppButton, l10n.continueButton),
          )
          .onPressed,
      isNotNull,
    );
  });

  testWidgets('selected start date option is sent to setSchedule', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.onboarding,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;

    await completeRequiredScheduleFields(tester);

    final todayLabel = l10n.scheduleStartDateToday;
    await tester.scrollUntilVisible(
      find.text(todayLabel),
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(find.text(todayLabel));
    await tester.pumpAndSettle();

    await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
    await tester.pumpAndSettle();

    expect(notifier.lastPlanStartDate, DateTime(2026, 6, 1));
  });

  testWidgets(
    'protected club runs lock their weekdays and are saved with the schedule',
    (tester) async {
      final fixedNow = DateTime(2026, 6, 1, 9, 30);
      final notifier = _TestOnboardingNotifier(const RunnerProfileDraft());
      await tester.pumpWidget(
        buildApp(
          notifier: notifier,
          mode: ScheduleFlowMode.onboarding,
          now: fixedNow,
          unitSystem: UnitSystem.miles,
        ),
      );
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(ScheduleScreen));
      final l10n = AppLocalizations.of(context)!;

      await completeRequiredScheduleFields(tester);
      await tester.scrollUntilVisible(
        find.byKey(const ValueKey<String>('schedule-add-club-run')),
        100,
        scrollable: find.byType(Scrollable),
      );
      await tester.tap(
        find.byKey(const ValueKey<String>('schedule-add-club-run')),
      );
      await tester.pumpAndSettle();

      await tester.enterText(
        find.byKey(const ValueKey<String>('club-run-name-field')),
        'City Run Club',
      );
      await tester.tap(
        find.byKey(const ValueKey<String>('club-run-day-day_tue')),
      );
      await tester.pumpAndSettle();
      await tester.tap(
        find.byKey(const ValueKey<String>('club-run-day-day_wed')),
      );
      await tester.pumpAndSettle();
      await tester.enterText(
        find.byKey(const ValueKey<String>('club-run-distance-field')),
        '6',
      );
      await tester.pumpAndSettle();
      final saveClubRun = find.byKey(const ValueKey<String>('club-run-save'));
      await tester.scrollUntilVisible(
        saveClubRun,
        100,
        scrollable: find.byType(Scrollable).last,
      );
      expect(tester.widget<AppButton>(saveClubRun).onPressed, isNotNull);
      await tester.tap(saveClubRun);
      await tester.pumpAndSettle();

      expect(find.text('City Run Club'), findsOneWidget);
      expect(find.text(l10n.scheduleProtectedCommitment), findsOneWidget);
      expect(find.text(l10n.hardDaysLabel), findsNothing);
      expect(find.text(l10n.scheduleRunningDaysClubHelper), findsOneWidget);

      final todayLabel = l10n.scheduleStartDateToday;
      await tester.scrollUntilVisible(
        find.text(todayLabel),
        100,
        scrollable: find.byType(Scrollable),
      );
      await tester.tap(find.text(todayLabel));
      await tester.pumpAndSettle();
      await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
      await tester.pumpAndSettle();

      expect(
        notifier.lastRunningDays,
        containsAll(["day_mon", "day_tue", "day_wed"]),
      );
      expect(notifier.lastClubRuns, hasLength(1));
      expect(notifier.lastClubRuns!.single.name, 'City Run Club');
      expect(notifier.lastClubRuns!.single.distanceKm, closeTo(9.656, 0.01));
      expect(notifier.lastClubRuns!.single.isProtected, isTrue);
      expect(notifier.lastClubRuns!.single.effort, ClubRunEffort.varies);
    },
  );

  testWidgets('running and club day choices include Saturday and Sunday', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(
        trainingDays: 2,
        longRunDay: WeekdayChoice.saturday,
        weekdayTime: TimeSlot.min45,
        weekendTime: TimeSlot.min90,
        runningDays: {WeekdayChoice.saturday, WeekdayChoice.sunday},
      ),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.changeSchedule,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    expect(
      find.byKey(const ValueKey<String>('schedule-running-day-day_sat')),
      findsOneWidget,
    );
    expect(
      find.byKey(const ValueKey<String>('schedule-running-day-day_sun')),
      findsOneWidget,
    );

    final addClubRun = find.byKey(
      const ValueKey<String>('schedule-add-club-run'),
    );
    await tester.scrollUntilVisible(
      addClubRun,
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(addClubRun);
    await tester.pumpAndSettle();

    expect(
      find.byKey(const ValueKey<String>('club-run-day-day_sat')),
      findsOneWidget,
    );
    expect(
      find.byKey(const ValueKey<String>('club-run-day-day_sun')),
      findsOneWidget,
    );
  });

  testWidgets('editing a club run replaces its managed running days', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    const clubRun = ClubRunCommitment(
      name: 'City Run Club',
      days: {WeekdayChoice.tuesday, WeekdayChoice.wednesday},
      distanceKm: 9.656,
      isProtected: true,
      effort: ClubRunEffort.varies,
    );
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(
        trainingDays: 4,
        longRunDay: WeekdayChoice.saturday,
        weekdayTime: TimeSlot.min45,
        weekendTime: TimeSlot.min90,
        runningDays: {
          WeekdayChoice.monday,
          WeekdayChoice.tuesday,
          WeekdayChoice.wednesday,
        },
        clubRuns: [clubRun],
      ),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.changeSchedule,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final editClubRun = find.byKey(const ValueKey<String>('club-run-edit-0'));
    await tester.scrollUntilVisible(
      editClubRun,
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(editClubRun);
    await tester.pumpAndSettle();

    await tester.tap(
      find.byKey(const ValueKey<String>('club-run-day-day_wed')),
    );
    await tester.tap(
      find.byKey(const ValueKey<String>('club-run-day-day_thu')),
    );
    await tester.pumpAndSettle();
    final saveClubRun = find.byKey(const ValueKey<String>('club-run-save'));
    await tester.scrollUntilVisible(
      saveClubRun,
      100,
      scrollable: find.byType(Scrollable).last,
    );
    await tester.tap(saveClubRun);
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final saveSchedule = find.widgetWithText(AppButton, l10n.saveChangesButton);
    await tester.scrollUntilVisible(
      saveSchedule,
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(saveSchedule);
    await tester.pumpAndSettle();

    expect(
      notifier.lastRunningDays,
      containsAll(['day_mon', 'day_tue', 'day_thu']),
    );
    expect(notifier.lastRunningDays, isNot(contains('day_wed')));
  });

  testWidgets('removing a club run clears its managed running days', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    const clubRun = ClubRunCommitment(
      name: 'City Run Club',
      days: {WeekdayChoice.tuesday, WeekdayChoice.wednesday},
      distanceKm: 9.656,
      isProtected: true,
      effort: ClubRunEffort.varies,
    );
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(
        trainingDays: 4,
        longRunDay: WeekdayChoice.saturday,
        weekdayTime: TimeSlot.min45,
        weekendTime: TimeSlot.min90,
        runningDays: {
          WeekdayChoice.monday,
          WeekdayChoice.tuesday,
          WeekdayChoice.wednesday,
        },
        clubRuns: [clubRun],
      ),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.changeSchedule,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final removeClubRun = find.byKey(
      const ValueKey<String>('club-run-remove-0'),
    );
    await tester.scrollUntilVisible(
      removeClubRun,
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(removeClubRun);
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final saveSchedule = find.widgetWithText(AppButton, l10n.saveChangesButton);
    await tester.scrollUntilVisible(
      saveSchedule,
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(saveSchedule);
    await tester.pumpAndSettle();

    expect(notifier.lastRunningDays, ['day_mon']);
    expect(notifier.lastClubRuns, isEmpty);
  });

  testWidgets('legacy schedules hydrate weekday choices and retain hard days', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(
        trainingDays: 4,
        longRunDay: WeekdayChoice.saturday,
        weekdayTime: TimeSlot.min45,
        weekendTime: TimeSlot.min90,
        hardDays: {WeekdayChoice.wednesday},
      ),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.changeSchedule,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final saveSchedule = find.widgetWithText(AppButton, l10n.saveChangesButton);
    await tester.scrollUntilVisible(
      saveSchedule,
      100,
      scrollable: find.byType(Scrollable),
    );
    expect(tester.widget<AppButton>(saveSchedule).onPressed, isNotNull);
    await tester.tap(saveSchedule);
    await tester.pumpAndSettle();

    expect(
      notifier.lastRunningDays,
      containsAll(['day_mon', 'day_tue', 'day_thu']),
    );
    expect(notifier.lastRunningDays, isNot(contains('day_wed')));
    expect(notifier.lastHardDays, ['day_wed']);
  });

  testWidgets(
    'next Monday option remains selected when it shares the same date as tomorrow',
    (tester) async {
      final fixedNow = DateTime(2026, 6, 7, 9, 30);
      final draft = buildRunnerProfileDraft().copyWith(
        schedule: const ScheduleProfileDraft(),
      );
      final notifier = _TestOnboardingNotifier(draft);
      await tester.pumpWidget(
        buildApp(
          notifier: notifier,
          mode: ScheduleFlowMode.onboarding,
          now: fixedNow,
        ),
      );
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(ScheduleScreen));
      final l10n = AppLocalizations.of(context)!;

      await completeRequiredScheduleFields(tester);

      final tomorrowLabel = l10n.scheduleStartDateTomorrow;
      final nextMondayLabel = l10n.scheduleStartDateNextMonday;
      await tester.scrollUntilVisible(
        find.text(tomorrowLabel),
        100,
        scrollable: find.byType(Scrollable),
      );
      await tester.tap(find.text(tomorrowLabel));
      await tester.pumpAndSettle();
      expect(
        dateOptionCardColor(tester, tomorrowLabel),
        AppColors.accentPrimary,
      );
      expect(
        dateOptionCardColor(tester, nextMondayLabel),
        AppColors.backgroundCard,
      );

      await tester.scrollUntilVisible(
        find.text(nextMondayLabel),
        100,
        scrollable: find.byType(Scrollable),
      );
      await tester.tap(find.text(nextMondayLabel));
      await tester.pumpAndSettle();
      expect(
        dateOptionCardColor(tester, tomorrowLabel),
        isNot(AppColors.accentPrimary),
      );
      expect(
        dateOptionCardColor(tester, nextMondayLabel),
        AppColors.accentPrimary,
      );

      await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
      await tester.pumpAndSettle();

      expect(notifier.lastPlanStartDate, DateTime(2026, 6, 8));
    },
  );

  testWidgets('late-week start date selection is normalized to next Monday', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 13, 9, 30); // Saturday
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.onboarding,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final mondayWarningDate = DateFormat(
      'EEEE, MMMM d',
      const Locale('en').toLanguageTag(),
    ).format(DateTime(2026, 6, 15));
    final expectedWarning = l10n.scheduleStartDateLateWeekWarningToday(
      mondayWarningDate,
    );

    await completeRequiredScheduleFields(tester);

    final todayLabel = l10n.scheduleStartDateToday;
    await tester.scrollUntilVisible(
      find.text(todayLabel),
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(find.text(todayLabel));
    await tester.pumpAndSettle();

    expect(find.text(expectedWarning), findsOneWidget);

    await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
    await tester.pumpAndSettle();

    expect(notifier.lastPlanStartDate, DateTime(2026, 6, 15));
  });

  testWidgets('late-week tomorrow selection shows generic warning', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 11, 9, 30); // Thursday
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: const ScheduleProfileDraft(),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.onboarding,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;
    final mondayWarningDate = DateFormat(
      'EEEE, MMMM d',
      const Locale('en').toLanguageTag(),
    ).format(DateTime(2026, 6, 15));
    final expectedWarning = l10n.scheduleStartDateLateWeekWarning(
      mondayWarningDate,
    );

    await completeRequiredScheduleFields(tester);

    final tomorrowLabel = l10n.scheduleStartDateTomorrow;
    await tester.scrollUntilVisible(
      find.text(tomorrowLabel),
      100,
      scrollable: find.byType(Scrollable),
    );
    await tester.tap(find.text(tomorrowLabel));
    await tester.pumpAndSettle();

    expect(find.text(expectedWarning), findsOneWidget);

    await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
    await tester.pumpAndSettle();

    expect(notifier.lastPlanStartDate, DateTime(2026, 6, 15));
  });

  testWidgets(
    'late-week warning localizes and submits next Monday in Spanish',
    (tester) async {
      final fixedNow = DateTime(2026, 6, 13, 9, 30); // Saturday
      final draft = buildRunnerProfileDraft().copyWith(
        schedule: const ScheduleProfileDraft(),
      );
      final notifier = _TestOnboardingNotifier(draft);
      await tester.pumpWidget(
        buildApp(
          notifier: notifier,
          mode: ScheduleFlowMode.onboarding,
          now: fixedNow,
          locale: const Locale('es'),
        ),
      );
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(ScheduleScreen));
      final l10n = AppLocalizations.of(context)!;
      final mondayWarningDate = DateFormat(
        "EEEE d 'de' MMMM",
        const Locale('es').toLanguageTag(),
      ).format(DateTime(2026, 6, 15));
      final expectedWarning = l10n.scheduleStartDateLateWeekWarningToday(
        mondayWarningDate,
      );

      await completeRequiredScheduleFields(tester);

      final todayLabel = l10n.scheduleStartDateToday;
      await tester.scrollUntilVisible(
        find.text(todayLabel),
        100,
        scrollable: find.byType(Scrollable),
      );
      await tester.tap(find.text(todayLabel));
      await tester.pumpAndSettle();

      expect(find.text(expectedWarning), findsOneWidget);

      await tester.tap(find.widgetWithText(AppButton, l10n.continueButton));
      await tester.pumpAndSettle();

      expect(notifier.lastPlanStartDate, DateTime(2026, 6, 15));
    },
  );

  testWidgets('non-onboarding schedule mode hides start date controls', (
    tester,
  ) async {
    final fixedNow = DateTime(2026, 6, 1, 9, 30);
    final draft = buildRunnerProfileDraft().copyWith(
      schedule: ScheduleProfileDraft(
        trainingDays: 4,
        longRunDay: WeekdayChoice.monday,
        weekdayTime: TimeSlot.min45,
        weekendTime: TimeSlot.min90,
        planStartDate: DateTime(2026, 6, 10),
      ),
    );
    final notifier = _TestOnboardingNotifier(draft);
    await tester.pumpWidget(
      buildApp(
        notifier: notifier,
        mode: ScheduleFlowMode.changeSchedule,
        now: fixedNow,
      ),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(ScheduleScreen));
    final l10n = AppLocalizations.of(context)!;

    expect(find.text(l10n.scheduleStartDateLabel), findsNothing);
    await completeRequiredScheduleFields(tester);

    expect(
      tester
          .widget<AppButton>(
            find.widgetWithText(AppButton, l10n.saveChangesButton),
          )
          .onPressed,
      isNotNull,
    );

    await tester.tap(find.widgetWithText(AppButton, l10n.saveChangesButton));
    await tester.pumpAndSettle();

    expect(notifier.lastPlanStartDate, isNull);
  });

  testWidgets(
    'start date option cards render in narrow locale/large-text layouts without overflow',
    (tester) async {
      await tester.binding.setSurfaceSize(const Size(320, 812));
      addTearDown(() => tester.binding.setSurfaceSize(null));
      tester.binding.platformDispatcher.textScaleFactorTestValue = 1.8;
      addTearDown(
        () => tester.binding.platformDispatcher.clearTextScaleFactorTestValue(),
      );

      final fixedNow = DateTime(2026, 6, 1, 9, 30);
      final draft = buildRunnerProfileDraft().copyWith(
        schedule: const ScheduleProfileDraft(),
      );
      final notifier = _TestOnboardingNotifier(draft);
      await tester.pumpWidget(
        buildApp(
          notifier: notifier,
          mode: ScheduleFlowMode.onboarding,
          now: fixedNow,
          locale: const Locale('es'),
        ),
      );
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(ScheduleScreen));
      final l10n = AppLocalizations.of(context)!;
      final dateFormat = DateFormat.yMMMd('es');

      expect(find.text(l10n.scheduleStartDateLabel), findsOneWidget);
      expect(find.text(l10n.scheduleStartDateToday), findsOneWidget);
      expect(find.text(l10n.scheduleStartDateTomorrow), findsOneWidget);
      expect(find.text(l10n.scheduleStartDateNextMonday), findsOneWidget);
      expect(find.text(dateFormat.format(fixedNow)), findsOneWidget);
      expect(
        find.text(dateFormat.format(DateTime(2026, 6, 2))),
        findsOneWidget,
      );
      expect(
        find.text(dateFormat.format(DateTime(2026, 6, 8))),
        findsOneWidget,
      );
      expect(tester.takeException(), isNull);
      expect(
        tester
            .widget<AppButton>(
              find.widgetWithText(AppButton, l10n.continueButton),
            )
            .onPressed,
        isNull,
      );
    },
  );
}
