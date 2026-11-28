-- Stage 18 core schema for Pure Perfect Games
-- Review and apply in Supabase SQL editor/migrations. Auth is Supabase Auth.
create extension if not exists pgcrypto;

create table if not exists public.ppg_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  telegram_id bigint unique,
  referral_code text unique,
  referred_by uuid references public.ppg_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ppg_player_stats (
  user_id uuid primary key references public.ppg_profiles(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  total_score bigint not null default 0 check (total_score >= 0),
  xp bigint not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  games_played bigint not null default 0 check (games_played >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ppg_game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ppg_profiles(id) on delete cascade,
  game_id text not null check (game_id in ('coin-rush','tap-bird','puzzle-blast')),
  score integer not null default 0 check (score >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  coins_awarded integer not null default 0 check (coins_awarded >= 0),
  xp_awarded integer not null default 0 check (xp_awarded >= 0),
  validation_status text not null default 'pending' check (validation_status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.ppg_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ppg_profiles(id) on delete cascade,
  delta bigint not null,
  reason text not null,
  source text not null,
  reference_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.ppg_referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references public.ppg_profiles(id) on delete cascade,
  invitee_id uuid not null unique references public.ppg_profiles(id) on delete cascade,
  reward_amount bigint not null default 0 check (reward_amount >= 0),
  status text not null default 'pending' check (status in ('pending','qualified','rewarded','rejected')),
  created_at timestamptz not null default now(),
  qualified_at timestamptz
);

create table if not exists public.ppg_admin_audit (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  target_user_id uuid references public.ppg_profiles(id),
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ppg_admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','moderator')),
  created_at timestamptz not null default now()
);

alter table public.ppg_profiles enable row level security;
alter table public.ppg_player_stats enable row level security;
alter table public.ppg_game_sessions enable row level security;
alter table public.ppg_ledger enable row level security;
alter table public.ppg_referrals enable row level security;
alter table public.ppg_admin_audit enable row level security;
alter table public.ppg_admin_roles enable row level security;

-- Read-only access to own profile/statistics. Writes must be through trusted backend.
drop policy if exists "ppg profile read self" on public.ppg_profiles;
create policy "ppg profile read self" on public.ppg_profiles for select to authenticated using (id = auth.uid());
drop policy if exists "ppg stats read self" on public.ppg_player_stats;
create policy "ppg stats read self" on public.ppg_player_stats for select to authenticated using (user_id = auth.uid());
drop policy if exists "ppg sessions read self" on public.ppg_game_sessions;
create policy "ppg sessions read self" on public.ppg_game_sessions for select to authenticated using (user_id = auth.uid());
drop policy if exists "ppg ledger read self" on public.ppg_ledger;
create policy "ppg ledger read self" on public.ppg_ledger for select to authenticated using (user_id = auth.uid());
drop policy if exists "ppg referrals read inviter or invitee" on public.ppg_referrals;
create policy "ppg referrals read inviter or invitee" on public.ppg_referrals for select to authenticated using (inviter_id = auth.uid() or invitee_id = auth.uid());
-- No client write policies are intentionally provided for balances, sessions, ledger, admin roles/audit.

grant select on public.ppg_profiles, public.ppg_player_stats, public.ppg_game_sessions, public.ppg_ledger, public.ppg_referrals to authenticated;
