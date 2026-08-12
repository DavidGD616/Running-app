import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:running_app/features/auth/presentation/auth_state_provider.dart';

void main() {
  test('auth recovery keeps listening for a later sign-in', () async {
    final events = StreamController<int?>(sync: true);
    final values = <int?>[];
    var clearCalls = 0;

    final subscription = recoverableAuthStateStream<int?>(
      initialValue: 1,
      signedOutValue: null,
      events: events.stream,
      clearInvalidSession: () async {
        clearCalls += 1;
      },
    ).listen(values.add);

    await Future<void>.delayed(Duration.zero);
    expect(values, [1]);

    events.addError(StateError('refresh token revoked'));
    await Future<void>.delayed(Duration.zero);

    expect(values, [1, null]);
    expect(clearCalls, 1);

    events.add(2);
    await Future<void>.delayed(Duration.zero);

    expect(values, [1, null, 2]);

    await subscription.cancel();
    await events.close();
  });
}
