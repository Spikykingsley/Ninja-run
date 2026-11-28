# Stage 8 — Supabase Storage setup

This stage adds private storage buckets and access policies for support attachments and admin announcement media.

## Apply
1. In Supabase, open **SQL Editor**.
2. Run migrations in order:
   - `supabase/migrations/202611270001_core.sql`
   - `supabase/migrations/202611270002_platform_modules.sql`
   - `supabase/migrations/202611270003_storage_setup.sql`
3. Buckets are created as private. Support upload path must start with the authenticated user's UUID (example: `USER_UUID/ticket-file.jpg`). Admin announcement media must be uploaded by an authenticated admin.
4. Use signed URLs for reading private attachments/media. Do not make support files public.


## Configuration
Copy `.env.example` to `.env` and provide the Supabase project URL and anon key. Do not put service-role keys in frontend environment variables.

## Current implementation status
- This stage contains the SQL storage setup only; the app's support upload and announcement-media screens are not yet wired to these buckets.
- The dashboard and ad-provider settings in the UI remain demo placeholders.
- Telegram Mini App authentication, ad provider reward verification, tournament prize payout, and production admin authorization still require integration and testing.
