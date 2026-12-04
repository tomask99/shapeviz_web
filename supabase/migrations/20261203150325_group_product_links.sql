create table public.link_products (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  image text not null check (char_length(image) between 1 and 2048),
  position integer not null default 100 check (position between 0 and 9999),
  visible boolean not null default true,
  version integer not null default 1 check (version > 0)
);

alter table public.link_products enable row level security;
revoke all on public.link_products from public, anon, authenticated;
grant select, insert, update on public.link_products to service_role;

alter table public.product_links
  add column product_id uuid references public.link_products(id),
  add column enabled boolean not null default true,
  add constraint product_links_one_per_marketplace unique (product_id, platform);

-- Pair existing offers with identical titles and covers when each marketplace is
-- represented once. Keep every original redirect ID and click count.
with candidates as (
  select *, count(*) over (partition by title, image, platform) as marketplace_count
  from public.product_links
), assignments as (
  select *, case when max(marketplace_count) over (partition by title, image) = 1
    then first_value(id) over (partition by title, image order by position, id)
    else id end as grouping_id
  from candidates
), products as (
  insert into public.link_products (id, title, image, position, visible)
  select grouping_id, title, image, min(position), bool_or(visible)
  from assignments group by grouping_id, title, image
  returning id, visible
)
update public.product_links as link
set product_id = products.id, enabled = assignments.visible or not products.visible
from assignments join products on products.id = assignments.grouping_id
where link.id = assignments.id;

create function public.save_link_product(
  p_id uuid, p_version integer, p_title text, p_image text, p_position integer,
  p_visible boolean, p_gumroad text, p_superhive text
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if p_gumroad is null and p_superhive is null then
    raise exception 'Enter at least one marketplace URL' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.link_products (title, image, position, visible)
    values (p_title, p_image, p_position, p_visible)
    returning id into saved_id;
  else
    update public.link_products
    set title = p_title, image = p_image, position = p_position, visible = p_visible, version = version + 1
    where id = p_id and version = p_version
    returning id into saved_id;
  end if;
  if saved_id is null then return null; end if;

  -- Retain removed offers so restoring a URL also restores its original count.
  update public.product_links
  set enabled = false, visible = false
  where product_id = saved_id
    and ((platform = 'gumroad' and p_gumroad is null) or (platform = 'superhive' and p_superhive is null));

  insert into public.product_links (product_id, platform, destination, title, image, position, visible)
  select saved_id, offer.platform, offer.destination, p_title, p_image, p_position, p_visible
  from (values ('gumroad', p_gumroad), ('superhive', p_superhive)) as offer(platform, destination)
  where offer.destination is not null
  on conflict (product_id, platform) do update
  set destination = excluded.destination, title = excluded.title, image = excluded.image,
      position = excluded.position, visible = excluded.visible, enabled = true;

  return saved_id;
end;
$$;

revoke all on function public.save_link_product(uuid, integer, text, text, integer, boolean, text, text) from public, anon, authenticated;
grant execute on function public.save_link_product(uuid, integer, text, text, integer, boolean, text, text) to service_role;
