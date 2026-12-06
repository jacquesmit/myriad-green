'use strict';

const {createHash}=require('node:crypto');
const rules=require('../rules/water-alert-publisher.v1.json');

// Public publisher pages verified in December 2026. Never crawl an arbitrary host.
const INDEXES=Object.freeze({
  CITY_OF_TSHWANE:['https://www.tshwane.gov.za/?cat=60','https://www.tshwane.gov.za/?cat=58'],
  JOHANNESBURG_WATER:['https://www.johannesburgwater.co.za/daily-water-notices/'],
  RAND_WATER:['https://www.randwater.co.za/mediastatements.php'],
});
const normalizeHost=host=>host.toLowerCase().replace(/^www\./,'');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const water=/\b(water|reservoir|tanker|pump station)\b/i;

function officialUrl(input,provider,base){
  try{
    const url=new URL(input,base);
    const config=Object.hasOwn(rules.providers,provider)?rules.providers[provider]:null;
    if(url.protocol!=='https:'||url.port||url.username||url.password||
      !config?.official_domains.includes(normalizeHost(url.hostname)))return null;
    url.hash='';
    return url;
  }catch{return null;}
}

function unescapeMarkup(s){
  return s.replace(/&(?:amp|quot|apos|#39|lt|gt|nbsp|#8211|#8212);/gi,m=>
    ({'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' ','&#8211;':'–','&#8212;':'—'}[m.toLowerCase()]||m));
}

function candidateLinks(html,url,provider){
  const links=new Map();
  for(const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi)){
    const label=unescapeMarkup(m[3].replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
    if(!label)continue;
    const href=officialUrl(unescapeMarkup(m[1]??m[2]),provider,url);
    if(!href||href.pathname.includes('/category/')||href.pathname.includes('/tag/'))continue;
    const wpId=href.searchParams.get('p');
    const post=/^[1-9]\d{0,15}$/.test(wpId??'') || /^\/blog\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/?$/.test(href.pathname);
    const pdf=/(?:\/wp-content\/uploads\/\d{4}\/\d{2}\/|\/media\/media_statements\/)[^/]+\.pdf$/i.test(href.pathname);
    if(!post&&!pdf)continue;
    if(!water.test(label)&&!water.test(href.pathname.replace(/(?:%20|-|_)/g,' ')))continue;
    const key=wpId&&post?'wp:'+wpId:href.pathname;
    if(!links.has(key))links.set(key,{url:href.toString(),label,kind:pdf?'PDF':'HTML'});
  }
  return [...links.values()];
}

// This index publishes a single dated set as uploaded image pages.
function johannesburgImageSets(html,pageUrl){
  if(pageUrl.pathname.replace(/\/$/,'')!=='/daily-water-notices')return [];
  const grouped=new Map();
  const path=/\/wp-content\/uploads\/\d{4}\/\d{2}\/WhatsApp-Image-(\d{4}-\d{2}-\d{2})-at-[0-9.]+(?:[-_%0-9A-Za-z()]*)\.(?:jpeg|jpg|png)(?=["'\s?,<])/gi;
  for(const match of html.matchAll(path)){
    const canonical=match[0].replace(/-\d{2,5}x\d{2,5}(?=\.(?:jpeg|jpg|png)$)/i,'');
    const url=officialUrl(canonical,'JOHANNESBURG_WATER',pageUrl);
    if(!url)continue;
    if(!grouped.has(match[1]))grouped.set(match[1],new Set());
    grouped.get(match[1]).add(url.toString());
  }
  return [...grouped.entries()].sort(([a],[b])=>b.localeCompare(a));
}

function articleImageLinks(html,pageUrl){
  const article=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
  if(!article)return [];
  const urls=new Set();
  for(const match of article.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)){
    const url=officialUrl(unescapeMarkup(match[1]??match[2]),'CITY_OF_TSHWANE',pageUrl);
    if(!url||!/^\/wp-content\/uploads\/\d{4}\/\d{2}\/[^/]+\.(jpe?g|png)$/i.test(url.pathname))continue;
    url.pathname=url.pathname.replace(/-\d{2,5}x\d{2,5}(?=\.(jpe?g|png)$)/i,'');
    url.search='';
    urls.add(url.toString());
  }
  return [...urls];
}

function makePublicNoticeScanner({request=globalThis.fetch,now=()=>new Date(),
  sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  async function fetchSource(start,provider,limit,type){
    let url=officialUrl(start,provider);
    if(!url)throw new Error('SOURCE_NOT_REGISTERED');
    for(let hop=0;hop<3;hop++){
      const response=await request(url.toString(),{redirect:'manual',signal:AbortSignal.timeout(7000),
        headers:{Accept:type==='PDF'?'application/pdf':type==='IMAGE'?'image/jpeg,image/png':'text/html'}});
      if([301,302,303,307,308].includes(response.status)){
        const next=officialUrl(response.headers.get('location')||'',provider,url);
        await response.body?.cancel();
        if(!next||next.href===url.href)throw new Error('SOURCE_REDIRECT_NOT_APPROVED');
        url=next;continue;
      }
      if(!response.ok){
        await response.body?.cancel();throw new Error('SOURCE_HTTP_'+response.status);
      }
      const mime=response.headers.get('content-type')?.split(';')[0].toLowerCase();
      if((type==='PDF'?mime!=='application/pdf':type==='IMAGE'?!['image/jpeg','image/png'].includes(mime):mime!=='text/html')||
        !response.body||Number(response.headers.get('content-length'))>limit){
        await response.body?.cancel();throw new Error('SOURCE_BODY_UNSUPPORTED');
      }
      const reader=response.body.getReader();
      let total=0;const chunks=[];
      try{
        while(true){
          const {value,done}=await reader.read();
          if(done)break;
          if((total+=value.byteLength)>limit){await reader.cancel();throw new Error('SOURCE_BODY_TOO_LARGE');}
          chunks.push(Buffer.from(value));
        }
      }finally{reader.releaseLock();}
      if(!total)throw new Error('SOURCE_BODY_EMPTY');
      return {url,mime,bytes:Buffer.concat(chunks,total)};
    }
    throw new Error('SOURCE_REDIRECT_LIMIT');
  }

  async function fetchImages(urls,provider){
    if(!urls.length||urls.length>8)throw new Error('SOURCE_IMAGE_SET_LIMIT');
    const attachments=[];
    for(const url of urls){
      await sleep(250);
      const img=await fetchSource(url,provider,3500000,'IMAGE');
      if(img.mime==='image/jpeg'?img.bytes[0]!==255||img.bytes[1]!==216:
        !img.bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))
        throw new Error('SOURCE_IMAGE_INVALID');
      attachments.push({url:img.url.toString(),mime_type:img.mime,sha256:sha(img.bytes),bytes:img.bytes});
    }
    if(new Set(attachments.map(item=>item.sha256)).size!==attachments.length)
      throw new Error('SOURCE_IMAGE_SET_DUPLICATE');
    return attachments;
  }

  return async function scan(provider){
    const indexes=Object.hasOwn(INDEXES,provider)?INDEXES[provider]:null;
    if(!indexes)return {state:'REVIEW_REQUIRED',reason_code:'PUBLIC_INDEX_NOT_CONFIGURED',evidence:[]};
    const evidence=[],issues=[],seen=new Set();
    let more_available=false;
    const safe=error=>/^SOURCE_[A-Z0-9_]+$/.test(error.message)?error.message:'SOURCE_UNREACHABLE';
    for(const index of indexes){
      let page;
      try{page=await fetchSource(index,provider,1200000,'HTML');}
      catch(error){issues.push({url:index,reason_code:safe(error)});continue;}
      const pageHtml=page.bytes.toString('utf8');
      const links=candidateLinks(pageHtml,page.url,provider);
      const imageSets=provider==='JOHANNESBURG_WATER'?johannesburgImageSets(pageHtml,page.url):[];
      if(imageSets.length){
        const [hint,urls]=imageSets[0];
        more_available=more_available||imageSets.length>1;
        try{
          const attachments=await fetchImages([...urls],provider);
          // Date is a file-name hint, not the effective date of any alert.
          const ordered=attachments.sort((a,b)=>a.url.localeCompare(b.url));
          evidence.push({provider,source_channel:'OFFICIAL_WEB',source_url:page.url.toString(),
            source_event_id:'JHB_DAILY_GALLERY_'+hint,retrieved_at:now().toISOString(),
            evidence_sha256:sha(JSON.stringify(ordered.map(item=>[item.url,item.sha256]))),
            media_type:'IMAGE_SET',attachments:ordered,requires_ocr:true,publication_eligible:false});
        }catch(error){issues.push({url:index,reason_code:safe(error)});}
      }
      if(!links.length&&!imageSets.length){issues.push({url:index,reason_code:'SOURCE_INDEX_NO_RECOGNIZED_LINKS'});continue;}
      more_available=more_available||links.length>4;
      for(const c of links.slice(0,4)){
        await sleep(250);
        try{
          const doc=await fetchSource(c.url,provider,c.kind==='PDF'?5000000:1200000,c.kind);
          const html=c.kind==='HTML'?doc.bytes.toString('utf8'):'';
          if(c.kind==='PDF'&&doc.bytes.toString('ascii',0,5)!=='%PDF-')
            throw new Error('SOURCE_PDF_INVALID');
          // A generic redirected page is not notice evidence.
          if(c.kind==='HTML'&&(!/<(?:article|main)\b/i.test(html)||!water.test(html)))
            throw new Error('SOURCE_NOTICE_BODY_UNRECOGNIZED');
          const originalId=new URL(c.url).searchParams.get('p');
          const id=/^[1-9]\d{0,15}$/.test(originalId??'')?'WP_'+originalId:'WEB_'+sha(doc.url.toString()).slice(0,32);
          if(seen.has(id))continue;
          const urls=c.kind==='HTML'&&provider==='CITY_OF_TSHWANE'?articleImageLinks(html,doc.url):[];
          const attachments=urls.length?await fetchImages(urls,provider):[];
          seen.add(id);
          evidence.push({provider,source_channel:'OFFICIAL_WEB',source_url:doc.url.toString(),source_event_id:id,
            headline_hint:c.label,retrieved_at:now().toISOString(),evidence_sha256:attachments.length?sha(JSON.stringify([sha(doc.bytes),...attachments.map(a=>[a.url,a.sha256])])):sha(doc.bytes),
            media_type:attachments.length?'IMAGE_SET':c.kind,bytes:doc.bytes,
            ...(attachments.length?{attachments,requires_ocr:true}:{}),publication_eligible:false});
        }catch(error){issues.push({url:c.url,reason_code:safe(error)});}
      }
    }
    return {state:issues.length?'REVIEW_REQUIRED':evidence.length?'SOURCE_RETRIEVED':'NO_MATCH',evidence,issues,more_available};
  };
}
module.exports={makePublicNoticeScanner,candidateLinks};
