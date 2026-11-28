# Environment configuration guidance

Set these secrets in your deployment platform and server environment. Do not commit real secrets.

Expected integration values (names may vary with your app):
- `VITE_SUPABASE_URL` — public project URL
- `VITE_SUPABASE_ANON_KEY` — public anon key (safe only with correct RLS)
- `SUPABASE_SERVICE_ROLE_KEY` — server-only secret; never prefix VITE_
- `TELEGRAM_BOT_TOKEN` — server-only token; never expose to browser
- `ADMIN_USER_IDS` or secure role mapping — enforce on server/database, not hidden UI
- Ad network IDs/placement IDs — provider-specific configuration; public placement IDs are not equivalent to secret credentials

Do not deploy with demo passcodes, mock auth, client-only reward credits, or unverified score submission.
