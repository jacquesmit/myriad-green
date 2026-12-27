'use strict';

const crypto=require('node:crypto');
const rules=require('../rules/water-alert-publisher.v1.json');
const {validEcommerceManifest,renderedEcommerceMatches,documentCanonical}=require('./journal-ecommerce-qa');
const validRevision=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const sameManifest=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

const clean=v=>String(v??'').trim();
const norm=v=>clean(v).toLowerCase()
  .normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/<[^>]*>/g,' ')
  .replace(/&amp;/g,' and ')
  .replace(/&/g,' and ')
  .replace(/[^a-z0-9]+/g,'-')
  .replace(/^-+|-+$/g,'');

function approvedOrigin(siteUrl){
  let url;
  try{url=new URL(siteUrl);}catch{return null;}
  if(url.protocol!=='https:'||url.hostname!=='myriadgreen.co.za'||url.port||
    url.username||url.password||url.pathname!=='/'||url.search||url.hash)return null;
  return url.origin;
}

function sourceHash(sourceKey){
  return crypto.createHash('sha256').update(String(sourceKey)).digest('hex');
}

function providerDisplay(provider){
  return rules.providers?.[provider]?.display_name || provider;
}

function tagSlugsFor(notice){
  const tags=new Set();
  const providerTag=rules.providers?.[notice.provider]?.tag_slug;
  if(providerTag)tags.add(providerTag);
  for(const tag of rules.publishing?.tag_slugs_by_alert_type?.[notice.alert_type]||[])tags.add(tag);
  return [...tags];
}

class WordPressWaterAlertPublisher {
  constructor({
    secret=process.env.MAGOS_WATER_ALERT_PUBLISH_TOKEN,
    siteUrl=process.env.MAGOS_WP_SITE_URL||'https://myriadgreen.co.za',
    request=globalThis.fetch,
    sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),
    sitemapAttempts=3,
    sitemapDelayMs=750
  }={}){
    this.secret=clean(secret);
    this.origin=approvedOrigin(siteUrl);
    this.request=request;
    this.sleep=sleep;
    this.sitemapAttempts=Math.max(1,Math.min(5,Number(sitemapAttempts)||3));
    this.sitemapDelayMs=Math.max(0,Number(sitemapDelayMs)||0);
  }

  ready(){
    if(!this.origin)return {ready:false,reason_code:'WP_ALERT_ORIGIN_NOT_APPROVED'};
    if(this.secret.length<32)return {ready:false,reason_code:'WP_ALERT_CREDENTIAL_NOT_CONFIGURED'};
    if(typeof this.request!=='function')return {ready:false,reason_code:'WP_ALERT_HTTP_CLIENT_NOT_CONFIGURED'};
    return {ready:true};
  }

  headers(){
    return {
      Authorization:'Bearer '+this.secret,
      Accept:'application/json',
      'Content-Type':'application/json'
    };
  }

  async json(url,options={}){
    const response=await this.request(url,{
      redirect:'error',
      signal:AbortSignal.timeout(12000),
      ...options
    });
    let data=null;
    try{data=await response.json();}catch{}
    return {response,data};
  }

  async status(sourceKey){
    const readiness=this.ready();
    if(!readiness.ready)return {...readiness,state:'BLOCKED'};
    const url=new URL('/wp-json/mgos/v1/water-alert/status',this.origin);
    url.searchParams.set('source_key',sourceKey);
    try{
      const {response,data}=await this.json(url.toString(),{
        method:'GET',headers:{Authorization:'Bearer '+this.secret,Accept:'application/json'}
      });
      if(response.status===404)return {state:'NOT_FOUND'};
      if(response.status!==200)return {state:'BLOCKED',reason_code:'WP_ALERT_STATUS_UNAVAILABLE',http_status:response.status};
      return data;
    }catch{
      return {state:'BLOCKED',reason_code:'WP_ALERT_STATUS_UNAVAILABLE'};
    }
  }

  async discoverAreaPages(areas=[]){
    const readiness=this.ready();
    if(!readiness.ready)return [];
    const results=[];
    for(const area of [...new Set(areas.map(clean).filter(Boolean))].slice(0,40)){
      const areaSlug=norm(area);
      if(!areaSlug)continue;
      const url=new URL('/wp-json/wp/v2/pages',this.origin);
      url.searchParams.set('status','publish');
      url.searchParams.set('per_page','30');
      url.searchParams.set('search',area);
      url.searchParams.set('_fields','id,slug,link,status,title');
      try{
        const response=await this.request(url.toString(),{
          method:'GET',redirect:'error',
          headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)
        });
        if(response.status!==200)continue;
        const pages=await response.json();
        if(!Array.isArray(pages))continue;
        const candidates=pages.filter(p=>{
          if(!p||p.status!=='publish'||!p.link)return false;
          let link;
          try{link=new URL(p.link);}catch{return false;}
          if(link.protocol!=='https:'||link.hostname!=='myriadgreen.co.za')return false;
          const slug=norm(p.slug);
          const title=norm(p.title?.rendered||'');
          const slugMatch=slug===areaSlug||slug.endsWith('-'+areaSlug);
          const titleMatch=title===areaSlug||title.includes(areaSlug);
          return slugMatch&&titleMatch;
        });
        candidates.sort((a,b)=>String(a.slug).length-String(b.slug).length);
        if(candidates[0])results.push({
          area,status:'publish',url:candidates[0].link,
          post_id:candidates[0].id,slug:candidates[0].slug
        });
      }catch{}
    }
    return results;
  }

  buildPayload({plan,notice,featuredMediaId=0}={}){
    if(!plan||plan.state!=='READY_TO_PUBLISH')throw new Error('WATER_ALERT_PLAN_NOT_PUBLISHABLE');
    const normalizedNotice={
      ...notice,
      provider:clean(notice?.provider).toUpperCase(),
      provider_display:providerDisplay(clean(notice?.provider).toUpperCase())
    };
    return {
      schema_version:'MAGOS_WP_WATER_ALERT_REQUEST_V1',
      source_key:plan.source_key,
      content_fingerprint:plan.content_fingerprint,
      notice:normalizedNotice,
      post:{
        ...plan.post,
        category_slug:'local-water-alerts',
        tag_slugs:tagSlugsFor(normalizedNotice),
        featured_media_id:Number.isInteger(Number(featuredMediaId))?Number(featuredMediaId):0
      }
    };
  }

  async verifyPublic(result,payload){
    let publicUrl;
    try{publicUrl=new URL(result.url);}catch{return {verified:false,reason_code:'WP_ALERT_PUBLIC_URL_INVALID'};}
    if(publicUrl.origin!==this.origin||publicUrl.username||publicUrl.password||publicUrl.search||publicUrl.hash){
      return {verified:false,reason_code:'WP_ALERT_PUBLIC_ORIGIN_INVALID'};
    }
    try{
      const response=await this.request(publicUrl.toString(),{
        method:'GET',redirect:'error',headers:{Accept:'text/html'},signal:AbortSignal.timeout(12000)
      });
      if(response.status!==200)return {verified:false,reason_code:'WP_ALERT_PUBLIC_READBACK_UNAVAILABLE'};
      const html=await response.text();
      const expectedSource=sourceHash(payload.source_key);
      if(!html.includes('data-mgos-source="'+expectedSource+'"')||
         !html.includes('data-mgos-fingerprint="'+payload.content_fingerprint+'"')){
        return {verified:false,reason_code:'WP_ALERT_PUBLIC_MARKER_MISMATCH'};
      }
      if(documentCanonical(html)!==publicUrl.toString())return {verified:false,reason_code:'WP_ALERT_PUBLIC_CANONICAL_MISMATCH'};
      if(!html.includes('application/ld+json')||!html.includes('FAQPage')){
        return {verified:false,reason_code:'WP_ALERT_FAQ_SCHEMA_NOT_RENDERED'};
      }
      if(!renderedEcommerceMatches(html,payload.notice.alert_type,result.ecommerce))return {verified:false,reason_code:'WP_ALERT_ECOMMERCE_CARD_MISMATCH'};
      for(const item of result.ecommerce){
        for(const url of [item.url,item.category_url]){
          const page=await this.request(url,{method:'GET',redirect:'error',headers:{Accept:'text/html'},signal:AbortSignal.timeout(12000)});
          if(page.status!==200||documentCanonical(await page.text())!==url)return {verified:false,reason_code:'WP_ALERT_ECOMMERCE_DESTINATION_UNVERIFIED'};
        }
        const image=await this.request(item.image_url,{method:'GET',redirect:'error',headers:{Accept:'image/*'},signal:AbortSignal.timeout(12000)});
        const imageType=image.headers?.get('content-type')||'';
        if(image.body?.cancel)await image.body.cancel();
        if(image.status!==200||!/^image\/(?:jpeg|png|webp|avif)(?:;|$)/i.test(imageType))return {verified:false,reason_code:'WP_ALERT_ECOMMERCE_IMAGE_UNAVAILABLE'};
      }
    }catch{
      return {verified:false,reason_code:'WP_ALERT_PUBLIC_READBACK_UNAVAILABLE'};
    }
    return {verified:true};
  }

  async verifySitemap(publicUrl){
    const allowed=url=>{
      try{
        const u=new URL(url);
        return u.origin===this.origin&&!u.username&&!u.password&&!u.search&&!u.hash;
      }catch{return false;}
    };
    if(!allowed(publicUrl))return {verified:false,reason_code:'WP_ALERT_SITEMAP_NOT_CONFIRMED'};
    const locations=xml=>Array.from(xml.matchAll(/<loc(?:\s[^>]*)?>\s*([^<]+?)\s*<\/loc>/gi),m=>m[1].replace(/&amp;/g,'&'));
    const read=async url=>{
      const response=await this.request(url,{
        method:'GET',redirect:'error',headers:{Accept:'application/xml,text/xml'},signal:AbortSignal.timeout(12000)
      });
      if(response.status!==200)return '';
      const body=await response.text();
      return body.length<=5000000?body:'';
    };
    for(let i=0;i<this.sitemapAttempts;i++){
      const first=new URL('/post-sitemap.xml',this.origin).toString();
      try{if(locations(await read(first)).includes(publicUrl))return {verified:true};}catch{}
      // Rank Math can split post URLs across numbered child sitemaps.
      // Follow only exact same-origin post sitemap paths, never arbitrary URLs.
      try{
        const index=await read(new URL('/sitemap_index.xml',this.origin).toString());
        const children=[...new Set(locations(index))].filter(url=>
          allowed(url)&&/^\/post-sitemap[0-9]*\.xml$/.test(new URL(url).pathname)&&url!==first
        ).slice(0,20);
        for(const child of children){
          try{if(locations(await read(child)).includes(publicUrl))return {verified:true};}catch{}
        }
      }catch{}
      if(i+1<this.sitemapAttempts&&this.sitemapDelayMs)await this.sleep(this.sitemapDelayMs);
    }
    return {verified:false,reason_code:'WP_ALERT_SITEMAP_NOT_CONFIRMED'};
  }

  async prepare({plan,notice,featuredMediaId=0}={}){
    const readiness=this.ready();
    if(!readiness.ready)return {...readiness,state:'BLOCKED'};
    let payload;
    try{payload=this.buildPayload({plan,notice,featuredMediaId});}
    catch(error){return {state:'BLOCKED',reason_code:error.message};}
    try{
      const {response,data}=await this.json(new URL('/wp-json/mgos/v1/water-alert/prepare',this.origin).toString(),{
        method:'POST',headers:this.headers(),body:JSON.stringify(payload)
      });
      if(response.status===409)return {state:'REVIEW_REQUIRED',reason_code:data?.code||'WP_ALERT_PREPARE_REVIEW_REQUIRED'};
      if(response.status!==200||!data||data.source_key!==payload.source_key||
        data.content_fingerprint!==payload.content_fingerprint||!Number.isInteger(data.post_id))
        return {state:'BLOCKED',reason_code:'WP_ALERT_PREPARE_REJECTED',http_status:response.status};
      if(!validRevision(data.draft_revision)||!validEcommerceManifest(payload.notice.alert_type,data.ecommerce))return {state:'REVIEW_REQUIRED',reason_code:'WP_ALERT_ECOMMERCE_OR_REVISION_UNVERIFIED'};
      const readback=await this.status(payload.source_key);
      if(readback.state!=='READ_BACK'||readback.post_id!==data.post_id||
        readback.source_key!==payload.source_key||
        readback.content_fingerprint!==payload.content_fingerprint||readback.status!==data.status||
        readback.draft_revision!==data.draft_revision||!sameManifest(readback.ecommerce,data.ecommerce))
        return {state:'REVIEW_REQUIRED',reason_code:'WP_ALERT_DRAFT_READBACK_MISMATCH'};
      if(data.status==='publish'&&data.state==='DUPLICATE_NO_OP'){
        if(readback.url!==data.url)return {state:'REVIEW_REQUIRED',reason_code:'WP_ALERT_CANONICAL_READBACK_MISMATCH'};
        const publicCheck=await this.verifyPublic(data,payload);
        if(!publicCheck.verified)return {state:'REVIEW_REQUIRED',reason_code:publicCheck.reason_code,publication_result:data};
        const sitemapCheck=await this.verifySitemap(data.url);
        if(!sitemapCheck.verified)return {state:'REVIEW_REQUIRED',reason_code:sitemapCheck.reason_code,publication_result:data};
        return {...data,verified:true,public_readback:true,sitemap_verified:true,faq_schema_verified:true,ecommerce_verified:true};
      }
      if(data.status!=='draft')return {state:'BLOCKED',reason_code:'WP_ALERT_NOT_DRAFT'};
      return {...data,state:'AWAITING_APPROVAL',verified:false,draft_readback:true};
    }catch{return {state:'BLOCKED',reason_code:'WP_ALERT_PREPARE_UNAVAILABLE'};}
  }

  // Legacy scheduled entry point now prepares only; it cannot authorize publication.
  async publish(options={}){return this.prepare(options);}

  async approve({plan,notice,featuredMediaId=0,approvalToken,draftRevision}={}){
    const readiness=this.ready();
    if(!readiness.ready)return {...readiness,state:'BLOCKED'};
    let payload;
    try{payload=this.buildPayload({plan,notice,featuredMediaId});}
    catch(error){return {state:'BLOCKED',reason_code:error.message};}

    if(typeof approvalToken!=='string'||approvalToken.length<32||approvalToken===this.secret)return {state:'BLOCKED',reason_code:'WP_ALERT_APPROVAL_REQUIRED'};
    if(!validRevision(draftRevision))return {state:'BLOCKED',reason_code:'WP_ALERT_DRAFT_REVISION_APPROVAL_REQUIRED'};
    const before=await this.status(payload.source_key);
    if(before.state==='BLOCKED')return before;
    if(before.state!=='READ_BACK'||before.source_key!==payload.source_key||before.content_fingerprint!==payload.content_fingerprint||
       before.draft_revision!==draftRevision||!validEcommerceManifest(payload.notice.alert_type,before.ecommerce))
       return {state:'REVIEW_REQUIRED',reason_code:'WP_ALERT_STALE_DRAFT_APPROVAL'};

    let result;
    try{
      const endpoint=new URL('/wp-json/mgos/v1/water-alert/publish',this.origin).toString();
      const {response,data}=await this.json(endpoint,{
        method:'POST',headers:{...this.headers(),'X-MAGOS-Approval-Token':approvalToken},body:JSON.stringify({source_key:payload.source_key,content_fingerprint:payload.content_fingerprint,draft_revision:draftRevision})
      });
      if(response.status===409)return {state:'REVIEW_REQUIRED',reason_code:data?.code||'WP_ALERT_PUBLISH_REVIEW_REQUIRED'};
      if(response.status!==200||!data){
        return {state:'BLOCKED',reason_code:'WP_ALERT_PUBLISH_REJECTED',http_status:response.status};
      }
      result=data;
    }catch{
      return {state:'BLOCKED',reason_code:'WP_ALERT_PUBLISH_UNAVAILABLE'};
    }

    if(!['APPROVED_PUBLISH','DUPLICATE_NO_OP'].includes(result.state)||
       result.source_key!==payload.source_key||
       result.content_fingerprint!==payload.content_fingerprint||
       result.status!=='publish'||!Number.isInteger(Number(result.post_id))||
       result.draft_revision!==draftRevision||!sameManifest(result.ecommerce,before.ecommerce)){
      return {state:'BLOCKED',reason_code:'WP_ALERT_PUBLISH_RESPONSE_INVALID'};
    }

    const readback=await this.status(payload.source_key);
    if(readback.state!=='READ_BACK'||readback.post_id!==result.post_id||
       readback.status!=='publish'||readback.content_fingerprint!==payload.content_fingerprint||
       readback.source_key!==payload.source_key||readback.url!==result.url||readback.draft_revision!==draftRevision||!sameManifest(readback.ecommerce,result.ecommerce)){
      return {state:'REVIEW_REQUIRED',reason_code:'WP_ALERT_CANONICAL_READBACK_MISMATCH',
        publication_result:result};
    }

    const publicCheck=await this.verifyPublic(result,payload);
    if(!publicCheck.verified){
      return {state:'REVIEW_REQUIRED',reason_code:publicCheck.reason_code,
        publication_result:result,readback};
    }

    const sitemapCheck=await this.verifySitemap(result.url);
    if(!sitemapCheck.verified){
      return {state:'REVIEW_REQUIRED',reason_code:sitemapCheck.reason_code,
        publication_result:result,readback,public_readback:true};
    }

    return {
      schema_version:'MAGOS_WATER_ALERT_PUBLICATION_RESULT_V1',
      state:result.state,
      verified:true,
      post_id:result.post_id,
      url:result.url,
      source_key:payload.source_key,
      content_fingerprint:payload.content_fingerprint,
      previous_state:before.state,
      public_readback:true,
      sitemap_verified:true,
      faq_schema_verified:true,
      ecommerce_verified:true,
      draft_revision:draftRevision
    };
  }
}

// Scheduled callers may only report a verified existing publication or an
// independently read-back draft. A legacy direct write must never be treated
// as a successful scheduled publication once approval is required.
function scheduledPublicationOutcome(result){
  const duplicate=result?.state==='DUPLICATE_NO_OP'&&result.verified===true&&
    result.public_readback===true&&result.sitemap_verified===true&&result.faq_schema_verified===true&&result.ecommerce_verified===true;
  const awaiting=result?.state==='AWAITING_APPROVAL'&&result.draft_readback===true&&result.verified===false;
  return {
    status:duplicate?200:awaiting||result?.state==='REVIEW_REQUIRED'?202:503,
    body:{...result,endpoint_mode:'WORDPRESS_PREPARE_AND_READBACK',publishing_performed:false}
  };
}

function makeWordPressWaterAlertPublisher(options){
  return new WordPressWaterAlertPublisher(options);
}

module.exports={
  WordPressWaterAlertPublisher,
  makeWordPressWaterAlertPublisher,
  approvedOrigin,
  sourceHash,
  tagSlugsFor,
  scheduledPublicationOutcome
};
