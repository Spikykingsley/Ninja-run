-- Stage 10 support: query indexes and realtime updates for support conversations.
create index if not exists support_threads_user_updated_idx
  on public.support_threads(user_id, updated_at desc);
create index if not exists support_messages_thread_created_idx
  on public.support_messages(thread_id, created_at asc);

-- Add support messages to Supabase Realtime publication if publication exists.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public' and tablename = 'support_messages'
     ) then
    alter publication supabase_realtime add table public.support_messages;
  end if;
end $$;
