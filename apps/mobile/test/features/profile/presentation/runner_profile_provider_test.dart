import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:running_app/features/profile/data/runner_profile_repository.dart';
import 'package:running_app/features/profile/domain/models/runner_profile.dart';
import 'package:running_app/features/profile/presentation/runner_profile_provider.dart';

import '../../../helpers/runner_profile_fixtures.dart';

class _FailingRunnerProfileRepository implements RunnerProfileRepository {
  @override
  RunnerProfileDraft? loadDraft() => null;

  @override
  RunnerProfile? loadProfile() => null;

  @override
  bool hasPersistedProfile() => false;

  @override
  Future<RunnerProfileDraft?> loadDraftAsync({bool refresh = true}) async {
    return null;
  }

  @override
  Future<RunnerProfile?> loadProfileAsync({bool refresh = true}) async {
    return null;
  }

  @override
  Future<bool> hasPersistedProfileAsync({bool refresh = true}) async {
    return false;
  }

  @override
  Future<void> saveDraft(RunnerProfileDraft draft) async {}

  @override
  Future<void> saveProfile(RunnerProfile profile) async {
    throw StateError('profile save failed');
  }

  @override
  Future<void> clearDraft() async {}

  @override
  Future<void> clearProfile() async {}
}

class _SlowSaveRunnerProfileRepository implements RunnerProfileRepository {
  _SlowSaveRunnerProfileRepository({
    required RunnerProfile initialProfile,
    required this.saveCompleted,
  }) : _profile = initialProfile;

  final Completer<void> saveCompleted;
  RunnerProfile? _profile;

  @override
  RunnerProfileDraft? loadDraft() => null;

  @override
  RunnerProfile? loadProfile() => _profile;

  @override
  bool hasPersistedProfile() => _profile != null;

  @override
  Future<RunnerProfileDraft?> loadDraftAsync({bool refresh = true}) async {
    return null;
  }

  @override
  Future<RunnerProfile?> loadProfileAsync({bool refresh = true}) async {
    return _profile;
  }

  @override
  Future<bool> hasPersistedProfileAsync({bool refresh = true}) async {
    return _profile != null;
  }

  @override
  Future<void> saveDraft(RunnerProfileDraft draft) async {}

  @override
  Future<void> saveProfile(RunnerProfile profile) async {
    await saveCompleted.future;
    _profile = profile;
  }

  @override
  Future<void> clearDraft() async {}

  @override
  Future<void> clearProfile() async {}
}

void main() {
  test('setProfile propagates repository save failures', () async {
    final container = ProviderContainer.test(
      overrides: [
        runnerProfileRepositoryProvider.overrideWithValue(
          _FailingRunnerProfileRepository(),
        ),
      ],
    );
    addTearDown(container.dispose);
    await container.read(runnerProfileProvider.future);

    await expectLater(
      container
          .read(runnerProfileProvider.notifier)
          .setProfile(buildRunnerProfile()),
      throwsA(isA<StateError>()),
    );

    expect(container.read(runnerProfileProvider).hasError, isTrue);
  });

  test('setProfile keeps prior valid data while save is pending', () async {
    final saveCompleted = Completer<void>();
    final prior = buildRunnerProfile(clock: DateTime(2026, 4, 7, 8, 0));
    final updated = buildRunnerProfile(clock: DateTime(2026, 4, 7, 9, 0));
    final container = ProviderContainer.test(
      overrides: [
        runnerProfileRepositoryProvider.overrideWithValue(
          _SlowSaveRunnerProfileRepository(
            initialProfile: prior,
            saveCompleted: saveCompleted,
          ),
        ),
      ],
    );
    addTearDown(container.dispose);
    await container.read(runnerProfileProvider.future);

    final save = container
        .read(runnerProfileProvider.notifier)
        .setProfile(updated);

    expect(container.read(runnerProfileProvider).value, equals(prior));
    expect(container.read(runnerProfileProvider).isLoading, isFalse);

    saveCompleted.complete();
    await save;

    expect(container.read(runnerProfileProvider).isLoading, isFalse);
    expect(container.read(runnerProfileProvider).hasError, isFalse);
    expect(container.read(runnerProfileProvider).value, equals(updated));
  });
}
