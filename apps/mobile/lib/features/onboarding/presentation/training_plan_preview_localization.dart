import '../../../../l10n/app_localizations.dart';
import '../domain/training_plan_preview.dart';

String localizeTrainingIntentPreviewReason(String key, AppLocalizations l10n) {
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
