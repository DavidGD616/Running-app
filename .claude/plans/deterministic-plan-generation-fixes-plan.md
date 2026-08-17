# Plan: Fix Deterministic Plan Generation + Add Per-Week Phase Chip

**Generated**: 2026-08-13
**Estimated Complexity**: High (generator), Low (UI)

## Overview

QA of the deterministic generator (`supabase/functions/generate-plan/`) reproduced five
defects that make generated plans physiologically wrong, plus one UI gap.

Reproduced output — marathon, 18 weeks, 5 training days, 50 km/wk runner:

```
volumeCurve: 53.7 57.7 62.0 46.5 | 49.9 53.6 57.6 46.5 | 49.9 53.6 57.6 46.5 |
             49.9 53.6 57.6 | 52.7 43.4 34.1

wk  3 base      62.0 km   long 16.5 km    <- peak volume happens in week 3 of 18
wk 15 peak      57.5 km   long 16.5 km    <- "peak" week is LOWER than week 3
wk 18 race wk   34.0 km   Sat easy 7.5 km the day before the marathon
```

Defects, in dependency order:

| # | Defect | Location | Severity |
|---|---|---|---|
| 1 | Volume curve loses 6.8% per mesocycle → zero net progression weeks 4-15 | `coaching-brief.ts:1281-1319` | P0 |
| 2 | Long run is a pure % of weekly volume, so it freezes too; `longRunCeilingKm` (34) is unreachable at any legal volume; `longRunShareMax` is dead code | `plan-builder.ts:1080-1093`, `session-params.ts:427-457` | P0 |
| 3 | Quality sessions silently downgrade to easy runs below ~31 km/wk; `maxQualitySessions: 2` unreachable below 112 km/wk | `session-params.ts:466-482` | P1 |
| 4 | Run-days is a no-op above each readiness tier's fixed count (5-day request → 4-day template); filler run placed blindly adjacent to the long run | `week-templates.ts:304-330`, `plan-builder.ts:500-511` | P1 |
| 5 | Race week keeps a long run + a full-length easy run on race eve; `developing` runners get zero long runs in the final 3 weeks | `plan-builder.ts`, `plan-rules.ts:1117-1140` | P2 |
| 6 | Full Plan screen shows Current/Completed/Upcoming but never the training phase | `full_plan_screen.dart:325-336` | Feature |

**Approach**: land a characterization harness first so every later sprint has a
measurable before/after, then fix the generator bottom-up (volume → long run →
quality → templates → taper), then ship the UI chip independently.

**Non-goals**
- No migration/backfill of existing plans — confirmed there are no users yet.
- No changes to the adaptation engine (`adapt-plan`), Strava evidence extraction,
  or pace-zone derivation (`fitness-model.ts`).
- No new race distances or plan lengths.

## Prerequisites

- Deno 2.7+ (present) — generator tests run with `deno test`
- Flutter SDK ^3.11.1 (present) — run `flutter analyze` / `flutter test` from `apps/mobile/`
- Maestro CLI (present at `/opt/homebrew/bin/maestro`, needs `JAVA_HOME` from Android Studio JBR)
- A Supabase test account for end-to-end maestro verification of Sprint 6

---

## Sprint 0: Characterization harness

**Goal**: Lock current generator output into a checked-in test so every later sprint
produces a visible, reviewable diff instead of an opinion.

**Demo/Validation**:
- `deno test supabase/functions/generate-plan/` passes
- A single command prints the week-by-week table for any race/volume/run-day combination

### Task 0.1: Add a plan-shape reporting helper
- **Location**: `supabase/functions/generate-plan/plan-report.ts` (new)
- **Description**: Pure function `summarizePlan(draft)` returning, per week:
  `weekNumber`, `phase`, `runCount`, `totalKm`, `longRunKm`, `longRunShare`,
  `qualityKm`, `qualitySessionCount`, `sessionTypes[]`. Plus plan-level rollups:
  `peakWeeklyKm`, `peakWeekNumber`, `peakLongRunKm`, `peakLongRunWeekNumber`.
  No I/O, no locale-dependent strings.
- **Dependencies**: none
- **Acceptance Criteria**:
  - Accepts a `DeterministicPlanDraft` and returns a plain serializable object
  - Rest days excluded from `runCount` and `totalKm`
  - `qualityKm` uses the existing `isQualitySessionType` predicate
- **Validation**: `plan-report_test.ts` asserts the summary of a hand-built 2-week draft

### Task 0.2: Add scenario fixtures
- **Location**: `supabase/functions/generate-plan/test-fixtures/scenarios.ts` (new)
- **Description**: Export a frozen array of profile fixtures covering the matrix:
  marathon 18wk (50/35/20 km per week), half 14wk, 10K 10wk, 5K 8wk — each with
  Strava-style `stravaCoachingProfile.currentBase` evidence, `schedule.trainingDays`
  of 3/4/5, and a Sunday race date. Fixed plan start `2026-08-17` (a Monday).
- **Dependencies**: none
- **Acceptance Criteria**:
  - Every fixture produces a valid `CoachingBrief` with no thrown errors
  - Fixtures are `Object.freeze`d and contain no display copy
- **Validation**: a smoke test iterating fixtures through `buildCoachingBrief` + `buildPlanFromBrief`

### Task 0.3: Add characterization snapshot test
- **Location**: `supabase/functions/generate-plan/plan-characterization_test.ts` (new)
- **Description**: For each fixture, build the plan, run `summarizePlan`, and assert
  against an inline expected table. Snapshot the *current broken* values first, with a
  header comment marking which rows are known-wrong and which sprint corrects them.
- **Dependencies**: 0.1, 0.2
- **Acceptance Criteria**:
  - Test passes against today's `main` behavior
  - Each known-wrong expectation carries a `// FIXME(sprint-N)` marker
- **Validation**: `deno test supabase/functions/generate-plan/plan-characterization_test.ts`

### Task 0.4: Add a CLI dump script
- **Location**: `supabase/functions/generate-plan/tools/dump-plan.ts` (new)
- **Description**: `deno run --allow-read tools/dump-plan.ts --race=marathon --weeks=18 --days=5 --volume=50`
  prints the week table. Reuses `summarizePlan`; no new logic.
- **Dependencies**: 0.1
- **Acceptance Criteria**: Runs without network or env access; output is plain text
- **Validation**: manual run for marathon and 5K

---

## Sprint 1: Volume progression (P0)

**Goal**: Weekly volume progresses across mesocycles. Peak volume lands in the last
loading block, not week 3.

**Demo/Validation**:
- `dump-plan.ts` for the marathon fixture shows a rising sawtooth
- `peakWeekNumber` falls inside the final pre-taper mesocycle
- Characterization test updated; volume rows lose their `FIXME(sprint-1)` markers

### Task 1.1: Fix the deload anchor and post-deload resumption
- **Location**: `supabase/functions/generate-plan/coaching-brief.ts:1252-1322` (`volumeCurveFor`)
- **Description**: Today `targetVolumeKm = priorPeakKm * 0.75` on deload weeks, while
  `priorPeakKm` only ever ratchets up (`Math.max`). Because `0.75 * 1.075³ = 0.9317 < 1`,
  each cycle peaks 6.8% below the last and `priorPeakKm` freezes at the week-3 value.
  Replace with an explicit cycle model:
  - track `cyclePeakKm` = highest loading week of the *current* mesocycle
  - deload week target = `cyclePeakKm * deloadFactor` (0.75, unchanged)
  - the first loading week *after* a deload resumes from `cyclePeakKm * rampFactor`,
    not from the deload week's value
  - keep the ACWR bound and `maxWeeklyVolumeKm` clamp exactly as-is
- **Dependencies**: Sprint 0
- **Acceptance Criteria**:
  - For any plan ≥ 8 weeks with `readinessLevel != underprepared`, each mesocycle's
    peak strictly exceeds the previous mesocycle's peak until the taper
  - Marathon 50 km/wk fixture reaches within 5% of `maxWeeklyVolumeKm` (72.5) before taper
  - Deload weeks remain 20-25% below their own cycle peak
  - No week exceeds trailing-4-week mean × 1.3
- **Validation**: extend `weekly-volume-ramp_test.ts`

### Task 1.2: Add cross-mesocycle progression invariants
- **Location**: `supabase/functions/generate-plan/weekly-volume-ramp_test.ts`
- **Description**: The existing suite only asserts `week2 > week1` (lines ~401, ~477),
  which is why this defect shipped. Add:
  - `peakWeekNumber` ≥ 60% of pre-taper week count
  - monotonically non-decreasing mesocycle peaks
  - ACWR ≤ 1.3 holds for every week (regression guard on 1.1)
  - deload weeks are 20-25% below their cycle peak
- **Dependencies**: 1.1
- **Acceptance Criteria**: All four invariants asserted across the full fixture matrix
- **Validation**: `deno test`

### Task 1.3: Verify the double ACWR clamp is still needed
- **Location**: `supabase/functions/generate-plan/plan-builder.ts:1105-1126` (`acwrBoundedVolumeTargets`)
- **Description**: The builder re-applies an ACWR bound on top of the brief's already
  ACWR-bounded curve. With 1.1 in place, confirm whether this second pass now clips
  legitimate progression. If it does, reduce it to a pure assertion (throw on violation)
  rather than a silent re-clamp, so the brief stays the single owner of the curve.
- **Dependencies**: 1.1
- **Acceptance Criteria**:
  - Either documented as a necessary guard with a test showing a case it catches,
    or downgraded to an assertion
  - No fixture's weekly target changes as a side effect of this task alone
- **Validation**: characterization diff is empty for this task

### Task 1.4: Raise the total growth ceiling for long plans
- **Location**: `supabase/functions/generate-plan/coaching-brief.ts:1224-1250` (`maxWeeklyVolumeFor`)
- **Description**: `growthFactor` is `1 + min(0.45, planLengthWeeks * 0.05)`, so an 18-week
  plan caps total growth at ×1.45 of current volume. A 20 km/wk marathoner is therefore
  capped at 29 km/wk — a race-appropriate long run cannot fit inside the week, and
  `coaching_brief_weekly_volume_above_max` (`plan-rules.ts:4056`) hard-fails any attempt to
  exceed it. ACWR ≤1.3 already governs the week-to-week *rate*, making this total cap a
  redundant second brake. Raise it to `1 + min(1.0, planLengthWeeks * 0.06)` (≈×2.0 at
  16-18 weeks), keeping the absolute `baseline.maxVolume` cap and the tighter
  `underprepared` branch untouched.
- **Dependencies**: 1.1
- **Acceptance Criteria**:
  - 20 km/wk marathoner reaches ~40 km/wk peak; 50 km/wk reaches its `baseline.maxVolume`-bounded ceiling
  - `underprepared` growth stays at its existing conservative factor
  - Absolute per-race `maxVolume` caps (5K 42 / 10K 58 / half 76 / marathon 96) still bind
  - No week violates ACWR ≤1.3 — the rate guard is doing the safety work now
  - Short plans (≤6 weeks) are unaffected
- **Validation**: `coaching-brief_test.ts` growth table across plan lengths 4/8/12/18 weeks
  and readiness tiers; characterization diff

---

## Sprint 2: Long-run progression + duration cap (P0)

**Goal**: The long run has its own progression ladder, reaches a race-appropriate
distance, and is bounded by `min(distance cap, duration cap, weekly share)`.

**Demo/Validation**:
- Marathon 50 km/wk fixture peaks at a 30-32 km long run inside a ≤3h duration bound
- A deliberately slow-pace fixture peaks lower in km but still ≤3h
- Long run is the longest run of its week in every fixture and every week

### Task 2.1: Add race-distance long-run targets and duration caps
- **Location**: `supabase/functions/generate-plan/long-run-plan.ts` (new)
- **Description**: Export `LONG_RUN_TARGETS: Record<StandardRaceType, {targetKm, maxMinutes}>`:
  marathon `{32, 180}`, half `{20, 150}`, 10K `{15, 105}`, 5K `{11, 90}`.
  Export `longRunCeilingForWeek({raceType, weeklyTargetKm, phase, longRunShareMax, paceSecPerKm, evidenceCeilingKm})`
  returning `min(distanceCeiling, durationCeiling, shareCeiling, evidenceCeiling)` where
  `durationCeiling = maxMinutes * 60 / paceSecPerKm` using the runner's `longRun` pace zone.
- **Dependencies**: Sprint 1
- **Acceptance Criteria**:
  - A 5:00/km runner and a 7:30/km runner get different km ceilings for the same race
  - The duration cap binds for the slow runner; the distance cap binds for the fast one
  - Returns a value in 0.5 km increments
- **Validation**: `long-run-plan_test.ts` covering both binding directions and each race

### Task 2.2: Build the per-week long-run ladder
- **Location**: `supabase/functions/generate-plan/long-run-plan.ts`
- **Description**: Export `longRunCurveFor({raceType, planLengthWeeks, recentLongRunKm, volumeCurve, phaseForWeek, ceilingForWeek})`
  producing one target per week: ramp from `recentLongRunKm` toward the ceiling in
  ≤2 km (or ≤10%, whichever smaller) steps, step back to ~70% on deload weeks, hold the
  peak for 1-2 weeks in specific/peak, then follow the taper reduction. The result is the
  single source of truth for long-run distance.
- **Dependencies**: 2.1
- **Acceptance Criteria**:
  - Week-over-week increase never exceeds the smaller of 2 km or 10%
  - Peak long run occurs 2-4 weeks before race week
  - Marathon fixture reaches ≥ 28 km; half reaches ≥ 17 km
  - Curve is non-decreasing across cycle peaks until the taper
- **Validation**: `long-run-plan_test.ts` + characterization diff

### Task 2.3: Wire the ladder into the builder and retire dead caps
- **Location**: `supabase/functions/generate-plan/plan-builder.ts:1080-1093`,
  `session-params.ts:427-457`
- **Description**: Replace `plannedLongRunDistanceKm`'s hardcoded 0.27/0.29/0.20 shares
  with a lookup into the week's ladder value. In `distanceForDefinition`, keep
  `longRunShareMax` as the genuine upper bound (marathon 0.35 / others 0.30) instead of
  it being shadowed by the hardcoded 0.29 — this is what lets a 45 km/wk runner reach a
  16 km long run rather than 13 km. Delete or repair `longRunCeilingFor` in
  `coaching-brief.ts:1427-1469` now that `long-run-plan.ts` owns the ceiling.
- **Dependencies**: 2.2
- **Acceptance Criteria**:
  - No hardcoded long-run share constants remain in `plan-builder.ts` or `session-params.ts`
  - `longRunShareMax` demonstrably affects output (test proves marathon 0.35 differs from 0.30)
  - `shortLongRun` (taper) still resolves through the ladder, not a separate constant
- **Validation**: characterization diff; `plan-builder_test.ts`; `session-params_test.ts`

### Task 2.4: Assert the long run is the longest run of its week
- **Location**: `supabase/functions/generate-plan/plan-rules.ts` (`validateGeneratedSchedule`)
- **Description**: Add a schedule violation `long_run_not_longest_in_week` when a
  non-`longRun` session in the same week exceeds the `longRun` distance. Protected club
  anchors are exempt (they are user commitments). This currently fires in the half/10K/5K
  fixtures and is the cleanest single guard against regressions from allocation changes.
- **Dependencies**: 2.3
- **Acceptance Criteria**:
  - Violation is detected and blocks plan persistence via the existing invariant path
  - All fixtures pass after 2.3
- **Validation**: `plan-rules_test.ts` — one passing plan, one crafted violating plan

### Task 2.5: Make run history bind the ramp, not the target
- **Location**: `supabase/functions/generate-plan/coaching-brief.ts:1427-1469` (`longRunCeilingFor`),
  `long-run-plan.ts`, `plan-rules.ts:4083-4097`
- **Description**: `verifiedHistoryCap = historicLongRunCeilingKm * 1.1` is applied as a hard
  ceiling, and `coaching_brief_long_run_above_ceiling` fails generation above it. A runner
  whose Strava history maxes at 14 km is capped at 15.4 km for a marathon, so the Sprint 2
  ladder could never reach its target — structurally preventing anyone from training up to
  a new distance. Change the semantics:
  - `recentLongRunKm` / `historicLongRunCeilingKm` set the ladder's **starting rung**
  - the ×1.1 factor becomes the **per-step ramp bound**, not a terminal cap
  - `coachingBrief.longRunCeilingKm` is set from `long-run-plan.ts`'s race-appropriate
    ceiling so the existing validator stays truthful rather than being weakened
  This must land in the same commit as 2.3 — splitting them leaves generation hard-failing.
- **Dependencies**: 2.3
- **Acceptance Criteria**:
  - A marathon fixture with `historicLongRunCeilingKm: 14` still reaches the race target,
    arriving later in the plan than a fixture starting from 22 km
  - Week-over-week long-run growth never exceeds the Task 2.2 step bound
  - `coaching_brief_long_run_above_ceiling` still fires when a long run genuinely exceeds
    the (now race-appropriate) brief ceiling
  - No fixture triggers a generation failure
- **Validation**: `coaching-brief_test.ts`; `long-run-plan_test.ts`; `plan-rules_test.ts`;
  full fixture matrix through `buildPrimaryCandidatePlan` asserting no `Response` (failure) return

---

## Sprint 3: Quality-session floor (P1)

**Goal**: 5K/10K/half plans below 31 km/wk contain real workouts. A second weekly
quality session becomes reachable at realistic volumes.

**Demo/Validation**:
- `dump-plan.ts` for the 5K 18 km/wk and half 30 km/wk fixtures shows non-zero `qualityKm`
- `qualitySessionCount` reaches 2 for a 4-5 day fixture at ~45 km/wk

### Task 3.1: Scale warm-up/cool-down with session size
- **Location**: `supabase/functions/generate-plan/session-params.ts:134-138, 384-425`
- **Description**: `WARM_UP_MINUTES = 15` / `COOL_DOWN_MINUTES = 10` are fixed, so a
  25-minute shell (~4.0-4.5 km) is charged against a 16%-of-weekly allocation. Replace
  with a small step function driven by the allocated distance — e.g. ≤6 km → 10/5 min,
  ≤10 km → 12/8, else 15/10. Keep both values non-null for quality sessions so the
  existing `hasQualityStructure` duration path is unchanged.
- **Dependencies**: Sprint 2
- **Acceptance Criteria**:
  - `minimumQualityDistanceKm` at 20 km/wk drops below the 16% allocation
  - Duration arithmetic in `durationForSession` still returns `≥ warmCool + 1` minutes
  - No quality session ends up with zero work volume
- **Validation**: `session-params_test.ts` table test across 15-60 km/wk

### Task 3.2: Charge only the work portion against the quality budget
- **Location**: `supabase/functions/generate-plan/session-params.ts:466-476, 299-306`
- **Description**: `qualityVolumeKmForSession` returns the whole session distance,
  including its easy warm-up and cool-down, so the 80/20 cap is measured against the wrong
  quantity. Return `max(0, distanceKm - warmCoolKm)` instead, and mirror that in
  `remainingQualityBudgetKm`. This is what makes `maxQualitySessions: 2` reachable at
  normal volumes rather than needing 112 km/wk.
- **Dependencies**: 3.1
- **Acceptance Criteria**:
  - Easy-volume share still computes ≥ `easyVolumeShareMin` when warm-up/cool-down is
    correctly counted as easy volume
  - A 45 km/wk 5-day plan fits two quality sessions
  - `MAX_QUALITY_VOLUME_SHARE` (0.2) is still enforced against work volume
- **Validation**: `session-params_test.ts`; add an 80/20 assertion to `plan-rules_test.ts`

### Task 3.3: Guard against workout-free plans
- **Location**: `supabase/functions/generate-plan/plan-rules.ts`
- **Description**: Add validation `plan_has_no_quality_sessions` — for plans ≥ 6 weeks
  where `intensityPolicy.maxQualitySessions ≥ 1` and readiness is not `underprepared`,
  at least the build/specific/peak phases must contain quality sessions. This is the
  guard that would have caught the 5K-with-zero-intervals case at generation time.
- **Dependencies**: 3.2
- **Acceptance Criteria**:
  - Fires on a crafted pre-fix 5K plan; passes on all post-fix fixtures
  - Does not fire for `underprepared` / `safeBuild` plans, which are intentionally easy-only
- **Validation**: `plan-rules_test.ts`

---

## Sprint 4: Template selection + session placement (P1)

**Goal**: Requested training days are honored. Filler runs are placed with recovery
spacing rather than adjacent to the long run.

**Demo/Validation**:
- `selectWeekTemplate({readinessLevel: 'prepared', runDays: 5})` returns `matchedRunDays: 5`
- Marathon 5-day fixture no longer schedules a full easy run the day before the long run

### Task 4.1: Match run-days before readiness
- **Location**: `supabase/functions/generate-plan/week-templates.ts:285-335`
- **Description**: Today the loop returns on the first readiness tier with any candidate,
  and each tier holds exactly one run-day count (underprepared 2, developing 3, prepared 4,
  raceReady 5) — so `runDays` above the tier's count is silently ignored and
  `readinessFallbackOrder` can only walk downward. Invert the precedence: collect
  candidates across the whole fallback chain, sort by `|runDays - requested|` first, then
  by readiness-chain position, then by lower `runDays` as the deterministic tie-break.
  Keep the `fallback` reporting fields accurate.
- **Dependencies**: Sprint 3
- **Acceptance Criteria**:
  - `prepared` + 5 run days → 5-day template, `fallback.runDays == false`,
    `fallback.readiness == true`
  - `underprepared` + 5 run days still resolves conservatively (documented and tested)
  - Selection remains pure and deterministic
- **Validation**: `week-templates_test.ts` — full readiness × runDays 2-6 matrix

### Task 4.2: Place filler runs with recovery spacing
- **Location**: `supabase/functions/generate-plan/plan-builder.ts:500-511` (`selectRegularSlots`)
- **Description**: When the template has fewer slots than `targetRegularRunDays`, the
  `freeDays` loop appends easy runs on the first free calendar day, which lands Saturday
  next to the Sunday long run. Sort `freeDays` by distance from the nearest already-claimed
  stress day (descending) before filling.
- **Dependencies**: 4.1
- **Acceptance Criteria**:
  - No filler easy run is placed on the calendar day immediately before the long run
    while a more distant free day exists
  - Placement stays deterministic for identical inputs
- **Validation**: `plan-builder_test.ts`; characterization diff

### Task 4.3: Reconcile `maxQualitySessions` with template authoring
- **Location**: `supabase/functions/generate-plan/week-templates.ts:124-189`
- **Description**: Every template authors exactly one `QUALITY` slot, so
  `maxQualitySessions: 2` can never be honored regardless of Sprint 3. Add a second
  quality slot to the 5-day and 6-day build/specific/peak templates, spaced ≥2 days from
  the first and ≥2 days from the long run.
- **Dependencies**: 4.1, 3.2
- **Acceptance Criteria**:
  - 5-day specific-phase template contains two quality slots with correct spacing
  - `maxQualitySessions: 1` policies still produce exactly one (the second downgrades)
  - Base-phase templates remain quality-free
- **Validation**: `week-templates_test.ts`; `plan-rules_test.ts` stress-day spacing assertions

---

## Sprint 5: Taper and race week (P2)

**Goal**: Race week looks like a race week. Every runner keeps a reduced long run
through the taper.

**Demo/Validation**:
- Marathon fixture race week ≈ 25-30% of peak volume, no long run, race-eve ≤ 4 km
- A `developing` marathon fixture has a long run in each of the final 3 weeks

### Task 5.1: Restore the taper long run for beginner-tier runners
- **Location**: `supabase/functions/generate-plan/plan-rules.ts:1117-1140` (`taperRacePhasePolicy`)
- **Description**: `longRun` is only added for intermediate/experienced, so a `developing`
  runner (mapped to `experience_beginner` by `experienceForReadiness`) gets zero long runs
  in the last 3 weeks before a marathon. Allow `longRun` for all experience tiers in taper;
  the ladder from Sprint 2 already limits it to the taper share.
- **Dependencies**: Sprint 2
- **Acceptance Criteria**:
  - `developing` marathon fixture has a long run in taper weeks 1 and 2
  - Race week still has none (see 5.2)
  - `maxStressDays: 1` in taper is unchanged
- **Validation**: `plan-rules_test.ts`; characterization diff

### Task 5.2: Define an explicit race-week shape
- **Location**: `supabase/functions/generate-plan/plan-builder.ts` (`buildWeek`),
  `coaching-brief.ts:1184-1222` (`taperFor`)
- **Description**: The final week currently gets the generic taper treatment: 34 km
  including a Wednesday long run and a 7.5 km / 62 min easy run on race eve. Add a
  race-week branch: total volume 25-30% of peak, no `longRun` slot within 7 days of the
  race, race-eve is rest or an easy run capped at 4 km, and 2-3 short easy runs earlier in
  the week. Also steepen the intermediate taper steps toward the evidence-backed
  20-25% / 40-50% / 60-70% progression.
- **Dependencies**: 5.1
- **Acceptance Criteria**:
  - No session > 4 km on the day before the race
  - No `longRun` in the final 7 days
  - Race-week volume within 25-30% of peak weekly volume
  - The existing race-day session insertion in `candidate-builder.ts:147-153` still works
- **Validation**: `plan-builder_test.ts`; `plan-rules_test.ts`; characterization diff

### Task 5.3: Add race-week schedule invariants
- **Location**: `supabase/functions/generate-plan/plan-rules.ts` (`validateGeneratedSchedule`)
- **Description**: Add violations `race_eve_session_too_long` and `long_run_inside_race_week`
  so the shape from 5.2 cannot silently regress.
- **Dependencies**: 5.2
- **Acceptance Criteria**: Both fire on crafted violating plans; all fixtures pass
- **Validation**: `plan-rules_test.ts`

---

## Sprint 6: Per-week phase chip on Full Plan (Feature)

**Goal**: Every week row on the Full Plan screen shows its training phase
(Base / Build / Specific / Peak / Taper) as a chip beside the existing
Current / Completed / Upcoming badge.

**Demo/Validation**:
- Run the app, open Full Plan, confirm every week shows two chips
- Switch to Spanish, confirm the phase chip localizes (Pico / Descarga)
- Maestro flow asserts a phase chip is visible on the Full Plan screen

This sprint has no dependency on Sprints 1-5 and can be built in parallel.

### Task 6.1: Extract a shared phase label resolver
- **Location**: `apps/mobile/lib/features/training_plan/presentation/training_plan_localization.dart`,
  moving from `professional_plan_metadata_presenter.dart:215-226`
- **Description**: `_phaseLabel(CoachingPhase, AppLocalizations)` is private to the metadata
  presenter. Promote it to a public `coachingPhaseLabel(CoachingPhase, AppLocalizations)`
  in the existing localization helper and have the presenter call it. Reuses the existing
  ARB keys `planMetadataPhaseBase/Build/Specific/Peak/TaperRace/SafeBuild/UnsupportedFallback`
  — no new strings needed.
- **Dependencies**: none
- **Acceptance Criteria**:
  - `professional_plan_metadata_presenter.dart` behavior is byte-identical
  - No duplicated switch over `CoachingPhase` remains
- **Validation**: existing `professional_plan_metadata_presenter` tests still pass

### Task 6.2: Verify Spanish phase keys are complete
- **Location**: `apps/mobile/lib/l10n/app_es.arb`, `app_en.arb`
- **Description**: `app_es.arb` confirmed to carry `planMetadataPhaseBase`, `...Peak`
  ("Pico"), `...TaperRace` ("Descarga"). Confirm `...Build`, `...Specific`, `...SafeBuild`,
  `...UnsupportedFallback` are all present with sensible Spanish copy. Add any missing key
  to both ARBs, then run `flutter gen-l10n` from `apps/mobile/`.
- **Dependencies**: none
- **Acceptance Criteria**:
  - All seven phase keys present in both ARBs
  - Generated l10n Dart regenerated via `flutter gen-l10n`, never hand-edited
- **Validation**: `flutter gen-l10n && flutter analyze`

### Task 6.3: Derive the phase for a plan week
- **Location**: `apps/mobile/lib/features/training_plan/domain/models/plan_week.dart`
- **Description**: Add `CoachingPhase? get phase` returning the first non-null
  `session.phase` in the week, resolved through `CoachingPhase.fromKey`. Rest days persist
  `phase: null` (see `session-params.ts` `nonRunningSession`), so nulls must be skipped
  rather than treated as a missing phase. Store nothing new — this is derived from the
  already-persisted canonical `TrainingSession.phase` string.
- **Dependencies**: none
- **Acceptance Criteria**:
  - Returns the correct phase for a mixed week of rest + running sessions
  - Returns `null` for an all-rest week or a legacy plan with no phase data
  - No display copy enters the domain model
- **Validation**: new `plan_week_test.dart` — mixed week, all-rest week, legacy null week

### Task 6.4: Render the phase chip
- **Location**: `apps/mobile/lib/features/full_plan/presentation/screens/full_plan_screen.dart:325-336, 358-375, 494-523`
- **Description**: Add a `_PhaseBadge` beside the existing `_StatusBadge` in the `_WeekCard`
  header row. Reuse the `_StatusBadge` pill geometry (height 18, radius 999, 12%/25% alpha
  fill/border) so it reads as the same family. Render nothing when `week.phase == null`.
  Use a **single neutral color for every phase** (e.g. `AppColors.textSecondary`) so the
  Current/Completed/Upcoming badge stays the visual anchor and the phase reads as a quiet
  label. No per-phase colors, no raw hex values.
- **Dependencies**: 6.1, 6.3
- **Acceptance Criteria**:
  - Chip appears on every week including past and current weeks
  - Chip is hidden (not blank) for legacy plans with no phase data
  - Header row does not overflow at the narrowest supported width with a long
    Spanish label plus the collapsed distance/runs text — verify and shorten or
    truncate if needed
  - All colors come from `AppColors`; all text from `AppLocalizations`
- **Validation**: `full_plan_screen_test.dart` — EN and ES pumps asserting chip text

### Task 6.5: Widget and end-to-end verification
- **Location**: `apps/mobile/test/features/full_plan/presentation/full_plan_screen_test.dart`,
  `apps/mobile/maestro/full_plan_phase_chip.yaml` (new)
- **Description**: Widget tests for phase-present, phase-absent, and Spanish locale.
  Maestro flow: log in, open Plan tab → Full Plan, assert a phase chip is visible on a
  week row. Follow the locale-alternation pattern already used in
  `adaptive_review_pending_smoke.yaml` (`"Peak|Pico"`).
- **Dependencies**: 6.4
- **Acceptance Criteria**:
  - `flutter test` passes
  - Maestro flow passes on the iOS simulator with a seeded account
- **Validation**: `flutter test` + `maestro test apps/mobile/maestro/full_plan_phase_chip.yaml`

---

## Testing Strategy

**Per sprint**
1. `deno test supabase/functions/generate-plan/` — unit + invariant tests
2. `deno run --allow-read tools/dump-plan.ts …` — eyeball the week table
3. Review the characterization diff; every changed number must be explained by a task
4. Flutter: `flutter analyze` && `flutter test` from `apps/mobile/`

**Acceptance thresholds for the marathon 18wk / 5-day / 50 km-per-week fixture**

| Metric | Today | Target |
|---|---|---|
| Peak weekly volume | 62.0 km (week 3) | ~70 km, in the final pre-taper block |
| Peak long run | 16.5 km (week 3) | 30-32 km, ≤3h, 2-4 weeks pre-race |
| Long run % of race distance | 39% | 71-76% |
| Quality sessions per week (build/specific) | 1 | 2 |
| Race-week volume | 34.0 km | 17-21 km |
| Race-eve session | 7.5 km / 62 min | rest or ≤4 km |

**Low-volume marathon fixture (20 km/wk, 18wk, 5 days)** — the case Task 1.4 unblocks:

| Metric | Today | Target |
|---|---|---|
| Peak weekly volume | 25.0 km | ~40 km |
| Peak long run | 6.5 km (15% of race) | 22-26 km (52-62%) |
| Quality km per week | 0.0 | non-zero in build/specific/peak |
| Feasibility verdict | `completionOnly` | `completionOnly` or `stretch` — honest either way |

**Cross-race acceptance**: half / 10K / 5K fixtures must all report non-zero `qualityKm`
in build/specific/peak phases, and the long run must be the longest run of every week.
Every fixture must pass `buildPrimaryCandidatePlan` without returning a failure `Response`.

**Localization gate (Sprint 6)**: audit every visible string on the Full Plan screen
against `AppLocalizations`; no English or Spanish literal may appear in
`apps/mobile/lib/features/full_plan/`. Verify the screen in both locales.

## Potential Risks & Gotchas

- **Sprints interact.** Sprint 2's long-run ladder consumes Sprint 1's volume curve; Sprint 3
  changes the quality budget that Sprint 4's second quality slot depends on. Land them in
  order and re-run the characterization test after each.
- **Raising volume raises injury exposure.** The ACWR ≤1.3 clamp and the ≤2 km long-run step
  are the safety net. Sprint 1 must not weaken either — Task 1.2 asserts this explicitly.
  Note that ACWR is a [contested](https://pmc.ncbi.nlm.nih.gov/articles/PMC12487117/) model:
  no study has shown that applying it as an intervention reduces injuries. It is a
  reasonable guard rail, not a guarantee.
- **The 20-30% long-run guideline is a floor for weekly structure, not a ceiling for peak
  weeks.** Marathon plans routinely stretch past it in peak weeks. Sprint 2 must not
  reintroduce a hard 29% cap, or the long run stays frozen.
- **Duration caps depend on pace evidence.** When `targetType == "effort"` there is no pace,
  and `session-params.ts` falls back to `FALLBACK_EASY_PACE_SEC_PER_KM` (marathon 435 s/km).
  Task 2.1 must use the same fallback path so effort-based runners still get a duration bound.
- **Two brief validators hard-fail generation and both are on the critical path.**
  `candidate-builder.ts:98-130` returns a 422 on any violation — there is no repair pass.
  - `coaching_brief_weekly_volume_above_max` (`plan-rules.ts:4056`) rejects any week above
    `maxWeeklyVolumeKm`. Task 1.4 raises that ceiling; if 1.4 is skipped or partially landed,
    Sprint 1's higher curve fails generation outright.
  - `coaching_brief_long_run_above_ceiling` (`plan-rules.ts:4090`) rejects any long run above
    `longRunCeilingKm`. Task 2.5 must reset that field from the new ladder **in the same
    commit as 2.3** — splitting them produces a build where no plan can be generated at all.
  Add a fixture-matrix test asserting `buildPrimaryCandidatePlan` never returns a `Response`
  (its failure type) and run it after every task in Sprints 1-2.
- **Sprint 1 Task 1.4 removes a safety brake, deliberately.** Total growth goes from ×1.45
  to ~×2.0 over 18 weeks. The remaining guards are ACWR ≤1.3 week-to-week, the per-race
  `baseline.maxVolume` absolute cap, and the tighter `underprepared` branch. If any of those
  three is weakened by a later task, low-experience runners get a genuinely unsafe ramp —
  treat all three as load-bearing.
- **`plan-rules_test.ts` is 6438 lines.** Expect meaningful churn there; budget for it.
- **`adapt-plan` shares `plan-rules.ts`.** Changes to `workoutPolicyForPhase` and the
  validators affect the adaptation path too. Run its tests as part of Sprints 3-5.
- **Chip crowding.** The `_WeekCard` header already holds week label + status badge +
  distance + run count + chevron. A second chip plus a long Spanish label ("Específico")
  is the most likely overflow. Task 6.4 calls this out; consider hiding the collapsed
  distance/runs text on narrow widths if it overflows.
- **Legacy plans have no phase data.** `TrainingSession.phase` is nullable and older stored
  plans may omit it. The chip must degrade to hidden, never to an empty pill or a crash.

## Rollback Plan

- Each sprint is an independent commit series on `feat/deterministic-plan-generation-verified`;
  revert by sprint.
- The generator is a Supabase edge function — redeploy the prior version of
  `generate-plan` to roll back server-side without touching the app.
- Sprint 6 is UI-only and independently revertable; reverting it leaves the generator fixes intact.
- The characterization test is the tripwire: if a revert is needed, its diff shows exactly
  which numbers moved.
