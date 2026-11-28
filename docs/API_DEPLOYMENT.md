# PPG API deployment and security notes

The Vite browser app is deployed as static assets; files under `api/` are Vercel Node.js serverless functions.

## Required Vercel environment variables

Set these for Preview and Production:

- `VITE_SUPABASE_URL`: project URL used by the browser client.
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key used by the browser client.
- `SUPABASE_URL`: same project URL for API functions (or rely on the VITE alias).
- `SUPABASE_ANON_KEY`: same publishable/anon key for API functions (or rely on the VITE alias).

No service-role key is required by these API routes. Never put a service-role key in a `VITE_*` variable or browser bundle.

The browser API helper obtains the current Supabase access token and sends it as a Bearer token. Server functions validate it with Supabase Auth and perform queries/RPCs using that user's JWT, so database RLS and SECURITY DEFINER role checks remain active.

## Implemented API routes

- `GET /api/profile`
- `POST /api/achievements/claim`
- `GET /api/rewards/daily/status`
- `POST /api/rewards/daily/claim`
- `GET /api/missions`
- `POST /api/missions/claim`
- `GET /api/progression/unlocks`
- `GET /api/admin/settings`, `PUT /api/admin/settings`
- `POST /api/admin/missions`
- `POST /api/admin/player-adjustment`
- `GET /api/wallet/transactions`
- `GET /api/wallet/withdrawals`, `POST /api/wallet/withdrawals`
- `GET /api/admin/withdrawals`, `PATCH /api/admin/withdrawals`

Every route requires a valid Supabase session. Admin routes additionally call `is_admin()` before doing anything privileged. Withdrawal creation/resolution calls the atomic database RPCs; a paid status requires a payment reference and does not itself send funds.

## Still required before production

1. Apply the SQL migrations to a disposable/staging Supabase project in documented dependency order, then inspect and resolve any conflicts with existing live schema before production.
2. Create test users and an administrator in the appropriate admin role table; verify ordinary users cannot call admin endpoints or read other users' records.
3. Configure Vercel environment variables and deploy a Preview.
4. Smoke-test login, profile, reward claims, mission claims, admin adjustments and withdrawal reservation/refund/paid flows against staging.
5. Implement and independently verify provider-specific ad reward callbacks, Telegram Mini App initData validation/bot webhook, tournament routes and remaining integrations before enabling those features.

A successful Vite build and API bundle check establish compile-time validity only. They do not establish database connectivity, migration success, payout completion or production readiness.
