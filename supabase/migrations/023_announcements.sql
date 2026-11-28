create table if not exists public.ppg_announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 body text not null,
 media_path text,
 media_type text check(media_type in ('image','video') or media_type is null),
 published boolean not null default false,
 published_at timestamptz,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
alter table public.ppg_announcements enable row level security;
drop policy if exists "published announcements visible" on public.ppg_announcements;
create policy "published announcements visible" on public.ppg_announcements for select to authenticated using(published=true);
grant select on public.ppg_announcements to authenticated;
-- Admin create/publish operations must use protected backend and private media storage.
