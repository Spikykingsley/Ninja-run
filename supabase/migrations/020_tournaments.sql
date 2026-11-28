create table if not exists public.ppg_tournaments (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 game_id text not null check(game_id in ('coin-rush','tap-bird','puzzle-blast')),
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 status text not null default 'scheduled' check(status in ('scheduled','active','completed','cancelled')),
 prize_pool jsonb not null default '[]'::jsonb,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 check(ends_at > starts_at)
);
create table if not exists public.ppg_tournament_entries (
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.ppg_tournaments(id) on delete cascade,
 user_id uuid not null references public.ppg_profiles(id) on delete cascade,
 best_score bigint not null default 0 check(best_score >= 0),
 attempts integer not null default 0 check(attempts >= 0),
 updated_at timestamptz not null default now(),
 unique(tournament_id,user_id)
);
create table if not exists public.ppg_tournament_results (
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.ppg_tournaments(id) on delete cascade,
 user_id uuid not null references public.ppg_profiles(id) on delete cascade,
 rank integer not null check(rank >= 1),
 final_score bigint not null default 0,
 prize_amount bigint not null default 0,
 awarded_at timestamptz,
 unique(tournament_id,rank),
 unique(tournament_id,user_id)
);
alter table public.ppg_tournaments enable row level security;
alter table public.ppg_tournament_entries enable row level security;
alter table public.ppg_tournament_results enable row level security;
drop policy if exists "ppg tournaments public read" on public.ppg_tournaments;
create policy "ppg tournaments public read" on public.ppg_tournaments for select to authenticated using (true);
drop policy if exists "ppg entries read self" on public.ppg_tournament_entries;
create policy "ppg entries read self" on public.ppg_tournament_entries for select to authenticated using (user_id=auth.uid());
drop policy if exists "ppg results read authenticated" on public.ppg_tournament_results;
create policy "ppg results read authenticated" on public.ppg_tournament_results for select to authenticated using (true);
grant select on public.ppg_tournaments, public.ppg_tournament_entries, public.ppg_tournament_results to authenticated;
-- Entry, score, tournament creation, result finalization, and prize awards must be protected server operations.
