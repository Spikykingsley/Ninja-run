-- Stage 8: Storage buckets for support uploads and admin announcement media.
-- Run after migrations 001 and 002 in Supabase SQL Editor.
insert into storage.buckets (id, name, public)
values ('support-attachments', 'support-attachments', false)
on conflict (id) do update set public = false;
insert into storage.buckets (id, name, public)
values ('announcement-media', 'announcement-media', false)
on conflict (id) do update set public = false;

-- Support attachments: users may upload only into their own UUID folder;
-- admins may read/manage files. Private bucket means clients should use signed URLs.
drop policy if exists "support uploads own folder" on storage.objects;
create policy "support uploads own folder" on storage.objects
for insert to authenticated
with check (bucket_id = 'support-attachments' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "support files owner admin read" on storage.objects;
create policy "support files owner admin read" on storage.objects
for select to authenticated
using (bucket_id = 'support-attachments' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists "support files owner admin delete" on storage.objects;
create policy "support files owner admin delete" on storage.objects
for delete to authenticated
using (bucket_id = 'support-attachments' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Announcement media is private and admin-only; use signed URLs when displaying.
drop policy if exists "announcement media admin manage" on storage.objects;
create policy "announcement media admin manage" on storage.objects
for all to authenticated
using (bucket_id = 'announcement-media' and public.is_admin())
with check (bucket_id = 'announcement-media' and public.is_admin());
