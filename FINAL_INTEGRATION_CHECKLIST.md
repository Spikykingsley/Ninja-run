# Stage 33 — Integration and QA checklist

Because the original project source is not in the current workspace, integration and testing are pending. Use this checklist against the actual repository before declaring release-ready.

## Merge and migration review
- [ ] Inspect current repository and identify its framework, auth flow, Supabase client/server helpers, tables and existing game/reward logic.
- [ ] Check for duplicate tables, columns, migrations, API routes and UI before merging.
- [ ] Apply migrations in a disposable Supabase project first.
- [ ] Verify RLS with anonymous, ordinary player, and admin test accounts.

## Gameplay and progression
- [ ] Game sessions submit validated score results; client cannot directly mutate score/balance/XP.
- [ ] Profile stats update after server-confirmed games.
- [ ] XP level curve is consistent between server and client display.
- [ ] Achievements progress, complete and claim exactly once.
- [ ] Daily reward streak handles same-day duplicate, next-day continuation, missed day, timezone/date boundary and 7-day rollover.
- [ ] Mission progress is derived from trusted events and claims are idempotent.
- [ ] Unlocks/ranks are derived from server-side progress.

## Admin and economy
- [ ] Admin role is checked on every privileged route, not only the hidden UI entrance.
- [ ] Admin changes have audit records with actor, target, reason, old/new values and timestamp.
- [ ] Reward configuration validates nonnegative bounded values.
- [ ] Coin/XP rewards are ledgered and transactionally applied.
- [ ] Concurrent claim requests cannot double-credit.

## Security and operations
- [ ] Rate limits and idempotency keys work.
- [ ] Supabase service key never appears in browser code or logs.
- [ ] Error responses avoid leaking secrets or database internals.
- [ ] Test mobile responsive layout, slow network, retry states and offline handling.
- [ ] Run typecheck, lint, production build, migrations and automated tests.
- [ ] Test on a staging deployment before production.
