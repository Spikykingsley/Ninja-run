-- Stage 30: Player progression unlocks / rank rules
create table if not exists public.ppg_unlock_rules (
  id text primary key,
  unlock_type text not null check(unlock_type in ('game','skin','feature','rank')),
  unlock_key text not null,
  required_level integer not null default 1 check(required_level >= 1),
  required_xp bigint not null default 0 check(required_xp >= 0),
  enabled boolean not null default true,
  unique(unlock_type, unlock_key)
);
create table if not exists public.ppg_player_unlocks (
  player_id uuid not null references auth.users(id) on delete cascade,
  rule_id text not null references public.ppg_unlock_rules(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key(player_id, rule_id)
);
alter table public.ppg_unlock_rules enable row level security;
alter table public.ppg_player_unlocks enable row level security;
create policy "unlock rules read enabled" on public.ppg_unlock_rules for select using(enabled);
create policy "player unlocks own read" on public.ppg_player_unlocks for select using(auth.uid() = player_id);
