part of 'runner_profile_repository.dart';

class SupabaseRunnerProfileRepository implements RunnerProfileRepository {
  SupabaseRunnerProfileRepository({
    required SupabaseClient client,
    required String userId,
    required SharedPreferencesRunnerProfileRepository localCache,
  }) : _client = client,
       _userId = userId,
       _localCache = localCache;

  static const _profilesTable = 'runner_profiles';
  static const _draftsTable = 'runner_profile_drafts';
  static const _remoteReadTimeout = Duration(seconds: 8);

  final SupabaseClient _client;
  final String _userId;
  final SharedPreferencesRunnerProfileRepository _localCache;

  @override
  RunnerProfileDraft? loadDraft() => _localCache.loadDraft();

  @override
  RunnerProfile? loadProfile() => _localCache.loadProfile();

  @override
  bool hasPersistedProfile() => _localCache.hasPersistedProfile();

  @override
  Future<RunnerProfileDraft?> loadDraftAsync({bool refresh = true}) async {
    if (!refresh) {
      return _localCache.loadDraft();
    }

    try {
      final draft = await _fetchDraft().timeout(_remoteReadTimeout);
      if (draft == null) {
        await _localCache.clearDraft();
        return null;
      }

      await _localCache.saveDraft(draft);
      return draft;
    } catch (_) {
      return _localCache.loadDraft();
    }
  }

  @override
  Future<RunnerProfile?> loadProfileAsync({bool refresh = true}) async {
    if (!refresh) {
      return _localCache.loadProfile();
    }

    try {
      final profile = await _fetchProfile().timeout(_remoteReadTimeout);
      if (profile == null) {
        await _localCache.clearCachedProfileOnly();
        return null;
      }

      await _localCache.cacheProfile(profile);
      return profile;
    } catch (error) {
      final cachedProfile = _localCache.loadProfile();
      if (cachedProfile == null) {
        throw RunnerProfileRemoteUnavailable(error);
      }
      return cachedProfile;
    }
  }

  @override
  Future<bool> hasPersistedProfileAsync({bool refresh = true}) async {
    try {
      return (await loadProfileAsync(refresh: refresh)) != null;
    } on RunnerProfileRemoteUnavailable {
      return false;
    }
  }

  @override
  Future<void> saveDraft(RunnerProfileDraft draft) async {
    await _localCache.saveDraft(draft);
    await _client.from(_draftsTable).upsert({
      'user_id': _userId,
      'updated_at': DateTime.now().toUtc().toIso8601String(),
      'data': draft.toJson(),
    }, onConflict: 'user_id');
  }

  @override
  Future<void> saveProfile(RunnerProfile profile) async {
    final completedOnboardingAt =
        profile.completedOnboardingAt ?? await _loadCompletedOnboardingAt();
    final profileToPersist =
        profile.completedOnboardingAt == completedOnboardingAt
        ? profile
        : profile.copyWith(completedOnboardingAt: completedOnboardingAt);

    await _client.from(_profilesTable).upsert({
      'user_id': _userId,
      'schema_version': profileToPersist.schemaVersion,
      'updated_at': profileToPersist.updatedAt.toUtc().toIso8601String(),
      'completed_onboarding_at': completedOnboardingAt
          ?.toUtc()
          .toIso8601String(),
      'data': _profileData(profileToPersist),
    }, onConflict: 'user_id');

    await _client.from(_draftsTable).delete().eq('user_id', _userId);
    await _localCache.saveProfile(profileToPersist);
  }

  @override
  Future<void> clearDraft() async {
    await _localCache.clearDraft();

    try {
      await _client.from(_draftsTable).delete().eq('user_id', _userId);
    } catch (_) {
      // Preserve local clear semantics even if the network path is unavailable.
    }
  }

  @override
  Future<void> clearProfile() async {
    await _localCache.clearProfile();

    try {
      await _client.from(_profilesTable).delete().eq('user_id', _userId);
      await _client.from(_draftsTable).delete().eq('user_id', _userId);
    } catch (_) {
      // Preserve local clear semantics even if the network path is unavailable.
    }
  }

  Future<RunnerProfile?> _fetchProfile() async {
    final row = await _client
        .from(_profilesTable)
        .select('schema_version, updated_at, completed_onboarding_at, data')
        .eq('user_id', _userId)
        .maybeSingle();
    if (row == null) return null;

    final map = _stringKeyedMap(row);
    final data = _stringKeyedMap(map['data']);
    if (data.isEmpty) return null;

    data['schemaVersion'] ??= map['schema_version'];
    data['updatedAt'] ??= _normalizeDateTimeValue(map['updated_at']);
    data['completedOnboardingAt'] ??= _normalizeDateTimeValue(
      map['completed_onboarding_at'],
    );

    return RunnerProfile.fromJson(data);
  }

  Future<RunnerProfileDraft?> _fetchDraft() async {
    final row = await _client
        .from(_draftsTable)
        .select('data')
        .eq('user_id', _userId)
        .maybeSingle();
    if (row == null) return null;

    final map = _stringKeyedMap(row);
    final data = _stringKeyedMap(map['data']);
    if (data.isEmpty) return null;

    return RunnerProfileDraft.fromJson(data);
  }

  Future<DateTime?> _loadCompletedOnboardingAt() async {
    final row = await _client
        .from(_profilesTable)
        .select('completed_onboarding_at')
        .eq('user_id', _userId)
        .maybeSingle();
    if (row == null) return null;

    final map = _stringKeyedMap(row);
    final raw = map['completed_onboarding_at'];
    if (raw is DateTime) return raw;
    if (raw is String) return DateTime.tryParse(raw);
    return null;
  }

  Map<String, dynamic> _profileData(RunnerProfile profile) {
    final data = profile.toJson();
    data['schemaVersion'] = profile.schemaVersion;
    data['updatedAt'] = profile.updatedAt.toUtc().toIso8601String();
    return data;
  }

  Map<String, dynamic> _stringKeyedMap(Object? value) {
    if (value is! Map) return <String, dynamic>{};
    return value.map((key, nestedValue) => MapEntry('$key', nestedValue));
  }

  Object? _normalizeDateTimeValue(Object? value) {
    if (value is DateTime) {
      return value.toIso8601String();
    }
    return value;
  }
}
