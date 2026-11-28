# Pure Perfect Games — Stage 4: Auth foundation

This stage adds an Auth helper module and an auth-linked profile creation trigger/policies to the Stage 3 project.

## Setup
1. Create a Supabase project.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply `supabase/migrations/202611270001_core.sql` in the Supabase SQL Editor.
4. Install dependencies with `npm install`, then run `npm run dev`.

## Auth helper API
- `registerPlayer({email,password,username,displayName,referralCode})`
- `loginPlayer({email,password})`
- `logoutPlayer()`
- `getCurrentPlayer()`

This stage supplies backend authentication helpers and database profile provisioning. The visible UI is still a prototype and does not yet call these helpers; integration and build verification remain upcoming. Configure Supabase email confirmation/password policies before production.
