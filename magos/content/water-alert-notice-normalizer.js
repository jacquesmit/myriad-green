'use strict';
const crypto=require('node:crypto');
const {approvedUrl,retrieveArticle}=require('./water-alert-source-verifier');
const {classifyVerifiedExtract}=require('./water-alert-semantic-classifier');
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/\s+/g,' ').trim();
const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
function explicitDate(value){
 const iso=value.match(/\b\d{4}-\d{2}-\d{2}\b/g)||[];
 const written=[...value.matchAll(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/gi)].map(m=>m[3]+'-'+String(months.indexOf(m[2].toLowerCase())+1).padStart(2,'0')+'-'+m[1].padStart(2,'0'));
 const found=[...new Set([...iso,...written])];
 if(found.length!==1)return null;
 const d=new Date(found[0]+'T00:00:00Z');
 return Number.isFinite(+d)&&d.toISOString().slice(0,10)===found[0]?found[0]:null;
}
// Deliberately narrow grammar; unsupported layouts remain review-only.
// No inferred areas, dates, restoration, or generated factual claims.
function normalizeArticle({provider,url,sourceEventId,html,now=new Date()}){
 const clean=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
 const articles=[...clean.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article\s*>/gi)];
 if(articles.length!==1)return null;
 const article=articles[0][1];
 const headings=[...article.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/gi)];
 if(headings.length!==1)return null;
 const title=plain(headings[0][1]);
 const paragraphs=[...article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p\s*>/gi)].map(m=>plain(m[1])).filter(Boolean);
 // Other article text can qualify or contradict the notice. Until richer
 // layouts have acceptance evidence, accept only a single factual paragraph.
 if(paragraphs.length!==1)return null;
 const summary=paragraphs[0];
 const remainder=plain(article.replace(headings[0][0],'').replace(/<p\b[^>]*>[\s\S]*?<\/p\s*>/gi,''));
 if(remainder)return null;
 const match=summary.match(/^(?:Water (?:supply )?interruption|Water outage|Low water pressure|Reduced water pressure) in ([A-Za-z][A-Za-z0-9 .'-]{0,100}) on (\d{4}-\d{2}-\d{2}|\d{1,2} [A-Za-z]+ \d{4})\.?$/i);
 if(!match)return null;
 const effective_date=explicitDate(summary);
 if(!effective_date)return null;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const parts=Object.fromEntries(today.map(p=>[p.type,p.value]));
 if(effective_date!==parts.year+'-'+parts.month+'-'+parts.day)return null;
 const area=match[1].trim();
 if(/\b(?:and|or|surrounding|areas|various|nearby)\b/i.test(area))return null;
 const base={provider,source_channel:'OFFICIAL_WEB',source_url:url,source_event_id:sourceEventId,title,summary,effective_date,affected_areas:[area]};
 for(const alert_type of ['WATER_INTERRUPTION','LOW_PRESSURE']){
  const notice={...base,alert_type};
  if(classifyVerifiedExtract(notice).verified)return notice;
 }
 return null;
}
async function normalizeMunicipalCandidate({provider,url},{request=globalThis.fetch,now=new Date()}={}){
 const u=approvedUrl(url,provider);
 if(!u||u.pathname.toLowerCase().endsWith('.pdf'))return null;
 const sourceEventId=u.searchParams.get('p')||'url:'+crypto.createHash('sha256').update(u.href).digest('hex');
 const retrieved=await retrieveArticle(u,{provider,source_event_id:sourceEventId},request);
 if(!retrieved.html)throw Error('CANDIDATE_RETRIEVAL_FAILED');
 return normalizeArticle({provider,url:u.href,sourceEventId,html:retrieved.html,now});
}
module.exports={normalizeArticle,normalizeMunicipalCandidate};
