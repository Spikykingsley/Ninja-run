# Stage 10 — Player Support UI

This stage adds a user-facing Support tab and support conversations UI to the Stage 9 app.

## Features
- Start a support thread with a subject.
- View the signed-in user's conversation list.
- Open conversation and read messages.
- Send text and image/video attachments to Supabase Storage.
- Attachment URLs are generated as short-lived signed URLs for display.
- Refreshes messages through Supabase Realtime (when publication is configured) and an 8-second fallback polling interval.
- Support query indexes and realtime publication migration.

## Setup
1. Apply all prior Supabase migrations in order, then `202611270010_support_realtime_indexes.sql`.
2. Confirm the private `support-attachments` storage bucket and policies from Stage 8 migration are applied.
3. Configure `.env` from `.env.example` with the Supabase URL and anon key.
4. Sign in before opening Support. Database policies restrict the user to their own threads.

This is a player-side support UI. Admin inbox/reply screens are still pending; support RLS and schema groundwork exist in prior migrations. Production behavior has not been build-tested because dependencies are not installed in this environment.
