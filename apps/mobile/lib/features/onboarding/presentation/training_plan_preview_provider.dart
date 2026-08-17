import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/training_plan_preview.dart';
import 'onboarding_provider.dart';

class TrainingPlanPreviewState {
  const TrainingPlanPreviewState({required this.previews});

  final Map<String, TrainingPlanPreview> previews;

  TrainingPlanPreview? previewFor(String preferenceKey) =>
      previews[preferenceKey];
}

final trainingPlanPreviewProvider = Provider<TrainingPlanPreviewState>((ref) {
  final draft = ref.watch(onboardingProvider).value;
  if (draft == null) {
    return const TrainingPlanPreviewState(previews: {});
  }

  return TrainingPlanPreviewState(
    previews: TrainingPlanPreviewCalculator.forDraft(draft),
  );
});
