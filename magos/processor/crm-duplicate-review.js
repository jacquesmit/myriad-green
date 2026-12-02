'use strict';

const {createHash}=require('node:crypto');
const text=v=>String(v??'').trim();
const phoneFields=['phone','preferred_call_number','whatsapp_number','preferred_whatsapp_number'];
const emailFields=['email','preferred_email'];
const fields=['company','contact_id','property_id',...phoneFields,...emailFields];
const limit=10000;

function phone(v){
 const raw=text(v);
 if(!/^[+\d\s().-]+$/.test(raw))return '';
 let d=raw.replace(/\D/g,'');
 if(d.startsWith('00'))d=d.slice(2);
 if(/^0\d{9}$/.test(d))d='27'+d.slice(1);
 return /^27[1-9]\d{8}$/.test(d)?d:'';
}
function email(v){
 const raw=text(v).toLowerCase();
 return /^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/.test(raw)?raw:'';
}
function tokens(row){
 return new Set([...phoneFields.map(k=>phone(row[k])).filter(Boolean).map(v=>'PHONE:'+v),
  ...emailFields.map(k=>email(row[k])).filter(Boolean).map(v=>'EMAIL:'+v)]);
}
function index(rows){
 const byId=new Map();
 for(const row of rows){
  const id=text(row.crm_id);
  if(!id)continue;
  if(!byId.has(id))byId.set(id,[]);
  byId.get(id).push(row);
 }
 return byId;
}
function shared(a,b){
 const bt=tokens(b);
 return [...new Set([...tokens(a)].filter(x=>bt.has(x)).map(x=>x.split(':')[0]))].sort();
}
function base(state,more={}){
 return {schema_version:'MAGOS_CRM_DUPLICATE_REVIEW_V1',state,...more,resolution_authorized:false,side_effects:false};
}
function findCandidates(rows,id){
 if(!Array.isArray(rows)||rows.length>limit)return base('SOURCE_LIMIT_OR_UNAVAILABLE');
 const byId=index(rows), matches=byId.get(id)||[];
 if(matches.length!==1)return base(matches.length?'DUPLICATE_CANONICAL_ID':'NOT_FOUND');
 const candidates=[];
 for(const [other,group] of byId){
  if(other===id)continue;
  const evidence=[...new Set(group.flatMap(row=>shared(matches[0],row)))].sort();
  if(evidence.length)candidates.push({crm_id:other,matched_by:evidence,canonical_id_conflict:group.length!==1});
 }
 candidates.sort((a,b)=>Number(b.matched_by.length)-Number(a.matched_by.length)||a.crm_id.localeCompare(b.crm_id));
 return base(candidates.length?'REVIEW_REQUIRED':'NO_EXACT_CONTACT_CANDIDATES',
  {crm_id:id,candidate_count:candidates.length,candidates:candidates.slice(0,50),truncated:candidates.length>50});
}
function preview(rows,keepId,otherId){
 if(!Array.isArray(rows)||rows.length>limit)return base('SOURCE_LIMIT_OR_UNAVAILABLE');
 if(!keepId||!otherId||keepId===otherId)return base('INVALID_PAIR');
 const byId=index(rows),a=byId.get(keepId)||[],b=byId.get(otherId)||[];
 if(a.length!==1||b.length!==1)return base('CANONICAL_ID_UNRESOLVED');
 const matched_by=shared(a[0],b[0]);
 if(!matched_by.length)return base('NO_EXACT_CONTACT_MATCH');
 const comparison=fields.map(field=>{
  const keep=text(a[0][field]),other=text(b[0][field]);
  return {field,keep:keep.slice(0,256),other:other.slice(0,256),
   conflict:Boolean(keep&&other&&keep!==other),truncated:keep.length>256||other.length>256};
 });
 const fingerprint=createHash('sha256').update(JSON.stringify([keepId,otherId,...[a[0],b[0]].map(row=>Object.keys(row).filter(k=>k!=='__rowNumber').sort().map(k=>[k,row[k]]))])).digest('hex');
 return base('REVIEW_REQUIRED',{keep_crm_id:keepId,other_crm_id:otherId,matched_by,comparison,
  snapshot_fingerprint:fingerprint,relationship_impact:'NOT_VERIFIED',
  blockers:['HUMAN_IDENTITY_CONFIRMATION_REQUIRED','LINKED_RECORD_IMPACT_NOT_VERIFIED','GOVERNED_MERGE_NOT_IMPLEMENTED']});
}
// Known commercial relationship inventory; not a complete migration contract.
async function readImpact(stores,ids){
 const specs=[
  ['crm','Jobs_Opportunities','opportunity_id',['client_crm_id','job_id']],
  ['commercial','Quotes','quote_id',['opportunity_id','job_id']],
  ['commercial','Invoices','invoice_id',['opportunity_id','job_id']],
  ['commercial','Job Execution','Execution ID',['CRM ID','opportunity_id','Job ID']],
  ['crm','Intake_Queue','intake_id',['matched_crm_id','matched_opportunity_id']]
 ];
 const sources=await Promise.allSettled(specs.map(async([store,sheet,key,refs])=>{
  const rows=await stores[store].readObjects(sheet,{maxRows:limit+1,requiredHeaders:[key,...refs]});
  if(!Array.isArray(rows)||rows.length>limit)throw Error('SOURCE_LIMIT_OR_UNAVAILABLE');
  return rows;
 }));
 const valid=i=>sources[i].status==='fulfilled';
 const data=i=>valid(i)?sources[i].value:[];
 const wanted=new Set(ids), opportunities=new Set(), jobs=new Set();
 for(const row of data(0))if(wanted.has(text(row.client_crm_id))){
  if(text(row.opportunity_id))opportunities.add(text(row.opportunity_id));
  if(text(row.job_id))jobs.add(text(row.job_id));
 }
 const direct=(row,i)=>i===0?wanted.has(text(row.client_crm_id)):
  i===3?wanted.has(text(row['CRM ID'])):
  i===4?wanted.has(text(row.matched_crm_id)):false;
 const indirect=(row,i)=>i!==0&&(opportunities.has(text(row[i===4?'matched_opportunity_id':'opportunity_id']))||
  jobs.has(text(row[i===3?'Job ID':'job_id'])));
 const reports=specs.map(([store,sheet,key],i)=>{
  if(!valid(i)||(!valid(0)&&[1,2].includes(i)))return {sheet,state:'UNAVAILABLE',count:null,ids:[]};
  const matches=data(i).filter(row=>direct(row,i)||indirect(row,i));
  const allCounts=new Map();
  for(const row of data(i)){const k=text(row[key]);allCounts.set(k,(allCounts.get(k)||0)+1);}
  const ambiguous=matches.some(row=>!text(row[key])||allCounts.get(text(row[key]))!==1);
  return {sheet,state:ambiguous?'AMBIGUOUS':!valid(0)?'PARTIAL':'READ',count:matches.length,
   ids:matches.slice(0,50).map(row=>text(row[key]).slice(0,200)),truncated:matches.length>50};
 });
 return {scope:'KNOWN_DIRECT_AND_OPPORTUNITY_JOB_LINKS_ONLY',complete:false,sources:reports,
  state:reports.every(x=>x.state==='READ')?'KNOWN_LINKS_READ':'PARTIAL_OR_UNAVAILABLE'};
}
async function readCandidates(stores,id,otherId){
 const rows=await stores.crm.readObjects('CRM_Master',{maxRows:limit+1,requiredHeaders:['crm_id',...phoneFields,...emailFields]});
 if(otherId===undefined)return findCandidates(rows,id);
 const report=preview(rows,id,otherId);
 if(report.state!=='REVIEW_REQUIRED')return report;
 report.impact=await readImpact(stores,[id,otherId]);
 return report;
}
// Allow only contact presentation fields. Canonical IDs, property, provenance,
 // opt-out and financial state are deliberately not editable in this draft.
const selectable=['company',...phoneFields,...emailFields];
async function prepareMergeDraft(stores,input={}){
 const {keepId,otherId,snapshot,choices}=input||{};
 if(![keepId,otherId].every(x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=200)||
    keepId===otherId||typeof snapshot!=='string'||!/^[a-f0-9]{64}$/.test(snapshot)||
    !choices||typeof choices!=='object'||Array.isArray(choices)||
    Object.keys(choices).some(k=>!selectable.includes(k)||!['keep','other'].includes(choices[k])))
  return base('INVALID_DRAFT');
 const report=await readCandidates(stores,keepId,otherId);
 if(report.state!=='REVIEW_REQUIRED')return report;
 if(report.snapshot_fingerprint!==snapshot)return base('STALE_PREVIEW');
 const proposed={};
 for(const field of report.comparison.filter(x=>selectable.includes(x.field))){
  if(field.truncated)return base('FIELD_VALUE_REQUIRES_SOURCE_REVIEW');
  if(field.conflict&&!Object.hasOwn(choices,field.field))return base('FIELD_CHOICE_REQUIRED',{field:field.field});
  proposed[field.field]=field[choices[field.field]|| (field.keep?'keep':'other')];
  if((field.keep||field.other)&&!proposed[field.field])return base('EMPTY_FIELD_CHOICE',{field:field.field});
 }
 return base('DRAFT_ONLY',{keep_crm_id:keepId,other_crm_id:otherId,proposed,
  snapshot_fingerprint:snapshot,impact:report.impact,
  draft_fingerprint:createHash('sha256').update(JSON.stringify([snapshot,proposed,report.impact])).digest('hex'),
  blockers:report.blockers});
}
module.exports={findCandidates,preview,readCandidates,prepareMergeDraft};
