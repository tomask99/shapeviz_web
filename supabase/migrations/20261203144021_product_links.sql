create table public.product_links (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  platform text not null check (platform in ('gumroad', 'superhive')),
  destination text not null check (char_length(destination) <= 2048),
  image text not null check (char_length(image) between 1 and 2048),
  position integer not null default 100 check (position between 0 and 9999),
  visible boolean not null default true,
  clicks bigint not null default 0 check (clicks >= 0),
  version integer not null default 1 check (version > 0)
);

alter table public.product_links enable row level security;
revoke all on public.product_links from public, anon, authenticated;
grant select, insert, update on public.product_links to service_role;

create function public.record_product_link_click(p_id uuid)
returns text
language sql
security invoker
set search_path = ''
as $$
  update public.product_links
  set clicks = clicks + 1
  where id = p_id and visible
  returning destination;
$$;

revoke all on function public.record_product_link_click(uuid) from public, anon, authenticated;
grant execute on function public.record_product_link_click(uuid) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-links', 'product-links', true, 4194304, array['image/webp']);

insert into public.product_links (title, platform, destination, image, position)
values
  ('SV Textures', 'gumroad', 'https://tomaskrajcovic.gumroad.com/l/ukuffg', '/media/articles/sv-textures.webp', 10),
  ('SV Textures', 'superhive', 'https://superhivemarket.com/products/sv-textures', '/media/articles/sv-textures.webp', 20);
