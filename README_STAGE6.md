# Pure Perfect Games — Stage 6 Consolidated Prototype

This package consolidates the Stage 5 app, Supabase migration groundwork, and adds a user sign-in/register overlay wired to the existing Supabase auth helper. It is still a prototype; demo admin passcode and placeholder dashboard values remain and must not be deployed as production security.

## Setup
1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply migrations in order using Supabase SQL editor: `supabase/migrations/202611270001_core.sql`, then `202611270002_platform_modules.sql`.
4. Run `npm run dev`; use `npm run build` to check compilation.

The current game screens are playable local prototypes. Scores, balance, rewards, ad placements, tournaments, support media and admin operations are not yet fully live-backed.
