'use strict';

// Read-only release gate. Callers supply current public WooCommerce Store API
// results and canonical page readbacks; never infer eligibility from an href.
const ORIGIN='https://myriadgreen.co.za';
const intents={
  storage:{category:'vertical-water-storage-tanks',name:/\b(?:vertical|storage)\b.*\btank\b/i},
  pressure:{category:'booster-pressure-pumps',name:/\bbooster\s+pump\b/i}
};
function canonical(value,kind){
  try{
    const u=new URL(value);
    const prefix=kind==='product'?'/product/':'/product-category/';
    return u.origin===ORIGIN&&!u.username&&!u.password&&!u.search&&!u.hash&&
      u.pathname.startsWith(prefix)&&u.pathname.endsWith('/')&&u.pathname!==prefix?u.href:null;
  }catch{return null;}
}
function articleLinks(html){
  const safe=String(html||'').replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
  const links=new Set();
  for(const anchor of safe.matchAll(/<a\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi)){
    for(const attribute of anchor[1].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)){
      if(attribute[1].toLowerCase()!=='href')continue;
      const raw=attribute[2]??attribute[3]??attribute[4];
      for(const kind of ['product','category']){
        const url=canonical(raw,kind);
        if(url)links.add(url);
      }
    }
  }
  return links;
}
function auditJournalEcommerce({articleHtml,checks,publicPages}={}){
  if(typeof articleHtml!=='string'||!articleHtml.trim()||!Array.isArray(checks)||!checks.length||
    !Array.isArray(publicPages))return {state:'REVIEW_REQUIRED',reason:'MISSING_CURRENT_EVIDENCE'};
  const links=articleLinks(articleHtml);
  const verified=new Set(publicPages.filter(p=>(p?.status===200||(p?.status===undefined&&p?.retrieved===true))&&p.url===p.canonical).map(p=>p.url));
  const results=[];
  for(const check of checks){
    const intent=intents[check?.intent];
    if(!intent||!(check.catalogue_status===200||(check.catalogue_status===undefined&&check.catalogue_retrieved===true))||!Array.isArray(check.products)){
      results.push({intent:check?.intent,state:'REVIEW_REQUIRED',reason:'CATALOGUE_UNVERIFIED'});continue;
    }
    const eligible=[];
    for(const p of check.products){
      if(!Number.isInteger(p?.id)||p.id<=0||p.is_in_stock!==true||p.is_purchasable!==true||!intent.name.test(p.name||''))continue;
      const url=canonical(p.permalink,'product');
      if(!url)continue;
      for(const c of p.categories||[]){
        if(c.slug!==intent.category)continue;
        const category=canonical(c.link,'category');
        if(category)eligible.push({id:p.id,url,category});
      }
    }
    // A bounded or empty search is not proof that no suitable product exists.
    if(!eligible.length){results.push({intent:check.intent,state:'REVIEW_REQUIRED',reason:'NO_VERIFIED_ELIGIBLE_MATCH'});continue;}
    const confirmed=eligible.filter(p=>verified.has(p.url)&&verified.has(p.category));
    const matched=confirmed.filter(p=>links.has(p.url)&&links.has(p.category));
    results.push({intent:check.intent,state:matched.length?'PASS':confirmed.length?'FAIL':'REVIEW_REQUIRED',
      reason:matched.length?'MATCHED':confirmed.length?'ELIGIBLE_LINKS_MISSING':'PUBLIC_DESTINATIONS_UNVERIFIED',
      confirmed,matched});
  }
  const state=results.some(r=>r.state==='FAIL')?'FAIL':results.every(r=>r.state==='PASS')?'PASS':'REVIEW_REQUIRED';
  return {state,results};
}
module.exports={auditJournalEcommerce};
