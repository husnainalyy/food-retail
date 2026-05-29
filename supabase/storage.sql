-- MS Foods — storage bucket + policies
-- Run after setup.sql in Supabase SQL Editor

-- Private bucket: 5MB max, images only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'shop-photos',
  'shop-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Authenticated admin: full access to shop-photos bucket
drop policy if exists "auth_shop_photos_select" on storage.objects;
drop policy if exists "auth_shop_photos_insert" on storage.objects;
drop policy if exists "auth_shop_photos_update" on storage.objects;
drop policy if exists "auth_shop_photos_delete" on storage.objects;

create policy "auth_shop_photos_select"
on storage.objects for select
to authenticated
using (bucket_id = 'shop-photos');

create policy "auth_shop_photos_insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'shop-photos');

create policy "auth_shop_photos_update"
on storage.objects for update
to authenticated
using (bucket_id = 'shop-photos');

create policy "auth_shop_photos_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'shop-photos');

-- Team profile photos (distributors & staff)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team-photos',
  'team-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "auth_team_photos_select" on storage.objects;
drop policy if exists "auth_team_photos_insert" on storage.objects;
drop policy if exists "auth_team_photos_update" on storage.objects;
drop policy if exists "auth_team_photos_delete" on storage.objects;

create policy "auth_team_photos_select"
on storage.objects for select
to authenticated
using (bucket_id = 'team-photos');

create policy "auth_team_photos_insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'team-photos');

create policy "auth_team_photos_update"
on storage.objects for update
to authenticated
using (bucket_id = 'team-photos');

create policy "auth_team_photos_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'team-photos');
