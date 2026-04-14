-- ============================================
-- Storage Buckets & Policies
-- Run this AFTER schema.sql in Supabase SQL Editor
-- ============================================

insert into storage.buckets (id, name, public) values ('posts', 'posts', true);
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);

create policy "Anyone can view post images"
  on storage.objects for select using (bucket_id = 'posts');

create policy "Authenticated users can upload post images"
  on storage.objects for insert with check (bucket_id = 'posts' and auth.role() = 'authenticated');

create policy "Users can delete own post images"
  on storage.objects for delete using (bucket_id = 'posts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Anyone can view avatars"
  on storage.objects for select using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars"
  on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

create policy "Users can update own avatars"
  on storage.objects for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
