-- Security hardening for the initial prototype schema.
-- Apply after 202611270001_core.sql and 202611270002_platform_modules.sql.
-- Clients must never directly edit authoritative balances/scores or submit trusted score rows.
begin;

drop policy if exists "profile owner update" on public.profiles;
drop policy if exists "admin profile update" on public.profiles;
drop policy if exists "scores insert own" on public.game_scores;

-- Admins must use narrowly scoped SECURITY DEFINER functions or server routes.
-- No authenticated client receives direct UPDATE access to profiles or INSERT access
-- to game_scores. The service role used by trusted server code bypasses RLS.

-- Explicitly restrict direct client writes to financial/reward tables.
drop policy if exists "entry self submit" on public.tournament_entries;
-- Tournament entry writes must be performed through a validated server endpoint.
-- Existing admin management policy remains in place.

commit;
