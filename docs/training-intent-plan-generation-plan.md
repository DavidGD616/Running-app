---
status: implemented-verified
phase: 7
updated: 2026-08-20
supersedes: docs/personalized-marathon-plan-generation-fix-plan.md
---

# Implementation Plan: Training-Intent Plan Generation (5K · 10K · Half · Marathon)

**Generated**: 2026-08-17
**Estimated Complexity**: High

## Goal

Make every generated plan — 5K, 10K, half marathon, marathon — a direct and
explainable consequence of what the runner told us: how hard they want to train,
what hurts, which days they run, and what their history supports.

The plan preference screen becomes the primary personalization control, with an
honest on-screen preview of the result. No branch is keyed to a single account,
and no race distance is treated as the default.

## Why this replaces the previous draft

The prior document proposed an evidence-derived branch awarding one canonical
marathon profile a 35.5 km peak long run. Three problems, all confirmed against
`main` at `3ca31713`:

1. **Unreachable as written.** `longRunCeilingFor` (`coaching-brief.ts:1478-1500`)
   returns `LONG_RUN_TARGETS[race].targetKm` = 32 km, which becomes
   `coachingBrief.longRunCeilingKm`. `plan-rules.ts:4088-4102` rejects any `longRun`
   above that + 0.1, and `candidate-builder.ts` returns 422 with no repair pass. The
   draft never named that function or that validator.
2. **Wrong mechanism.** The runner already pressed a button asking for harder
   training. Deriving permission from Strava archaeology instead of honoring explicit
   consent does not generalize.
3. **Marathon-only and account-shaped.** Twelve acceptance items referenced one
   profile. The worst case in the system — a low-volume runner — was out of scope, and
   5K/10K/half received no structural attention at all.

This plan keeps the prior draft's correct diagnoses (double long-run clamp, ignored
weekdays, readiness/experience conflation, micro-runs, all-easy plans) and rehomes
them under a mechanism that serves every runner at every distance.

## Measured baseline

Produced from this branch via `deno run --allow-read tools/dump-plan.ts` and direct
`buildCoachingBrief` probes. The generator suite passes (422 tests) with every one of
these defects present.

| Fixture (18wk / 5 days) | Peak weekly | Peak long run | Quality km |
|---|---|---|---|
| Marathon 50 km/wk | 89.5 km @ wk 11 | **22.0 km @ wk 11** | 168.0 |
| Marathon 35 km/wk | 70.0 km @ wk 15 | **18.5 km @ wk 15** | 149.0 |
| Marathon 20 km/wk | 25.0 km @ wk 5 | **7.5 km @ wk 1** | **0.0** |

Plan-preference effect on the same fixtures:

| | conservative | balanced | ambitious |
|---|---|---|---|
| 50 km/wk peak long run | 22.0 km | 22.0 km | 22.0 km |
| 35 km/wk peak long run | 18.0 km | 18.5 km | **18.0 km** |
| 35 km/wk total quality | 96.0 km | 149.0 km | **135.5 km** |
| 31.6 km/wk brief fields | — | identical to ambitious | identical to balanced |

`balanced` and `ambitious` produce a byte-identical coaching brief. At 35 km/wk
`ambitious` is measurably worse than `balanced`.

### Onboarding inputs currently ignored by plan logic

Verified by searching all non-test generator sources for each field.

| Answer | Screen | Reaches plan logic | Disposition |
|---|---|---|---|
| `health.painLevel` | Health & Injury | **No** | Wire (Phase 1.2) |
| `health.injuryHistory` | Health & Injury | **No** | Wire (Phase 1.2) |
| `health.hasHealthConditions` | Health & Injury | **No** | Wire (Phase 1.2) |
| `schedule.runningDays` | Your Schedule | **No** — stripped by `profile-sanitizer.ts:135-143` | Wire (Phase 4.1) |
| `strengthPreferences.sameDayOrder` | Strength Preferences | **No** | Wire (Phase 4.5) |
| `schedule.preferredTimeOfDay` | Your Schedule | **No** | Wire (Phase 4.5) |
| self-reported `fitness.experience` | Current Fitness | **No** for workout policy — overwritten by `experienceForReadiness(readiness)` (`plan-builder.ts:361,1392`) | Wire (Phase 5.1) |
| `planIntensity` | Training Preferences | One binary flag + a ramp factor the ACWR clamp absorbs | Rebuild (Phase 1) |
| `schedule.weekdayTime` | Your Schedule | **No** | **Remove the question** |
| `schedule.weekendTime` | Your Schedule | **No** | **Remove the question** |
| `usesWatch` / `device` | Watch & Device | **No** | Deferred, tracked separately |
| `strengthPreferences.lifts` / `preferredDays` | Strength Preferences | Yes | Keep |
| `raceCourseTerrain` | Strava Analysis | Yes | Keep |

The Health & Injury screen is the most serious: a runner reporting current pain
receives an identical plan to one reporting none.

**On the two time questions.** "Weekday time available" and "Weekend time available"
are being removed rather than wired. The split assumes the long run happens at the
weekend, but the runner already chooses their own long-run day and it may be a
Tuesday. A weekday/weekend split cannot describe that schedule, so the answer would
be misleading input even if it were used. The long run is bounded instead by the
mechanism in Phase 2.

## Context & Decisions

| Decision | Rationale | Source |
|---|---|---|
| `planIntensity` becomes the single personalization dial | Already collected, already consented to, already plumbed end-to-end; simply not connected to volume or long-run policy | `professional_plan_input.dart:78-82`, `coaching-brief.ts:590`, `schema.ts:367` |
| Intensity moves volume ceiling, long-run target, quality count, and deload cadence together | "Push for results" must mean train harder, not flip a hidden workout counter | `coaching-brief.ts:1458-1472` is the entire current effect |
| Every race distance gets a first-class structure | The generator's phase rotation, long-run targets, and quality emphasis currently differ far less by race than the training literature does | `week-templates.ts`, `plan-rules.ts:workoutPolicyForPhase` |
| **Remove the fixed duration cap entirely** | Decision taken; `maxMinutes` is deleted, not replaced | `long-run-plan.ts:82` |
| Taper cuts volume into the 41-60% band and holds running-day count | All four races currently sit outside the band; frequency reduction causes detraining rather than freshness | `coaching-brief.ts:1207-1245`, [Bosquet meta-analysis](https://www.semanticscholar.org/paper/Effects-of-tapering-on-performance:-a-Bosquet-Montpetit/a41517ab5fa06b92568b861e2b1aa32b3003d214), [PLOS One 2023](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0282838) |
| Every removed or reduced session carries a canonical reason | A runner should never see an unexplained rest day or a shorter run with no cause | new |
| Replace it with a 30-day longest-run ramp rule | Evidence-based and derivable from Strava with no new question: avoid single-run spikes beyond ~10% of the longest run in the prior 30 days | [Rogue Run Coaching](https://www.rogueruncoaching.com/blog/the-long-run-solved-how-long-should-your-longest-run-be-half-amp-full-the-why) |
| Long-run share becomes advisory, measured against peak weekly volume | The current terminal clamp against the *provisional* weekly target freezes the ladder and silently disables the peak-window invariant | `long-run-plan.ts:83-89`, `session-params.ts:452-464` |
| Reset `coachingBrief.longRunCeilingKm` from the policy in the same commit as any target change | Otherwise `coaching_brief_long_run_above_ceiling` returns 422 and no plan generates | `coaching-brief.ts:1478-1500`, `plan-rules.ts:4088-4102` |
| Show the consequence on the preference screen | The QA surprise was a runner choosing "Performance-focused" and receiving an unchanged plan with no explanation | new |
| Keep internal distances metric | Miles applied only at the presentation boundary | `AGENTS.md`, `CLAUDE.md` |

## The training-intent model

Three tiers. Each moves every lever together, so the choice is legible.

| Lever | Steady | Standard | All-In |
|---|---|---|---|
| Weekly ramp factor | 1.05 | 1.075 | 1.10 |
| Total growth cap, 18 wk | ×1.6 | ×2.0 | ×2.3 |
| ACWR bound | 1.15 | 1.30 | 1.35 |
| Max quality sessions | 1 | 2 | 2 (3 at ≥6 run days) |
| Long-run target multiplier | ×0.94 | ×1.00 | ×1.09 |
| Long-run 30-day ramp bound | 8% | 10% | 12% |
| Share advisory fires above | 25% of peak week | 30% | 35% |
| Deload cadence | every 3rd week | every 4th week | every 4th week |

**All-In is gated.** It downgrades to Standard, with a named reason shown to the
runner, when any of these hold: readiness is `underprepared` or `unsupported`; a
Strava recovery guardrail is active; `health.painLevel` reports current pain; or
`health.injuryHistory` reports multiple injuries in twelve months. The absolute
per-race volume cap still binds in every tier and is never raised by intent.

## Race-distance structure

The generator currently varies little by race beyond a target constant. This is the
per-distance contract, derived from the training literature and reconciled with the
existing `LONG_RUN_TARGETS` and `READINESS_BASELINES` constants.

### Long-run targets (Standard tier; multiply by the tier factor)

| Race | Steady | Standard | All-In | Standard in miles |
|---|---|---|---|---|
| 5K | 10.0 km | **11.0 km** | 12.0 km | 6.8 mi |
| 10K | 14.0 km | **15.0 km** | 16.5 km | 9.3 mi |
| Half | 19.5 km | **21.0 km** | 23.0 km | 13.0 mi |
| Marathon | 30.0 km | **32.0 km** | 35.0 km | 19.9 mi |

Half-marathon peak of 12-14 miles, rising to about 16 for high-volume runners, and
marathon peak of 20-22 miles both match published guidance. 5K/10K long runs land
near the commonly cited 70-90 minute range at typical paces for those distances.

### Weekly volume and structure

| Race | Absolute volume cap (unchanged) | Typical peak weekly | Taper | Quality emphasis |
|---|---|---|---|---|
| 5K | 42 km | 24-40 km | 1 week | VO2max intervals, short tempo, strides |
| 10K | 58 km | 32-48 km | 1-2 weeks | Threshold, 10K-pace intervals, strides |
| Half | 76 km | 48-64 km | 2 weeks | Threshold, tempo, half-pace segments |
| Marathon | 96 km | 56-96 km | 3 weeks | Marathon pace, threshold, long-run segments |

### Phase rotation per race

Templates become intent catalogues; the day is chosen by recovery spacing, not
hardcoded.

| Phase | 5K | 10K | Half | Marathon |
|---|---|---|---|---|
| Base | strides, light fartlek | strides, light fartlek | strides, light fartlek | strides, light fartlek |
| Build | short VO2 intervals, hills | threshold, VO2 intervals | threshold, hills | hills, threshold, intervals |
| Specific | 5K-pace intervals, short tempo | 10K-pace intervals, tempo | tempo, half-pace blocks | marathon pace, tempo |
| Peak | sharpening intervals | sharpening intervals | tempo + race-pace blocks | race-pace long-run segments |
| Taper | race-pace strides | race-pace strides | reduced race-pace | reduced race-pace, strides |

### Taper: volume down, frequency held

The taper research is unusually consistent, and the current implementation sits outside
it at every race distance.

**What the evidence says.** The optimal taper reduces training **volume by 41-60%** over
roughly two weeks while **maintaining training frequency and intensity**. Endurance
athletes gain the largest effect from an 8-14 day taper. Cutting intensity produces no
performance benefit, and training frequency should stay above ~80% of normal to avoid
detraining and loss of feel. Reported performance gains average 2-3%.

**What the code does today** (`coaching-brief.ts:1207-1245`, `taperFor`):

| Race | Current `volumeReductionPercent` | Evidence band | Verdict |
|---|---|---|---|
| 5K | 25% | 41-60% | **Too shallow** |
| 10K | 30% | 41-60% | **Too shallow** |
| Half | 35% | 41-60% | **Too shallow** |
| Marathon | 70% | 41-60% | **Too deep** |

All four are outside the band. Frequency, by contrast, is already handled correctly: a
5-day marathon plan keeps 5 runs through taper weeks and drops to 3 only in race week.

**Decisions.**
- Move every race's volume reduction into the 41-60% band, measured against the last
  loading week, reaching the deep end of the band by the final full taper week.
- **Keep the number of running days unchanged through the taper.** Removing training days
  is the one thing the research says not to do; it causes detraining rather than freshness.
- Keep intensity: race-pace and stride work stays in the taper, just shorter.
- Race week remains the deliberate exception, where sessions are removed.
- Taper length by race stays as the table above (5K 1 week, 10K 1-2, half 2, marathon 3),
  which places the meaningful reduction inside the 8-14 day window.

### Explaining removed and reduced sessions

Whenever the planner gives a runner less than they might expect on a given day, the reason
is recorded as a canonical key and shown in the UI. This covers every case where a session
is removed, shortened, or downgraded:

| Situation | Example reason shown |
|---|---|
| Race week | "No long run this week — race day is the long effort." |
| Taper reduction | "Shorter than last week. Taper: volume down, sharpness kept." |
| Deload week | "Cutback week — this lets the next block go harder." |
| Unselected weekday | "You didn't pick this day for running." |
| Health guardrail | "Reduced because you reported current pain." |
| Recovery guardrail from Strava | "Your recent training suggests easing back." |
| Infeasible week | "Your club runs and long run already fill this week." |
| Day before long run | "Kept easy so tomorrow's long run goes well." |

Reasons are stored as keys with arguments, never as translated text, and localized at the
UI boundary in both English and Spanish.

### Long-run importance weighting

The long run is the dominant session for the marathon and a supporting session for
the 5K. Weekly allocation reflects that: 5K and 10K plans spend a larger share of
volume on quality work, while marathon plans spend it on the long run. The 80/20
easy-volume floor holds for every distance.

## Bounding the long run without a time cap

The fixed `maxMinutes` ceiling is removed. Four mechanisms replace it, none of which
requires a new onboarding question:

1. **Race target × tier multiplier** — the table above.
2. **30-day ramp rule** — no single long run exceeds the longest run of the prior 30
   days by more than the tier's ramp bound. Derived from Strava history, and from the
   plan's own preceding weeks once training is underway.
3. **Weekly volume ceiling** — the long run must fit inside the week's regular-session
   budget after protected commitments.
4. **Share advisory** — when the long run exceeds the tier threshold as a fraction of
   *peak* weekly volume, the plan surfaces a note and a concrete suggestion rather than
   silently shortening the run.

The fixed `maxMinutes` value is deleted outright. No replacement clock limit.

## Scope

### In Scope

- Intensity policy object replacing scattered `planIntensity` reads.
- Per-race long-run targets, phase rotation, quality emphasis, and taper length.
- Removal of the fixed duration cap and of the two time-availability questions.
- 30-day ramp rule, share advisory, and brief-ceiling consistency.
- Long-run ladder correctness: cycle-aware recovery, reacclimation, peak placement.
- Health answers as intensity gates.
- Exact `runningDays` scheduling and minimum-useful-session allocation.
- Recovery-hours model from `preferredTimeOfDay` and `sameDayOrder`.
- Experience derived independently of readiness, including the self-reported answer.
- Plan preference screen redesign with a live preview, in both locales.
- Feasibility verdict measured against current base rather than the aspirational curve.

### Non-Goals

- No per-account or history-derived exemption branches.
- No change to race distances, race prediction, pace-zone maths, Google auth, or Strava OAuth.
- No mutation or backfill of previously saved plans.
- No weakening of the absolute per-race volume caps.
- No watch/device integration work — deferred and tracked separately.
- No double-run support.
- No translated label stored as a domain value; no imperial distance stored internally.

---

## Phase 0: Restore the truth harness [COMPLETE]

**Goal**: Make the test suite capable of failing when the generator is wrong.

- [x] **0.1 Re-arm the characterization tripwire**
  - **Location**: `plan-characterization_test.ts`
  - **Description**: Commit `3a03e56d` removed every `FIXME(sprint-N)` marker while the
    snapshots still encode broken output (`rollups: [89.5, 11, 22, 11]` for
    marathon-50km-5d; `[25, 5, 7.5, 1]` for marathon-20km-5d). Restore per-row markers
    naming the phase that corrects each value, and add a header rule that a snapshot may
    only change in a commit citing the task that caused it.
  - **Acceptance Criteria**: Every known-wrong row carries a marker; no unmarked row is known-wrong.
  - **Validation**: `deno test --config ../deno.json --no-check --parallel`

- [x] 0.2 Promote prose thresholds to integration assertions
  - **Location**: new `plan-acceptance_test.ts`
  - **Description**: `long-run-plan_test.ts:227-240` asserts a ≥28 km peak in weeks 14-16
    but feeds `longRunCurveFor` a synthetic ceiling callback, so it passes while the
    integrated plan yields 22 km at week 11. Assert over `buildPlanFromBrief` output for
    **all four races**: peak long run versus its race target, peak week inside the
    pre-race window, peak weekly inside the final loading block, non-zero quality in
    build/specific/peak, and no session below the minimum useful duration.
  - **Dependencies**: 0.1
  - **Acceptance Criteria**: Every threshold in this document exists as an assertion, each
    currently-failing one marked with the phase that fixes it.
  - **Validation**: Suite runs; expected failures are explicit and enumerated.

- [x] 0.3 Make the feasibility verdict honest
  - **Location**: `coaching-brief.ts:1408-1450` (`feasibilityFor`)
  - **Description**: `peakRatio = max(volumeCurve) / preparedVolume` measures the curve
    the plan hopes to reach, so raising a ceiling *improves* the verdict. A 31.6 km/wk
    marathon profile currently reports `reachable`. Recompute from current base,
    projected peak long run versus race distance, and weeks available.
  - **Dependencies**: 0.2
  - **Acceptance Criteria**: 31.6 km/wk marathon reports `stretch` or `completionOnly`;
    20 km/wk marathon reports `completionOnly` or `notReachable`; 50 km/wk reports
    `reachable`; the verdict never improves because a growth cap was raised.
  - **Validation**: Feasibility table across base volume × plan length × race.

## Phase 1: Training-intent policy [COMPLETE]

**Goal**: One policy object, derived from intent and gated by health, that every module reads.

- [x] 1.1 Define `TrainingIntentPolicy`
  - **Location**: new `training-intent.ts`, `coaching-brief.ts`
  - **Description**: Export `trainingIntentPolicyFor({planIntensity, raceType,
    readinessLevel, recoveryGuardrails, health, planLengthWeeks, weeklyRunDays})`
    returning every lever in the tier table, the race-specific long-run target, plus
    `appliedTier`, `requestedTier`, and a canonical `downgradeReason` key. Replace the two
    existing `planIntensity` reads.
  - **Dependencies**: Phase 0
  - **Acceptance Criteria**: The three tiers differ on every lever for every race;
    `requestedTier` survives a downgrade; the reason is a canonical key, never display copy.
  - **Validation**: Policy matrix across tier × race × readiness × guardrail × health.

- [x] 1.2 Gate All-In on health and guardrails
  - **Location**: `training-intent.ts`, `profile-sanitizer.ts:135-143`, `schema.ts`
  - **Description**: `health` is sanitized but read by nothing. Pass `painLevel`,
    `injuryHistory`, and `hasHealthConditions` into the policy. Current pain or multiple
    twelve-month injuries downgrades All-In to Standard; current pain additionally caps
    quality at 1 in any tier.
  - **Dependencies**: 1.1
  - **Acceptance Criteria**: A profile differing only in `painLevel` produces a different
    plan; the downgrade reason is machine-readable; older snapshots still parse.
  - **Validation**: Health-gate tests, schema backward-compatibility tests.

- [x] 1.3 Thread intent into volume
  - **Location**: `coaching-brief.ts:1247-1270` (`maxWeeklyVolumeFor`), `volumeCurveFor`
  - **Description**: `maxWeeklyVolumeFor` takes no `planIntensity`, so the ceiling is
    identical in all tiers (63.2 km for a 31.6 km/wk runner in every mode). Take the
    growth cap and ACWR bound from the policy. Keep `baseline.maxVolume` and the
    `underprepared` branch untouched.
  - **Dependencies**: 1.1
  - **Acceptance Criteria**: Three tiers give three ceilings for every race; no tier
    exceeds `baseline.maxVolume`; no week exceeds its tier's ACWR bound.
  - **Validation**: Growth table across tier × race × plan length × readiness.

## Phase 2: Race structure and long-run bounding [COMPLETE]

**Goal**: Each race distance gets its own target, rotation, and taper, and the long run
is bounded by evidence rather than by a fixed clock.

- [x] 2.1 Replace `LONG_RUN_TARGETS` with a race × tier policy
  - **Location**: `long-run-plan.ts:3-11`, `training-intent.ts`
  - **Description**: Substitute the flat `{targetKm, maxMinutes}` record with the
    race-distance table above. Drop `maxMinutes` entirely.
  - **Dependencies**: Phase 1
  - **Acceptance Criteria**: Twelve target values (4 races × 3 tiers) are covered by
    tests; no `maxMinutes` reference remains; half and marathon targets sit inside the
    published 12-14 mi and 20-22 mi bands at Standard.
  - **Validation**: Target-table tests per race and tier.

- [x] 2.2 Remove the duration ceiling; add the 30-day ramp rule
  - **Location**: `long-run-plan.ts:66-92`, `plan-builder.ts:208-221`, `evidence-utils.ts`
  - **Description**: Delete `durationCeiling` from `longRunCeilingForWeek`. Add a bound
    derived from the longest single run in the previous 30 days — from Strava before the
    plan starts, from the plan's own preceding weeks afterwards — limited by the tier's
    ramp percentage. Missing history falls back to the current typical long run.
  - **Dependencies**: 2.1
  - **Acceptance Criteria**: No fixed minutes value influences long-run distance; a runner
    with a 14 km 30-day maximum cannot jump straight to 20 km; the binding constraint is
    named in diagnostics; a runner with no history still receives a bounded ladder.
  - **Validation**: Ramp-rule tests across history present, sparse, and absent.

- [x] 2.3 Retire the terminal share clamp; keep share as an advisory
  - **Location**: `long-run-plan.ts:83-89`, `session-params.ts:452-464`
  - **Description**: Remove `weeklyTargetKm * longRunShareMax` from both terminal clamps —
    it is applied twice, and once against a *provisional* weekly target, which is what
    freezes the ladder. Recompute share against **peak** weekly volume and emit it as a
    diagnostic plus a user-facing advisory above the tier threshold.
  - **Dependencies**: 2.2
  - **Acceptance Criteria**: Session parameter construction cannot re-clamp a ladder value
    the policy approved; low-volume runners still receive an advisory when the long run
    dominates their week; every race stays bounded by its own target.
  - **Validation**: Replace percentage-clipping tests with advisory and preservation tests.

- [x] 2.4 Keep the brief ceiling field consistent with the policy
  - **Location**: `coaching-brief.ts:1478-1500`, `plan-rules.ts:4088-4102`
  - **Description**: `longRunCeilingFor` returns a hardcoded race target and feeds the
    validator that hard-fails generation above it. Derive it from the tier policy so an
    All-In target does not 422. **Must land in the same commit as 2.2** — splitting them
    produces a build in which no plan generates.
  - **Dependencies**: 2.2
  - **Acceptance Criteria**: `coaching_brief_long_run_above_ceiling` still fires on a
    genuine violation; no fixture returns a failure `Response`; every tier × race generates.
  - **Validation**: Full fixture matrix asserting no failure `Response`.

- [x] 2.5 Per-race taper length and race-week shape
  - **Location**: `coaching-brief.ts:taperFor`, `plan-builder.ts:buildWeek`
  - **Description**: Apply the taper column from the race table: 5K one week, 10K one to
    two, half two, marathon three. Race week keeps its existing shape guarantees.
  - **Dependencies**: 2.1
  - **Acceptance Criteria**: Taper length matches the race; no long run inside race week
    for any distance; race-eve session stays within its existing bound.
  - **Validation**: Cross-race taper matrix.

- [x] 2.6 Move taper volume into the evidence band and hold frequency
  - **Location**: `coaching-brief.ts:1207-1245` (`taperFor`), `volumeCurveFor`, `plan-rules.ts`
  - **Description**: Every race's `volumeReductionPercent` sits outside the 41-60% band —
    5K 25%, 10K 30%, half 35%, marathon 70%. Retune all four so the reduction against the
    last loading week lands inside the band, deepening across the taper rather than in one
    step. Keep running-day count unchanged through the taper; only race week may remove
    days. Keep race-pace and stride work present but shortened, since cutting intensity
    yields no benefit.
  - **Dependencies**: 2.5
  - **Acceptance Criteria**: Every race's final full taper week is 41-60% below the last
    loading week; run count is unchanged between the last loading week and every taper week
    before race week; at least one race-pace or stride touch survives in the taper for
    every race at Standard and All-In; race week retains its existing shape.
  - **Validation**: Taper depth and frequency invariants across race × tier × run days.

- [x] 2.7 Replace `finalWeekFocus` display copy with a canonical key
  - **Location**: `coaching-brief.ts:1211-1243`, `professional_plan_metadata.dart:142-162`,
    `app_en.arb`, `app_es.arb`
  - **Description**: `taperFor` returns hardcoded English sentences ("Protect freshness,
    fueling, sleep, and easy movement.") which are stored in generator state and carried
    into `ProfessionalPlanMetadata.finalWeekFocus` as a `String?`. Project rules forbid
    display copy as internal state. Replace with a canonical reason key plus arguments,
    localized at the UI boundary.
  - **Dependencies**: 2.6
  - **Acceptance Criteria**: No English sentence remains in `taperFor`; both locales render
    the focus text; older stored plans with a raw string still display without crashing.
  - **Validation**: `flutter gen-l10n`, localization tests, metadata backward-compatibility test.

## Phase 3: Long-run ladder correctness [COMPLETE]

**Goal**: The ladder reaches its race and tier target and peaks in the pre-race window.

- [x] 3.1 Anchor post-deload steps to the prior cycle peak
  - **Location**: `long-run-plan.ts:294-350`, `ladderRungFor` at `:439-454`
  - **Description**: `ladderRungFor` bounds the upward step by `min(2 km, 10%)` of
    `previousRungKm`, and after a deload `previousRungKm` is the *deloaded* value. Each
    cutback costs roughly three weeks of progression, which is why the 50 km/wk marathon
    fixture reaches 22 km instead of 31. While recovering toward a known prior cycle peak,
    bound the step against that peak.
  - **Dependencies**: Phase 2
  - **Acceptance Criteria**: The prior cycle peak is regained within two weeks of a
    deload; successive cycle peaks never regress before taper; the 30-day ramp rule still
    binds once above the prior peak.
  - **Validation**: Multi-cycle ladder tests with exact expected curves, per race.

- [x] 3.2 Separate reacclimation from new-distance progression
  - **Location**: `long-run-plan.ts`
  - **Description**: Current typical long run sets the opening rung. Returning toward a
    verified maximum from the last eight weeks follows a reacclimation bound; growth
    beyond it follows the tier's 30-day ramp bound. Evidence older than eight weeks, or
    any active recovery guardrail, disables reacclimation.
  - **Dependencies**: 3.1
  - **Acceptance Criteria**: Stale history cannot accelerate the opening weeks; both
    bounds are named constants and asserted; the opening rung derives from current load.
  - **Validation**: Recency × progression table tests.

- [x] 3.3 Re-arm the peak-window invariant
  - **Location**: `long-run-plan.ts:100-176` (`longRunPeakWindowPolicyFor`)
  - **Description**: `enforcePeakWindow = targetReachable && peakCanBePlaced`, and
    `targetReachable` requires the window ceiling to reach the full target. Because the
    share clamp holds that ceiling near 30.8 km for a 50 km/wk marathoner, the invariant
    silently disables itself and the peak lands in week 11. With 2.3 landed the ceiling
    reaches the target. Keep the low-volume exception but emit a named diagnostic on every bypass.
  - **Dependencies**: 2.3, 3.2
  - **Acceptance Criteria**: Every race peaks inside its pre-race window at Standard; no
    bypass is silent.
  - **Validation**: Peak-placement assertions across the full fixture matrix.

- [x] 3.4 Make low-volume plans honest
  - **Location**: `long-run-plan.ts`, `coaching-brief.ts`, `plan-rules.ts`
  - **Description**: The 20 km/wk marathon fixture peaks at a 7.5 km long run in **week
    1**, contains zero quality across 18 weeks, and labels every week `build`. Either the
    plan progresses monotonically to a defensible peak, or generation returns
    `notReachable` with named alternatives. It must not silently emit a marathon plan
    whose longest run is 4.6 miles.
  - **Dependencies**: 3.3, 0.3
  - **Acceptance Criteria**: Peak long run occurs in the pre-race window in every fixture;
    phase labels span base/build/specific/peak/taper; an infeasible profile returns a
    structured verdict rather than a degraded plan.
  - **Validation**: Low-volume fixtures across all four races and 3/4/5 run days.

## Phase 4: Exact schedule, clubs, and recovery spacing [COMPLETE]

**Goal**: The runner's chosen days, commitments, and session timing are hard facts.

- [x] 4.1 Deliver `runningDays` to the generator
  - **Location**: `schema.ts:298-311`, `profile-sanitizer.ts:135-143`, `plan-builder.ts:1245-1273`
  - **Description**: The mobile app stores `schedule.runningDays`
    (`runner_profile.dart:1145,1167`) and the golden fixtures reference it, but
    `SAFE_SCHEDULE_KEYS` omits it and `ScheduleProfileSchema` is `.strict()` without it,
    so it never arrives. Add the field to both, add canonical selected weekdays to
    `ScheduleFacts`, and confirm the mobile request sends it.
  - **Dependencies**: Phase 0
  - **Acceptance Criteria**: Selected weekdays reach `ScheduleFacts`; contradictions
    between `trainingDays`, selected-day count, long-run day, and club days are rejected
    before calendar allocation; legacy profiles behave deterministically.
  - **Validation**: Schema, sanitizer, schedule-facts, and one mobile payload test.

- [x] 4.2 Restrict planner-owned slots to selected weekdays
  - **Location**: `plan-builder.ts:buildWeek`, slot selection helpers
  - **Description**: Filter candidates to selected days before choosing long, quality,
    easy, or filler slots. Unselected days become rest. Race-date safety stays authoritative.
  - **Dependencies**: 4.1
  - **Acceptance Criteria**: No session lands on an unselected weekday in any fixture week.
  - **Validation**: Whole-plan selected-weekday invariant.

- [x] 4.3 Reserve a minimum useful session before distributing remainder
  - **Location**: `plan-builder.ts:allocateRegularSessions`, `session-params.ts`
  - **Description**: Derive a minimum useful distance per session from the runner's pace
    and the race's session profile. Reserve those minima before distributing distance. A
    named race-week shakeout is the only exception. Protected clubs are never shortened.
  - **Dependencies**: 4.2, 1.3
  - **Acceptance Criteria**: No ordinary session exists only to absorb rounding; an
    infeasible week returns a structured result naming the conflicting commitments.
  - **Validation**: Allocation tests for zero-remainder, barely feasible, infeasible weeks.

- [x] 4.4 Verify club and long-run interaction
  - **Location**: club anchor/merge helpers
  - **Description**: Protected clubs retain weekday, distance, id, and metadata. Prevent
    accidental long-run merging onto a club day unless the club genuinely is the week's
    longest run. Keep the day before the long run low stress.
  - **Dependencies**: 4.3
  - **Acceptance Criteria**: Clubs are byte-identical across all weeks; the preferred
    long-run day owns the long run; no planner-owned hard session precedes it.
  - **Validation**: Club fixture assertions across the full plan length.

- [x] 4.5 Build a recovery-hours model from timing answers
  - **Location**: `plan-builder.ts`, `plan-rules.ts` stress-spacing rules, `schema.ts`
  - **Description**: `preferredTimeOfDay` and `strengthPreferences.sameDayOrder` are both
    collected and both inert. Use them to compute actual hours between consecutive
    sessions rather than counting calendar days: an evening run followed by an early
    morning run is roughly ten hours apart, not one day. Feed that into stress spacing, and
    use `sameDayOrder` to order run and lift on strength days and to soften a run that
    follows a leg session.
  - **Dependencies**: 4.4
  - **Acceptance Criteria**: Two profiles differing only in `preferredTimeOfDay` can
    receive different quality placement; `sameDayOrder` visibly changes session order on
    strength days; neither field is stored as display copy.
  - **Validation**: Recovery-spacing tests across timing and order combinations.

- [x] 4.6 Record a canonical reason for every removed or reduced session
  - **Location**: `plan-builder.ts:buildWeek`, `allocateRegularSessions`, `session-params.ts`,
    `schema.ts`
  - **Description**: Every rest day the planner creates, and every session it shortens or
    downgrades relative to the week's nominal shape, carries a `changeReason` key with
    arguments — covering the table above (race week, taper, deload, unselected weekday,
    health guardrail, Strava recovery guardrail, infeasible week, pre-long-run easy day).
    Keys only; no sentences in generator state.
  - **Dependencies**: 4.5, 1.2, 2.6
  - **Acceptance Criteria**: Every non-running day in a generated plan carries exactly one
    reason; every reduced session carries one; the enum is closed and exhaustively tested;
    no reason string is human-readable prose.
  - **Validation**: Reason-coverage invariant across the full fixture matrix.

## Phase 5: Experience and workout variety [COMPLETE]

**Goal**: Structured, race-appropriate training instead of near-all-easy plans.

- [x] 5.1 Derive experience independently of readiness
  - **Location**: `plan-builder.ts:361,1392-1403`, `plan-rules.ts`, `coaching-brief.ts`
  - **Description**: `experienceForReadiness` maps `developing → experience_beginner`,
    which downgrades threshold, interval, tempo, and race-pace intentions. It is the only
    source of experience, so the four carefully written options on Current Fitness
    ("Brand new", "Beginner", "Intermediate", "Experienced") are collected and discarded.
    Derive experience from active weeks, run count, completed long-run history, usable
    pace evidence, **and the self-reported answer as a bounded prior** — it may move the
    result one tier, not more, so a runner cannot unlock intervals by claiming
    experience they have no history for. Readiness continues to govern load; experience
    governs complexity.
  - **Dependencies**: Phase 1
  - **Acceptance Criteria**: A profile may be `developing` for load and `intermediate` for
    workout eligibility; the self-reported answer changes the outcome within its one-tier
    bound; sparse or brand-new runners stay at the bottom tier regardless of what they
    claim; guardrails still reduce complexity independently.
  - **Validation**: Experience-derivation matrix and workout-policy tests.

- [x] 5.2 Implement the per-race phase rotation
  - **Location**: `week-templates.ts`, `plan-rules.ts:workoutPolicyForPhase`, `session-params.ts`
  - **Description**: Implement the rotation table above. Treat templates as intent
    catalogues and map intents onto selected days by recovery spacing from 4.5 rather than
    fixed weekdays.
  - **Dependencies**: 5.1, Phase 4
  - **Acceptance Criteria**: Each race's eligible plan contains its emphasis types before
    taper; no single type fills every quality week; beginner and guardrail-active profiles
    keep simpler rotations; no quality session lands the day before the long run.
  - **Validation**: Phase/type distribution tests per race, plus stress-spacing tests.

- [x] 5.3 Budget work volume, not the whole shell
  - **Location**: `plan-builder.ts:reconcileRegularQualityBudget`
  - **Description**: Keep volume predominantly easy, but charge only work intervals
    against the quality budget so a complete workout is not downgraded because its warm-up
    and cool-down cross the threshold. A race-pace long-run segment counts as stress and quality.
  - **Dependencies**: 5.2
  - **Acceptance Criteria**: Eligible build/specific/peak weeks retain at least one primary
    workout at every race distance; the tier's stressful-session count is never exceeded;
    club effort is counted from its stored value rather than assumed hard.
  - **Validation**: Quality-budget boundary tests at representative volumes per race.

## Phase 6: Plan preference screen [COMPLETE]

**Goal**: The screen states what each choice does and previews the result before the
runner commits.

- [x] 6.1 Rewrite the screen contract
  - **Location**: `training_preferences_screen.dart`, `app_en.arb`, `app_es.arb`
  - **Description**: Replace "Choose how you want your plan to feel" and the vague option
    subtitles with concrete commitments. Keep the canonical keys `plan_safest`,
    `plan_balanced`, `plan_performance` so stored profiles stay valid; change only
    presentation and the policy behind them.
    - Steady — "Build slowly, protect against injury. One hard session a week."
    - Standard — "Classic race training. Two hard sessions a week."
    - All-In — "Highest load you can absorb. Longer long runs, faster build-up."
  - **Dependencies**: Phase 1
  - **Acceptance Criteria**: No stored value changes; all copy from ARB; both locales
    render without truncation.
  - **Validation**: `flutter gen-l10n`, widget tests in English and Spanish.

- [x] 6.2 Add the live preview
  - **Location**: training preferences screen, plan preview provider
  - **Description**: Show, per tier, the projected peak weekly distance, projected longest
    run, and sessions per week, in the runner's unit preference and correct for their race.
    Values come from the generator's policy, not UI arithmetic.
  - **Dependencies**: 6.1, 1.1
  - **Acceptance Criteria**: Preview matches generated output within rounding for all four
    races; all numbers use ARB placeholders; miles for imperial accounts, kilometres for metric.
  - **Validation**: Widget tests plus a preview-versus-generated consistency test.

- [x] 6.3 Explain downgrades and advisories
  - **Location**: plan-ready and summary screens, ARB files
  - **Description**: When All-In is downgraded, or when long-run share exceeds the tier
    advisory, show the reason and a concrete suggestion ("adding another run would make
    this long run a safer share of your week"). Persist canonical reason keys only.
  - **Dependencies**: 6.2, 1.2, 2.3
  - **Acceptance Criteria**: No English or Spanish literal is stored as generator state;
    both locales render correctly; the reason is present in persisted plan metadata.
  - **Validation**: Localization tests, widget tests, persisted-metadata test.

- [x] 6.4 Remove the time-availability questions
  - **Location**: `schedule_screen.dart`, `schema.ts:301-302`, `profile-sanitizer.ts:138-139`,
    `app_en.arb`, `app_es.arb`, summary screen
  - **Description**: Remove "Weekday time available" and "Weekend time available" from the
    schedule screen and the summary. Keep the schema fields optional for backward
    compatibility so previously saved profiles still parse; stop requiring and stop
    displaying them.
  - **Dependencies**: 2.2
  - **Acceptance Criteria**: Onboarding no longer asks either question; old profiles parse;
    no orphaned ARB keys remain; summary no longer shows removed answers.
  - **Validation**: Schema backward-compatibility test, onboarding widget tests, `flutter gen-l10n`.

- [x] 6.5 Show why a session was removed or reduced
  - **Location**: session detail, weekly plan, and full plan widgets, `app_en.arb`, `app_es.arb`
  - **Description**: Render the `changeReason` from 4.6 wherever a rest day or a
    lighter-than-expected session appears, so the runner never sees an unexplained gap.
    Short inline text on the week row; the fuller sentence on session detail.
  - **Dependencies**: 4.6, 6.3
  - **Acceptance Criteria**: Every rest day and reduced session shows a reason in both
    locales; all copy from ARB with placeholders for distances and counts; legacy plans
    without reasons degrade to no label rather than an empty row.
  - **Validation**: Widget tests in English and Spanish, plus a legacy-plan test.

## Phase 7: Verification and QA [COMPLETE]

- [x] 7.1 Local verification
  - **Description**: `deno test --config ../deno.json --no-check --parallel` from the
    generator directory; `flutter gen-l10n`, `flutter analyze`, `flutter test` from
    `apps/mobile/`. Every characterization change is explained by a named task.
  - **Validation**: Recorded command output.

- [x] 7.2 Deploy the verified function
  - **Description**: Deploy only after 7.1, record previous and new versions, health check
    before any account mutation.
  - **Validation**: `supabase functions deploy generate-plan --project-ref hedwyrmfeaqcqqwbexzf`
    succeeded; `supabase functions list` reports `generate-plan` as `ACTIVE`, version
    `65`, and `new-goal` as `ACTIVE`, version `7`.

- [x] 7.3 QA the deterministic race/tier matrix and the signed-in full-plan path
  - **Description**: Generate 5K, 10K, half, and marathon plans at Steady, Standard, and
    All-In. Confirm materially different plans, previews matching results, and that the
    weekday/club/long-run/taper invariants hold in every week. Use the existing Google
    account for a signed-in replacement smoke path, including the explicit confirmation
    that completed progress is preserved.
  - **Validation**: The local generator matrix and Flutter suite passed. The committed
    `new_goal_replace_smoke.yaml` Maestro flow passed 35 commands on the iPhone 17 Pro
    simulator, covering New Goal → preview → Replace current plan? → Yes → full plan.

---

## Onboarding recommendations

1. **Use the Health & Injury answers.** Three questions, zero effect on the plan today.
   Phase 1.2. Highest-value change here and the clearest safety gap.
2. **Deliver `runningDays`.** Collected, echoed on the summary, then stripped before the
   generator sees it. Phase 4.1.
3. **Use the self-reported experience answer.** Four options on Current Fitness,
   overwritten by a one-line mapping from readiness. Phase 5.1.
4. **Remove the two time-availability questions.** The weekday/weekend split cannot
   describe a user-chosen long-run day. Phase 6.4.
5. **Use `preferredTimeOfDay` and `sameDayOrder`.** Both inert; together they give real
   recovery hours between sessions. Phase 4.5.
6. **Merge Training Preferences into a decision screen.** A full onboarding step currently
   holds one vague question; with the Phase 6.2 preview it earns its place.
7. **Reconsider `canRun10MinLabel` placement.** It only matters for brand-new runners;
   show it conditionally.
8. **Watch & Device** — deferred by decision; revisit when an integration exists.

## Testing Strategy

**Per task**: smallest focused Deno/Dart test, then the fixture matrix through
`dump-plan.ts`, then the characterization diff with every changed number attributed.

**Generator gates**: intensity policy matrix (tier × race × readiness × guardrail ×
health); 30-day ramp-rule tests across history present/sparse/absent; exact ladder curves
per race including deload recovery and taper; peak placement across all fixtures;
selected-weekday, club, and recovery-spacing invariants; quality distribution per race;
and a matrix asserting `buildPrimaryCandidatePlan` never returns a failure `Response`.

**Mobile gates**: profile serialization stays backward compatible with removed fields;
every new string comes from ARB; distances honour unit preference; preview matches
generated output; Maestro covers preference → preview → generation → full plan.

**QA procedure**: follow [`docs/qa-testing-runbook.md`](qa-testing-runbook.md) for every
authenticated QA session, including Supabase deployment, Maestro MCP evidence, shared
Google authentication for RunFlow and Strava, and clean-account reset rules.

## Potential Risks & Gotchas

- **Two brief validators hard-fail generation with no repair pass.**
  `coaching_brief_long_run_above_ceiling` (`plan-rules.ts:4090`) and
  `coaching_brief_weekly_volume_above_max` (`plan-rules.ts:4062`). Task 2.4 must ship in
  the same commit as 2.2.
- **Protected clubs are subtracted from both sides of the volume budget**
  (`plan-rules.ts:4052-4060`). Two six-mile clubs reserve 19.3 km, so the regular-session
  budget is far smaller than the weekly ceiling suggests. This — not the share clamp — is
  what produces micro-runs. Phase 4.3 must reserve minima against the *regular* budget.
- **All-In raises real risk.** The remaining guards are the tier ACWR bound, the absolute
  per-race volume cap, the health gate, and the ramp bounds. Treat all four as
  load-bearing. ACWR is a [contested](https://pmc.ncbi.nlm.nih.gov/articles/PMC12487117/)
  model — a reasonable guard rail, not a guarantee.
- **Raising a ceiling can improve the feasibility verdict.** Phase 0.3 must land before
  Phase 1.3 or the low-volume case gets more dishonest, not less.
- **Removing schema fields is a compatibility risk.** Phase 6.4 makes them optional rather
  than deleting them, so previously saved profiles keep parsing.
- **`plan-rules_test.ts` is 6769 lines** and `adapt-plan` shares `plan-rules.ts`. Budget
  for churn and run adaptation tests from Phase 5 onward.
- **Existing saved plans are untouched.** This affects newly generated plans only.

## Rollback Plan

- Keep schema and brief additions optional so a previous function version reads new profiles.
- Record the prior Supabase function version before deploying; redeploy on regression.
- Keep the Standard tier numerically close to today's balanced defaults where possible, so
  All-In and Steady can be disabled by collapsing the policy table.
- Phase 6 is presentation-only and independently revertable.

## Completion Checklist

- [x] Characterization harness restored; every threshold in this document is an assertion.
- [x] Three tiers produce three materially different plans at all four race distances.
- [x] Health answers change the plan; All-In downgrades with a named reason.
- [x] No fixed duration ceiling remains; the 30-day ramp rule binds instead.
- [x] Taper volume lands in the 41-60% band for every race; running-day count is held.
- [x] Race-pace or stride work survives the taper at Standard and All-In.
- [x] `finalWeekFocus` is a canonical key, not an English sentence.
- [x] Every rest day and reduced session carries and displays a reason, in both locales.
- [x] Time-availability questions removed; old profiles still parse.
- [x] 5K, 10K, half, and marathon each reach their Standard target in the pre-race window.
- [x] Low-volume plans progress honestly or return `notReachable`.
- [x] Selected weekdays and protected clubs preserved in every week.
- [x] Self-reported experience influences workout eligibility within its bound.
- [x] `preferredTimeOfDay` and `sameDayOrder` affect scheduling.
- [x] Preference screen previews the result and matches it within the policy-shaped preview contract.
- [x] Deno, Flutter, and localization verification pass.
- [x] Signed-in Maestro replacement verification passes; the smoke replaces the active
  plan through the confirmation step and lands on the full plan without deleting the
  account or completed progress.

## Notes

- 2026-08-17: Phases 0–6 are implemented and committed task-by-task. The final local
  verification recorded `445 passed` Deno tests, `flutter analyze` with no issues, and
  `851` Flutter tests passing. `flutter gen-l10n` completed successfully.
- 2026-08-17: Deployed `generate-plan` to Supabase project
  `hedwyrmfeaqcqqwbexzf`; the post-deploy function listing reports it `ACTIVE` at version
  `64`. The signed-in Maestro smoke used the existing Google account and did not mutate it.
- 2026-08-17: The first full-plan smoke assertion failed because the button was below the
  initial Plan viewport. The committed flow fix scrolls to the button; the rerun passed
  through Full Plan and verified the localized phase and week-distance labels.
- 2026-08-17 (Pacific): The final replacement QA used the existing Google account and
  selected Marathon, no fixed race date, 5 training days, Saturday long run, and Standard
  training preference. The 18-week/127-session proposal was accepted through the app's
  explicit replacement confirmation. Remote read-back showed the new `new_goal` plan
  active and the prior onboarding plan inactive; completed progress was retained.
- 2026-08-17 (Pacific): The QA uncovered and fixed two runtime contract issues: unsupported
  accepted race-pace targets now downgrade to effort-led sessions before invariant
  validation, and preview candidates receive a temporary plan id for mobile parsing.
  The Flutter proposal parser also normalizes decoded summary maps. The final deployed
  versions are `generate-plan` 65 and `new-goal` 7.
- 2026-08-17 (Pacific): Final verification recorded 446 generator tests, 22 new-goal
  function tests, `flutter analyze` with no issues, and 852 Flutter tests passing.

- 2026-08-17: Supersedes `docs/personalized-marathon-plan-generation-fix-plan.md`. The
  35.5 km personalized marathon target is replaced by an All-In tier target of 35 km,
  available to any runner who chooses it and passes the health gate, alongside first-class
  5K, 10K, and half-marathon structures.
- 2026-08-17: The fixed long-run duration ceiling is removed by decision. The 30-day ramp
  rule and share advisory replace it.
- 2026-08-17: No implementation, account mutation, deployment, or commit is authorized by
  this document alone.
- 2026-08-20 (Pacific): Follow-up live QA found a 5K plan-generation defect. With the
  Thanksgiving race date (`2026-11-26`) and a sub-20 target selected, the app displayed an
  8-week plan whose generated sessions were only easy/long runs; its cached plan ended on
  `2026-10-18`, not the selected race date. The read-only generated-plan snapshot had
  `totalWeeks: 8`, `qualitySessions: []`, `easyRun: 22`, `longRun: 8`, and was created with
  `requestedBy: "onboarding"`.
  - The 8-week result is enforced by `coaching-brief.ts:1316-1323`, where
    `planLengthFor` clamps 5K plans to `DEFAULT_PLAN_WEEKS.fiveK` even when the race is
    farther away.
  - The selected race date is lost between onboarding and calendar construction:
    `professional_plan_input.dart:968-975` sends a full ISO timestamp, while
    `plan-builder.ts:1605,2063-2073` accepts only `YYYY-MM-DD`. The coaching brief can still
    see enough date information to report preparation time, but the calendar falls back to
    the last generated session date.
  - The zero-quality result is caused by schedule capacity, not an injury downgrade. The
    profile has four running days, two protected Run Club anchors on Tuesday and Wednesday,
    and a Saturday long run. `plan-builder.ts:500-505` disables planner-owned quality unless
    at least two non-long-run slots remain, so the remaining planner-owned run is easy.
    The cached coaching snapshot was `raceReady`, allowed up to two quality sessions, and
    applied the requested All-In tier.
  - The accepted sub-20 target was `19:04` (`1144000` ms), but it had no supporting target
    evidence; the snapshot therefore recorded `ambitiousTargetSupported: false`. That
    explains why the target did not force race-pace work, but it does not explain the
    complete absence of quality sessions; the schedule-capacity rule does.
  This is a follow-up defect in the completed plan-generation work. No source code, account,
  or remote data was changed while recording this diagnosis.

## References

- [Rogue Run Coaching — how long should your longest run be](https://www.rogueruncoaching.com/blog/the-long-run-solved-how-long-should-your-longest-run-be-half-amp-full-the-why)
- [Marathon Handbook — weekly mileage by goal](https://marathonhandbook.com/how-many-miles-should-i-run-a-week/)
- [Trail Runner — mastering the long run](https://www.trailrunnermag.com/training/mastering-the-long-run/)
- [Runners Connect — workouts for the 5K](https://runnersconnect.net/workouts-for-the-5k/)
- [Fellrnr — Pfitzinger's Advanced Marathoning](https://fellrnr.com/wiki/Pfitzinger)
- [Bosquet et al. — Effects of tapering on performance: a meta-analysis](https://www.semanticscholar.org/paper/Effects-of-tapering-on-performance:-a-Bosquet-Montpetit/a41517ab5fa06b92568b861e2b1aa32b3003d214)
- [PLOS One 2023 — Effects of tapering on performance in endurance athletes](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0282838)
- [Mujika & Padilla — scientific bases for precompetition tapering](http://robin.candau.free.fr/Mujika_Padilla.pdf)
