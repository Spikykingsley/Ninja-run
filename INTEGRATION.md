# Pure Perfect Games — remaining stages integration pack

This is a **source foundation pack**, not an integrated application build. It assumes a React/TypeScript frontend and Supabase Auth/Postgres. API helper paths are contracts; protected server endpoints still need implementation in the project's existing framework.

## Included stages
- 27: Profile, XP, levels, achievement schema and claim API helper.
- 28: Daily login rewards, 7-day streak schema and claim helper.
- 29: Missions/quests schema and API helper.
- 30: Unlock/rank schema and progression API helper.
- 31: Admin settings schema and API helpers.
- 32: Security validation checklist.

## Apply migrations
Apply SQL migrations in numerical order using Supabase migrations/SQL editor. Review policies alongside existing project RLS; these migrations intentionally do not add client-side write access to authoritative tables.

## Required server routes (not supplied in this pack)
- GET `/api/profile`
- GET `/api/achievements`
- POST `/api/achievements/claim`
- GET `/api/rewards/daily/status`
- POST `/api/rewards/daily/claim`
- GET `/api/missions`
- POST `/api/missions/claim`
- GET `/api/progression/unlocks`
- GET/PUT `/api/admin/settings`
- POST `/api/admin/missions`

All routes must use server-side auth and Supabase service role only in server environment. Do not expose service role keys to browser bundles.

## Integration caution
The source archive has now been extracted into the `ppg-repair` branch and the Vite production build passes in GitHub Actions. This does not complete the protected server routes listed above or verify the live Supabase schema, RLS, payment/ad-provider callbacks, Telegram authentication, or deployment. Review the existing `main` branch and live database before merging or applying migrations; avoid duplicate migrations/tables and preserve existing game logic.
