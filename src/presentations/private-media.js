import {referencedMedia} from '../admin/storage.js';

const urlPattern = /https?:\/\/[^\s"'<>\\),]+/g;
const signedPrefix = '/object/sign/presentation-media/';
const expiresIn = 60 * 60;

export async function signPresentationMedia(html, {env, send = fetch}) {
  const origin = new URL(env.SUPABASE_URL).origin;
  const references = new Map();
  for (const [url] of html.matchAll(urlPattern)) {
    const [reference] = referencedMedia(url, origin);
    if (reference) references.set(url, reference.path);
  }
  if (!references.size) return html;

  const paths = [...new Set(references.values())];
  const signedByPath = new Map();
  for (let offset = 0; offset < paths.length; offset += 100) {
    const batch = paths.slice(offset, offset + 100);
    const response = await send(origin+'/storage/v1/object/sign/presentation-media', {
      method:'POST',
      headers:{apikey:env.SUPABASE_SECRET_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({paths:batch,expiresIn}),
      signal:AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Could not sign presentation media.');
    for (const item of await response.json()) {
      if (!batch.includes(item.path)) continue;
      const signed = item.signedURL;
      if (typeof signed !== 'string' || !signed.startsWith(signedPrefix)) continue;
      const url = new URL('/storage/v1'+signed, origin);
      if (decodeURIComponent(url.pathname) !== '/storage/v1'+signedPrefix+item.path || !url.searchParams.has('token')) continue;
      signedByPath.set(item.path, url.href);
    }
    if (!batch.every(object => signedByPath.has(object))) throw new Error('A presentation asset is unavailable.');
  }
  return html.replace(urlPattern, url => references.has(url) ? signedByPath.get(references.get(url)) : url);
}
