# First Plan Generation Error Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the observed first-plan 400 and post-repair 500 without changing training-plan design, targets, architecture, or UI/UX.

**Architecture:** Keep the existing generation pipeline intact. At the request boundary, accept only the legacy omission of `planFocus.summary` and derive it from the existing canonical category. At the existing AI repair-patch merge boundary, reject a patch that the final coaching-brief validator would reject; the existing repair loop will request a replacement internally, leaving all accepted sessions untouched.

**Tech Stack:** Supabase Edge Functions, TypeScript, Zod, Deno tests, existing OpenAI targeted repair loop.

---

## File structure

- `supabase/functions/generate-plan/schema.ts` — backward-compatible parsing for historical Strava `planFocus` data.
- `supabase/functions/generate-plan/schema_test.ts` — exact legacy-request regression test.
- `supabase/functions/generate-plan/plan-rules.ts` — shared session-level unsupported-target predicate and repair-patch admission check.
- `supabase/functions/generate-plan/plan-rules_test.ts` — prove an unsafe repair remains unapplied.
- `supabase/functions/generate-plan/repair-loop_test.ts` — prove the existing loop retries that rejected patch and accepts a compliant replacement.

No Flutter files, screen files, `candidate-builder.ts`, plan-selection logic, workout construction, or UI strings will change.

### Task 1: Accept the historical request shape without changing the plan input

**Files:**
- Modify: `supabase/functions/generate-plan/schema.ts:194-197`
- Test: `supabase/functions/generate-plan/schema_test.ts:162-173`

- [ ] **Step 1: Add the failing legacy-contract test**

```ts
Deno.test("GeneratePlanRequestSchema normalizes legacy category-only plan focus", () => {
  const parsed = GeneratePlanRequestSchema.parse({
    professionalPlanInput: {
      ...professionalPlanInputStrava,
      stravaCoachingProfile: {
        ...professionalPlanInputStrava.stravaCoachingProfile,
        planFocus: { category: "focus_threshold_and_endurance" },
      },
    },
  });

  assert.equal(
    parsed.professionalPlanInput?.stravaCoachingProfile?.planFocus?.summary,
    "focus_threshold_and_endurance",
  );
});
```

- [ ] **Step 2: Run the focused test and verify it fails because `summary` is required**

Run: `deno test --config=supabase/functions/generate-plan/deno.json supabase/functions/generate-plan/schema_test.ts`

Expected: the new test fails at `planFocus.summary` with a required-field validation error.

- [ ] **Step 3: Normalize only the missing historical field at the schema boundary**

```ts
const StravaPlanFocusSchema = z.object({
  category: z.string(),
  summary: z.string().optional(),
}).strict().transform((focus) => ({
  ...focus,
  summary: focus.summary ?? focus.category,
}));
```

This retains strict validation, leaves current clients unchanged, and supplies the only stable legacy fallback; `planFocus.summary` is not used to choose workouts or targets.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `deno test --config=supabase/functions/generate-plan/deno.json supabase/functions/generate-plan/schema_test.ts`

Expected: all schema tests pass, including the category-only legacy payload.

### Task 2: Refuse an invalid AI repair before it can cause a late 500

**Files:**
- Modify: `supabase/functions/generate-plan/plan-rules.ts:527-636, 4620-4651`
- Test: `supabase/functions/generate-plan/plan-rules_test.ts` beside the targeted repair patch merge tests around line 3362
- Test: `supabase/functions/generate-plan/repair-loop_test.ts` beside the retry/failure-reason test around line 317

- [ ] **Step 1: Add a failing merge regression test**

Create a requested `racePaceRun` patch whose `workoutTarget` is `type: "pace"` while the fixture `coachingBrief` has `ambitiousTarget.supported: false` and `evidenceTarget.supported: false`. Assert that `mergeTargetedSessionRepairPatches` leaves the original session intact and returns a rejection reason containing `unsupported ambitious target`.

- [ ] **Step 2: Run the focused merge test and verify it fails because the patch is currently accepted**

Run: `deno test --config=supabase/functions/generate-plan/deno.json --filter "unsafe race-pace repair" supabase/functions/generate-plan/plan-rules_test.ts`

Expected: the test fails because the invalid repair patch is accepted today.

- [ ] **Step 3: Extract the existing session-level unsupported-target predicate and use it in both places**

Refactor the condition currently inside `validateGeneratedPlanAgainstCoachingBrief` so it accepts one `GeneratedSession` plus `CoachingBrief` and returns either `null` or the existing unsupported-target reason. In `mergeTargetedSessionRepairPatches`, call that predicate immediately after `mergeSessionWithTargetedPatch` and the non-null workout-target check:

```ts
const unsupportedTargetReason = unsupportedTargetReasonForSession(
  mergedSession,
  coachingBrief,
);
if (unsupportedTargetReason != null) {
  addRejection(patch.sessionId, unsupportedTargetReason);
  continue;
}
```

The final validator uses the same predicate. This does not rewrite a workout, pace, target, or note. It rejects only an invalid repair patch, retaining the original valid session.

- [ ] **Step 4: Add the existing-loop retry regression**

In `repair-loop_test.ts`, use a fake repair function that returns the unsafe patch on its first call and a compliant allowed-type patch on its second call. Assert all of the following:

```ts
assert.equal(result.ok, true);
assert.equal(calls.length, 2);
assert.ok(
  calls[1].priorFailureReasons.repair?.includes("unsupported ambitious target"),
);
assert.equal(repaired?.coachNote, "Compliant replacement note.");
```

This confirms the already-existing retry behavior is used; no user-visible retry or fallback is added.

- [ ] **Step 5: Run the focused repair tests and verify they pass**

Run: `deno test --config=supabase/functions/generate-plan/deno.json supabase/functions/generate-plan/plan-rules_test.ts supabase/functions/generate-plan/repair-loop_test.ts`

Expected: all targeted repair tests pass, including invalid repair rejection and automatic replacement.

### Task 3: Verify, deploy, and repeat the real fresh-account QA only after approval

**Files:**
- Modify: only the five server/test files above

- [ ] **Step 1: Run server verification**

Run: `deno test --config=supabase/functions/generate-plan/deno.json supabase/functions/generate-plan`

Expected: all server tests pass.

- [ ] **Step 2: Check formatting and diff scope**

Run: `deno fmt supabase/functions/generate-plan/schema.ts supabase/functions/generate-plan/schema_test.ts supabase/functions/generate-plan/plan-rules.ts supabase/functions/generate-plan/plan-rules_test.ts supabase/functions/generate-plan/repair-loop_test.ts && git diff --check`

Expected: no formatting or whitespace errors; no Flutter/UI or candidate-builder files in the diff.

- [ ] **Step 3: Deploy only `generate-plan`**

Run: `supabase functions deploy generate-plan --project-ref hedwyrmfeaqcqqwbexzf`

Expected: successful function deployment.

- [ ] **Step 4: Repeat the approved real QA flow on the 4 GB Android emulator**

Delete the QA account, sign in with the same Google account, reconnect the same Strava account, complete the same onboarding answers, and press `Build My Plan` once. Do not tap `Try Again` or use the starter-plan fallback.

Expected: the first request reaches `Your plan is ready`; server logs show a single 200 response for that attempt.

- [ ] **Step 5: Commit only the approved server and test files**

```bash
git add \
  supabase/functions/generate-plan/schema.ts \
  supabase/functions/generate-plan/schema_test.ts \
  supabase/functions/generate-plan/plan-rules.ts \
  supabase/functions/generate-plan/plan-rules_test.ts \
  supabase/functions/generate-plan/repair-loop_test.ts
git commit -m "fix(plan): reject invalid repair patches"
```

Expected: one focused commit. Pre-existing untracked files remain untouched.

## Self-review

- Spec coverage: the legacy 400 is handled by Task 1; the reproduced post-repair 500 is handled by Task 2; real first-attempt QA and commit are Task 3.
- Scope: the plan excludes all Flutter, UI/UX, architecture, cache, candidate-builder, and plan-construction changes.
- Consistency: the repair merge and final validator share one session predicate, so no second interpretation of valid training-plan content is introduced.
