import test from 'node:test';
import assert from 'node:assert/strict';
import {productLinksFixture} from './helpers/product-links-fixture.js';

test('one product has one cover and separate stable marketplace links and counters', async t => {
  const {db, origin, request, close, originalLinks} = await productLinksFixture();
  t.after(close);
  assert.equal((await request('product-links-list', undefined, false)).status, 401);
  for (const role of ['anon', 'authenticated']) {
    const {rows:[grants]} = await db.query(`select
      has_table_privilege($1, 'public.product_links', 'select') as read,
      has_function_privilege($1, 'public.record_product_link_click(uuid)', 'execute') as count,
      has_function_privilege($1, 'public.save_link_product(uuid,integer,text,text,integer,boolean,text,text)', 'execute') as save`, [role]);
    assert.deepEqual(grants, {read:false, count:false, save:false});
  }
  const load = async () => (await (await request('product-links-list')).json()).products;
  const products = await load();
  assert.equal(products.length, 1);
  const [product] = products;
  const {gumroad, superhive} = Object.fromEntries(product.product_links.map(offer => [offer.platform, offer]));
  assert.equal(gumroad.id, originalLinks[0].id);
  assert.equal(superhive.id, originalLinks[1].id);
  assert.equal(gumroad.clicks, 3);
  const page = await (await fetch(origin + '/links')).text();
  assert.equal(await (await fetch(origin + '/api/site-events?route=product-links')).text(), page);
  assert.equal((page.match(/class="product-link-media"/g) ?? []).length, 1);
  assert.match(page, /Get on Gumroad/);
  assert.match(page, /Get on Superhive/);
  assert.doesNotMatch(page, /gumroad\.com|superhivemarket\.com|Marketplace clicks/);

  const jump = (id, options) => fetch(origin + '/links/go/' + id, {redirect:'manual', ...options});
  assert.equal((await jump(gumroad.id,{method:'HEAD'})).status, 302);
  assert.equal((await fetch(origin + '/api/site-events?route=product-link-go&id=' + gumroad.id, {method:'HEAD', redirect:'manual'})).status, 302);
  assert.equal((await jump(gumroad.id,{headers:{'Sec-Purpose':'prefetch'}})).status, 302);
  const responses = await Promise.all(Array.from({length:7}, () => jump(gumroad.id)));
  for (const response of responses) {
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Location'), gumroad.destination);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
  }

  const form = {...product, gumroad:gumroad.destination, superhive:superhive.destination};
  assert.equal((await request('product-links-save', {...form, gumroad:''})).status, 200);
  assert.equal((await request('product-links-save', form)).status, 409);
  assert.equal((await jump(gumroad.id)).status, 404);
  const single = await (await fetch(origin + '/links')).text();
  assert.doesNotMatch(single, /Get on Gumroad/);
  assert.match(single, /Get on Superhive/);
  const [current] = await load();
  assert.equal((await request('product-links-save', {...form, version:current.version})).status, 200);
  const [restored] = await load();
  assert.equal(restored.product_links.find(link => link.id === gumroad.id).clicks, 10);
  assert.equal(restored.product_links.find(link => link.id === superhive.id).clicks, 0);
  assert.equal((await request('product-links-save', {...form, version:restored.version, visible:false})).status, 200);
  assert.equal((await jump(superhive.id)).status, 404);

  const newProduct = {...form, id:undefined, title:'Test & Preview', position:0, superhive:''};
  assert.equal((await request('product-links-save', {...newProduct,gumroad:''})).status, 400);
  assert.equal((await request('product-links-save', {...newProduct,gumroad:'https://example.test/products/invalid'})).status, 400);
  const created = await request('product-links-save', newProduct);
  assert.equal(created.status, 200);
  const {id} = await created.json();
  const newLink = (await load()).find(product => product.id === id).product_links[0];
  assert.equal(newLink.clicks, 0);
  assert.equal(newLink.platform, 'gumroad');
  assert.match(await (await fetch(origin + '/links')).text(), /Test &amp; Preview/);
});

test('the owner can edit and hide the coupon above the marketplace links', async t => {
  const {db, origin, request, close} = await productLinksFixture();
  t.after(close);
  const get = () => request('product-links-coupon-get').then(response => response.json());
  const save = coupon => request('product-links-coupon-save', coupon);
  const publicPage = () => fetch(origin + '/links').then(response => response.text());
  const initial = {code:'shapeviz25', discount:25, visible:true, version:1};

  assert.equal((await request('product-links-coupon-get', undefined, false)).status, 401);
  assert.equal((await request('product-links-coupon-save', initial, false)).status, 401);
  assert.equal((await request('product-links-coupon-save')).status, 405);
  const {rows:[privileges]} = await db.query(`select
    has_column_privilege('anon', 'public.site_content', 'links_coupon_code', 'select') as read,
    has_column_privilege('authenticated', 'public.site_content', 'links_coupon_code', 'update') as write`);
  assert.deepEqual(privileges, {read:false, write:false});
  assert.deepEqual((await get()).coupon, initial);
  assert.match(await publicPage(), /<strong>shapeviz25<\/strong>[\s\S]*Click to copy[\s\S]*for 25% off[\s\S]*product-links-grid/);

  for (const changes of [{code:'   '}, {discount:0}, {discount:101}, {discount:12.345}, {visible:'false'}]) {
    assert.equal((await save({...initial, ...changes})).status, 400);
  }
  const update = await save({...initial, code:'  Winter<&>  ', discount:12.5});
  assert.equal(update.status, 200);
  const {coupon:updated} = await update.json();
  assert.deepEqual(updated, {code:'Winter<&>', discount:12.5, visible:true, version:2});
  assert.equal((await save(initial)).status, 409);
  assert.match(await publicPage(), /<strong>Winter&lt;&amp;&gt;<\/strong>[\s\S]*for 12\.5% off/);

  const hidden = await save({...updated, visible:false}).then(response => response.json());
  assert.deepEqual((await get()).coupon, {...updated, visible:false, version:3});
  const page = await publicPage();
  assert.doesNotMatch(page, /Current coupon|Winter|shapeviz25|product-links-copy\.js/);
  assert.match(page, /Get on Gumroad/);
  assert.equal((await save({...hidden.coupon, visible:true})).status, 200);
  assert.match(await publicPage(), /<strong>Winter&lt;&amp;&gt;<\/strong>[\s\S]*for 12\.5% off/);
});
