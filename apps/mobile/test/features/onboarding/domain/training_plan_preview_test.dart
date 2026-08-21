import 'package:flutter_test/flutter_test.dart';

import 'package:running_app/features/onboarding/domain/training_plan_preview.dart';
import 'package:running_app/features/profile/domain/models/runner_profile.dart';

void main() {
  group('TrainingPlanPreviewCalculator', () {
    test('uses the generator race target matrix for every supported race', () {
      const expectedStandardLongRuns = {
        RunnerGoalRace.fiveK: 11.0,
        RunnerGoalRace.tenK: 15.0,
        RunnerGoalRace.halfMarathon: 21.0,
        RunnerGoalRace.marathon: 32.0,
      };

      for (final entry in expectedStandardLongRuns.entries) {
        final preview = TrainingPlanPreviewCalculator.forPreference(
          _draftFor(entry.key),
          'plan_balanced',
          now: DateTime(2026, 8, 17),
        );

        expect(preview, isNotNull, reason: entry.key.name);
        expect(preview!.longestRunKm, entry.value, reason: entry.key.name);
        expect(preview.sessionsPerWeek, 5, reason: entry.key.name);
      }
    });

    test(
      'keeps the requested and applied tiers distinct when health gates All-In',
      () {
        final preview = TrainingPlanPreviewCalculator.forPreference(
          _draftFor(RunnerGoalRace.marathon, painLevel: PainLevelChoice.mild),
          'plan_performance',
          now: DateTime(2026, 8, 17),
        );

        expect(preview, isNotNull);
        expect(preview!.requestedTierKey, 'plan_performance');
        expect(preview.appliedTierKey, 'plan_balanced');
        expect(preview.downgradeReasonKey, 'health_current_pain');
      },
    );

    test('surfaces a long-run share advisory for a low-volume runner', () {
      final preview = TrainingPlanPreviewCalculator.forPreference(
        _draftFor(
          RunnerGoalRace.marathon,
          weeklyVolume: WeeklyVolumeRange.volume0,
          longestRun: LongestRunRange.run0,
        ),
        'plan_balanced',
        now: DateTime(2026, 8, 17),
      );

      expect(preview, isNotNull);
      expect(preview!.hasLongRunShareAdvisory, isTrue);
      expect(preview.longRunShare, greaterThan(preview.longRunShareThreshold));
    });
  });
}

RunnerProfileDraft _draftFor(
  RunnerGoalRace race, {
  PainLevelChoice painLevel = PainLevelChoice.none,
  WeeklyVolumeRange weeklyVolume = WeeklyVolumeRange.volume5,
  LongestRunRange longestRun = LongestRunRange.run6,
}) {
  return RunnerProfileDraft(
    goal: GoalProfileDraft(race: race, hasRaceDate: false),
    fitness: FitnessProfileDraft(
      experience: RunnerExperience.intermediate,
      runningDays: 4,
      weeklyVolume: weeklyVolume,
      longestRun: longestRun,
      athleteSummary: const AthleteSummarySnapshot(
        weeklyVolumeKm: 40,
        runsPerWeek: 4,
        longestRecentRunKm: 23,
      ),
    ),
    schedule: const ScheduleProfileDraft(trainingDays: 5),
    health: HealthProfileDraft(
      painLevel: painLevel,
      injuryHistory: InjuryHistoryChoice.none,
      hasHealthConditions: BinaryChoice.no,
    ),
  );
}
