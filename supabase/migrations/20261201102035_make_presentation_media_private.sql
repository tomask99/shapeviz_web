-- Deploy and verify signed media delivery before applying this migration.
update storage.buckets set public=false where id='presentation-media';
drop policy if exists "public presentation media can be read" on storage.objects;
