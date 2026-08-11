# Remove Retired Schedule Constraint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the retired day-avoidance schedule field from every app model, UI, persistence format, plan payload, and test.

**Architecture:** The selected running-day set is the sole weekly-day input. Delete the retired field rather than retaining migrations, JSON compatibility, or hidden state. All profile and plan serializers stop emitting it; parsers no longer require or inspect it.

**Tech Stack:** Flutter/Dart, Riverpod, Material 3, Flutter localization, widget/unit tests.

---

### Task 1: Delete the field from the canonical profile contract

**Files:**
- Modify: `apps/mobile/lib/features/profile/domain/models/runner_profile.dart`
- Test: `apps/mobile/test/features/profile/data/runner_profile_repository_test.dart`

- [ ] **Step 1: Write failing persistence expectations**

Replace every schedule fixture with a schedule that has selected running days only, then assert serialized profile and draft maps contain only the current schedule fields.

- [ ] **Step 2: Run the focused persistence test**

Run: `cd apps/mobile && flutter test test/features/profile/data/runner_profile_repository_test.dart`

Expected: FAIL because serializers still emit the retired key.

- [ ] **Step 3: Remove the canonical members and serializer paths**

Delete the constructor parameter, field, key getter, profile-to-draft copy, input parsing parameter, and both JSON entries. The resulting schedule serialization must contain only:

```dart
{
  'trainingDays': value.trainingDays,
  'longRunDay': value.longRunDayKey,
  'weekdayTime': value.weekdayTimeKey,
  'weekendTime': value.weekendTimeKey,
  'runningDays': value.runningDayKeys,
  'preferredTimeOfDay': value.preferredTimeOfDayKey,
}
```

- [ ] **Step 4: Run the focused persistence test**

Run: `cd apps/mobile && flutter test test/features/profile/data/runner_profile_repository_test.dart`

Expected: PASS.

### Task 2: Simplify the onboarding schedule write path

**Files:**
- Modify: `apps/mobile/lib/features/onboarding/presentation/onboarding_provider.dart`
- Modify: `apps/mobile/lib/features/onboarding/presentation/screens/schedule_screen.dart`
- Modify: `apps/mobile/test/features/onboarding/presentation/onboarding_provider_test.dart`
- Modify: `apps/mobile/test/features/onboarding/presentation/schedule_screen_test.dart`
- Modify: `apps/mobile/test/helpers/runner_profile_fixtures.dart`

- [ ] **Step 1: Write failing widget/provider expectations**

Delete retired-field arguments from test notifier overrides and change the schedule save assertion to ensure the selected days and club commitments are submitted without any obsolete schedule argument.

- [ ] **Step 2: Run the focused onboarding tests**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/onboarding_provider_test.dart test/features/onboarding/presentation/schedule_screen_test.dart`

Expected: FAIL while the obsolete parameter remains required or forwarded.

- [ ] **Step 3: Delete hidden migration and provider state**

Delete the saved retired-day set, the fallback ordering based on it, and the provider method parameter. Saving the screen must call:

```dart
setSchedule(
  trainingDays: selectedRunningDayKeys.length.toString(),
  runningDays: selectedRunningDayKeys.toList(growable: false),
  longRunDay: _longRunDay!,
  weekdayTime: _weekdayTime!,
  weekendTime: _weekendTime!,
  clubRuns: List.unmodifiable(_clubRuns),
)
```

- [ ] **Step 4: Run focused onboarding tests**

Run: `cd apps/mobile && flutter test test/features/onboarding/presentation/onboarding_provider_test.dart test/features/onboarding/presentation/schedule_screen_test.dart`

Expected: PASS.

### Task 3: Remove the retired field from plan input

**Files:**
- Modify: `apps/mobile/lib/features/onboarding/domain/models/professional_plan_input.dart`
- Test: `apps/mobile/test/features/onboarding/domain/professional_plan_input_test.dart`
- Test: `apps/mobile/test/features/onboarding/presentation/plan_generation_provider_test.dart`

- [ ] **Step 1: Write failing plan-payload expectations**

Change payload tests so schedule JSON contains only current schedule fields.

- [ ] **Step 2: Run focused plan-input tests**

Run: `cd apps/mobile && flutter test test/features/onboarding/domain/professional_plan_input_test.dart test/features/onboarding/presentation/plan_generation_provider_test.dart`

Expected: FAIL because the plan serializer still includes the key.

- [ ] **Step 3: Delete parser, copy, and JSON support**

Remove the optional canonical-set parse, the constructor assignment, the serialization entry, and any now-unused helper/import. Keep the other schedule fields unchanged.

- [ ] **Step 4: Run focused plan-input tests**

Run: `cd apps/mobile && flutter test test/features/onboarding/domain/professional_plan_input_test.dart test/features/onboarding/presentation/plan_generation_provider_test.dart`

Expected: PASS.

### Task 4: Remove the field from New Goal and schedule review UI

**Files:**
- Modify: `apps/mobile/lib/features/settings/domain/new_goal_models.dart`
- Modify: `apps/mobile/lib/features/settings/presentation/screens/new_goal_schedule_screen.dart`
- Modify: `apps/mobile/lib/features/settings/presentation/screens/new_goal_review_screen.dart`
- Modify: `apps/mobile/lib/features/settings/presentation/screens/settings_goal_review_screen.dart`
- Modify: `apps/mobile/lib/features/settings/domain/change_schedule_models.dart`
- Test: `apps/mobile/test/features/settings/new_goal_models_test.dart`
- Test: `apps/mobile/test/features/settings/new_goal_provider_test.dart`
- Test: `apps/mobile/test/core/router/app_router_test.dart`

- [ ] **Step 1: Write failing settings tests**

Remove the retired-field constructor and JSON requirements from New Goal fixtures. Assert new-goal schedule JSON does not emit the key.

- [ ] **Step 2: Run focused settings tests**

Run: `cd apps/mobile && flutter test test/features/settings/new_goal_models_test.dart test/features/settings/new_goal_provider_test.dart test/core/router/app_router_test.dart`

Expected: FAIL because the New Goal contract still requires the field.

- [ ] **Step 3: Delete the form, review, and inference paths**

Remove the retired-day selection section from the New Goal form and review cards. Make change-schedule inference use `profile.schedule.runningDays` before falling back to plan days, so it relies on the current schedule source of truth.

- [ ] **Step 4: Run focused settings tests**

Run: `cd apps/mobile && flutter test test/features/settings/new_goal_models_test.dart test/features/settings/new_goal_provider_test.dart test/core/router/app_router_test.dart`

Expected: PASS.

### Task 5: Remove the retired scheduling policy from Supabase functions

**Files:**
- Modify: `supabase/functions/generate-plan/schema.ts`
- Modify: `supabase/functions/generate-plan/openai.ts`
- Modify: `supabase/functions/generate-plan/plan-rules.ts`
- Modify: `supabase/functions/new-goal/handler.ts`
- Test: `supabase/functions/generate-plan/schema_test.ts`
- Test: `supabase/functions/generate-plan/openai_test.ts`
- Test: `supabase/functions/generate-plan/plan-rules_test.ts`
- Test: `supabase/functions/new-goal/handler_test.ts`

- [ ] **Step 1: Write failing schema and rule expectations**

Remove the retired schedule key from valid generate-plan and new-goal request fixtures. Replace rule tests that assert avoidance/rest behavior with tests asserting scheduling is driven by selected running days, long-run preference, duration, strength preferences, and recovery rules only.

- [ ] **Step 2: Run focused Supabase tests**

Run: `deno test --allow-all supabase/functions/generate-plan/schema_test.ts supabase/functions/generate-plan/openai_test.ts supabase/functions/new-goal/handler_test.ts`

Expected: FAIL while schemas or safe-field output retain the retired key.

- [ ] **Step 3: Delete schema, LLM, and planning-rule paths**

Remove the schedule-schema property and OpenAI safe-field entry. Delete the hard-day set builder, rest-preference transforms, hard-day validation, and every helper parameter that exists solely to carry the retired set. Preserve strength-day scheduling and all non-retired recovery safeguards.

- [ ] **Step 4: Run the generation test suite**

Run: `deno test --allow-all supabase/functions/generate-plan`

Expected: PASS with no retired field in schema, prompts, or rule behavior.

### Task 6: Remove copy, generated localization, and obsolete documentation

**Files:**
- Modify: `apps/mobile/lib/l10n/app_en.arb`
- Modify: `apps/mobile/lib/l10n/app_es.arb`
- Regenerate: `apps/mobile/lib/l10n/app_localizations*.dart`
- Modify: `docs/data-models.md`
- Modify: `docs/strava-professional-plan/implementation-plan.md`
- Modify: `docs/strava-professional-plan/decision-log.md`
- Modify: `docs/superpowers/plans/2026-08-10-protected-club-runs-ui.md`

- [ ] **Step 1: Delete the retired label and stale documentation statements**

Remove the two localization entries and every data-model/documentation claim that presents the retired schedule constraint as supported behavior.

- [ ] **Step 2: Regenerate localizations and scan**

Run a repository scan for retired schedule-constraint references after generation.

Expected: generated localization compiles and the scan returns no app-code/test/data-model references.

### Task 7: Final verification and commit

**Files:** all files above

- [ ] **Step 1: Format and analyze**

Run: `cd apps/mobile && dart format lib test && flutter analyze`

Expected: `No issues found!`.

- [ ] **Step 2: Run all tests**

Run: `cd apps/mobile && flutter test`

Expected: all tests pass.

- [ ] **Step 3: Commit the focused removal**

```bash
git add apps/mobile docs
git commit -m "refactor(schedule): remove retired day constraints"
```
