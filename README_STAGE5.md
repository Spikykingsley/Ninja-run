# Pure Perfect Games — Stage 5

Stage 5 adds Supabase schema groundwork for tournaments/results, support inbox with media metadata, announcements/notifications, configurable referral rewards, ad-provider settings, and reward claim records.

## Setup
1. Keep the Stage 4 project files.
2. Apply `supabase/migrations/202611270002_platform_modules.sql` in Supabase SQL Editor after the Stage 4/core migration.
3. Create private Supabase Storage bucket `support-attachments`; configure signed uploads/downloads.
4. Create `announcement-media` bucket and choose public access or signed media URLs.
5. Provider settings are admin-only. Do not place ad network secrets in frontend code or public config.

## Security note
This stage adds database tables and RLS policies; provider reward verification, tournament finalization, prize awarding, broadcasts, upload limits, and UI connections still require server-side functions. Never trust client-submitted scores or ad-completion events.
