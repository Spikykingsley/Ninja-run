# Stage 2 — Backend & Admin groundwork

## Included
- Supabase client setup (environment-driven)
- Auth-linked player profile schema
- Player balances, scores, level and XP fields
- Game score history table
- Referral records
- Balance ledger
- Admin roles table and admin-only adjustment RPC
- Admin audit log
- Balance and score leaderboard view
- Row-level security policies

## Setup
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/migrations/202611270001_core.sql`.
3. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Project Settings → API.
4. Run `npm install`, then `npm run dev`.
5. Create the account you intend to use as administrator in Supabase Auth.
6. In SQL Editor, replace the UUID below with that account's Auth user UUID and run:
   `insert into public.admin_roles(user_id,role) values ('YOUR-AUTH-UUID','super_admin');`

## Important security notes
- Never place the Supabase service-role key in a browser `.env` or frontend code.
- The hidden seven-tap entry is a UI concealment feature only; authorization is enforced by `admin_roles` and the server-side `is_admin()` checks.
- Admin score/balance adjustments use the `admin_adjust_player` RPC and require admin role. A reason is required; negative adjustments cannot make values negative.
- Stage 2 is backend groundwork, not yet a fully wired admin interface or production anti-cheat. Game-score submissions still need server-side validation before real rewards are enabled.
- Keep rewards and balances as demo-only until all server-side validation, abuse prevention and testing are complete.
