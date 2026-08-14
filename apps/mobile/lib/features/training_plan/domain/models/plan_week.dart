import 'training_session.dart';
import 'professional_plan_metadata.dart';
import 'support_session.dart';

class PlanWeek {
  const PlanWeek({
    required this.weekNumber,
    required this.sessions,
    this.supportSessions = const [],
  });

  final int weekNumber;
  final List<TrainingSession> sessions;
  final List<SupportSession> supportSessions;

  CoachingPhase? get phase {
    for (final session in sessions) {
      final phase = CoachingPhase.fromKey(session.phase);
      if (phase != null) return phase;
    }
    return null;
  }
}
