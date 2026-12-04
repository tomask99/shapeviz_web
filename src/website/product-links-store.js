import {gumroadUrl} from '../../public/shop/url.js';
import {signGalleryImage} from './gallery.js';

const table = '/rest/v1/product_links';
const products = '/rest/v1/link_products';
const order = 'position.asc,title.asc,id.asc';
const fields = 'id,title,image,position,visible,version,product_links(id,platform,destination,clicks)';
const couponRow = '/rest/v1/site_content?id=eq.1';
const couponFields = 'code:links_coupon_code,discount:links_coupon_discount,visible:links_coupon_visible';
const bucket = 'product-links';
const starterImage = '/media/articles/sv-textures.webp';
const uuid = '[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
const uuidPattern = new RegExp(`^${uuid}$`);
const imagePath = new RegExp(`^uploads/${uuid}/${uuid}/image\\.webp$`);
const fail = (status, message) => Object.assign(new Error(message), {status});

export const productLinksReads = ['product-links-list', 'product-links-coupon-get'];
export const productLinksActions = [...productLinksReads, 'product-links-save', 'product-links-upload', 'product-links-coupon-save'];

async function handleCoupon(action, body, call) {
  const selection = `select=${couponFields},version:links_coupon_version`;
  if (action === 'product-links-coupon-get') {
    const [coupon] = await call(`${couponRow}&${selection}`);
    if (!coupon) throw fail(503, 'Coupon settings are unavailable.');
    return {coupon};
  }
  const {code, discount, visible, version} = body ?? {};
  const trimmedCode = typeof code === 'string' ? code.trim() : '';
  if (!trimmedCode || trimmedCode.length > 120 || /[\r\n]/.test(trimmedCode)) throw fail(400, 'Enter a coupon code between 1 and 120 characters.');
  if (!Number.isFinite(discount) || discount < 0.01 || discount > 100 || Number(discount.toFixed(2)) !== discount) {
    throw fail(400, 'Enter a discount from 0.01% to 100% with up to two decimal places.');
  }
  if (typeof visible !== 'boolean' || !Number.isInteger(version) || version < 1 || version >= 2147483647) {
    throw fail(400, 'Invalid coupon visibility or version.');
  }
  const [coupon] = await call(`${couponRow}&links_coupon_version=eq.${version}&${selection}`, {
    method:'PATCH', headers:{Prefer:'return=representation'},
    body:{
      links_coupon_code:trimmedCode, links_coupon_discount:discount, links_coupon_visible:visible,
      links_coupon_version:version + 1, updated_at:new Date().toISOString(),
    },
  });
  if (!coupon) throw fail(409, 'The coupon changed in another window. Reload the saved coupon before saving again.');
  return {coupon};
}

function marketplaceUrl(value, platform) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value.trim());
    if (platform === 'gumroad') gumroadUrl(value);
    else if (platform !== 'superhive' || url.protocol !== 'https:' ||
      !['superhivemarket.com', 'www.superhivemarket.com'].includes(url.hostname) ||
      url.username || url.password || url.port || !/^\/products\/[a-z\d][a-z\d-]*\/?$/i.test(url.pathname)) return null;
    return url.href.length <= 2048 ? url.href : null;
  } catch {
    return null;
  }
}

function validateImage(image, env) {
  if (image === starterImage) return image;
  const prefix = `${env.SUPABASE_URL?.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/`;
  if (typeof image === 'string' && image.startsWith(prefix) && imagePath.test(image.slice(prefix.length))) return image;
  throw fail(400, 'Upload a cover image for this product.');
}

export async function handleProductLinks({action, body, call, env, user}) {
  if (action === 'product-links-coupon-get' || action === 'product-links-coupon-save') return handleCoupon(action, body, call);
  if (action === 'product-links-list') return {products: await call(`${products}?select=${fields}&product_links.enabled=eq.true&order=${order}`)};
  if (action === 'product-links-upload') return signGalleryImage({uploadId:body?.uploadId, bucket, call, env, user});

  const {id, version, title, position, visible} = body ?? {};
  const name = typeof title === 'string' && title.trim() ? title.trim().slice(0, 120) : 'Product';
  const destinations = {};
  for (const [platform, label] of [['gumroad','Gumroad'], ['superhive','Superhive']]) {
    const value = body?.[platform];
    if (value == null || typeof value === 'string' && !value.trim()) continue;
    const destination = marketplaceUrl(value, platform);
    if (!destination) throw fail(400, `Enter a valid ${label} product URL.`);
    destinations[platform] = destination;
  }
  if (!destinations.gumroad && !destinations.superhive) throw fail(400, 'Enter at least one marketplace URL.');
  if (!Number.isInteger(position) || position < 0 || position > 9999 || typeof visible !== 'boolean') {
    throw fail(400, 'Enter a display order from 0 to 9999 and select a visibility.');
  }
  if (id != null && (typeof id !== 'string' || !uuidPattern.test(id) || !Number.isInteger(version) || version < 1 || version >= 2147483647)) {
    throw fail(400, 'Invalid product or version.');
  }
  const saved = await call('/rest/v1/rpc/save_link_product', {
    method:'POST', body:{
      p_id:id ?? null, p_version:id == null ? null : version, p_title:name,
      p_image:validateImage(body.image, env), p_position:position, p_visible:visible,
      p_gumroad:destinations.gumroad ?? null, p_superhive:destinations.superhive ?? null,
    },
  });
  if (!saved) throw fail(409, 'This product changed in another window. Refresh the list and reopen it.');
  return {id:saved};
}

export function createPublicProductLinks({env, send}) {
  const root = env.SUPABASE_URL?.replace(/\/$/, '');
  async function call(path, body) {
    if (!root || !env.SUPABASE_SECRET_KEY) throw fail(503, 'Product links are unavailable.');
    const response = await send(root + path, {
      headers:{apikey:env.SUPABASE_SECRET_KEY, ...(body ? {'Content-Type':'application/json'} : {})},
      ...(body ? {method:'POST', body:JSON.stringify(body)} : {}),
      signal:AbortSignal.timeout(4500),
    });
    if (!response.ok) throw fail(503, 'Product links are unavailable.');
    return response.json();
  }
  return {
    list: () => call(`${products}?visible=eq.true&select=id,title,image,product_links!inner(id,platform)&product_links.visible=eq.true&order=${order}`),
    async coupon() {
      const [coupon] = await call(`${couponRow}&links_coupon_visible=eq.true&select=${couponFields}`);
      return coupon;
    },
    async destination(id, count) {
      if (typeof id !== 'string' || !uuidPattern.test(id)) return null;
      if (!count) {
        const [link] = await call(`${table}?id=eq.${id}&visible=eq.true&select=destination,platform`);
        return link ? marketplaceUrl(link.destination, link.platform) : null;
      }
      const destination = await call('/rest/v1/rpc/record_product_link_click', {p_id:id});
      return marketplaceUrl(destination, 'gumroad') || marketplaceUrl(destination, 'superhive');
    },
  };
}
