# Route wiring guide (framework-neutral)

The files in `src/server/rpc-adapter.ts` are intended to be called by server routes/actions after authentication. For every route:

1. Create a Supabase server client using the current request's cookies/session.
2. Call `auth.getUser()` and reject unauthenticated requests (401).
3. Parse and validate body schema and reject oversized/invalid input.
4. Call the matching helper with that session-bound client.
5. Return JSON and translate safe domain errors to 400/409; do not expose stack traces or database secrets.

Suggested route-to-helper mapping:
- POST `/api/games/start` → `startGame(client, gameKey)`
- POST `/api/games/submit-score` → `submitScore(client, sessionId, score)`
- POST `/api/rewards/daily/claim` → `claimDaily(client)`
- POST `/api/achievements/claim` → `claimAchievement(client, achievementId)`
- POST `/api/missions/claim` → `claimMission(client, missionId)`
- GET `/api/progression/unlocks` → query catalog/player unlocks and call `syncUnlocks(client)` first
- POST `/api/admin/player-adjustment` → adminAdjust; RPC re-checks admin role
- PUT `/api/admin/settings` → adminSetSetting; RPC re-checks admin role
- POST `/api/admin/missions` → adminCreateMission; RPC re-checks admin role

Profile GET must query `ppg_player_progress`, `ppg_wallets`, achievements catalog and player's achievements with the session client. Daily status GET reads state/claim/config tables and computes today's UTC claim status. Mission GET joins enabled missions with player's own progress. Unlock GET joins rules with own unlocked rows. Never use a client-supplied player UUID for these reads; derive `auth.uid()` through the authenticated client.

## Admin bootstrap
An owner must insert the initial admin account into `ppg_admins` using Supabase SQL editor (replace UUID with the trusted account ID):

```sql
insert into public.ppg_admins(user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;
```
Do not expose an admin-bootstrap route. Admin mutations are audited.

## Existing app merge
Copy/move the migration only after inspecting current migrations and checking table naming conflicts. Import the React panels where your existing app routes/layouts are. Adapt the route helpers to the framework already used by the game. These modules do not replace existing game code or other feature packages.
