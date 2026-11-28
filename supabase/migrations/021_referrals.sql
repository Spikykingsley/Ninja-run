create table if not exists public.ppg_referral_settings (
 id integer primary key default 1 check(id=1),
 enabled boolean not null default true,
 reward_amount bigint not null default 0 check(reward_amount>=0),
 qualification_games integer not null default 1 check(qualification_games>=0),
 updated_at timestamptz not null default now()
);
insert into public.ppg_referral_settings(id) values(1) on conflict(id) do nothing;
alter table public.ppg_referral_settings enable row level security;
drop policy if exists "ppg referral settings read" on public.ppg_referral_settings;
create policy "ppg referral settings read" on public.ppg_referral_settings for select to authenticated using (true);
grant select on public.ppg_referral_settings to authenticated;
-- Referral insert, qualification, reward, and settings edits must happen only through secure server APIs.
