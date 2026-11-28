-- Stage 29: Missions / quests
create table if not exists public.ppg_missions (
  id text primary key,
  title text not null,
  description text not null,
  metric text not null check(metric in ('games_played','score','coins_earned','referrals','ad_views')),
  target bigint not null check(target > 0),
  reward_coins bigint not null default 0 check(reward_coins >= 0),
  reward_xp bigint not null default 0 check(reward_xp >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  enabled boolean not null default true
);
create table if not exists public.ppg_player_missions (
  player_id uuid not null references auth.users(id) on delete cascade,
  mission_id text not null references public.ppg_missions(id) on delete cascade,
  progress bigint not null default 0 check(progress >= 0),
  completed_at timestamptz,
  claimed_at timestamptz,
  primary key(player_id, mission_id)
);
alter table public.ppg_missions enable row level security;
alter table public.ppg_player_missions enable row level security;
create policy "active missions read" on public.ppg_missions for select using (enabled);
create policy "mission progress own read" on public.ppg_player_missions for select using (auth.uid() = player_id);
-- Progress updates and claims are server-side only.
