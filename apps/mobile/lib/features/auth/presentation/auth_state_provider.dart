import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/config/supabase_config.dart';
import '../../../core/supabase/supabase_client_provider.dart';

final authStateProvider = StreamProvider<User?>((ref) {
  if (!SupabaseConfig.isConfigured) {
    return Stream.value(null);
  }

  final client = ref.watch(supabaseClientProvider);
  Stream<User?> authStates() async* {
    // `currentUser` is the SDK's resolved in-memory state after
    // `Supabase.initialize`. It gives the router a deterministic first value
    // even when the SDK's initialSession event was emitted before this
    // provider subscribed.
    yield client.auth.currentUser;

    try {
      await for (final authState in client.auth.onAuthStateChange) {
        yield authState.session?.user;
      }
    } catch (_) {
      // A persisted refresh token can be revoked server-side. Treat that as a
      // signed-out state, clear the unusable local session, and let the router
      // leave splash instead of keeping bootstrap in an error/loading state.
      try {
        await client.auth.signOut(scope: SignOutScope.local);
      } catch (_) {
        // The fallback null below is still safe if local storage is unavailable.
      }
      yield null;
    }
  }

  return authStates();
});

final passwordRecoveryProvider = StreamProvider<bool>((ref) {
  if (!SupabaseConfig.isConfigured) {
    return Stream.value(false);
  }

  final client = ref.watch(supabaseClientProvider);
  return client.auth.onAuthStateChange.map((authState) {
    return authState.event == AuthChangeEvent.passwordRecovery;
  });
});

final currentUserProvider = Provider<User?>((ref) {
  if (!SupabaseConfig.isConfigured) {
    return null;
  }

  final authState = ref.watch(authStateProvider);
  // Never resurrect the SDK's potentially stale cached session after an auth
  // stream error. Bootstrap waits for authStateProvider before reading this.
  return authState.asData?.value;
});
