Strava-Led Athlete Evidence Plan
Summary
Make Strava the primary factual source whenever it contains at least one usable run. Remove all “strong/weak data” gating from plan creation: low weekly volume, low frequency, missing pace, or a recent lighter week change the plan interpretation—not whether Strava is used.
Manual fitness remains available only when Strava returns zero usable runs. Manual onboarding continues to own goal, race date, preferred days, long-run day, club commitments, health, and life context.
Commit discipline
The branch currently has unrelated screenshots, temporary files, and uncommitted race-engine work. Before this plan begins, create a separate clean baseline commit for the already-completed v2 work. Never stage screenshots, private activity data, temporary tests, reports, or OAuth lockfiles.
Each task below includes one scoped commit containing only that task’s source and test files.
Tasks
1. Retain a year of Strava activity history
Change strava-sync from an 84-day fetch to a 12-month fetch.
Request 200 activities per page, paginate until empty, retain the existing rate-limit pause, and cap a sync at 1,200 activities. Return a non-sensitive historyTruncated metadata flag if the cap is reached.
Persist the normalized summaries already used by plan generation.
Change the plan-generation query from 120 to 1,200 summaries so its evidence matches the synced history.
Add synthetic sync tests for 12-month boundaries, pagination, cap/truncation, and persistence. Do not use any real account data.
Commit: feat(strava): retain a year of activity history
2. Build a multi-horizon Strava athlete profile
Replace the all-or-nothing confidence interpretation with separate, factual evidence layers:Current base: median weekly volume, run frequency, and typical long run from the latest six completed weeks.
Recent state: latest 7–14 days, including the most recent run and comparison with the durable base.
Experience: consistency and verified historic long-run ceiling from the last 3–12 months.
Pace: use available pace evidence; absence of pace means effort-first workouts, not manual fallback.

Add hasUsableRunHistory to the mobile and backend Strava profile contracts.
Keep legacy dataConfidence only for reading old snapshots; it must no longer drive user-facing copy, source selection, or plan eligibility.
Preserve incomplete current weeks from the durable baseline while still using their runs for recent-state recovery decisions.
Commit: feat(strava): derive multi-horizon athlete evidence
3. Make plan generation Strava-first
For every profile with hasUsableRunHistory == true, submit fitnessSource: strava and retain the Strava profile through onboarding and generation.
Remove the medium/limited fallback path that clears Strava fitness and opens manual fitness.
Remove dataConfidence checks from the backend evidence resolver, schema validation, coaching brief, and plan rules. Each decision must use the relevant evidence layer instead:current base for opening weekly load;
recent state for first-block conservatism or recovery;
experience for long-run guardrails;
pace evidence for pace prescription;
race and schedule inputs for workout placement.

Keep manual-only generation strictly for zero usable Strava runs or an unlinked account. Existing plans remain unchanged; a newly created or regenerated plan uses the new behavior.
Commit: feat(plan): make linked Strava data authoritative
4. Keep the analysis screen, remove the misleading gate
Keep the existing Strava analysis screen and layout.
Replace “Strong data,” “Weak data,” and “No useful data” as plan-quality judgments with a neutral Strava-led summary:activity range and run count;
current base;
verified endurance history;
recent-state note when relevant.

With any usable runs, the primary action always continues with Strava to race setup.
With zero usable runs, explain that no running activities were found and send the user to manual fitness.
Remove the manual-fitness action for connected accounts that have usable runs.
Update English and Spanish ARB copy and regenerate localization output.
Commit: feat(onboarding): present Strava-led analysis
5. Lock the behavior with synthetic tests and Android acceptance testing
Add Flutter tests proving:1 run/week and 5 miles/week still continue with Strava;
3–6 runs/week and higher mileage preserve Strava as the source;
a run in the current partial week affects recent state but not the six-week baseline;
zero usable runs alone opens manual fitness;
no screen shows “Weak data.”

Add backend tests proving:low-volume, sparse, regular, and high-volume synthetic histories all resolve as Strava-led;
manual bucket values never replace available Strava volume, frequency, or long-run facts;
a missing pace signal changes workout prescription, not source selection;
repeated identical input produces identical evidence and plan output.

Run backend Deno tests, Flutter analysis/tests, then a live Android Maestro acceptance test using a linked account. Pause for browser authentication; commit no activities, tokens, screenshots, or account-derived fixtures.
Commit: test(strava): cover Strava-led plan creation
Public contract changes
StravaCoachingProfile gains hasUsableRunHistory and multi-horizon evidence fields.
dataConfidence remains accepted for backward compatibility but is deprecated and has no authority over plan source or eligibility.
ProfessionalPlanInput permits manual fitness only for manual-source plans; Strava-source plans use Strava facts plus existing schedule, health, and goal fields.
Sync metadata gains historyTruncated so a capped history is observable without exposing activities.
Rollout and verification
Deploy strava-sync before the mobile build so the next sync begins retaining 12 months.
Deploy generate-plan next; new and regenerated connected-user plans become Strava-led.
Release to internal Android testers.
Verify representative sparse, regular, and high-volume accounts produce plans from their actual history and never receive a manual fallback because of a label.
Assumptions
The current UX structure stays intact; only Strava analysis semantics and routing change.
Automatic post-run plan adaptation remains out of scope.
“Manual only when zero runs” means no manual-fitness replacement flow for any connected account with at least one valid running activity.
Strength remains an invisible scheduling constraint under the existing v2 plan work and is not part of this change.
