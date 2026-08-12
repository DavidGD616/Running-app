import 'package:flutter_test/flutter_test.dart';
import 'package:running_app/features/onboarding/presentation/screens/plan_generation_screen.dart';

void main() {
  group('planGenerationLoadingFrame', () {
    test('finishes its visible progression in twelve seconds', () {
      final initial = planGenerationLoadingFrame(Duration.zero);
      final midway = planGenerationLoadingFrame(const Duration(seconds: 6));
      final completed = planGenerationLoadingFrame(const Duration(seconds: 12));
      final afterTimeoutBudget = planGenerationLoadingFrame(
        const Duration(seconds: 15),
      );

      expect(initial.progress, 0);
      expect(initial.messageIndex, 0);
      expect(midway.progress, closeTo(0.46, 0.0001));
      expect(midway.messageIndex, 3);
      expect(completed.progress, closeTo(0.92, 0.0001));
      expect(completed.messageIndex, 7);
      expect(afterTimeoutBudget.progress, completed.progress);
      expect(afterTimeoutBudget.messageIndex, completed.messageIndex);
    });

    test(
      'advances through the selected localized status messages deterministically',
      () {
        expect(
          [
            for (final seconds in [0, 2, 4, 6, 8, 10, 11, 12])
              planGenerationLoadingFrame(
                Duration(seconds: seconds),
              ).messageIndex,
          ],
          [0, 1, 2, 3, 4, 5, 6, 7],
        );
      },
    );
  });
}
