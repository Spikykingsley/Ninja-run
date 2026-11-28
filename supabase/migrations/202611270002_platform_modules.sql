-- Pure Perfect Games Stage 5 platform modules: tournaments, support, announcements, ad configuration.
-- Apply after 202611270001_core.sql. Keep provider secrets out of client-visible rows.
create extension if not exists pgcrypto;

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  game_key text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check(status in ('scheduled','active','finished','cancelled')),
  prizes jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table if not exists public.tournament_entries (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score bigint not null default 0 check(score >= 0),
  submitted_at timestamptz not null default now(),
  unique(tournament_id,user_id)
);
create table if not exists public.tournament_results (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  final_score bigint not null,
  rank integer not null,
  prize numeric(18,2) not null default 0,
  prize_status text not null default 'pending' check(prize_status in ('pending','awarded','void')),
  finalized_at timestamptz not null default now(),
  unique(tournament_id,user_id), unique(tournament_id,rank)
);

create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null default 'Support request',
  status text not null default 'open' check(status in ('open','waiting','closed')),
  assigned_admin uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id),
  body text not null default '',
  attachment_path text,
  attachment_kind text check(attachment_kind is null or attachment_kind in ('image','video','file')),
  created_at timestamptz not null default now(),
  check(length(body) > 0 or attachment_path is not null)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  media_path text,
  active boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  announcement_id uuid references public.announcements(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.referral_settings (
  id integer primary key default 1 check(id=1),
  enabled boolean not null default true,
  reward numeric(18,2) not null default 0 check(reward >= 0),
  reward_mode text not null default 'fixed' check(reward_mode in ('fixed','percentage')),
  updated_at timestamptz not null default now()
);
insert into public.referral_settings(id) values(1) on conflict(id) do nothing;

-- Provider config is admin-only; do not store secrets here unless encrypted/server-only.
create table if not exists public.ad_provider_settings (
  provider text primary key check(provider in ('adsgram','monetag','other')),
  enabled boolean not null default false,
  show_watch_button boolean not null default false,
  placement_id text,
  reward numeric(18,2) not null default 0 check(reward >= 0),
  daily_limit integer not null default 0 check(daily_limit >= 0),
  config jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);
create table if not exists public.ad_reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null,
  provider_claim_id text,
  reward numeric(18,2) not null check(reward >= 0),
  status text not null default 'pending' check(status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  unique(provider,provider_claim_id)
);

alter table public.tournaments enable row level security;
alter table public.tournament_entries enable row level security;
alter table public.tournament_results enable row level security;
alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;
alter table public.announcements enable row level security;
alter table public.user_notifications enable row level security;
alter table public.referral_settings enable row level security;
alter table public.ad_provider_settings enable row level security;
alter table public.ad_reward_claims enable row level security;

-- Public/authenticated users may read tournament details and standings. Only admins manage definitions/results.
drop policy if exists "tournaments read" on public.tournaments;
create policy "tournaments read" on public.tournaments for select to authenticated using (true);
drop policy if exists "tournaments admin manage" on public.tournaments;
create policy "tournaments admin manage" on public.tournaments for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "entries read" on public.tournament_entries;
create policy "entries read" on public.tournament_entries for select to authenticated using (true);
drop policy if exists "entry self submit" on public.tournament_entries;
create policy "entry self submit" on public.tournament_entries for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "entry admin manage" on public.tournament_entries;
create policy "entry admin manage" on public.tournament_entries for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists "results read" on public.tournament_results;
create policy "results read" on public.tournament_results for select to authenticated using(true);
drop policy if exists "results admin manage" on public.tournament_results;
create policy "results admin manage" on public.tournament_results for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- Support messages are readable by thread owner/admin; messages can only be sent by thread owner or admin.
drop policy if exists "support thread owner admin read" on public.support_threads;
create policy "support thread owner admin read" on public.support_threads for select to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists "support thread self create" on public.support_threads;
create policy "support thread self create" on public.support_threads for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "support thread admin update" on public.support_threads;
create policy "support thread admin update" on public.support_threads for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists "support messages owner admin read" on public.support_messages;
create policy "support messages owner admin read" on public.support_messages for select to authenticated using(exists(select 1 from public.support_threads t where t.id=thread_id and (t.user_id=auth.uid() or public.is_admin())));
drop policy if exists "support message send own thread" on public.support_messages;
create policy "support message send own thread" on public.support_messages for insert to authenticated with check(sender_id=auth.uid() and exists(select 1 from public.support_threads t where t.id=thread_id and (t.user_id=auth.uid() or public.is_admin())));

-- Announcements: users see active announcements; admin controls publishing.
drop policy if exists "active announcements read" on public.announcements;
create policy "active announcements read" on public.announcements for select to authenticated using(active or public.is_admin());
drop policy if exists "announcement admin manage" on public.announcements;
create policy "announcement admin manage" on public.announcements for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists "notifications owner admin read" on public.user_notifications;
create policy "notifications owner admin read" on public.user_notifications for select to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists "notifications admin create" on public.user_notifications;
create policy "notifications admin create" on public.user_notifications for insert to authenticated with check(public.is_admin());
drop policy if exists "notifications owner mark read" on public.user_notifications;
create policy "notifications owner mark read" on public.user_notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Referral configuration and ad-provider settings are admin-only.
drop policy if exists "referral settings admin read" on public.referral_settings;
create policy "referral settings admin read" on public.referral_settings for select to authenticated using(public.is_admin());
drop policy if exists "referral settings admin manage" on public.referral_settings;
create policy "referral settings admin manage" on public.referral_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists "ad config admin only" on public.ad_provider_settings;
create policy "ad config admin only" on public.ad_provider_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists "ad claims owner admin read" on public.ad_reward_claims;
create policy "ad claims owner admin read" on public.ad_reward_claims for select to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists "ad claims owner create pending" on public.ad_reward_claims;
create policy "ad claims owner create pending" on public.ad_reward_claims for insert to authenticated with check(user_id=auth.uid() and status='pending');
drop policy if exists "ad claims admin update" on public.ad_reward_claims;
create policy "ad claims admin update" on public.ad_reward_claims for update to authenticated using(public.is_admin()) with check(public.is_admin());

-- Storage buckets must be created in Supabase Storage UI or via dashboard API:
-- support-attachments (private), announcement-media (public or private with signed URLs).
