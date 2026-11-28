-- Stage 28: Daily login reward streaks; server is responsible for claim transaction.
create table if not exists public.ppg_daily_reward_config (
  day_number integer primary key check(day_number between 1 and 7),
  coins bigint not null default 0 check(coins >= 0),
  xp bigint not null default 0 check(xp >= 0),
  enabled boolean not null default true
);
create table if not exists public.ppg_daily_reward_state (
  player_id uuid primary key references auth.users(id) on delete cascade,
  streak integer not null default 0 check(streak between 0 and 7),
  last_claim_date date,
  updated_at timestamptz not null default now()
);
create table if not exists public.ppg_daily_reward_claims (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  claim_date date not null,
  day_number integer not null check(day_number between 1 and 7),
  coins bigint not null,
  xp bigint not null,
  created_at timestamptz not null default now(),
  unique(player_id, claim_date)
);
alter table public.ppg_daily_reward_config enable row level security;
alter table public.ppg_daily_reward_state enable row level security;
alter table public.ppg_daily_reward_claims enable row level security;
create policy "daily config readable" on public.ppg_daily_reward_config for select using (enabled);
create policy "daily state own read" on public.ppg_daily_reward_state for select using (auth.uid() = player_id);
create policy "daily claims own read" on public.ppg_daily_reward_claims for select using (auth.uid() = player_id);
-- Claim endpoint uses transaction and unique(player_id, claim_date) to prevent duplicate claims.
