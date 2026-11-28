create table if not exists public.ppg_ad_reward_config (
 id integer primary key default 1 check(id=1),
 ads_enabled boolean not null default false,
 adsgram_enabled boolean not null default false,
 adsgram_block_id text,
 monetag_enabled boolean not null default false,
 monetag_placement_id text,
 other_enabled boolean not null default false,
 other_provider_name text,
 other_placement_id text,
 reward_amount bigint not null default 0 check(reward_amount>=0),
 daily_limit integer not null default 0 check(daily_limit>=0),
 must_click boolean not null default false,
 updated_at timestamptz not null default now()
);
insert into public.ppg_ad_reward_config(id) values(1) on conflict(id) do nothing;
alter table public.ppg_ad_reward_config enable row level security;
drop policy if exists "ad config read authenticated" on public.ppg_ad_reward_config;
create policy "ad config read authenticated" on public.ppg_ad_reward_config for select to authenticated using(true);
grant select on public.ppg_ad_reward_config to authenticated;
-- Admin updates, reward claims and verification must use protected server APIs.
