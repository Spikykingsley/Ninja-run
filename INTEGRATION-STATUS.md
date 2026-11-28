# Integration and verification status

## Archive checks
- ZIP integrity: passed (`testzip()` returned no corrupt member).
- Source merge: incoming Stages 17–20 archive is a superset of the previous master; 9 additional files were added.
- Identical duplicate files: skipped; different content was retained in `merge-conflicts/` or stage-specific documentation.
- Active Vite entrypoint: `index.html` -> `src/main.jsx`.
- The unused root-level prototype entrypoint was moved to `legacy/main-prototype.jsx` to avoid confusion.

## Corrections applied in this pass
1. Removed the hard-coded `123456` admin passcode from the active React app.
2. Admin entry now calls the Supabase `is_admin` RPC and only unlocks for an authenticated admin role.
3. Added `supabase/migrations/202611270005_security_hardening.sql` to remove unsafe direct client policies that allowed profile updates and client-submitted score rows; it also disables direct player tournament-entry inserts pending a validated server route.

## Not verified / still required
- Production build and serverless API bundle check: passed in GitHub Actions on `ppg-repair`. Typecheck: not configured/run as a separate command.
- Supabase migrations: not applied to a live/staging project.
- Added authenticated Vercel API routes for profile, achievement/daily reward/mission claims, unlocks, admin settings/missions/player adjustments, and wallet/withdrawal reads and requests. Browser API helpers now attach the current Supabase access token. See `docs/API_DEPLOYMENT.md`.
- Remaining routes/integrations: verified ad-provider callbacks, Telegram initData validation/webhook, tournament endpoints and any UI paths still using unfinished placeholders. See `docs/INTEGRATION.md` and `docs/QA.md`.
- Real provider SDKs, verified ad callbacks, payout automation, Telegram bot/webhook deployment, and anti-cheat scoring are not live-verified.
- Admin data in the active prototype still contains demo placeholders in several screens; server-backed admin panels must replace them before production.
- A secure admin role must be assigned in `public.admin_roles` before the admin RPC will succeed.

## Release decision
This is a consolidated, security-improved source package. It is **not certified production-ready** until the remaining integration checklist is completed against the real Supabase/Vercel deployment.

## Latest implementation pass (2026-11-27)
- Added an installable PWA shell (manifest, app icon, service worker); API requests and personal data are intentionally excluded from offline caching.
- Replaced hard-coded player balance displays with the signed-in profile's stored balance.
- Replaced the mock admin player list and fake overview counters with live Supabase profile/game/tournament/support counts and paginated player reads. Balance/score adjustments call the existing audited `admin_adjust_player` RPC.
- Added `202611270006_unify_player_data.sql` to bridge the duplicate `profiles`/`ppg_wallets` balance, profile/progression stats, and admin-role registries. Apply it only after the migrations named in its header.
- JSX/JavaScript syntax check passed using the installed TypeScript compiler; service-worker syntax and PWA manifest validation passed.
- Full Vite production build has now passed in GitHub Actions on `ppg-repair`. Live Supabase migration execution and end-to-end tests are still pending.
- Connected Coin Rush, Tap Bird and Puzzle Blast result submission to the authenticated `ppg_start_game` / `ppg_submit_game_score` RPC flow. Results are submitted once per completed run; the database validates the session, elapsed time and configured score limit, then updates XP/progression. The PPG wallet/profile bridge mirrors any server-awarded coins into the balance shown in the app. Coin rewards remain disabled by default until an administrator configures a reward rate.


## Additional player-facing integration pass (2026-11-27)
- Replaced the Rewards tab's fake demo claim with the authenticated `ppg_claim_daily_reward` RPC. The UI reads the player's own streak state and enabled daily reward schedule from Supabase; the RPC remains the authority for duplicate-claim prevention and balance/XP awards.
- Added live mission catalog/progress reads and authenticated `ppg_claim_mission` reward claims. Mission completion/progress continues to come only from server-recorded game results.
- Replaced the Wallet tab's empty transaction placeholder with the signed-in player's own `ppg_ledger` history and PPG progression stats.
- Watch Ads remains disabled/unavailable until provider-side reward callbacks can be verified; no client-side click or close action can fabricate a reward.
- Secure withdrawal RPCs are present in the SQL source, and authenticated API endpoints now expose requests, wallet transactions, and admin resolution. Actual TON/bank transfers remain manual and live staging tests are still required.
- Main JSX transpile syntax check passed after these changes. Production bundling has now passed in GitHub Actions. Live database execution remains unverified because no staging Supabase credentials were supplied.

## Referral integration update (2026-11-27)
- Replaced the profile's referral demo placeholder with a live referral panel.
- Reads the signed-in player's referral code and participant-visible referral rows from Supabase under RLS; displays invited count, approved/qualified count, and approved reward total.
- Generates a shareable current-site URL with `?ref=CODE`; accepts a code from that query parameter or Telegram Mini App `start_param` and submits it through `accept_referral_code`.
- Added migration `202611270007_referral_hardening.sql` to serialize one-time referral acceptance, prevent self-referrals, and keep referral writes server-only.
- Important: qualification and payout are not automated. Rows remain pending until a trusted server/admin process approves them. No reward is fabricated or credited by the client.
- The invite URL currently uses the deployed web app URL. A Telegram bot deep link requires the actual bot username and is not guessed.

## Secure withdrawal integration update (2026-11-27)
- Added a withdrawal request form to the Wallet tab with TON, bank, and other payout methods.
- Added atomic server-side reservation: the authenticated RPC validates amount/details, locks the wallet, subtracts the amount, and records both the request and ledger/transaction entries in one database transaction.
- Added an admin Withdrawals tab. Admins can approve, mark paid only with a supplied payment reference, or reject; rejection restores the reserved amount and records a refund transaction.
- Hardened table access so clients can read their own requests but cannot directly create, edit, or delete withdrawal/payment records. Admin access is enforced by the database RPC and RLS.
- Added a migration to align legacy withdrawal-table foreign keys with the active Supabase Auth user IDs.
- Important: the app does not send TON or bank payments automatically. An administrator must make the transfer using the payout details and record the verified transaction reference before marking the request paid. Live database execution is still untested.
