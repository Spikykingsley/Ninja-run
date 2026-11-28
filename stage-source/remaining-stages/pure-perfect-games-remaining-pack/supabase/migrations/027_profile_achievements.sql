-- Stage 27: Profile, XP and achievements foundation
create table if not exists public.ppg_player_progress (
  player_id uuid primary key references auth.users(id) on delete cascade,
  xp bigint not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  games_played bigint not null default 0 check (games_played >= 0),
  total_score bigint not null default 0 check (total_score >= 0),
  updated_at timestamptz not null default now()
);
create table if not exists public.ppg_achievements (
  id text primary key,
  title text not null,
  description text not null,
  icon text not null default '🏆',
  goal bigint not null check (goal > 0),
  reward_coins bigint not null default 0 check (reward_coins >= 0),
  enabled boolean not null default true
);
create table if not exists public.ppg_player_achievements (
  player_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.ppg_achievements(id) on delete cascade,
  progress bigint not null default 0 check (progress >= 0),
  completed_at timestamptz,
  claimed_at timestamptz,
  primary key(player_id, achievement_id)
);
alter table public.ppg_player_progress enable row level security;
alter table public.ppg_achievements enable row level security;
alter table public.ppg_player_achievements enable row level security;
drop policy if exists "progress read own" on public.ppg_player_progress;
create policy "progress read own" on public.ppg_player_progress for select using (auth.uid() = player_id);
drop policy if exists "enabled achievements readable" on public.ppg_achievements;
create policy "enabled achievements readable" on public.ppg_achievements for select using (enabled);
drop policy if exists "achievement progress read own" on public.ppg_player_achievements;
create policy "achievement progress read own" on public.ppg_player_achievements for select using (auth.uid() = player_id);
-- Writes and reward claims must be performed by trusted server code/service role.
