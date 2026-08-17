# Training-Intent Plan Generation Implementation Plan

> **For agentic workers:** Execute task-by-task with a focused test and a commit after every completed task.

**Goal:** Make newly generated 5K, 10K, half-marathon, and marathon plans reflect training intent, health, race structure, schedule constraints, and explainable planner decisions.

**Architecture:** Keep the deterministic generator as the source of truth. Add a single training-intent policy that feeds volume, quality, long-run, taper, and safety decisions; pass canonical reason keys through the generated-plan schema; localize those keys only in Flutter. Preserve backward compatibility for stored profiles and legacy plans.

**Tech Stack:** Deno/TypeScript Supabase Edge Function generator, Zod schemas, Flutter/Dart, Riverpod, ARB localization, existing Deno/Flutter test suites.

---

## Execution tasks

### Task 1: Re-arm the truth harness

Files: `supabase/functions/generate-plan/plan-characterization_test.ts`, new `plan-acceptance_test.ts`.

Restore explicit known-defect markers, add integrated assertions over `buildPlanFromBrief`, and make feasibility tests use current base volume rather than the aspirational curve.

Verification: generator-focused test suite and fixture dump.

### Task 2: Add the training-intent policy

Files: new `training-intent.ts`, `coaching-brief.ts`, `schema.ts`, sanitizer/tests.

Represent Steady/Standard/All-In as canonical policy data. Apply health and recovery gates, preserve requested versus applied tier, and use the policy for volume growth, quality count, long-run targets, ramp bounds, share advisories, and deload cadence.

Verification: tier × race × readiness × health/guardrail matrix.

### Task 3: Fix race structure, long-run bounds, and taper

Files: `long-run-plan.ts`, `session-params.ts`, `plan-builder.ts`, `coaching-brief.ts`, `plan-rules.ts`, related tests.

Replace fixed duration caps with race/tier targets and a 30-day ramp bound, remove duplicate terminal share clamps, keep brief ceilings consistent, place peaks in the pre-race window when feasible, apply race-specific taper lengths, hold taper frequency, and carry canonical taper copy.

Verification: all four races × all three tiers × representative volumes, including low-volume and no-history cases.

### Task 4: Honor schedule, clubs, and recovery timing

Files: `schema.ts`, `profile-sanitizer.ts`, `plan-builder.ts`, `plan-rules.ts`, `session-params.ts`, tests and fixtures.

Deliver selected running weekdays, allocate only on those days, reserve minimum useful distances, preserve protected clubs, derive recovery hours from time-of-day and same-day strength order, and attach exactly one canonical reason to every generated rest/reduced session.

Verification: selected-day, club, minimum-session, and recovery-spacing invariants across the fixture matrix.

### Task 5: Separate experience from readiness and restore workout variety

Files: `plan-builder.ts`, `plan-rules.ts`, `week-templates.ts`, `coaching-brief.ts`, tests.

Use history plus bounded self-reported experience for workout eligibility while readiness continues to control load. Add race-specific phase rotations and count work volume—not warm-up/cool-down shells—against quality budgets.

Verification: experience/readiness matrix and per-race phase/type distribution tests.

### Task 6: Implement the mobile preference preview and explanations

Files: onboarding preference/schedule/summary screens, plan metadata models/presenters, ARB files, generated localization output, tests.

Make the three choices concrete, show generator-derived peak-week/long-run/frequency previews, explain health downgrades and share advisories, remove the two misleading time questions while retaining schema compatibility, and display canonical change reasons in both locales.

Verification: `flutter gen-l10n`, targeted widget/model tests, English/Spanish checks, and preview-versus-generator consistency.

### Task 7: Full local verification

Run the complete Deno generator suite, localization generation, `flutter analyze`, and `flutter test`. Fix failures in separate commits. Do not deploy to Supabase.

## Commit policy

Each task above, and each corrective task discovered during verification, gets its own focused commit. No deployment, user-account mutation, or rewrite of existing saved plans is part of this execution.
