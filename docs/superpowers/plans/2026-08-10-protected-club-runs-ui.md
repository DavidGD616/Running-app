# Protected Club Runs UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the numeric weekday-count input with weekday selection and let runners record protected recurring club runs without changing plan-generation behavior.

**Architecture:** Keep the existing `trainingDays` integer as a derived compatibility value for existing summaries and plan input. Add canonical selected weekdays and club-run commitments to the schedule profile/draft, persist them through the existing JSON profile contract, and render/edit them only in the onboarding schedule UI. The new club fields are deliberately not consumed by professional plan generation in this change.

**Tech Stack:** Flutter/Dart, Material 3, Riverpod, Flutter localization (ARB/gen-l10n), shared profile JSON persistence, widget tests.

---

### Task 1: Add backwards-compatible schedule data

**Files:**
- Modify: `apps/mobile/lib/features/profile/domain/models/runner_profile.dart`
- Modify: `apps/mobile/lib/features/onboarding/presentation/onboarding_provider.dart`
- Test: `apps/mobile/test/features/onboarding/presentation/onboarding_provider_test.dart`
- Test: `apps/mobile/test/features/profile/data/runner_profile_repository_test.dart`

- [ ] **Step 1: Write failing persistence and provider tests**

```dart
const club = ClubRunCommitment(
  name: 'Tuesday & Wednesday Run Club',
  days: {WeekdayChoice.tuesday, WeekdayChoice.wednesday},
  distanceKm: 9.656064,
  isProtected: true,
  effort: ClubRunEffort.varies,
);

notifier.setSchedule(
  runningDays: const ['day_tue', 'day_wed'],
  longRunDay: 'day_sat',
  weekdayTime: 'time_45_min',
  weekendTime: 'time_90_min',
  clubRuns: const [club],
  hardDays: const [],
);

expect(notifier.state.value!.schedule.trainingDays, 3);
expect(notifier.state.value!.schedule.runningDays, {
  WeekdayChoice.tuesday,
  WeekdayChoice.wednesday,
});
expect(notifier.state.value!.schedule.clubRuns, const [club]);
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/onboarding_provider_test.dart test/features/profile/data/runner_profile_repository_test.dart`

Expected: compile failures because `ClubRunCommitment`, `ClubRunEffort`, `runningDays`, and the new `setSchedule` signature do not exist.

- [ ] **Step 3: Implement canonical schedule fields and JSON handling**

```dart
enum ClubRunEffort implements CanonicalKeyed {
  easySocial('easy_social'),
  steady('steady'),
  workout('workout'),
  varies('varies');

  const ClubRunEffort(this.key);
  @override
  final String key;
}

class ClubRunCommitment {
  const ClubRunCommitment({
    this.name,
    required this.days,
    required this.distanceKm,
    required this.isProtected,
    required this.effort,
  });

  final String? name;
  final Set<WeekdayChoice> days;
  final double distanceKm;
  final bool isProtected;
  final ClubRunEffort effort;
}
```

Add `runningDays` and `clubRuns` with empty defaults to both `ScheduleProfile` and `ScheduleProfileDraft`; read absent JSON fields as empty values. Change `scheduleFromInput` to parse the selected weekdays, then derive `trainingDays` from the union of selected weekdays and the long-run day. Preserve the legacy `hardDays` field in the model/JSON only for backwards compatibility, while the new schedule UI sends an empty list.

- [ ] **Step 4: Run the focused tests and verify they pass**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/onboarding_provider_test.dart test/features/profile/data/runner_profile_repository_test.dart`

Expected: PASS, including legacy JSON without `runningDays` or `clubRuns`.

### Task 2: Build the protected club-run schedule UI

**Files:**
- Modify: `apps/mobile/lib/features/onboarding/presentation/screens/schedule_screen.dart`
- Modify: `apps/mobile/lib/l10n/app_en.arb`
- Modify: `apps/mobile/lib/l10n/app_es.arb`
- Test: `apps/mobile/test/features/onboarding/presentation/schedule_screen_test.dart`

- [ ] **Step 1: Write failing widget tests for the new interaction**

```dart
expect(find.text(l10n.scheduleRunningDaysLabel), findsOneWidget);
expect(find.text(l10n.hardDaysLabel), findsNothing);

await tester.tap(find.text(l10n.scheduleAddRunningClub));
await tester.pumpAndSettle();
await tester.tap(find.text(l10n.dayTue));
await tester.tap(find.text(l10n.dayWed));
await tester.enterText(find.byType(TextField).at(1), '6');
await tester.tap(find.text(l10n.scheduleClubSave));
await tester.pumpAndSettle();

expect(find.text(l10n.scheduleProtectedCommitment), findsOneWidget);
expect(find.textContaining('6.0'), findsOneWidget);
```

- [ ] **Step 2: Run the schedule widget test and verify it fails**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/schedule_screen_test.dart`

Expected: widget finder failures because the new labels, editor, and protected card do not exist.

- [ ] **Step 3: Implement the localized schedule UI**

Replace the `trainingDays` segmented control with a weekday `Wrap` for Monday–Friday. Show club-derived weekdays as selected locked chips; require at least one selected weekday. Keep the existing all-week long-run selector and duration controls. Remove the hard-days section entirely.

Add a localized `Running clubs` section with a list of cards and an `Add` action. Its modal editor captures optional name, Monday–Friday recurring days, a positive typical distance in the active unit system, protected/flexible selection, and usual effort. Convert typed display distance to canonical kilometers before storing it. A protected card must show its days, formatted distance, and protected label; edit/remove actions remain in the UI but do not affect plan generation.

- [ ] **Step 4: Add English and Spanish ARB messages, then regenerate localization**

Run: `cd apps/mobile && flutter gen-l10n`

Expected: generated localization files update without manual edits and both locales include schedule running-day and club-run copy.

- [ ] **Step 5: Run the schedule widget test and verify it passes**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/schedule_screen_test.dart`

Expected: PASS for selected weekdays, protected club cards, validation, date behavior, and the absence of hard-days UI.

### Task 3: Verify compatibility and visual behavior

**Files:**
- Modify only if required by failures: `apps/mobile/test/helpers/runner_profile_fixtures.dart`
- Verify: `apps/mobile/lib/features/onboarding/domain/models/professional_plan_input.dart`

- [ ] **Step 1: Confirm club data does not enter professional plan generation**

Run: `cd apps/mobile && flutter test test/features/onboarding/domain/professional_plan_input_test.dart`

Expected: PASS without a `ClubRunCommitment` field in `ProfessionalPlanInput`; legacy `trainingDays` remains valid because it is derived by `scheduleFromInput`.

- [ ] **Step 2: Run static analysis and all Flutter tests**

Run: `cd apps/mobile && flutter analyze && flutter test`

Expected: `flutter analyze` reports no issues and every test passes.

- [ ] **Step 3: Launch the supported simulator for manual UI validation**

Run: `cd apps/mobile && flutter run -d "iPhone 17 Pro" --dart-define-from-file=config/dart_defines.env`

Expected: the app launches on the already-booted iOS simulator. Walk the onboarding schedule route and confirm Tuesday/Wednesday protected 6-mi club runs render as locked weekday chips and cards.

### Task 4: Commit only feature-owned files

**Files:**
- Add: `docs/superpowers/plans/2026-08-10-protected-club-runs-ui.md`
- Add/modify: source, ARB, generated localization, and test files from Tasks 1–3

- [ ] **Step 1: Inspect the working tree**

Run: `git status --short`

Expected: unrelated pre-existing untracked files remain unstaged.

- [ ] **Step 2: Stage only the feature files**

Run: `git add docs/superpowers/plans/2026-08-10-protected-club-runs-ui.md apps/mobile/lib/features/profile/domain/models/runner_profile.dart apps/mobile/lib/features/onboarding/presentation/onboarding_provider.dart apps/mobile/lib/features/onboarding/presentation/screens/schedule_screen.dart apps/mobile/lib/l10n/app_en.arb apps/mobile/lib/l10n/app_es.arb apps/mobile/lib/l10n/app_localizations*.dart apps/mobile/test/features/onboarding/presentation/onboarding_provider_test.dart apps/mobile/test/features/onboarding/presentation/schedule_screen_test.dart apps/mobile/test/features/profile/data/runner_profile_repository_test.dart`

Expected: only the protected-club-runs feature is staged.

- [ ] **Step 3: Commit the scoped implementation**

Run: `git commit -m "feat(onboarding): add protected club runs"`

Expected: one commit on `codex/protected-club-runs-ui` with no unrelated files.
