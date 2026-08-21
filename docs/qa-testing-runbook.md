---
status: active
updated: 2026-08-20
---

# QA Testing Runbook

This is the required procedure for authenticated, Supabase-backed QA of the RunFlow
app. It applies to plan generation, onboarding, Google authentication, Strava
connection, account reset, and any flow that reads or writes remote app data.

## Non-negotiable rules

1. Use the existing Maestro MCP for device automation. Do not replace it with manual
   tapping, a different browser automation tool, or an unrecorded ad-hoc flow.
2. Deploy the current Supabase state before every QA session. A clean test account does
   not remove this requirement.
3. Use the same existing Google account for RunFlow sign-in and Strava sign-in. Tap the
   already-present account in the Google account chooser; do not create a second account.
4. If a fresh-account test is required and the QA account already exists, delete the
   actual QA Supabase account before starting over. Signing out or clearing local app
   state is not an account reset.
5. Never delete an account, database row, or external Strava account by broad match. The
   destructive reset is limited to the verified QA account in the verified Supabase
   project.

## 1. Record the test identity and scope

Before touching the app, record:

- branch and commit under test;
- Supabase project ref: `hedwyrmfeaqcqqwbexzf`;
- Google account identity used for both RunFlow and Strava;
- whether this is a continuation test or a fresh-account test;
- the exact onboarding inputs, race date, target, training days, club commitments,
  and training preference;
- the Maestro device ID and flow name.

Do not put Google passwords, OAuth tokens, service-role keys, or other secrets in a
Maestro YAML file, command, screenshot, or commit.

## 2. Deploy Supabase before QA

Run this from the repository root. Link the CLI to the project if the local checkout
is not already linked.

```sh
SUPABASE_PROJECT_REF=hedwyrmfeaqcqqwbexzf

supabase db push --linked --dry-run
supabase db push --linked
```

Deploy every Supabase Edge Function changed by the branch. For the authenticated
plan-generation path, deploy the functions used by the reset, Strava, and plan flows:

```sh
supabase functions deploy delete-account --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy strava-oauth --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy strava-sync --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy generate-plan --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy new-goal --project-ref "$SUPABASE_PROJECT_REF"
```

Also deploy `edit-goal`, `change-schedule`, `adapt-plan`, or any other function touched
by the QA scenario. Do not use `--prune` during QA. Record the successful deployment
output and function versions before opening the app.

If there are no pending migrations or function changes, still run the checks above and
record that the remote project was checked and the functions were deployed or confirmed
current. Never test against an unverified/stale Supabase deployment.

## 3. Use Maestro MCP for the complete device flow

Use the existing Maestro MCP tools in this order:

1. `mcp__maestro__list_devices` — choose a running device and record its exact ID.
2. `mcp__maestro__inspect_screen` — inspect the current hierarchy before selecting a
   control.
3. `mcp__maestro__run` — run one complete YAML flow with `launchApp` and the app ID.
4. `mcp__maestro__inspect_screen` after every meaningful state transition.
5. `mcp__maestro__take_screenshot` at authentication, Strava-connected, plan-ready, and
   full-plan checkpoints.

Use selectors copied from the inspected hierarchy. Re-inspect instead of guessing when
an external Google or Strava screen changes. Use `mcp__maestro__cheat_sheet` before
authoring an unfamiliar Maestro command. A QA result is incomplete without the flow
result and checkpoint evidence.

## 4. Authenticate with the same Google account

### RunFlow

1. Launch the app with Maestro.
2. Tap **Continue with Google**.
3. When the Google account chooser appears, tap the existing QA Google account.
4. If more than one account is shown or the expected account is missing, stop and
   record the state; do not guess or create another account.
5. Confirm that the app reaches the expected signed-in route.

### Strava

1. From the signed-in app, start **Connect Strava** with Maestro.
2. Complete Strava authentication by choosing **Continue with Google** and tapping the
   same Google account used for RunFlow.
3. Confirm the returned Strava identity and the app's connected state before continuing.
4. Do not substitute a direct Strava password or a different Google account.

The Google identity is the test invariant; the app's Supabase user and Strava connection
must belong to that same test identity.

## 5. Reset the QA account when a clean test is required

Use this reset before a first-plan, onboarding, OAuth, or other test that requires an
account with no existing app state:

1. Verify the Supabase project ref and the exact QA Google identity one more time.
2. In the app, open **Settings → Delete account** and confirm the destructive dialog.
   This invokes the deployed `delete-account` function, deletes the authenticated
   Supabase user, and clears the app's local state.
3. Assert with Maestro that the app returns to the welcome/auth route.
4. If the in-app delete flow is unavailable, use the Supabase Dashboard to delete only
   the exact QA user after matching both the project and user identity. Do not run a
   broad SQL delete or delete an external Strava account.
5. Relaunch the app and repeat the Google and Strava sign-in steps above with the same
   Google account.

This reset is intentionally destructive and is allowed only for the designated QA
account. It is not performed as part of editing this runbook.

## 6. Plan-generation QA checkpoints

For every generated plan, capture the inputs and verify the result in both the UI and
the available remote/read-only plan state:

- selected race distance and race date become the generated race day;
- the number of weeks matches the calendar interval rather than a stale/default cap;
- selected running days and protected club sessions remain intact;
- the plan contains appropriate quality work when schedule capacity permits it;
- an ambitious target without supporting evidence is handled transparently and does not
  silently force unsafe target sessions;
- plan-ready, weekly-plan, session-detail, and full-plan screens agree;
- the generated plan is tied to the intended request lineage (`onboarding`, `new_goal`,
  or the scenario under test).

For the 5K regression recorded in
`docs/training-intent-plan-generation-plan.md`, specifically assert that a Thanksgiving
date is honored, preparation is not silently capped at eight weeks, and the protected
club/long-run schedule does not incorrectly turn the entire plan into easy runs.

## 7. QA evidence and handoff

Attach or record:

- branch, commit, Supabase project ref, deployment output, and function versions;
- Maestro device ID, flow YAML/path, pass/fail result, and screenshots;
- Google/Strava identity confirmation without exposing credentials;
- whether the account was continued or deleted and recreated;
- exact inputs and observed plan metadata/session distribution;
- any failure with the first failing screen, inspected hierarchy, and remote error.

Do not claim QA passed if Supabase deployment, same-account authentication, account
reset state, or Maestro evidence is missing.
