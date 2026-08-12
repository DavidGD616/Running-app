import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:running_app/features/training_plan/domain/models/race_guidance.dart';
import 'package:running_app/features/training_plan/presentation/canonical_training_copy_resolver.dart';
import 'package:running_app/features/training_plan/presentation/widgets/race_guidance_section.dart';
import 'package:running_app/features/user_preferences/domain/user_preferences.dart';
import 'package:running_app/l10n/app_localizations.dart';
import 'package:running_app/l10n/app_localizations_en.dart';
import 'package:running_app/l10n/app_localizations_es.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  const coachKeys = [
    'coachCueRestDay',
    'coachCueCrossTraining',
    'coachCueEasy',
    'coachCueEasyWithStrides',
    'coachCueRecovery',
    'coachCueLongRun',
    'coachCueShortLongRun',
    'coachCueProgression',
    'coachCueTempo',
    'coachCueThreshold',
    'coachCueIntervals',
    'coachCueHillRepeats',
    'coachCueFartlek',
    'coachCueRacePace',
    'coachCueSharpener',
    'coachCueClubRun',
    'coachCueProtectedClubRun',
  ];

  const raceGuidanceKeys = [
    'raceGuidanceRaceDayExecutionFiveK',
    'raceGuidanceRaceDayExecutionTenK',
    'raceGuidanceRaceDayExecutionHalfMarathon',
    'raceGuidanceRaceDayExecutionMarathon',
    'raceGuidanceRaceDayExecutionOther',
    'raceGuidanceWarmupFiveK',
    'raceGuidanceWarmupTenK',
    'raceGuidanceWarmupHalfMarathon',
    'raceGuidanceWarmupMarathon',
    'raceGuidanceWarmupOther',
    'raceGuidanceTargetTime',
    'raceGuidanceTargetByEffort',
    'raceGuidanceSplitEven',
    'raceGuidanceSplitRolling',
    'raceGuidanceSplitHilly',
    'raceGuidanceSplitByEffort',
    'raceGuidanceWhenToPressFiveK',
    'raceGuidanceWhenToPressTenK',
    'raceGuidanceWhenToPressHalfMarathon',
    'raceGuidanceWhenToPressMarathon',
    'raceGuidanceWhenToPressOther',
    'raceGuidanceWhatToAvoidFiveK',
    'raceGuidanceWhatToAvoidTenK',
    'raceGuidanceWhatToAvoidHalfMarathon',
    'raceGuidanceWhatToAvoidMarathon',
    'raceGuidanceWhatToAvoidOther',
    'raceGuidanceCoachingNotesFiveK',
    'raceGuidanceCoachingNotesTenK',
    'raceGuidanceCoachingNotesHalfMarathon',
    'raceGuidanceCoachingNotesMarathon',
    'raceGuidanceCoachingNotesOther',
    'raceGuidanceSleepNotes',
    'raceGuidanceFuelingFiveK',
    'raceGuidanceFuelingTenK',
    'raceGuidanceFuelingHalfMarathon',
    'raceGuidanceFuelingMarathon',
    'raceGuidanceFuelingOther',
    'raceGuidanceHydrationFlat',
    'raceGuidanceHydrationRolling',
    'raceGuidanceHydrationHilly',
    'raceGuidanceHydrationUnknown',
    'raceGuidanceTaperFiveK',
    'raceGuidanceTaperTenK',
    'raceGuidanceTaperHalfMarathon',
    'raceGuidanceTaperMarathon',
    'raceGuidanceTaperOther',
    'raceGuidanceWeatherCourseFlat',
    'raceGuidanceWeatherCourseRolling',
    'raceGuidanceWeatherCourseHilly',
    'raceGuidanceWeatherCourseUnknown',
  ];

  const coachArgs = <String, Object?>{
    'raceType': 'halfMarathon',
    'phase': 'specific',
    'distanceKm': 8,
    'durationMinutes': 45,
    'targetZone': 'interval',
    'intervalReps': 4,
    'intervalRepDistanceMeters': 400,
    'intervalRecoverySeconds': 90,
    'strideReps': 4,
    'strideSeconds': 20,
    'strideRecoverySeconds': 90,
    'targetType': 'pace',
    'isProtectedClubRun': true,
    'clubRunEffort': 'workout',
  };

  const raceGuidanceArgs = <String, Object?>{
    'raceType': 'halfMarathon',
    'terrain': 'rolling',
    'targetSource': 'accepted',
    'distanceKm': 21.097,
    'warmupMinutes': 14,
    'primaryTargetSec': 6900,
    'stretchTargetSec': 6600,
    'fuelingIntervalMinutes': 30,
  };

  test('resolves every canonical coach cue in English and Spanish', () {
    final english = AppLocalizationsEn();
    final spanish = AppLocalizationsEs();

    for (final key in coachKeys) {
      final englishCopy = CanonicalTrainingCopyResolver.resolveCoachNote(
        key: key,
        args: coachArgs,
        legacyDescription: 'Legacy coach prose',
        l10n: english,
        unitSystem: UnitSystem.km,
      );
      final spanishCopy = CanonicalTrainingCopyResolver.resolveCoachNote(
        key: key,
        args: coachArgs,
        legacyDescription: 'Legacy coach prose',
        l10n: spanish,
        unitSystem: UnitSystem.km,
      );

      expect(englishCopy, isNotNull, reason: key);
      expect(spanishCopy, isNotNull, reason: key);
      expect(englishCopy, isNot('Legacy coach prose'), reason: key);
      expect(spanishCopy, isNot('Legacy coach prose'), reason: key);
    }

    expect(
      CanonicalTrainingCopyResolver.resolveCoachNote(
        key: 'coachCueEasy',
        args: coachArgs,
        legacyDescription: 'Legacy coach prose',
        l10n: english,
        unitSystem: UnitSystem.km,
      ),
      'Run 45 min at an easy, conversational effort.',
    );
    expect(
      CanonicalTrainingCopyResolver.resolveCoachNote(
        key: 'coachCueEasy',
        args: coachArgs,
        legacyDescription: 'Legacy coach prose',
        l10n: spanish,
        unitSystem: UnitSystem.km,
      ),
      'Corre 45 min a un esfuerzo fácil y conversacional.',
    );
  });

  test(
    'resolves every canonical race-guidance variant in English and Spanish',
    () {
      final english = AppLocalizationsEn();
      final spanish = AppLocalizationsEs();

      for (final key in raceGuidanceKeys) {
        final englishCopy =
            CanonicalTrainingCopyResolver.resolveRaceGuidanceMessage(
              key: key,
              args: raceGuidanceArgs,
              legacyValue: 'Legacy race prose',
              l10n: english,
            );
        final spanishCopy =
            CanonicalTrainingCopyResolver.resolveRaceGuidanceMessage(
              key: key,
              args: raceGuidanceArgs,
              legacyValue: 'Legacy race prose',
              l10n: spanish,
            );

        expect(englishCopy, isNotNull, reason: key);
        expect(spanishCopy, isNotNull, reason: key);
        expect(englishCopy, isNot('Legacy race prose'), reason: key);
        expect(spanishCopy, isNot('Legacy race prose'), reason: key);
      }

      expect(
        CanonicalTrainingCopyResolver.resolveRaceGuidanceMessage(
          key: 'raceGuidanceTargetTime',
          args: raceGuidanceArgs,
          legacyValue: 'Legacy race prose',
          l10n: english,
        ),
        'Aim for 1 h 55 min; 1 h 50 min is your stretch target.',
      );
      expect(
        CanonicalTrainingCopyResolver.resolveRaceGuidanceMessage(
          key: 'raceGuidanceTargetTime',
          args: raceGuidanceArgs,
          legacyValue: 'Legacy race prose',
          l10n: spanish,
        ),
        'Apunta a 1 h 55 min; 1 h 50 min es tu objetivo ambicioso.',
      );
    },
  );

  test('uses legacy prose only when a canonical key is absent', () {
    final l10n = AppLocalizationsEn();

    expect(
      CanonicalTrainingCopyResolver.resolveCoachNote(
        key: null,
        args: const {},
        legacyDescription: 'Legacy coach prose',
        l10n: l10n,
        unitSystem: UnitSystem.km,
      ),
      'Legacy coach prose',
    );
    expect(
      CanonicalTrainingCopyResolver.resolveRaceGuidanceMessage(
        key: 'futureCanonicalKey',
        args: const {},
        legacyValue: 'Legacy race prose',
        l10n: l10n,
      ),
      isNull,
    );
  });

  testWidgets(
    'race-guidance widget renders canonical Spanish instead of legacy prose',
    (tester) async {
      const guidance = RaceGuidance(
        raceDayExecution: 'Legacy English race prose',
        raceDayExecutionKey: 'raceGuidanceRaceDayExecutionFiveK',
        raceDayExecutionArgs: {'raceType': 'fiveK'},
      );

      await tester.pumpWidget(
        MaterialApp(
          locale: const Locale('es'),
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
          ],
          supportedLocales: const [Locale('en'), Locale('es')],
          home: Builder(
            builder: (context) => RaceGuidanceSection(
              guidance: guidance,
              l10n: AppLocalizations.of(context)!,
            ),
          ),
        ),
      );

      expect(
        find.text(
          'Empieza controlado el primer kilómetro y luego entra en tu esfuerzo de 5K.',
        ),
        findsOneWidget,
      );
      expect(find.text('Legacy English race prose'), findsNothing);
    },
  );
}
