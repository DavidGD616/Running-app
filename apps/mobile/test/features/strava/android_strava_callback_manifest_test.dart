import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  test('Android routes Strava OAuth callbacks through FlutterWebAuth2', () {
    final manifest = File(
      'android/app/src/main/AndroidManifest.xml',
    ).readAsStringSync();
    final callbackActivity = RegExp(
      r'<activity\s+[^>]*android:name="com\.linusu\.flutter_web_auth_2\.CallbackActivity"[\s\S]*?</activity>',
    ).firstMatch(manifest)?.group(0);

    expect(callbackActivity, isNotNull);
    expect(callbackActivity, contains('android:scheme="striviq"'));
    expect(callbackActivity, contains('android:host="strava-callback"'));
  });
}
