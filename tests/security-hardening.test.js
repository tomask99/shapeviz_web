import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {passwordWasExposed} from '../src/admin/password-security.js';
import {signPresentationMedia} from '../src/presentations/private-media.js';

test('password verification sends only a padded hash prefix and ignores padding entries', async () => {
  const password = 'Synthetic test password';
  const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
  const lookup = count => async (url, options) => {
    assert.equal(url, 'https://api.pwnedpasswords.com/range/'+hash.slice(0,5));
    assert.deepEqual(options.headers, {'Add-Padding':'true'});
    assert.equal(options.body, undefined);
    return new Response(hash.slice(5)+':'+count+'\r\n');
  };
  assert.equal(await passwordWasExposed(password,lookup(8)),true);
  assert.equal(await passwordWasExposed(password,lookup(0)),false);
  await assert.rejects(passwordWasExposed(password,async()=>new Response('<html>')), /Invalid response/);
});

test('presentation media is rewritten to bounded signed references in one batch', async () => {
  const env = {SUPABASE_URL:'https://test.supabase.co',SUPABASE_SECRET_KEY:'fixture'};
  const root = env.SUPABASE_URL+'/storage/v1/object/public/presentation-media/';
  const source = `<img src="${root}deck/model%20view.webp" srcset="${root}deck/model%20view.webp 1x, ${root}deck/detail.webp 2x"><img src="https://other.example/image.webp">`;
  const send = async (url, options) => {
    assert.equal(url,env.SUPABASE_URL+'/storage/v1/object/sign/presentation-media');
    assert.equal(options.headers.apikey,'fixture');
    assert.deepEqual(JSON.parse(options.body),{paths:['deck/model view.webp','deck/detail.webp'],expiresIn:3600});
    return Response.json([
      {path:'deck/model view.webp',signedURL:'/object/sign/presentation-media/deck/model%20view.webp?token=fixture-one'},
      {path:'deck/detail.webp',signedURL:'/object/sign/presentation-media/deck/detail.webp?token=fixture-two'},
    ]);
  };
  const signed=await signPresentationMedia(source,{env,send});
  assert.equal(signed.match(/token=fixture-one/g).length,2);
  assert.doesNotMatch(signed,/object\/public/);
  assert.match(signed,/other\.example/);
  await assert.rejects(signPresentationMedia(source,{env,send:async()=>Response.json([
    {path:'deck/model view.webp',signedURL:'/object/sign/presentation-media/deck/wrong.webp?token=fixture'},
  ])}), /asset is unavailable/);
});
