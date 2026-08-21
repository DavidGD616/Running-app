---
name: striviq-qa
description: Run authenticated StrivIQ mobile QA for plan generation, Google/Strava auth, and Supabase-backed flows with Maestro MCP.
---

# StrivIQ QA

Use this skill whenever the user asks to test, reproduce, verify, or QA an authenticated
StrivIQ app flow, especially onboarding, plan generation, Google sign-in, Strava
connection, account reset, or remote plan data.

This skill defines the QA workflow; it does not by itself authorize destructive account
deletion or remote deployment. Follow the user's current authorization and stop before a
destructive action when the target account or Supabase project is ambiguous.

## Required invariants

- Use the existing Maestro MCP for all device automation. Do not substitute manual
  tapping or another browser/mobile automation system.
- Deploy the current Supabase state before every authenticated QA session, even when
  the project has no real users.
- Use the same existing Google account for StrivIQ sign-in and Strava sign-in. Tap the
  already-present account in both Google account choosers; do not create a second account.
- For a clean-account test, delete the actual designated QA Supabase account when it
  already exists. Signing out or clearing local state is not an account reset.
- Never put passwords, OAuth tokens, service-role keys, or personal credentials in a
  Maestro flow, command, screenshot, or commit.

## Before opening StrivIQ

Record the branch, commit, exact test inputs, Google identity, whether the test is a
continuation or clean-account run, Maestro device ID, and flow name. Confirm the
Supabase project ref is `hedwyrmfeaqcqqwbexzf`.

If the project, Google account, or reset target is not unambiguous, stop and resolve it
before changing remote state.

## Deploy Supabase first

Run from the repository root. Link the CLI to the verified project when needed, then
check and apply pending migrations:

```sh
SUPABASE_PROJECT_REF=hedwyrmfeaqcqqwbexzf

supabase db push --linked --dry-run
supabase db push --linked
```

Deploy every changed Edge Function. For the authenticated plan-generation flow, deploy
the functions used by account reset, Strava, and plans:

```sh
supabase functions deploy delete-account --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy strava-oauth --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy strava-sync --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy generate-plan --project-ref "$SUPABASE_PROJECT_REF"
supabase functions deploy new-goal --project-ref "$SUPABASE_PROJECT_REF"
```

Also deploy `edit-goal`, `change-schedule`, `adapt-plan`, or any other function touched
by the scenario. Do not use `--prune` during QA. Record deployment success and function
versions before launching the app. If there are no pending changes, still run and record
the checks; never test against an unverified or stale Supabase deployment.

## Maestro MCP workflow

Use the available Maestro tools in this order:

1. `mcp__maestro__list_devices` — select and record an active device ID.
2. `mcp__maestro__inspect_screen` — inspect the hierarchy before targeting controls.
3. `mcp__maestro__run` — run a complete flow that starts with `launchApp` and the app ID.
4. Inspect again after each meaningful state transition.
5. Use `mcp__maestro__take_screenshot` at authentication, Strava-connected, plan-ready,
   and full-plan checkpoints.

Copy selectors from the inspected hierarchy and re-inspect when Google or Strava changes
the external screen. Use `mcp__maestro__cheat_sheet` before unfamiliar commands. A QA
result is incomplete without the Maestro result and checkpoint evidence.

## Authenticate the same Google account

For StrivIQ:

1. Launch with Maestro and tap **Continue with Google**.
2. Tap the existing designated QA Google account in the chooser.
3. Confirm StrivIQ reaches the expected signed-in route.

For Strava:

1. Start **Connect Strava** from the signed-in StrivIQ app.
2. Choose **Continue with Google** and tap the same Google account.
3. Confirm the returned Strava identity and StrivIQ connected state.

If multiple accounts are shown or the expected account is missing, stop and record the
state instead of guessing.

## Reset the QA account for a clean run

Use this for a first-plan, onboarding, OAuth, or other test that requires no existing
StrivIQ account state:

1. Verify the project ref and exact QA Google identity again.
2. In StrivIQ, open **Settings → Delete account** and confirm the destructive dialog.
   This uses the deployed `delete-account` function, deletes the authenticated Supabase
   user, and clears local StrivIQ state.
3. Assert with Maestro that the app returns to the welcome/auth route.
4. If the in-app flow is unavailable, delete only the exact QA user in the Supabase
   Dashboard after matching project and identity. Never use a broad SQL delete and never
   delete the external Strava account.
5. Relaunch StrivIQ and repeat the same Google and Strava sign-in flow.

This reset is intentionally destructive and is limited to the designated QA account.

## Plan-generation checkpoints

For every generated plan, verify in the UI and available remote/read-only plan state:

- race distance and date become the generated race day;
- the week count follows the calendar interval rather than a stale/default cap;
- selected running days and protected club sessions remain intact;
- appropriate quality work appears when schedule capacity permits it;
- unsupported ambitious targets are handled transparently and do not force unsafe target
  sessions;
- plan-ready, weekly-plan, session-detail, and full-plan screens agree;
- the plan has the intended request lineage (`onboarding`, `new_goal`, or the scenario
  under test).

For the known 5K regression, assert that the Thanksgiving date is honored, preparation is
not silently capped at eight weeks, and protected club/long-run commitments do not turn
the entire plan into easy runs.

## Evidence and stop conditions

Record the branch/commit, project ref, deployment output and versions, Maestro device and
flow, screenshots, exact inputs, account-reset state, plan metadata/session distribution,
and the first failing screen or remote error.

Stop if deployment fails, the device is unavailable, Google identity is ambiguous, the
account deletion target cannot be verified, or the observed plan state is inconsistent
with the requested scenario. Do not claim QA passed without deployment, same-account
authentication, reset-state evidence when applicable, and Maestro evidence.
