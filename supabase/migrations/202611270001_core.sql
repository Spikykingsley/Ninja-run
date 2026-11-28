-- Pure Perfect Games Stage 2 core schema. Apply in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  telegram_id bigint unique,
  avatar_url text,
  balance numeric(18,2) not null default 0 check (balance >= 0),
  score bigint not null default 0 check (score >= 0),
  level integer not null default 1 check (level >= 1),
  xp bigint not null default 0 check (xp >= 0),
  referral_code text unique not null default upper(substr(encode(gen_random_bytes(8),'hex'),1,10)),
  referred_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','super_admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_key text not null,
  score bigint not null default 0 check (score >= 0),
  coins_earned numeric(18,2) not null default 0 check (coins_earned >= 0),
  level_reached integer not null default 1,
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_user_id uuid not null unique references public.profiles(id) on delete cascade,
  reward numeric(18,2) not null default 0,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  check (referrer_id <> referred_user_id)
);

create table if not exists public.balance_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta numeric(18,2) not null,
  reason text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id),
  action text not null,
  target_user_id uuid references public.profiles(id),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_roles where user_id = auth.uid()); $$;

alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.game_scores enable row level security;
alter table public.referrals enable row level security;
alter table public.balance_ledger enable row level security;
alter table public.admin_audit_log enable row level security;

-- Profile: owner can read/update own row; admins can read all profiles.
drop policy if exists "profile owner read" on public.profiles;
create policy "profile owner read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profile owner update" on public.profiles;
create policy "profile owner update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "admin profile update" on public.profiles;
create policy "admin profile update" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admin roles are visible only to admins; never self-assign through client policies.
drop policy if exists "admin role read admins" on public.admin_roles;
create policy "admin role read admins" on public.admin_roles for select to authenticated using (public.is_admin());

-- Game records are private to the player and visible to admins.
drop policy if exists "scores read owner admin" on public.game_scores;
create policy "scores read owner admin" on public.game_scores for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "scores insert own" on public.game_scores;
create policy "scores insert own" on public.game_scores for insert to authenticated with check (user_id = auth.uid());

-- Referral records can be read by either participant or an admin.
drop policy if exists "referrals participants admin read" on public.referrals;
create policy "referrals participants admin read" on public.referrals for select to authenticated using (referrer_id = auth.uid() or referred_user_id = auth.uid() or public.is_admin());

-- Ledger and audit records are protected; clients cannot write directly.
drop policy if exists "ledger owner admin read" on public.balance_ledger;
create policy "ledger owner admin read" on public.balance_ledger for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "audit admin read" on public.admin_audit_log;
create policy "audit admin read" on public.admin_audit_log for select to authenticated using (public.is_admin());

-- Admin-only balance/score adjustment with ledger and audit record.
create or replace function public.admin_adjust_player(
  p_target_user uuid,
  p_field text,
  p_delta numeric,
  p_reason text
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare v_new numeric;
begin
  if not public.is_admin() then raise exception 'Admin permission required'; end if;
  if p_field not in ('balance','score') then raise exception 'Field must be balance or score'; end if;
  if p_delta = 0 then raise exception 'Adjustment cannot be zero'; end if;
  if coalesce(trim(p_reason),'') = '' then raise exception 'Reason is required'; end if;
  if p_field = 'balance' then
    update public.profiles set balance = balance + p_delta, updated_at = now()
      where id = p_target_user and balance + p_delta >= 0 returning balance into v_new;
  else
    update public.profiles set score = score + p_delta, updated_at = now()
      where id = p_target_user and score + p_delta >= 0 returning score into v_new;
  end if;
  if v_new is null then raise exception 'User not found or adjustment would make value negative'; end if;
  if p_field = 'balance' then
    insert into public.balance_ledger(user_id,delta,reason,created_by) values (p_target_user,p_delta,p_reason,auth.uid());
  end if;
  insert into public.admin_audit_log(admin_id,action,target_user_id,details)
  values(auth.uid(),'adjust_'||p_field,p_target_user,jsonb_build_object('delta',p_delta,'new_value',v_new,'reason',p_reason));
  return jsonb_build_object('field',p_field,'new_value',v_new);
end;
$$;
revoke all on function public.admin_adjust_player(uuid,text,numeric,text) from public;
grant execute on function public.admin_adjust_player(uuid,text,numeric,text) to authenticated;

-- Leaderboard view, balance rank, and referral totals.
create or replace view public.public_leaderboard as
select id, username, display_name, avatar_url, balance, score, level,
       dense_rank() over(order by balance desc, created_at asc) as balance_rank,
       dense_rank() over(order by score desc, created_at asc) as score_rank,
       (select count(*) from public.referrals r where r.referrer_id=p.id and r.status='approved') as referrals_count
from public.profiles p;

-- A signup trigger creates the player profile. Username is generated until the player edits it.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id,username,display_name)
  values(new.id, 'player_'||substr(new.id::text,1,8), coalesce(new.raw_user_meta_data->>'name','Player'))
  on conflict(id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Stage 4: auth-linked profile creation and player self-service access.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id,
    nullif(new.raw_user_meta_data->>'username',''),
    coalesce(nullif(new.raw_user_meta_data->>'display_name',''), new.email, 'Player'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
drop policy if exists "profiles viewable by authenticated users" on public.profiles;
create policy "profiles viewable by authenticated users" on public.profiles
for select to authenticated using (true);
drop policy if exists "players update own display profile" on public.profiles;
create policy "players update own display profile" on public.profiles
for update to authenticated using (auth.uid() = id)
with check (auth.uid() = id);
