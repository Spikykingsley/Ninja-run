-- Admin-controlled ad configuration. Do not credit rewards from client-side callbacks.
create table if not exists public.ad_settings (
  id text primary key default 'global' check (id = 'global'),
  ads_enabled boolean not null default false,
  adsgram_enabled boolean not null default false,
  adsgram_block_id text not null default '',
  monetag_enabled boolean not null default false,
  monetag_placement_id text not null default '',
  other_enabled boolean not null default false,
  other_provider_name text not null default '',
  other_placement_id text not null default '',
  reward_amount numeric(18,4) not null default 0 check (reward_amount >= 0),
  daily_limit integer not null default 0 check (daily_limit >= 0),
  updated_at timestamptz not null default now()
);

alter table public.ad_settings enable row level security;

-- Replace the admin predicate below with your project's actual admin role/claim.
-- Never rely on a hidden UI or a client passcode for database authorization.
drop policy if exists "admins manage ad settings" on public.ad_settings;
create policy "admins manage ad settings"
on public.ad_settings for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into public.ad_settings (id) values ('global') on conflict (id) do nothing;

-- Safe public projection: exposes placement identifiers and reward configuration only.
create or replace view public.ad_settings_public as
select id, ads_enabled, adsgram_enabled, adsgram_block_id,
       monetag_enabled, monetag_placement_id, other_enabled,
       other_provider_name, other_placement_id, reward_amount, daily_limit
from public.ad_settings
where id = 'global';

grant select on public.ad_settings_public to anon, authenticated;
