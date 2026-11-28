# Pure Perfect Games — integration update

This package is an improved integration build, not a production-certified release.

## Included in this update
- Installable PWA shell: app manifest, SVG/PNG icons, standalone display configuration and service worker.
- Static app shell can be cached for return visits; API requests and personal data are not cached.
- Player balance labels now read the authenticated profile balance instead of the previous fixed demo amount.
- Admin overview and player list now read real Supabase data, page through the full player list, and use the audited `admin_adjust_player` RPC for balance/score changes.
- New `202611270006_unify_player_data.sql` bridges legacy `profiles` with PPG wallet/progression tables and mirrors administrator role registries.

## Required before live launch
1. Apply the migrations in the documented dependency order, including `027-033-completion.sql` before `202611270006_unify_player_data.sql`.
2. Confirm the live database schema and run the migrations in a staging Supabase project first.
3. Add the trusted admin user through Supabase SQL after the migration; the role bridge will mirror it to the other admin registry.
4. Add Vercel environment values from `.env.example` (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`). Never put the Supabase service-role key in `VITE_*` variables or browser code.
5. Complete remaining protected APIs and provider integrations: verified game sessions from the game UI, ad provider verification, referrals, daily rewards/missions UI, withdrawals/payout processing, and Telegram bot authentication/webhook.
6. Install dependencies and pass a production Vite build, then test with player/admin accounts on staging.

## Verification in this environment
- `src/main.jsx` JSX/JavaScript transpile syntax: passed.
- Service worker JavaScript syntax: passed.
- PWA manifest JSON: passed.
- Full production build: not run; `npm install` timed out before dependencies were available.
- Live Supabase migration execution: not run; no project connection was supplied.
- Connected the three playable games to the authenticated PPG game-session and score-submission RPCs. Server-side session duration and score-limit checks are applied; accepted results update progression and XP. Coin rewards remain zero by default until the reward configuration is deliberately set.


## Player rewards and wallet UI pass
- Daily reward screen now loads the authenticated player's streak and configured reward, and claims through the protected `ppg_claim_daily_reward` database RPC.
- Missions now load from the enabled Supabase catalog, display player progress, and claim through `ppg_claim_mission`.
- Wallet now shows the player's ledger entries and recorded progression statistics.
- Ads and withdrawals remain intentionally unavailable pending verified ad provider integration and secure payout processing.
- JSX transpile syntax passed; Vite production build and live Supabase tests are still pending.

### Referral integration
- Added live referral code, referral counts, approved reward total, share link, and one-time referral-code acceptance UI.
- Added a hardened Supabase RPC migration for one-time referral acceptance and client read-only referral access.
- Referral qualification/reward approval remains server/admin controlled and must be connected before rewards can be paid.

### Secure withdrawal flow
- Added a Wallet withdrawal form and player withdrawal history.
- Withdrawal requests now reserve funds atomically through a database RPC; rejected requests refund automatically.
- Added an admin withdrawal queue with approve, reject/refund, and mark-paid-after-verification actions.
- No automatic TON/bank transfer is claimed or enabled; payment still requires an external transfer and verified reference.
