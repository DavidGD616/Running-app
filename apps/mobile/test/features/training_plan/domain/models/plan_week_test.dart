import 'package:flutter_test/flutter_test.dart';
import 'package:running_app/features/training_plan/domain/models/plan_week.dart';
import 'package:running_app/features/training_plan/domain/models/professional_plan_metadata.dart';
import 'package:running_app/features/training_plan/domain/models/session_type.dart';
import 'package:running_app/features/training_plan/domain/models/training_session.dart';

void main() {
  test('derives the first valid phase from a mixed week', () {
    final week = PlanWeek(
      weekNumber: 4,
      sessions: [
        _session(id: 'rest', type: SessionType.restDay),
        _session(id: 'legacy', phase: null),
        _session(id: 'specific', phase: CoachingPhase.specific.key),
        _session(id: 'peak', phase: CoachingPhase.peak.key),
      ],
    );

    expect(week.phase, CoachingPhase.specific);
  });

  test('returns null for an all-rest week', () {
    final week = PlanWeek(
      weekNumber: 8,
      sessions: [
        _session(id: 'rest-1', type: SessionType.restDay),
        _session(id: 'rest-2', type: SessionType.restDay),
      ],
    );

    expect(week.phase, isNull);
  });

  test('returns null for legacy sessions without phase data', () {
    final week = PlanWeek(
      weekNumber: 2,
      sessions: [
        _session(id: 'legacy-easy'),
        _session(id: 'legacy-long', type: SessionType.longRun),
      ],
    );

    expect(week.phase, isNull);
  });
}

TrainingSession _session({
  required String id,
  SessionType type = SessionType.easyRun,
  String? phase,
}) {
  return TrainingSession(
    id: id,
    date: DateTime(2026, 6, 1),
    type: type,
    status: SessionStatus.upcoming,
    phase: phase,
  );
}
