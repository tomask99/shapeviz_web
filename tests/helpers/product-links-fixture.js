import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {createApp} from '../../server.js';

export async function productLinksFixture() {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  `);
  await db.exec(await readFile(new URL('../../supabase/migrations/20261203144021_product_links.sql', import.meta.url), 'utf8'));
  const {rows:originalLinks} = await db.query('select id, platform from public.product_links order by position');
  await db.query('update public.product_links set clicks = 3 where platform = $1', ['gumroad']);
  await db.exec(await readFile(new URL('../../supabase/migrations/20261203150325_group_product_links.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/20261115105042_site_content.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/20261204061929_product_links_coupon.sql', import.meta.url), 'utf8'));
  await db.exec('set role service_role');
  const ownerId = '11111111-1111-4111-8111-111111111111';
  const send = async (input, options) => {
    const url = new URL(input);
    const params = url.searchParams;
    if (url.pathname === '/auth/v1/user') {
      if (options.headers.Authorization === 'Bearer owner') return Response.json({id:ownerId,email:'owner@example.test'});
      return Response.json({}, {status:401});
    }
    if (url.pathname === '/rest/v1/presentation_admins') return Response.json([{role:'owner'}]);
    if (url.pathname === '/rest/v1/site_content') {
      let rows;
      if (options.method === 'PATCH') {
        const coupon = JSON.parse(options.body);
        ({rows} = await db.query(`update public.site_content
          set links_coupon_code=$1, links_coupon_discount=$2, links_coupon_visible=$3, links_coupon_version=$4, updated_at=$5
          where id=1 and links_coupon_version=$6 returning *`,
        [coupon.links_coupon_code, coupon.links_coupon_discount, coupon.links_coupon_visible,
          coupon.links_coupon_version, coupon.updated_at, params.get('links_coupon_version')?.slice(3)]));
      } else {
        ({rows} = await db.query('select * from public.site_content where id=1 and (not $1::boolean or links_coupon_visible)',
          [params.get('links_coupon_visible') === 'eq.true']));
      }
      const fields = params.get('select').split(',').map(field => field.split(':'));
      return Response.json(rows.map(row => Object.fromEntries(fields.map(([alias, column]) =>
        [alias, alias === 'discount' ? Number(row[column]) : row[column]]))));
    }
    if (url.pathname.startsWith('/storage/v1/object/upload/sign/product-links/')) {
      return Response.json({url:url.pathname.replace('/storage/v1', '') + '?token=test'});
    }
    if (url.pathname === '/rest/v1/rpc/record_product_link_click') {
      const {p_id} = JSON.parse(options.body);
      const {rows:[result]} = await db.query('select public.record_product_link_click($1) as destination', [p_id]);
      return Response.json(result.destination);
    }
    if (url.pathname === '/rest/v1/rpc/save_link_product') {
      const {p_id,p_version,p_title,p_image,p_position,p_visible,p_gumroad,p_superhive} = JSON.parse(options.body);
      const {rows:[result]} = await db.query('select public.save_link_product($1,$2,$3,$4,$5,$6,$7,$8) as id',
        [p_id,p_version,p_title,p_image,p_position,p_visible,p_gumroad,p_superhive]);
      return Response.json(result.id);
    }
    if (url.pathname === '/rest/v1/link_products') {
      const {rows} = await db.query(`select product.*,
        coalesce((select json_agg(offer) from public.product_links offer
        where offer.product_id = product.id and offer.enabled and (not $1::boolean or offer.visible)), '[]') as product_links
        from public.link_products product where not $1::boolean or product.visible
        order by position,title,id`, [params.has('visible')]);
      return Response.json(rows.filter(product => !params.has('visible') || product.product_links.length));
    }
    if (url.pathname === '/rest/v1/product_links') {
      const id = params.get('id')?.slice(3) ?? null;
      const {rows} = await db.query('select * from public.product_links where ($1::uuid is null or id=$1) and (not $2::boolean or visible) order by position,title,id', [id,params.has('visible')]);
      const fields = params.get('select').split(',');
      return Response.json(rows.map(row => Object.fromEntries(fields.map(field => [field,row[field]]))));
    }
    return Response.json([]);
  };
  const server = createApp({env:{SUPABASE_URL:'https://test.supabase.co',SUPABASE_SECRET_KEY:'test'},send});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (action, body, authenticated = true) => fetch(origin + '/api/admin?action=' + action, {
    method:body ? 'POST' : 'GET',
    headers:{...(authenticated ? {Cookie:'sv_access=owner'} : {}), ...(body ? {Origin:origin, 'Content-Type':'application/json'} : {})},
    ...(body ? {body:JSON.stringify(body)} : {}),
  });
  return {
    db, origin, request, originalLinks,
    async close() {
      server.closeAllConnections();
      await new Promise(resolve => server.close(resolve));
      await db.close();
    },
  };
}
