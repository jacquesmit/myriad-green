'use strict';
const rules=require('../rules/water-alert-publisher.v1.json');
const {approvedUrl}=require('./water-alert-source-verifier');
// Discovery never supplies publication authority. Only configured official
// index URLs are fetched; every candidate still requires article verification.
async function discoverProvider(provider,indexUrls,{request=globalThis.fetch,wait=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 const domains=rules.providers[provider]?.official_domains;
 if(!domains||!Array.isArray(indexUrls)||!indexUrls.length||indexUrls.length>5)throw Error('INVALID_DISCOVERY_CONFIGURATION');
 const allowed=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&domains.some(d=>u.hostname===d||u.hostname==='www.'+d)?u:null;}catch{return null;}};
 const attempts=[];
 for(const value of indexUrls){
  const index=allowed(value);if(!index)throw Error('UNAPPROVED_DISCOVERY_INDEX');
  for(let retry=0;retry<2;retry++){
   try{
    const response=await request(index.href,{method:'GET',redirect:'error',signal:AbortSignal.timeout(12000),headers:{Accept:'text/html'}});
    if(response.status!==200||(response.url&&response.url!==index.href)||!/^text\/html\b/i.test(response.headers.get('content-type')||''))throw Error('DISCOVERY_RESPONSE_INVALID');
    const reader=response.body.getReader(),decoder=new TextDecoder();let html='',bytes=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>1024*1024)throw Error('DISCOVERY_TOO_LARGE');html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
    const candidates=new Set();
    for(const m of html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*>([\s\S]*?)<\/a\s*>/gi)){
     if(!/water|interruption|outage|pressure|maintenance|tanker/i.test(m[3].replace(/<[^>]*>/g,' ')))continue;
     let url;try{url=new URL((m[1]||m[2]).replace(/&amp;/g,'&'),index);url.hash='';}catch{continue;}
     if(url.href!==index.href&&approvedUrl(url.href,provider))candidates.add(url.href);
     if(candidates.size>=50)break;
    }
    attempts.push({url:index.href,state:'RETRIEVED',candidate_count:candidates.size});
    if(candidates.size)return {provider,state:'CANDIDATES_FOUND',candidates:[...candidates],attempts,publication_eligible:false};
    break;
   }catch(e){attempts.push({url:index.href,state:'FAILED',reason:String(e.message).slice(0,120)});if(!retry)await wait(1000);}
  }
 }
 return {provider,state:attempts.some(a=>a.state==='RETRIEVED')?'NO_CANDIDATES_DETECTED':'RETRIEVAL_FAILED',candidates:[],attempts,publication_eligible:false};
}
const OFFICIAL_INDEXES=Object.freeze({
 CITY_OF_TSHWANE:Object.freeze(['https://www.tshwane.gov.za/?cat=60','https://www.tshwane.gov.za/?cat=58','https://www.tshwane.gov.za/?page_id=1786']),
 JOHANNESBURG_WATER:Object.freeze(['https://www.johannesburgwater.co.za/daily-water-notices/','https://www.johannesburgwater.co.za/emergencies/','https://www.johannesburgwater.co.za/media/media-statement/customer-notices/']),
 RAND_WATER:Object.freeze(['https://randwater.co.za/mediastatements.php','https://randwater.co.za/mediastatements.php?page=2'])
});
async function discoverOfficialSources(options={}){
 const results=[];
 for(const [provider,indexes] of Object.entries(OFFICIAL_INDEXES))results.push(await discoverProvider(provider,indexes,options));
 return results;
}
module.exports={discoverProvider,discoverOfficialSources,OFFICIAL_INDEXES};
