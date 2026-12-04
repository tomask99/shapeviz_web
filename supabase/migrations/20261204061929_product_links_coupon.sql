alter table public.site_content
  add column links_coupon_code text not null default 'shapeviz25'
    check (char_length(links_coupon_code) between 1 and 120 and links_coupon_code = btrim(links_coupon_code)),
  add column links_coupon_discount numeric(5,2) not null default 25
    check (links_coupon_discount between 0.01 and 100),
  add column links_coupon_visible boolean not null default true,
  add column links_coupon_version integer not null default 1
    check (links_coupon_version > 0);
