import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:running_app/core/router/route_names.dart';
import 'package:running_app/core/widgets/session_row.dart';
import 'package:running_app/features/full_plan/presentation/screens/full_plan_screen.dart';
import 'package:running_app/features/session_detail/presentation/screens/session_detail_screen.dart';
import 'package:running_app/features/training_plan/domain/models/race_guidance.dart';
import 'package:running_app/features/training_plan/domain/models/professional_plan_metadata.dart';
import 'package:running_app/features/training_plan/domain/models/session_type.dart';
import 'package:running_app/features/training_plan/domain/models/support_session.dart';
import 'package:running_app/features/training_plan/domain/models/training_plan.dart';
import 'package:running_app/features/training_plan/domain/models/training_session.dart';
import 'package:running_app/features/training_plan/presentation/training_plan_provider.dart';
import 'package:running_app/features/weekly_plan/presentation/screens/weekly_plan_screen.dart';
import 'package:running_app/l10n/app_localizations.dart';

class _TestTrainingPlanNotifier extends TrainingPlanNotifier {
  _TestTrainingPlanNotifier(this.plan);

  final TrainingPlan plan;

  @override
  Future<TrainingPlan> build() async => plan;
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  Widget wrap(Widget child, {Locale locale = const Locale('en')}) {
    return MaterialApp(
      locale: locale,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [Locale('en'), Locale('es')],
      home: child,
    );
  }

  Widget wrapWithPlan(
    TrainingPlan plan,
    Widget child, {
    Locale locale = const Locale('en'),
  }) {
    return ProviderScope(
      overrides: [
        trainingPlanProvider.overrideWith(
          () => _TestTrainingPlanNotifier(plan),
        ),
      ],
      child: wrap(child, locale: locale),
    );
  }

  Widget wrapWithPlanAndRouter(
    TrainingPlan plan, {
    Locale locale = const Locale('en'),
    String initialLocation = RouteNames.fullPlan,
    Widget? initialScreen,
    ValueChanged<SessionDetailArgs>? onSessionDetail,
  }) {
    final router = GoRouter(
      initialLocation: initialLocation,
      routes: [
        GoRoute(
          path: initialLocation,
          builder: (context, state) => initialScreen ?? const FullPlanScreen(),
        ),
        GoRoute(
          path: RouteNames.sessionDetail,
          builder: (context, state) {
            final args = state.extra as SessionDetailArgs;
            onSessionDetail?.call(args);
            return SessionDetailScreen(
              session: args.session,
              showStartWorkout: false,
              planVersionId: args.planVersionId,
            );
          },
        ),
      ],
    );

    return ProviderScope(
      overrides: [
        trainingPlanProvider.overrideWith(
          () => _TestTrainingPlanNotifier(plan),
        ),
      ],
      child: MaterialApp.router(
        locale: locale,
        localizationsDelegates: const [
          AppLocalizations.delegate,
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        supportedLocales: const [Locale('en'), Locale('es')],
        routerConfig: router,
      ),
    );
  }

  DateTime currentWeekStart() {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day - (now.weekday - 1));
  }

  testWidgets('full plan renders run rows and ignores plan guidance cards', (
    tester,
  ) async {
    final plan = TrainingPlan(
      id: 'full-plan-guidance',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'run-1',
          date: DateTime(2026, 6, 1),
          type: SessionType.easyRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 8,
          durationMinutes: 45,
        ),
      ],
      raceGuidance: const RaceGuidance(
        raceDayExecution: 'Run 90% effort in the first half and finish strong.',
        warmup: '10-minute easy jog',
        primaryTarget: Duration(hours: 1, minutes: 35),
      ),
    );

    await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;

    expect(find.text(plan.raceGuidance!.raceDayExecution), findsNothing);

    final rows = tester
        .widgetList<SessionRow>(find.byType(SessionRow))
        .toList();
    expect(rows, hasLength(1));
    final rowTitles = rows.map((row) => row.title).toList(growable: false);
    expect(rowTitles, contains(l10n.weeklyPlanSessionEasyRun));
  });

  testWidgets('weekly and full plan rows show canonical change reasons', (
    tester,
  ) async {
    final weekStart = currentWeekStart();
    final session = TrainingSession(
      id: 'change-reason-row',
      date: weekStart.add(const Duration(days: 1)),
      type: SessionType.easyRun,
      status: SessionStatus.upcoming,
      weekNumber: 1,
      distanceKm: 8,
      durationMinutes: 45,
      changeReasonKey: 'changeReasonRecoveryGuardrail',
    );
    final plan = TrainingPlan(
      id: 'change-reason-row-plan',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [session],
    );

    await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Reduced to protect your recovery.'), findsOneWidget);

    await tester.pumpWidget(wrapWithPlan(plan, const WeeklyPlanScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Reduced to protect your recovery.'), findsOneWidget);
  });

  testWidgets('full plan does not render legacy support sessions', (
    tester,
  ) async {
    final weekStart = currentWeekStart();
    final plan = TrainingPlan(
      id: 'full-plan-support',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'run-1',
          date: weekStart,
          type: SessionType.thresholdRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 10,
          durationMinutes: 55,
        ),
      ],
      supportSessions: [
        SupportSession(
          id: 'strength-1',
          date: weekStart.add(const Duration(days: 2)),
          weekNumber: 1,
          type: SupplementalSessionType.strength,
          status: SupportSessionStatus.planned,
          durationMinutes: 25,
        ),
      ],
      paceZones: null,
      raceGuidance: null,
    );

    await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;

    final rows = tester
        .widgetList<SessionRow>(find.byType(SessionRow))
        .toList();
    expect(rows, hasLength(1));
    final rowTitles = rows.map((row) => row.title).toList(growable: false);
    expect(rowTitles, contains(l10n.sessionTypeThresholdRun));
    expect(rowTitles, isNot(contains(l10n.planSupportStrengthLabel)));
  });

  testWidgets('race day row opens info-only race day detail', (tester) async {
    final weekStart = currentWeekStart();
    final plan = TrainingPlan(
      id: 'full-plan-race-day',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'race-day',
          date: weekStart,
          type: SessionType.raceDay,
          status: SessionStatus.upcoming,
          weekNumber: 1,
        ),
      ],
      raceGuidance: const RaceGuidance(
        raceDayExecution: 'Start controlled, finish strong.',
      ),
    );

    await tester.pumpWidget(wrapWithPlanAndRouter(plan));
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;
    final raceDayRow = find.widgetWithText(SessionRow, l10n.raceDayInfoTitle);

    await tester.tap(raceDayRow);
    await tester.pumpAndSettle();

    expect(find.text(l10n.raceDayInfoTitle), findsWidgets);
    expect(find.text('Start controlled, finish strong.'), findsOneWidget);
    expect(find.text(l10n.sessionDetailStartWorkout), findsNothing);
  });

  testWidgets('full plan session navigation captures the active plan id', (
    tester,
  ) async {
    final plan = TrainingPlan(
      id: 'full-plan-provenance',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'full-plan-run',
          date: DateTime(2026, 6, 1),
          type: SessionType.easyRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 8,
          durationMinutes: 45,
        ),
      ],
    );
    SessionDetailArgs? receivedArgs;

    await tester.pumpWidget(
      wrapWithPlanAndRouter(
        plan,
        onSessionDetail: (args) => receivedArgs = args,
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byType(SessionRow));
    await tester.pumpAndSettle();

    expect(receivedArgs?.planVersionId, plan.id);
  });

  testWidgets('weekly plan session navigation captures the active plan id', (
    tester,
  ) async {
    final weekStart = currentWeekStart();
    final plan = TrainingPlan(
      id: 'weekly-plan-provenance',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'weekly-plan-run',
          date: weekStart.add(const Duration(days: 1)),
          type: SessionType.easyRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 8,
          durationMinutes: 45,
        ),
      ],
    );
    SessionDetailArgs? receivedArgs;

    await tester.pumpWidget(
      wrapWithPlanAndRouter(
        plan,
        initialLocation: RouteNames.plan,
        initialScreen: const WeeklyPlanScreen(),
        onSessionDetail: (args) => receivedArgs = args,
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byType(SessionRow));
    await tester.pumpAndSettle();

    expect(receivedArgs?.planVersionId, plan.id);
  });

  testWidgets('weekly plan view does not render legacy support sessions', (
    tester,
  ) async {
    final weekStart = currentWeekStart();
    final plan = TrainingPlan(
      id: 'weekly-plan-support',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'run-1',
          date: weekStart.add(const Duration(days: 1)),
          type: SessionType.recoveryRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 6,
          durationMinutes: 35,
        ),
      ],
      supportSessions: [
        SupportSession(
          id: 'mobility-1',
          date: weekStart.add(const Duration(days: 1, hours: 4)),
          weekNumber: 1,
          type: SupplementalSessionType.mobility,
          status: SupportSessionStatus.planned,
          durationMinutes: 30,
        ),
      ],
      paceZones: null,
      raceGuidance: null,
    );

    await tester.pumpWidget(wrapWithPlan(plan, const WeeklyPlanScreen()));
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(WeeklyPlanScreen));
    final l10n = AppLocalizations.of(context)!;

    final rows = tester
        .widgetList<SessionRow>(find.byType(SessionRow))
        .toList();
    expect(rows, hasLength(1));
    expect(
      rows.map((row) => row.title),
      isNot(contains(l10n.planSupportMobilityLabel)),
    );
  });

  testWidgets('full plan race day row reads in Spanish', (tester) async {
    final plan = TrainingPlan(
      id: 'full-plan-es',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'run-1',
          date: DateTime(2026, 6, 1),
          type: SessionType.raceDay,
          status: SessionStatus.upcoming,
          weekNumber: 1,
        ),
      ],
      raceGuidance: const RaceGuidance(
        raceDayExecution: 'Mantén ritmo controlado en el primer tramo.',
      ),
    );

    await tester.pumpWidget(
      wrapWithPlan(plan, const FullPlanScreen(), locale: const Locale('es')),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;

    expect(find.text(l10n.raceDayInfoTitle), findsOneWidget);
    expect(find.text(l10n.raceDayInfoSubtitle), findsOneWidget);
  });

  testWidgets(
    'full plan renders a phase chip when week sessions have a phase',
    (tester) async {
      final plan = TrainingPlan(
        id: 'full-plan-phase-present',
        raceType: TrainingPlanRaceType.halfMarathon,
        totalWeeks: 12,
        currentWeekNumber: 1,
        sessions: [
          TrainingSession(
            id: 'phase-peak-run',
            date: DateTime(2026, 6, 1),
            type: SessionType.easyRun,
            status: SessionStatus.upcoming,
            weekNumber: 1,
            phase: CoachingPhase.peak.key,
            distanceKm: 6,
            durationMinutes: 35,
          ),
        ],
      );

      await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(FullPlanScreen));
      final l10n = AppLocalizations.of(context)!;
      expect(find.text(l10n.planMetadataPhasePeak), findsOneWidget);
    },
  );

  testWidgets('full plan hides the phase chip for legacy weeks', (
    tester,
  ) async {
    final plan = TrainingPlan(
      id: 'full-plan-phase-legacy',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'legacy-run',
          date: DateTime(2026, 6, 1),
          type: SessionType.easyRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          distanceKm: 6,
          durationMinutes: 35,
        ),
      ],
    );

    await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;
    expect(find.text(l10n.planMetadataPhaseBase), findsNothing);
    expect(find.text(l10n.planMetadataPhasePeak), findsNothing);
  });

  testWidgets('full plan phase chip localizes in Spanish', (tester) async {
    final plan = TrainingPlan(
      id: 'full-plan-phase-es',
      raceType: TrainingPlanRaceType.halfMarathon,
      totalWeeks: 12,
      currentWeekNumber: 1,
      sessions: [
        TrainingSession(
          id: 'phase-taper-run',
          date: DateTime(2026, 6, 1),
          type: SessionType.easyRun,
          status: SessionStatus.upcoming,
          weekNumber: 1,
          phase: CoachingPhase.taperRace.key,
          distanceKm: 4,
          durationMinutes: 25,
        ),
      ],
    );

    await tester.pumpWidget(
      wrapWithPlan(plan, const FullPlanScreen(), locale: const Locale('es')),
    );
    await tester.pumpAndSettle();

    final context = tester.element(find.byType(FullPlanScreen));
    final l10n = AppLocalizations.of(context)!;
    expect(find.text(l10n.planMetadataPhaseTaperRace), findsOneWidget);
  });

  testWidgets(
    'collapsed full plan week header with phase chip stays usable on narrow screens',
    (tester) async {
      await tester.binding.setSurfaceSize(const Size(340, 900));
      addTearDown(() => tester.binding.setSurfaceSize(null));

      final plan = TrainingPlan(
        id: 'full-plan-phase-narrow-collapsed',
        raceType: TrainingPlanRaceType.halfMarathon,
        totalWeeks: 12,
        currentWeekNumber: 2,
        sessions: [
          TrainingSession(
            id: 'phase-peak-run',
            date: DateTime(2026, 6, 1),
            type: SessionType.easyRun,
            status: SessionStatus.upcoming,
            weekNumber: 1,
            phase: CoachingPhase.peak.key,
            distanceKm: 6,
            durationMinutes: 35,
          ),
        ],
      );

      await tester.pumpWidget(wrapWithPlan(plan, const FullPlanScreen()));
      await tester.pumpAndSettle();

      final context = tester.element(find.byType(FullPlanScreen));
      final l10n = AppLocalizations.of(context)!;
      final phaseLabel = l10n.planMetadataPhasePeak;
      final weekLabel = l10n.fullPlanWeekLabel(1);

      expect(find.text(weekLabel), findsOneWidget);
      expect(find.text(phaseLabel), findsOneWidget);
      expect(
        tester
            .widget<GestureDetector>(
              find.ancestor(
                of: find.text(weekLabel),
                matching: find.byType(GestureDetector),
              ),
            )
            .onTap,
        isNotNull,
      );

      expect(find.text(weekLabel), findsOneWidget);
      expect(find.text(phaseLabel), findsOneWidget);
      // The total-plan stat and the collapsed week header both show this
      // value; the second match protects the restored weekly summary.
      expect(find.text('6.0 km'), findsNWidgets(2));
      expect(tester.takeException(), isNull);
    },
  );
}
