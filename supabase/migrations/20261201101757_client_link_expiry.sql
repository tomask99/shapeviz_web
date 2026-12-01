-- New and existing shares receive a 30-day window. Existing tokens keep working
-- for the grace period. Rotation invalidates derived shares through source_version.
alter table public.client_file_shares
  add column expires_at timestamptz not null default (now() + interval '30 days');
alter table public.client_file_links
  add column expires_at timestamptz not null default (now() + interval '30 days');

create or replace function crm_private.file_share_before()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  perform 1 from public.crm_companies where id=new.company_id and owner_id=new.owner_id and archived_at is null for update;
  if not found then raise exception 'Client unavailable' using errcode='42501'; end if;
  if tg_op='UPDATE' then
    new.version:=old.version+1;
    new.updated_at:=now();
    if new.public_token is distinct from old.public_token then
      new.expires_at:=now()+interval '30 days';
    end if;
    new.source_version:=old.source_version+case
      when new.mega_url is distinct from old.mega_url or new.public_token is distinct from old.public_token then 1
      else 0 end;
  end if;
  return new;
end;$$;

create or replace function crm_private.file_link_before()
returns trigger language plpgsql security invoker set search_path='' as $$
declare portal public.client_file_shares; parent public.client_file_links;
begin
  select * into portal from public.client_file_shares where id=new.portal_id for update;
  if not found then raise exception 'Portal unavailable' using errcode='42501'; end if;
  if tg_op='INSERT' then
    if not portal.active or portal.source_version<>new.source_version or portal.expires_at<=now() then
      raise exception 'Portal changed' using errcode='40001';
    end if;
    new.expires_at:=least(portal.expires_at,now()+interval '30 days');
    if new.parent_id is null then
      new.ancestor_ids:='{}';
    else
      select * into parent from public.client_file_links where id=new.parent_id and portal_id=new.portal_id
        and enabled and source_version=new.source_version and expires_at>now();
      if not found or parent.type<>'folder' then raise exception 'Share unavailable' using errcode='42501'; end if;
      new.ancestor_ids:=parent.ancestor_ids||parent.id;
      new.expires_at:=least(new.expires_at,parent.expires_at);
    end if;
    update public.client_file_links set enabled=false
      where portal_id=new.portal_id and source_version=new.source_version and mega_node_id=new.mega_node_id
        and parent_id is not distinct from new.parent_id and enabled and expires_at<=now();
  else
    if new.enabled and not old.enabled then raise exception 'Create a new link instead of restoring a revoked link' using errcode='42501'; end if;
    new.version:=old.version+1;
    new.updated_at:=now();
  end if;
  return new;
end;$$;
