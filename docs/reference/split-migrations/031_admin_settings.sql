-- Stage 31: Admin-controlled mission/reward configuration. Admin authorization
-- must be enforced in server endpoints; client roles are not trusted.
create table if not exists public.ppg_game_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.ppg_game_settings enable row level security;
create policy "settings public read" on public.ppg_game_settings for select using (true);
-- No client write policy. Server must verify admin role and append audit records.
