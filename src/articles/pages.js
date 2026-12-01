import {SITE_ORIGIN} from '../website/seo.js';
import {withLegalFooter} from '../website/legal.js';
import {svgIcon} from '../../public/ui/icons.js';
import {escapeHtml as esc,validateDocument,validateImage,renderDocument,documentText,imageHtml} from '../../public/articles/content.js';
import {articleListFields} from './store.js';
import {articleIndexPath,preferredArticles,articleLanguages} from './translations.js';
const path = article => '/articles/'+article.slug;
const absolute = src => src.startsWith('/')?SITE_ORIGIN+src:src;
const date = (value,language='en') => new Date(value).toLocaleDateString(language,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const json = data => JSON.stringify(data).replace(/</g,'\\u003c');
const slovakHeader = `<a class="skip-link" href="#main">Prejsť na obsah</a><header class="articles-header section-shell"><a class="brand" href="/sk" aria-label="Shapeviz — úvod"><img src="/media/shapeviz-logo.webp" alt="Shapeviz" width="1515" height="314"></a><nav aria-label="Hlavná navigácia"><a href="/sk">Štúdio</a><a href="/sk/shop">Obchod</a><a href="/articles?lang=sk" aria-current="page">Články</a><a href="/sk#contact">Napíšte mi ${svgIcon('arrowUpRight')}</a></nav></header>`;
const header = `<a class="skip-link" href="#main">Skip to content</a><header class="articles-header section-shell"><a class="brand" href="/en" aria-label="Shapeviz home"><img src="/media/shapeviz-logo.webp" alt="Shapeviz" width="1515" height="314"></a><nav aria-label="Main navigation"><a href="/en">Studio</a><a href="/en/shop">Shop</a><a href="/articles" aria-current="page">Articles</a><a href="/en#contact">Contact me ${svgIcon('arrowUpRight')}</a></nav></header>`;
function shell({title,description,canonical,image,body,structured,noindex=false,language='en',alternates=[]}) {
  return withLegalFooter(`<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${noindex?'noindex,nofollow':'index,follow,max-image-preview:large'}"><link rel="canonical" href="${esc(canonical)}">${alternates.map(a=>`<link rel="alternate" hreflang="${esc(a.language)}" href="${esc(SITE_ORIGIN+a.href)}">`).join('')}<meta property="og:type" content="${structured?.['@graph']?.some(n=>n['@type']==='BlogPosting')?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:site_name" content="Shapeviz"><meta property="og:locale" content="${language==='sk'?'sk_SK':'en_US'}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}">${image?`<meta property="og:image" content="${esc(absolute(image.src))}"><meta property="og:image:alt" content="${esc(image.alt)}"><meta name="twitter:image" content="${esc(absolute(image.src))}">`:''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/articles/articles.css"><link rel="stylesheet" href="/cursor.css"><script type="module" src="/admin/cursor.js"></script>${structured?`<script type="application/ld+json">${json(structured)}</script>`:''}</head><body class="articles-page">${language==='sk'?slovakHeader:header}<main id="main" class="section-shell">${body}</main><footer class="section-shell articles-footer"><a href="/${language}" class="footer-brand">SHAPEVIZ</a><span>© ${new Date().getFullYear()} Shapeviz</span></footer></body></html>`,language);
}
function card(article,index) {
  return `<article class="article-public-card${index===0?' featured':''}"><a href="${esc(path(article))}"><div class="article-public-image">${article.cover?imageHtml(article.cover,{hero:index===0,sizes:'(max-width:760px) 92vw, 55vw'}):''}</div><div class="article-public-copy" lang="${article.language||'en'}"><p class="micro accent">${article.language==='sk'?(index===0?'NAJNOVŠÍ ČLÁNOK':'ZO ŠTÚDIA'):(index===0?'LATEST ARTICLE':'FROM THE STUDIO')}</p><h2>${esc(article.title)}</h2><p class="article-card-excerpt">${esc(article.excerpt)}</p><div class="article-card-foot"><time datetime="${esc(article.published_at)}">${date(article.published_at,article.language)}</time><span>${article.language==='sk'?'Prečítať článok':'Read article'} ${svgIcon('arrowUpRight')}</span></div></div></a></article>`;
}
export function renderArticlesIndex(items,{noindex=false,language='en'}={}) {
  const sk=language==='sk', canonical=SITE_ORIGIN+articleIndexPath(language);
  const title=sk?'Články o 3D, vizualizáciách a Blender nástrojoch | Shapeviz':'Articles on 3D, Visualization & Blender Tools | Shapeviz';
  const description=sk?'Praktické články o produktových vizualizáciách, 3D materiáloch a Blender nástrojoch zo štúdia Shapeviz.':'Practical guides to product visualization, 3D materials and Blender tools from the Shapeviz studio.';
  return shell({title,description,canonical,image:items[0]?.cover,noindex,language,alternates:['en','sk'].map(language=>({language,href:articleIndexPath(language)})),structured:{'@context':'https://schema.org','@type':'CollectionPage',name:title,url:canonical,description,inLanguage:language,mainEntity:{'@type':'ItemList',itemListElement:items.map((a,i)=>({'@type':'ListItem',position:i+1,url:SITE_ORIGIN+path(a),name:a.title}))}},body:`<section class="articles-intro"><div class="article-index-top"><p class="micro accent">SHAPEVIZ / ${sk?'ČLÁNKY':'ARTICLES'}</p>${articleLanguages([],language,{index:true})}</div><h1>${sk?'ZO<br><span>ŠTÚDIA.</span>':'FIELD<br><span>NOTES.</span>'}</h1><div class="articles-intro-bottom"><p>${sk?'Nápady, nástroje a detaily, na ktorých záleží.<br>Praktické poznatky pre váš ďalší projekt.':'Ideas, tools and the details that make a difference.<br>Practical knowledge for your next creation.'}</p><span class="micro">${sk?'ZO ŠTÚDIA':'FROM THE STUDIO'}</span></div></section><section class="articles-grid" aria-label="${sk?'Články':'Articles'}">${items.length?items.map((item,index)=>card(item,index,language)).join(''):`<p class="articles-empty">${sk?'Pripravujeme nové články.':'New guides are on the way.'}</p>`}</section>`});
}
export function renderArticle(article,{noindex=false,translations=[]}={}) {
  const language=article.language==='sk'?'sk':'en', sk=language==='sk';
  const siblings=translations.length?translations:[article];
  const alternates=siblings.length>1?siblings.map(a=>({language:a.language,href:path(a)})):[];
  const canonical=SITE_ORIGIN+path(article),title=article.seo_title||article.title+' | Shapeviz',description=article.seo_description||article.excerpt;
  const packshotArticle=language==='en' && article.slug==='3d-product-visualization-vs-product-photography';
  const tocService=sk
    ? {href:'/sk/sluzby/produktove-interierove-vizualizacie',label:'Produktové vizualizácie'}
    : packshotArticle
      ? {href:'/en/services/product-3d-rendering',label:'3D packshot rendering'}
      : {href:'/en/shop',label:'Tools for your workflow'};
  const words=documentText(article.content).trim().split(/\s+/).length;
  const toc=[];let index=0;
  const headings = node => {if(node.type==='heading'){index++;if(node.attrs.level===2)toc.push({id:index,text:documentText(node)});}for(const n of node.content||[])headings(n);};headings(article.content);
  const structured={'@context':'https://schema.org','@graph':[
    {'@type':'BlogPosting','@id':canonical+'#article',mainEntityOfPage:canonical,url:canonical,headline:article.title,description,inLanguage:language,datePublished:article.published_at,dateModified:article.updated_at,author:{'@type':'Organization',name:'Shapeviz',url:SITE_ORIGIN+'/'+language},publisher:{'@type':'Organization',name:'Shapeviz',url:SITE_ORIGIN,logo:{'@type':'ImageObject',url:SITE_ORIGIN+'/media/shapeviz-logo.webp'}},...(article.cover?{image:[absolute(article.cover.src)]}:{}),wordCount:words},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Shapeviz',item:SITE_ORIGIN+'/'+language},{'@type':'ListItem',position:2,name:sk?'Články':'Articles',item:SITE_ORIGIN+articleIndexPath(language)},{'@type':'ListItem',position:3,name:article.title,item:canonical}]}
  ]};
  return shell({title,description,canonical,image:article.cover,structured,noindex,language,alternates,body:`<article><header class="article-heading"><div class="article-heading-top"><a class="article-back micro" href="${articleIndexPath(language)}">${svgIcon('arrowLeft')} ${sk?'VŠETKY ČLÁNKY':'ALL ARTICLES'}</a>${articleLanguages(siblings,language)}</div><p class="micro accent">SHAPEVIZ / ${sk?'ZO ŠTÚDIA':'FROM THE STUDIO'}</p><h1>${esc(article.title)}</h1><div class="article-lead"><p>${esc(article.excerpt)}</p><div class="article-byline"><span>${sk?'Autor: Shapeviz':'By Shapeviz'}</span><time datetime="${esc(article.published_at)}">${date(article.published_at,language)}</time><span>${Math.max(1,Math.ceil(words/220))} ${sk?'min čítania':'min read'}</span></div></div></header>${article.cover?`<figure class="article-hero-image">${imageHtml(article.cover,{hero:true,sizes:'92vw'})}${article.cover.title?`<figcaption>${esc(article.cover.title)}</figcaption>`:''}</figure>`:''}<div class="article-reading-layout"><nav class="article-toc" aria-label="${sk?'Obsah článku':'In this article'}"><p class="micro accent">${sk?'V TOMTO ČLÁNKU':'IN THIS ARTICLE'}</p><ol>${toc.map(h=>`<li><a href="#section-${h.id}">${esc(h.text)}</a></li>`).join('')}</ol><a class="article-toc-shop" href="${tocService.href}">${tocService.label} ${svgIcon('arrowUpRight')}</a></nav><div class="article-prose">${renderDocument(article.content)}</div></div><div class="article-end"><span class="micro">${sk?'OBJAVUJTE ĎALEJ':'KEEP EXPLORING'}</span><a href="${articleIndexPath(language)}">${sk?'Ďalšie články':'More field notes'} ${svgIcon('arrowUpRight')}</a></div></article>`});
}
export function createArticlesHandler({env=process.env,send=fetch}={}) {
  return async(req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    const url=new URL(req.url,'http://localhost');
    const language=url.searchParams.get('lang')==='sk'?'sk':'en';
    const sitemap=url.pathname==='/sitemap-articles.xml'||url.searchParams.get('route')==='articles-sitemap';
    const slug=url.pathname.startsWith('/articles/')?url.pathname.slice(10).replace(/\/$/,''):url.searchParams.get('article');
    if(url.pathname.endsWith('/')&&url.pathname.startsWith('/articles')){res.writeHead(308,{Location:url.pathname.slice(0,-1)+url.search}).end();return;}
    try {
      if(!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY)throw new Error('Article storage is not configured.');
      if(slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){res.writeHead(404,{'X-Robots-Tag':'noindex'}).end();return;}
      const root=env.SUPABASE_URL.replace(/\/$/,'');
      const query=new URLSearchParams({status:'eq.published',published_at:'lte.'+new Date().toISOString(),select:slug?'*':articleListFields,order:'published_at.desc,id',limit:slug?'1':'500',...(slug?{slug:'eq.'+slug}:{})});
      const response=await send(root+'/rest/v1/articles?'+query,{headers:{apikey:env.SUPABASE_SECRET_KEY},signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw new Error('Article storage unavailable.');
      const items=await response.json();if(!Array.isArray(items))throw new Error('Invalid article response.');
      const noindex=env.VERCEL_ENV==='preview';
      if(sitemap){res.writeHead(200,{'Content-Type':'application/xml; charset=utf-8',...(noindex?{'X-Robots-Tag':'noindex'}:{})}).end(req.method==='HEAD'?undefined:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_ORIGIN}/articles</loc></url><url><loc>${SITE_ORIGIN}/articles?lang=sk</loc></url>${items.map(a=>`<url><loc>${SITE_ORIGIN}${esc(path(a))}</loc><lastmod>${new Date(a.updated_at).toISOString()}</lastmod></url>`).join('')}</urlset>`);return;}
      for(const item of items)if(item.cover)item.cover=validateImage(item.cover,root);
      const article=items[0];
      if(slug&&!article){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}).end(req.method==='HEAD'?undefined:shell({title:'Article not found | Shapeviz',description:'This article is not available.',canonical:SITE_ORIGIN+'/articles',noindex:true,body:'<section class="articles-intro"><h1>Not found.</h1><p>This article is not available. <a href="/articles">Explore all articles</a>.</p></section>'}));return;}
      let translations=[];
      if(slug){
        article.content=validateDocument(article.content,root);
        if(article.translation_group){
          const related=new URLSearchParams({status:'eq.published',published_at:'lte.'+new Date().toISOString(),translation_group:'eq.'+article.translation_group,select:'slug,language',limit:'2'});
          const siblings=await send(root+'/rest/v1/articles?'+related,{headers:{apikey:env.SUPABASE_SECRET_KEY},signal:AbortSignal.timeout(8000)});
          if(!siblings.ok)throw new Error('Translations unavailable.');
          translations=await siblings.json();
        }
      }
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Language':slug?(article.language||'en'):language,'X-Robots-Tag':noindex?'noindex,nofollow':'index,follow,max-image-preview:large','Content-Security-Policy':`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' ${root}; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`}).end(req.method==='HEAD'?undefined:slug?renderArticle(article,{noindex,translations}):renderArticlesIndex(preferredArticles(items,language),{noindex,language}));
    }catch{res.writeHead(503,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex','Retry-After':'60'}).end(req.method==='HEAD'?undefined:'<!doctype html><html lang="en"><title>Articles temporarily unavailable | Shapeviz</title><h1>Please try again shortly.</h1><p>Articles are temporarily unavailable.</p><a href="/en">Back to Shapeviz</a></html>');}
  };
}
