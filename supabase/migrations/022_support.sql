create table if not exists public.ppg_support_threads (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.ppg_profiles(id) on delete cascade,
 status text not null default 'open' check(status in ('open','answered','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.ppg_support_messages (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.ppg_support_threads(id) on delete cascade,
 sender_id uuid not null references auth.users(id),
 sender_role text not null check(sender_role in ('user','admin')),
 body text not null default '',
 attachment_path text,
 attachment_type text check(attachment_type in ('image','video','file') or attachment_type is null),
 created_at timestamptz not null default now(),
 check(length(body)<=10000)
);
alter table public.ppg_support_threads enable row level security;
alter table public.ppg_support_messages enable row level security;
drop policy if exists "support thread own read" on public.ppg_support_threads;
create policy "support thread own read" on public.ppg_support_threads for select to authenticated using(user_id=auth.uid());
drop policy if exists "support message thread own read" on public.ppg_support_messages;
create policy "support message thread own read" on public.ppg_support_messages for select to authenticated using(exists(select 1 from public.ppg_support_threads t where t.id=thread_id and t.user_id=auth.uid()));
grant select on public.ppg_support_threads,public.ppg_support_messages to authenticated;
-- Inserts/admin responses and attachment access require secure server/storage policies.
