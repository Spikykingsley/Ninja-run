# Pure Perfect Games — Supabase and Vercel launch guide

This guide is for the current source package. It does not mean the project is already deployed or that its SQL has been tested against your Supabase project.

## Important safety rules

- Never put a Supabase `service_role` / secret key in Vite variables, frontend code, GitHub, or chat.
- The browser app uses only `VITE_SUPABASE_URL` and the Supabase publishable/anon key.
- Do not enable real-money or token payouts, ad rewards, or game coin rewards until the database migrations and live tests have passed.
- Apply SQL files one at a time in the order below. If a file reports an error, stop and share the full error before running later files. Do not rerun a partially failed file blindly.
- Use the `supabase/migrations/` folder. Do not separately run duplicate SQL copies from the root `migrations/` folder.

## Part A — Create the Supabase project

1. Open https://supabase.com/dashboard and sign in.
2. Choose **New project**.
3. Select or create an organization.
4. Project name: `pure-perfect-games`.
5. Choose a strong database password and save it somewhere private. Do not send it in chat.
6. Choose a region close to your users (for Nigeria, select the nearest available region with acceptable latency).
7. Create the project and wait until its status is ready.
8. Open **Project Settings → API** (or **API Keys**, depending on the dashboard layout). Copy the Project URL and the publishable/anon public key. Do not copy or expose the `service_role` / secret key.

## Part B — Apply the database SQL

Open **SQL Editor → New query**. For each file below, open the matching file in `supabase/migrations/`, copy its complete contents, paste into a fresh SQL Editor query, and click **Run**. Wait for success before moving to the next file.

Run in this order:

1. `202611270001_core.sql`
2. `202611270002_platform_modules.sql`
3. `202611270003_storage_setup.sql`
4. `202611270004_tournament_referral_functions.sql`
5. `202611270005_security_hardening.sql`
6. `018_backend_core.sql`
7. `020_tournaments.sql`
8. `021_referrals.sql`
9. `022_support.sql`
10. `023_announcements.sql`
11. `024_wallet_withdrawals.sql`
12. `025_ad_reward_config.sql`
13. `026_leaderboards.sql`
14. `027-033-completion.sql`
15. `202611270006_unify_player_data.sql`
16. `202611270007_referral_hardening.sql`
17. `202611270008_secure_withdrawals.sql`
18. `202611270010_support_realtime_indexes.sql`

These files span the original application schema and the later PPG gameplay/wallet schema. The later bridge migrations depend on both sets, which is why the order matters. This sequence still needs to be validated against the actual Supabase project; stop on the first SQL error and send the error text/screenshot.

## Part C — Create your admin account

1. In Supabase, open **Authentication → Users** (or **Users**).
2. Create/sign up the email account you will use to administer the game. You can sign up through the app after Vercel is deployed, or create/invite the user through Supabase Auth.
3. Copy that user's **User UID** from the Auth users list.
4. Only after the migrations above have succeeded, open SQL Editor and run the following after replacing the placeholder with the UID:

```sql
insert into public.admin_roles(user_id, role)
values ('PASTE-AUTH-USER-UUID-HERE', 'super_admin')
on conflict (user_id) do update set role = 'super_admin';
```

5. Keep the UID private where practical. Never make yourself admin by changing frontend code. The database role is the authority.

## Part D — Push the project to GitHub

1. Extract the ZIP on your computer.
2. Open the extracted `pure-perfect-games` folder in your Git client or terminal.
3. Confirm `.gitignore` is present. It prevents `.env` and `node_modules` from being committed.
4. Create a new **private** GitHub repository named `pure-perfect-games` (or use the repository you have explicitly chosen for this project).
5. Upload/push the project contents, including `package.json`, `index.html`, `src/`, `public/`, `supabase/`, and the documentation. Do not upload `.env` or any secret key.

If using GitHub's web upload, upload the extracted folder contents, not the ZIP file itself.

## Part E — Deploy with Vercel

1. Open https://vercel.com/dashboard and sign in.
2. Choose **Add New → Project** and import the Pure Perfect Games GitHub repository.
3. Framework preset: **Vite**.
4. Root directory: `./` (the repository root containing `package.json`).
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Before deploying, add these Environment Variables for **Production**, **Preview**, and **Development**:
   - `VITE_SUPABASE_URL` = your Supabase Project URL.
   - `VITE_SUPABASE_ANON_KEY` = your Supabase publishable/anon public key.
8. Do not add `SUPABASE_SERVICE_ROLE_KEY` as a `VITE_` variable. Do not put the service-role key in this frontend-only project.
9. Click **Deploy** and wait for the build result. If it fails, copy the complete build log and share it; do not guess at fixes.
10. After a successful deploy, open the Vercel domain on a phone and test sign-up/sign-in. If you change environment variables, redeploy so the new build receives them.

## Part F — First live checks

Do these only after the SQL and deployment steps succeed:

- Create a normal test account and verify sign-up, sign-in, sign-out, and profile loading.
- Verify the account can play each available game and the server records the result.
- Verify daily reward and mission status load and claims are protected against duplicate claims.
- Verify referral code display and one-time code acceptance using two test accounts.
- Verify a withdrawal request reserves the balance exactly once; test rejection/refund before any real payout.
- Sign in with the admin account and verify the admin screen recognizes the database role.
- Test admin adjustments using small test values and confirm the ledger/audit trail.
- Check browser console and Supabase logs for errors.

Do not use real user funds or announce payouts until these checks pass and the actual payout process is separately configured and tested. TON/bank transfers are not automatically sent by this source package; admin payment marking is an accounting action after a transfer is independently verified.

## What is not configured by this guide

- Telegram bot token, bot webhook, and Telegram Mini App signed-init-data verification.
- Monetag/Adsgram server-side callback verification and reward issuance.
- Automated TON/bank payout execution.
- Live tournament operations and any remaining admin panels that are still scaffolds.

Those require provider credentials and secure server-side endpoints. Do not simulate successful ad clicks or payments.
