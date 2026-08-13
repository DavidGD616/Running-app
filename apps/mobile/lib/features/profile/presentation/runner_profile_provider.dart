import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/runner_profile_repository.dart';
import '../domain/models/runner_profile.dart';

class RunnerProfileNotifier extends AsyncNotifier<RunnerProfile?> {
  RunnerProfileRepository get _repository =>
      ref.read(runnerProfileRepositoryProvider);

  @override
  Future<RunnerProfile?> build() async {
    return ref.watch(runnerProfileRepositoryProvider).loadProfileAsync();
  }

  Future<void> setProfile(RunnerProfile profile) async {
    try {
      await _repository.saveProfile(profile);
      if (!ref.mounted) return;
      state = AsyncData(profile);
    } catch (error, stackTrace) {
      if (ref.mounted) {
        state = AsyncError(error, stackTrace);
      }
      rethrow;
    }
  }

  Future<void> clearProfile() async {
    state = const AsyncLoading();
    if (!ref.mounted) return;
    state = await AsyncValue.guard(() async {
      await _repository.clearProfile();
      return null;
    });
  }

  Future<void> reloadFromStorage() async {
    try {
      final profile = await _repository.loadProfileAsync();
      if (!ref.mounted) return;
      state = AsyncData(profile);
    } catch (error, stackTrace) {
      if (!ref.mounted) return;
      state = AsyncError(error, stackTrace);
      rethrow;
    }
  }
}

final runnerProfileProvider =
    AsyncNotifierProvider<RunnerProfileNotifier, RunnerProfile?>(
      RunnerProfileNotifier.new,
    );
