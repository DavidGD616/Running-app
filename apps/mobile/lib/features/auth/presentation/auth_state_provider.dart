import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/config/supabase_config.dart';
import '../../../core/supabase/supabase_client_provider.dart';

final authStateProvider = StreamProvider<User?>((ref) {
  if (!SupabaseConfig.isConfigured) {
    return Stream.value(null);
  }

  final client = ref.watch(supabaseClientProvider);
  // `currentUser` is the SDK's resolved in-memory state after
  // `Supabase.initialize`. It gives the router a deterministic first value
  // even when the SDK's initialSession event was emitted before this provider
  // subscribed.
  return recoverableAuthStateStream<User?>(
    initialValue: client.auth.currentUser,
    signedOutValue: null,
    events: client.auth.onAuthStateChange.map(
      (authState) => authState.session?.user,
    ),
    clearInvalidSession: () => client.auth.signOut(scope: SignOutScope.local),
  );
});

/// Converts an auth-stream error into a signed-out value without terminating
/// the stream, so a subsequent sign-in is still delivered to the router.
Stream<T> recoverableAuthStateStream<T>({
  required T initialValue,
  required T signedOutValue,
  required Stream<T> events,
  required Future<void> Function() clearInvalidSession,
}) {
  late final StreamController<T> controller;
  StreamSubscription<T>? subscription;
  var isClearingInvalidSession = false;

  Future<void> recover() async {
    if (isClearingInvalidSession) return;
    isClearingInvalidSession = true;
    try {
      await clearInvalidSession();
    } catch (_) {
      // The signed-out value was already emitted, so local recovery failures
      // must not reintroduce an error state into bootstrap.
    } finally {
      isClearingInvalidSession = false;
    }
  }

  controller = StreamController<T>(
    onListen: () {
      controller.add(initialValue);
      subscription = events.listen(
        controller.add,
        onError: (Object error, StackTrace stackTrace) {
          controller.add(signedOutValue);
          unawaited(recover());
        },
      );
    },
    onCancel: () => subscription?.cancel(),
  );

  return controller.stream;
}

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
