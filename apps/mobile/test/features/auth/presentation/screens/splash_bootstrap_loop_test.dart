import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:running_app/core/router/route_names.dart';
import 'package:running_app/features/auth/presentation/screens/splash_screen.dart';
import 'package:running_app/l10n/app_localizations.dart';

class _LoadingBootstrapObserver extends NavigatorObserver {
  final List<String> pushedRouteNames = [];

  void _record(Route<dynamic>? route) {
    if (route == null) return;
    final name = route.settings.name;
    pushedRouteNames.add(name ?? route.toString());
  }

  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) {
    _record(route);
    super.didPush(route, previousRoute);
  }

  @override
  void didReplace({Route<dynamic>? newRoute, Route<dynamic>? oldRoute}) {
    _record(newRoute);
    super.didReplace(newRoute: newRoute, oldRoute: oldRoute);
  }
}

void main() {
  testWidgets(
    'splash stays on splash when no bootstrap transition is configured',
    (tester) async {
      final observer = _LoadingBootstrapObserver();
      final routeInformationHistory = <String>[];

      final router = GoRouter(
        initialLocation: RouteNames.splash,
        observers: [observer],
        routes: [
          GoRoute(
            path: RouteNames.splash,
            name: 'splash',
            builder: (context, state) => const SplashScreen(),
          ),
          GoRoute(
            path: RouteNames.welcome,
            name: 'welcome',
            builder: (context, state) =>
                const Scaffold(body: Center(child: Text('Welcome fallback'))),
          ),
        ],
      );

      void trackRouteInformation() {
        routeInformationHistory.add(
          router.routeInformationProvider.value.uri.path,
        );
      }

      router.routeInformationProvider.addListener(trackRouteInformation);
      addTearDown(
        () => router.routeInformationProvider.removeListener(
          trackRouteInformation,
        ),
      );

      await tester.pumpWidget(
        MaterialApp.router(
          locale: const Locale('en'),
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          supportedLocales: const [Locale('en'), Locale('es')],
          routerConfig: router,
        ),
      );

      expect(find.byType(SplashScreen), findsOneWidget);

      await tester.pump();

      await tester.pump(const Duration(seconds: 3));

      expect(routeInformationHistory, isNot(contains(RouteNames.welcome)));
      expect(
        router.routeInformationProvider.value.uri.path,
        equals(RouteNames.splash),
      );
      expect(observer.pushedRouteNames, isNot(contains('welcome')));
      expect(find.byType(SplashScreen), findsOneWidget);
      expect(find.text('Welcome fallback'), findsNothing);
    },
  );
}
