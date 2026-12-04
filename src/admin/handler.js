import {handleShop,shopActions,shopReadActions} from '../shop/catalog.js';
import {handleSiteContent} from '../website/content.js';
import {handleAbout} from '../website/about.js';
import {handleArticles,articleActions,articleReads} from '../articles/store.js';
import {handleGallery} from '../website/gallery.js';
import {handlePortfolio, portfolioActions} from '../website/portfolio-store.js';
import {handleProductLinks, productLinksActions, productLinksReads} from '../website/product-links-store.js';
import {portfolioLimits} from '../../public/site/portfolio-fields.js';
import {handlePlanner,plannerActions} from './planner.js';
import {createProductPreviews} from '../shop/previews.js';
import { randomUUID, createHash } from 'node:crypto';
import { handleCrm } from '../crm/handler.js';
import {timeReads} from '../crm/time-tracker.js';
import {researchReadActions} from '../research/handler.js';
import {handleReadTools,READ_TOOL_ACTIONS,MAX_TOOL_REQUEST_BYTES,MAX_IMPORT_TOOL_REQUEST_BYTES,ADMIN_READ_SCOPES} from '../tools/handler.js';
import {handleReadMcp,MCP_ACTION,mcpHttpError} from '../tools/mcp.js';
import {handleOAuthAdmin,OAUTH_ADMIN_ACTIONS} from '../oauth/admin.js';
import {trackingCookie} from '../presentations/tracking-proof.js';
import {recipientParam} from '../presentations/recipient-token.js';
import { readJson, requestOrigin } from '../http.js';
import { supportsClientNameApi, transformDeck } from './html.js';
import { getPrivatePresentationSource, uploadStorageObject, slugPattern } from '../presentations/remote.js';
import { renderPresentationTemplate } from '../presentations/page.js';
import { removeProjectFiles, storageScopes, referencedMedia } from './storage.js';
import {preparePresentation} from './prepare-presentation.js';
import {fileActions,fileReadActions,handleClientFiles} from '../files/admin.js';
import {deferPresentationMedia} from '../presentations/deferred-media.js';
import {signPresentationMedia} from '../presentations/private-media.js';
import {passwordWasExposed} from './password-security.js';

const fail = (status, message) => Object.assign(new Error(message), {status});
const fields = 'deck_slug,client,title,status,source_type,template_key,is_template,template_match,parent_slug,slide_count,analytics_enabled,updated_at';
const text = (value, max = 160) => typeof value === 'string' && value.trim().length && value.length <= max ? value.trim() : null;
const key = value => { if (!slugPattern.test(value || '') || value.length > 100) throw fail(400,'Use a URL name such as hrno or company-name.'); return value; };
const clientSlug = value => key(value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));

export function createAdminHandler({env = process.env, send = fetch, templatesRoot, toolAudit} = {}) {
  const shopPreviews = createProductPreviews({send});
  const root = env.SUPABASE_URL?.replace(/\/$/, '');
  async function call(url, {method='GET',body,token,headers={}} = {}) {
    const response = await send(`${root}${url}`, {method, headers:{apikey:env.SUPABASE_SECRET_KEY,...(token ? {Authorization:`Bearer ${token}`} : {}),...(body ? {'Content-Type':'application/json'} : {}),...headers}, ...(body ? {body:JSON.stringify(body)} : {}), signal:AbortSignal.timeout(25_000)});
    const value = await response.text();
    let data; try {data = value ? JSON.parse(value) : null;} catch {data = null;}
    if (!response.ok) {
      const timeRequest=url.startsWith('/rest/v1/rpc/crm_time_')||url.startsWith('/rest/v1/rpc/crm_project_time')||url.startsWith('/rest/v1/crm_projects');
      if(timeRequest&&/^PT(400|404|409)$/.test(data?.code||''))throw fail(Number(data.code.slice(2)),String(data.message).slice(0,500));
      if(url.startsWith('/rest/v1/crm_projects')&&data?.code==='23503')throw fail(409,'This project has time records. Keep it and mark it completed or cancelled to preserve its history.');
      if(url.startsWith('/rest/v1/articles')&&data?.code==='23505'&&String(data.message).includes('articles_translation_language_idx'))throw fail(409,'This translation group already has an article in that language. Edit that version or choose a different group.');
      const status=[400,401,403,409,413,429].includes(response.status) ? response.status : 502;
      const researchConflict=url.startsWith('/rest/v1/rpc/crm_research_') && response.status===409;
      const reviewConflict=researchConflict && url!=='/rest/v1/rpc/crm_research_import';
      throw Object.assign(fail(status,reviewConflict ? 'The candidate, review or duplicate check changed. Reload the saved candidate and review it again.' : researchConflict ? 'The duplicate check or import batch changed. Preview the JSON again before importing.' : response.status===409 ? 'This URL is already in use. Choose another name.' : `The service could not complete this request (HTTP ${response.status}). Please try again.`),{retryAfter:response.headers.get('Retry-After')});
    }
    return data;
  }
  async function owner(user) {
    if (!user?.id) throw fail(401,'Please sign in.');
    const rows = await call(`/rest/v1/presentation_admins?user_id=eq.${encodeURIComponent(user.id)}&select=role`);
    if (rows?.[0]?.role !== 'owner') throw fail(403,'This account does not have admin access.');
    return user;
  }
  function cookies(res, session) {
    const secure = env.VERCEL || env.SITE_URL?.startsWith('https:') ? '; Secure' : '';
    res.setHeader('Set-Cookie', [...['access','refresh'].map(name => `sv_${name}=${session?.[`${name}_token`] || ''}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${session ? 604800 : 0}${secure}`),trackingCookie(!!session,env)]);
  }
  async function session(req,res) {
    const jar = Object.fromEntries((req.headers.cookie || '').split(';').map(s=>s.trim().split(/=(.*)/s).slice(0,2)));
    let token = jar.sv_access, user;
    if (token) try {user=await call('/auth/v1/user',{token});} catch(error) {if(![401,403].includes(error.status))throw error;}
    if (!user && jar.sv_refresh) {
      let refreshed;
      try {refreshed=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:jar.sv_refresh}});} catch(error) {if(![400,401,403].includes(error.status))throw error;cookies(res,null);throw fail(401,'Your session expired. Please sign in again.');}
      user=refreshed.user;token=refreshed.access_token;
      await owner(user);cookies(res,refreshed);
    }
    await owner(user);
    return {user,token};
  }
  async function project(slug) {
    const rows=await call(`/rest/v1/presentation_projects?deck_slug=eq.${key(slug)}&select=*`);
    if (!rows?.[0]) throw fail(404,'Presentation not found.');
    return rows[0];
  }
  async function source(p) {return p.source_type === 'template' ? renderPresentationTemplate(p,{templatesRoot}) : getPrivatePresentationSource(p,{env,send});}
  async function saveDeck(body, html, parent=null, scopes=[],privateContent={}) {
    let slug=key(body.slug);
    const client=text(body.client), title=text(body.title);
    if (!client || !title) throw fail(400,'Enter the company and presentation title.');
    if(body.isTemplate && !supportsClientNameApi(html)) throw fail(400,'A template must include data-embed="client-name" and window.setShapevizClientName().');
    const existing=await call(`/rest/v1/presentation_projects?deck_slug=eq.${slug}&select=deck_slug`);
    if (existing.length) {
      if(!parent || !body.autoSlug) throw fail(409,'This URL is already in use. Choose another name.');
      // Client copies can coexist with finished decks and other template copies.
      slug=`${slug.slice(0,90).replace(/-$/,'')}-${randomUUID().slice(0,8)}`;
    }
    const prepared=transformDeck(html,{slug});
    const uploadSource=scopes.find(s=>s.bucket==='presentation-source')?.path;
    const object=`${slug}/${uploadSource ? createHash('sha256').update(uploadSource).digest('hex').slice(0,32) : randomUUID()}/index.html`;
    await uploadStorageObject({bucket:'presentation-source',object,body:prepared.html,contentType:'text/html',env,send});
    const status=body.isTemplate ? 'draft' : body.publish === true ? 'published' : 'draft';
    const record={deck_slug:slug,client,title,presentation_date:new Date().toISOString().slice(0,10),description:title,locale:'en',status,source_type:'standalone',source_bucket:'presentation-source',source_path:object,access_mode:'unlisted',analytics_enabled:true,slide_count:prepared.slides,is_template:body.isTemplate === true,template_match:null,parent_slug:parent,published_at:status==='published' ? new Date().toISOString() : null,content:{}};
    record.content={...privateContent,_storageScopes:[...scopes,...referencedMedia(prepared.html,root)]};
    const rows=await call('/rest/v1/presentation_projects',{method:'POST',body:record,headers:{Prefer:'return=representation'}});
    return {project:rows[0],url:`/p/${slug}`};
  }
  return async function admin(req,res) {
    res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');
    const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
    let action,body={};
    try {
      const url=new URL(req.url,'http://localhost');
      action=url.searchParams.get('action') || 'me';
      if (!root || !env.SUPABASE_SECRET_KEY) throw fail(503,'Admin service is not configured.');
      if (!['GET','POST'].includes(req.method)) throw fail(405,'Method not allowed.');
      const origin=requestOrigin(req,env);
      if (req.headers.origin && req.headers.origin !== origin || req.headers['sec-fetch-site']==='cross-site') throw fail(403,'Request origin rejected.');
      if(req.method==='POST' && req.headers.origin !== origin) throw fail(403,'Request origin rejected.');
      if(action===MCP_ACTION&&req.method!=='POST')throw fail(405,'Use POST for the stateless MCP endpoint.');
      if(OAUTH_ADMIN_ACTIONS.includes(action)&&req.method!==(action==='oauth-connections'?'GET':'POST'))throw fail(405,'Use the required connection method.');
      if(action==='crm-tools-list'&&req.method!=='GET'||action==='crm-tools-call'&&req.method!=='POST')throw fail(405,'Use GET for the tool catalog and POST for tool calls.');
      const readActions=[...productLinksReads,'site-portfolio-list','site-about-list',...articleReads,'site-gallery-list','site-content-list','planner-list',...shopReadActions,...timeReads,...fileReadActions,'me','list','stats','website-stats','tracking-status','crm-list','crm-detail','crm-contacts','crm-notes','crm-activity','crm-pipeline','crm-followups','crm-presentations','crm-presentation-catalog','crm-presentation-stats','crm-presentation-company','crm-reply-summary','crm-tools-list',...researchReadActions];
      if(req.method==='GET' && ![...readActions,'crm-note-summaries','oauth-connections','crm-global-search','crm-sales-report','crm-clients','crm-client','crm-client-tasks','crm-project','crm-project-tasks','crm-project-notes','crm-projects','crm-workspace-projects','crm-saved-views','crm-overview','crm-recent-activity','crm-recipients','crm-recipient-stats','crm-signals','tracking-gate'].includes(action)) throw fail(405,'Use POST for this action.');
      if(req.method==='POST' && !/^application\/json\b/i.test(req.headers['content-type']||'')) throw fail(415,'JSON is required.');
      // A JSON string is escaped inside the transport envelope; the research validator
      // independently enforces the 500,000-byte source limit after decoding.
      if(req.method==='POST'){
        try{body=await readJson(req,action==='crm-tools-call'||action===MCP_ACTION?MAX_IMPORT_TOOL_REQUEST_BYTES:READ_TOOL_ACTIONS.includes(action)||OAUTH_ADMIN_ACTIONS.includes(action)?MAX_TOOL_REQUEST_BYTES:action==='shop-save'?5_000_000:action==='articles-save'?350_000:action==='site-portfolio-save'?portfolioLimits.bytes:action.startsWith('crm-research-')?3_100_000:action.startsWith('crm-import-')?500_000:action==='crm-project-brief-save'?310_000:['site-content-save','site-gallery-save'].includes(action)?300_000:100_000);}
        catch(error){if(action===MCP_ACTION&&error instanceof SyntaxError)throw Object.assign(fail(400,'Invalid JSON.'),{rpcCode:-32700});
          if(OAUTH_ADMIN_ACTIONS.includes(action)&&error instanceof SyntaxError)throw fail(400,'Invalid JSON.');
          if(READ_TOOL_ACTIONS.includes(action)&&error instanceof SyntaxError)throw fail(400,'Tool request must be valid JSON.');throw error;}
      }
      if(action==='login' || action==='verify') {
        let auth;
        try {
          auth=action==='login' ? await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:text(body.email,254),password:typeof body.password==='string' ? body.password : ''}}) : await call('/auth/v1/verify',{method:'POST',body:{token_hash:text(body.tokenHash,512),type:'recovery'}});
        } catch(error) {throw fail(error.status===429 ? 429 : 401,'Sign-in failed. Check your details or setup link.');}
        await owner(auth.user);cookies(res,auth);reply(200,{email:auth.user.email});return;
      }
      if(action==='tracking-gate'){
        const recipient=recipientParam(url);
        const slug=key(url.searchParams.get('slug'));let exclude=true;
        try{await session(req,res);}catch(error){exclude=![401,403].includes(error.status);}
        const existing=res.getHeader('Set-Cookie')||[];
        res.setHeader('Set-Cookie',[...(Array.isArray(existing)?existing:[existing]),trackingCookie(exclude,env)]);
        res.setHeader('Referrer-Policy','no-referrer');
        res.writeHead(302,{Location:`/p/${slug}?sv_gate=1${recipient?'&r='+encodeURIComponent(recipient):''}`});res.end();return;
      }
      if(action==='tracking-status') {
        try {await session(req,res);reply(200,{exclude:true});}
        catch(error) {reply(200,{exclude:![401,403].includes(error.status)});}
        return;
      }
      const {user,token}=await session(req,res);
      if (productLinksActions.includes(action)) {
        if (req.method !== (productLinksReads.includes(action) ? 'GET' : 'POST')) throw fail(405, 'Use the required product link method.');
        reply(200, await handleProductLinks({action, body, call, env, user}));
        return;
      }
      if (portfolioActions.includes(action)) {
        if (req.method !== (action === 'site-portfolio-list' ? 'GET' : 'POST')) throw fail(405, 'Use the required portfolio method.');
        reply(200, await handlePortfolio({action, body, call, env, user}));
        return;
      }
      if (articleActions.includes(action)) {
        if (req.method !== (articleReads.includes(action) ? 'GET' : 'POST')) throw fail(405,'Use the required article method.');
        reply(200,await handleArticles({action,body,url,call,env,user}));return;
      }
      if (['site-gallery-list', 'site-gallery-save', 'site-gallery-upload'].includes(action)) {
        if (req.method !== (action === 'site-gallery-list' ? 'GET' : 'POST')) throw fail(405, 'Use the required gallery method.');
        reply(200, await handleGallery({action, body, call, env, user}));
        return;
      }
      if (['site-about-list', 'site-about-save'].includes(action)) {
        if (req.method !== (action === 'site-about-list' ? 'GET' : 'POST')) throw fail(405, 'Use the required profile editing method.');
        reply(200, await handleAbout({action, body, call}));
        return;
      }
      if (['site-content-list', 'site-content-save'].includes(action)) {
        if (req.method !== (action === 'site-content-list' ? 'GET' : 'POST')) throw fail(405, 'Use the required site editing method.');
        reply(200, await handleSiteContent({action, body, call, env}));
        return;
      }
      if(plannerActions.includes(action)){if(req.method!==(action==='planner-list'?'GET':'POST'))throw fail(405,'Use the required planner method.');reply(200,await handlePlanner({action,body,url,user,token,call}));return;}
      if(action==='shop-metadata'){
        const {gumroadUrl}=await import('../../public/shop/url.js');
        const result=await shopPreviews({products:[{url:gumroadUrl(body.url)}]});
        reply(200,result.products[0].preview);return;
      }
      if(shopActions.includes(action)){const catalog=await handleShop({action,body,call,env});reply(200,action==='shop-preview'?await shopPreviews(catalog):catalog);return;}
      if(fileActions.includes(action)){reply(200,await handleClientFiles({action,body,url:new URL(req.url,requestOrigin(req,env)),user,token,call}));return;}
      if(OAUTH_ADMIN_ACTIONS.includes(action)){reply(200,await handleOAuthAdmin({action,body,url,req,res,user,token,env,call}));return;}
      if(action===MCP_ACTION){await handleReadMcp({req,res,body,url,user,token,scopes:[...ADMIN_READ_SCOPES],call,audit:toolAudit});return;}
      if(READ_TOOL_ACTIONS.includes(action)){reply(200,await handleReadTools({action,body,url,user,token,call,audit:toolAudit}));return;}
      if(action==='crm-project-time-report'){
        if(req.method!=='GET')throw fail(405,'Use GET for time reports.');
        const report=await handleCrm({action,body,url,user,token,call});
        const {renderTimeReport,timeReportFilename}=await import('../crm/time-report-pdf.js');
        const pdf=await renderTimeReport(report);
        if(pdf.length>4_000_000)throw fail(400,'This PDF is too large. Choose a shorter date range.');
        res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${timeReportFilename(report)}"`,'Content-Length':pdf.length});res.end(pdf);return;
      }
      if(action.startsWith('crm-')) {reply(200,await handleCrm({action,body,url,user,token,call,signingKey:env.SUPABASE_SECRET_KEY}));return;}
      if(action==='website-stats') {
        const days=Number(url.searchParams.get('days')||30);
        if(![7,30,90].includes(days))throw fail(400,'Invalid date range.');
        reply(200,await call('/rest/v1/rpc/website_admin_stats',{method:'POST',body:{p_days:days}}));return;
      }
      if(action==='me') {const existing=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...(Array.isArray(existing)?existing:[existing]),trackingCookie(true,env)]);reply(200,{email:user.email});return;}
      if(action==='logout') {const logout=call('/auth/v1/logout',{method:'POST',token});if(env.MCP_OAUTH_ENABLED==='true')await logout;else await logout.catch(()=>{});cookies(res,null);reply(200,{ok:true});return;}
      if(action==='password') {
        if(typeof body.password!=='string'||body.password.length<12||body.password.length>128) throw fail(400,'Use a password with 12–128 characters.');
        let exposed;
        try { exposed=await passwordWasExposed(body.password,send); }
        catch { throw fail(503,'The password check is temporarily unavailable. Please try again.'); }
        if(exposed) throw fail(400,'This password appears in a known data breach. Choose a different password.');
        await call('/auth/v1/user',{method:'PUT',token,body:{password:body.password}});
        reply(200,{ok:true});return;
      }
      if(action==='list') {const projects=await call(`/rest/v1/presentation_projects?select=${fields}&order=updated_at.desc&limit=1000`);reply(200,{projects});return;}
      if(action==='prepare-presentation') {
        try{reply(200,await preparePresentation({body,user,token,call,project,source,saveDeck}));}
        catch(error){if(error.status===409)throw fail(409,'The company or presentation changed. Reopen Prepare presentation to load its current state.');throw error;}
        return;
      }
      if(action==='clone-presentation') {
        if(!/^[a-f0-9-]{36}$/i.test(body.companyId||''))throw fail(400,'Invalid company.');
        const slug=key(body.source),target=key(body.slug),companyId=body.companyId;
        const companies=await call(`/rest/v1/crm_companies?id=eq.${companyId}&owner_id=eq.${user.id}&archived_at=is.null&select=company_name`,{token});
        const links=await call(`/rest/v1/crm_presentation_links?company_id=eq.${companyId}&owner_id=eq.${user.id}&deck_slug=eq.${slug}&select=id`,{token});
        if(!companies[0]||!links[0])throw fail(404,'Company presentation not found.');
        const original=await project(slug);if(original.is_template||original.status==='archived')throw fail(400,'Choose a current company presentation.');
        const existing=await call(`/rest/v1/presentation_projects?deck_slug=eq.${target}&select=*`);let result;
        if(existing[0]){if(existing[0].parent_slug!==slug||existing[0].content?._cloneOwner!==user.id)throw fail(409,'URL already in use.');result={project:existing[0],url:'/p/'+target};}
        else result=await saveDeck({slug:target,client:companies[0].company_name,title:text(body.title)||original.title+' v2',publish:false},await source(original),slug,storageScopes(original),{_cloneOwner:user.id});
        await handleCrm({action:'crm-presentation-ensure',body:{companyId,slug:target},url,user,token,call});reply(200,result);return;
      }
      if(action==='stats') {const slug=url.searchParams.get('slug');const days=Number(url.searchParams.get('days')||30);if(![7,30,90].includes(days)) throw fail(400,'Invalid date range.');reply(200,await call('/rest/v1/rpc/presentation_admin_stats',{method:'POST',body:{p_slug:slug ? key(slug) : null,p_days:days}}));return;}
      if(action==='sign-upload') {
        const id=body.uploadId || randomUUID();if(!/^[a-f0-9-]{36}$/.test(id)) throw fail(400,'Invalid upload.');
        const filename=body.filename;
        if(!/^[a-zA-Z0-9_-]+\.(html|png|jpg|jpeg|webp|avif|gif|svg|mp4|webm|mp3|m4a|ogg|wav|woff2|woff|css|js)$/.test(filename||'')) throw fail(400,'Unsupported file type.');
        const bucket=filename.endsWith('.html') ? 'presentation-source' : 'presentation-media';
        const object=`uploads/${user.id}/${id}/${filename}`;
        // A retry after a lost response must replace the same upload, not create duplicates.
        const signed=await call(`/storage/v1/object/upload/sign/${bucket}/${object}`,{method:'POST',body:{},headers:{'x-upsert':'true'}});
        reply(200,{uploadId:id,object,bucket,url:`${root}/storage/v1${signed.url}`,publicUrl:`${root}/storage/v1/object/public/${bucket}/${object}`});return;
      }
      if(action==='abort-upload') {
        if(!/^[a-f0-9-]{36}$/.test(body.uploadId||''))throw fail(400,'Invalid upload.');
        const prefix=`uploads/${user.id}/${body.uploadId}/`;
        const result=await removeProjectFiles({deck_slug:'__abandoned_upload__',content:{_storageScopes:[{bucket:'presentation-source',prefix},{bucket:'presentation-media',prefix}]}},call);
        reply(200,{ok:true,...result});return;
      }
      if(action==='finalize') {
        if(!/^uploads\/[a-f0-9-]+\/[a-f0-9-]{36}\/source\.html$/.test(body.object||'')||!body.object.startsWith(`uploads/${user.id}/`)) throw fail(400,'Invalid upload source.');
        const html=await getPrivatePresentationSource({source_bucket:'presentation-source',source_path:body.object},{env,send});
        const existing=await call(`/rest/v1/presentation_projects?deck_slug=eq.${key(body.slug)}&select=*`);
        if(existing[0]?.content?._storageScopes?.some(s=>s.bucket==='presentation-source' && s.path===body.object)) {reply(200,{project:existing[0],url:`/p/${body.slug}`});return;}
        const prefix=body.object.slice(0,body.object.lastIndexOf('/')+1);
        reply(201,await saveDeck(body,html,null,[{bucket:'presentation-source',path:body.object},{bucket:'presentation-media',prefix}]));return;
      }
      if(action==='variant' || action==='preview') {
        const original=await project(body.template);
        if(!original.is_template && original.source_type!=='template') throw fail(400,'Select a template first.');
        if(original.status==='archived') throw fail(409,'This template is archived or being deleted. Select another template.');
        const company=text(body.client);
        if(!company) throw fail(400,'Enter the client name.');
        const slug=body.slug ? key(body.slug) : clientSlug(company);
        const originalHtml=await source(original);
        const modern=supportsClientNameApi(originalHtml);
        const from=text(body.match || original.template_match || original.client);
        if(!modern && !from) throw fail(400,'This older template is missing its original company name.');
        const transformed=transformDeck(originalHtml,modern ? {company,slug,analytics:false,useClientNameApi:true} : {from,company,slug,analytics:false});
        if(!transformed.replacements) throw fail(400,modern ? 'No client-name embed fields were found.' : 'No matching company text was found. Check the original name.');
        if(action==='preview') {
          const html=await signPresentationMedia(transformed.html.replace(/<base\b[^>]*>/gi,''),{env,send});
          reply(200,{...transformed,html:deferPresentationMedia(html)});
        }
        else reply(201,await saveDeck({...body,slug,autoSlug:!body.slug,title:text(body.title)||original.title,publish:body.publish!==false,isTemplate:false},transformed.html,original.deck_slug,storageScopes(original).filter(s=>s.bucket==='presentation-media')));
        return;
      }
      if(action==='reset-statistics') {
        const p=await project(body.slug);
        if(body.confirmSlug!==p.deck_slug)throw fail(400,'Confirm the presentation URL name before resetting statistics.');
        // Events reference sessions with ON DELETE CASCADE: one scoped request
        // atomically clears visits, slide/video events, and accumulated time.
        await call(`/rest/v1/presentation_sessions?deck_slug=eq.${p.deck_slug}`,{method:'DELETE'});
        reply(200,{ok:true});return;
      }
      if(action==='delete') {
        const p=await project(body.slug);
        if(body.confirmSlug!==p.deck_slug) throw fail(400,'Confirm the presentation URL name before deleting.');
        if (p.source_type==='standalone' && !p.content?._storageScopes && !p.media_prefix) throw fail(409,'This older presentation needs storage ownership metadata before it can be deleted.');
        await call(`/rest/v1/presentation_projects?deck_slug=eq.${p.deck_slug}`,{method:'PATCH',body:{status:'archived'}});
        let cleanup;
        try { cleanup=await removeProjectFiles(p,call); }
        catch { throw fail(502,'File cleanup did not finish. The presentation is archived. Retry Delete to finish removing its files.'); }
        // Only remove the retryable registry record after Storage succeeds.
        await call(`/rest/v1/presentation_projects?deck_slug=eq.${p.deck_slug}`,{method:'DELETE'});
        reply(200,{ok:true,...cleanup});return;
      }
      if(action==='update') {
        const p=await project(body.slug), patch={};
        if(body.status!==undefined) {if(!['published','draft','archived'].includes(body.status)) throw fail(400,'Invalid status.');patch.status=body.status;}
        if(body.title!==undefined) {patch.title=text(body.title);if(!patch.title)throw fail(400,'Enter a title.');}
        if(body.client!==undefined) {
          if(!p.is_template && p.source_type!=='template') throw fail(400,'Only template names can be edited here.');
          patch.client=text(body.client);if(!patch.client)throw fail(400,'Enter a template name.');
        }
        if(body.isTemplate!==undefined) {
          patch.is_template=body.isTemplate===true;patch.template_match=null;
          if(patch.is_template && !supportsClientNameApi(await source(p))) throw fail(400,'A template must include data-embed="client-name" and window.setShapevizClientName().');
        }
        await call(`/rest/v1/presentation_projects?deck_slug=eq.${p.deck_slug}`,{method:'PATCH',body:patch});reply(200,{ok:true});return;
      }
      throw fail(404,'Unknown action.');
    } catch(error) {if(error.retryAfter && /^(?:\d+|[A-Za-z0-9,: -]{1,64})$/.test(error.retryAfter))res.setHeader('Retry-After',error.retryAfter);if(action===MCP_ACTION){mcpHttpError(res,error,body);return;}reply(error.status || 500,{error:error.status ? error.message : 'Something went wrong. Please try again.'});}
  };
}
