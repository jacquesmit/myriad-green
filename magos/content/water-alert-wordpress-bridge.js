'use strict';
const {makeWordPressWaterAlertPublisher}=require('./wordpress-water-alert-publisher');
async function verifyCanonical(value,request){
 try{
  const url=new URL(value);
  if(url.origin!=='https://myriadgreen.co.za'||url.username||url.password||url.search||url.hash)return false;
  const response=await request(url.href,{method:'GET',redirect:'error',signal:AbortSignal.timeout(12000),headers:{Accept:'text/html'}});
  if(response.status!==200||(response.url&&response.url!==url.href))return false;
  const html=await response.text();
  const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1];
  if(!head)return false;
  const clean=head.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
  const links=[];
  for(const m of clean.matchAll(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)){
   const attrs=new Map();
   for(const a of m[0].matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g)){
    const k=a[1].toLowerCase();if(attrs.has(k))return false;attrs.set(k,a[2]??a[3]??a[4]);
   }
   if((attrs.get('rel')||'').toLowerCase().split(/\s+/).includes('canonical'))links.push(attrs.get('href'));
  }
  return links.length===1&&links[0]===url.href;
 }catch{return false;}
}
function makeAutomationWordPressBridge(publisher=makeWordPressWaterAlertPublisher(),request=globalThis.fetch,featuredMediaId=0){
 return {
  async upsert(plan,{idempotencyKey}={}){
   if(!idempotencyKey||idempotencyKey!==plan.source_key)throw Error('SOURCE_KEY_MISMATCH');
   const result=await publisher.publish({plan,notice:plan.notice,featuredMediaId});
   if(result.verified!==true||result.source_key!==plan.source_key||result.content_fingerprint!==plan.content_fingerprint||!result.post_id)throw Error(result.reason_code||'WP_PUBLICATION_UNVERIFIED');
   return result;
  },
  async verify(result,plan){
   const matched=result.verified===true&&result.source_key===plan.source_key&&result.content_fingerprint===plan.content_fingerprint;
   return {http:matched&&result.public_readback===true,content:matched&&result.public_readback===true,canonical:matched&&await verifyCanonical(result.url,request),schema:matched&&result.faq_schema_verified===true,sitemap:matched&&result.sitemap_verified===true};
  }
 };
}
module.exports={makeAutomationWordPressBridge,verifyCanonical};
