'use strict';
// One-shot worker for the existing host scheduler. No in-process timer or
// competing scheduler. Disabled unless explicitly enabled at runtime.
async function runWaterAlertCycle({enabled=process.env.MAGOS_WATER_ALERT_SCHEDULER_ENABLED==='true',discover,ingest,normalizeCandidate,processCandidate,publicationEnabled=false,lockStore,ledger,now=new Date(),limit=10}={}){
 if(!enabled)return {state:'DISABLED'};
 if(publicationEnabled&&(typeof normalizeCandidate!=='function'||typeof processCandidate!=='function'))throw Error('PUBLICATION_ADAPTERS_REQUIRED');
 if(!Number.isInteger(limit)||limit<1||limit>50)throw Error('INVALID_CYCLE_LIMIT');
 discover=discover||require('../content/water-alert-discovery').discoverOfficialSources;
 ledger=ledger||new (require('../adapters/audit-ledger').AuditLedger)();
 lockStore=lockStore||require('../content/water-alert-event-store').makeWaterAlertStore({ledger});
 if(!ingest){
  const adapters=require('../adapters/municipal-evidence').makeMunicipalEvidenceAdapters({ledger,lockStore});
  ingest=(input)=>require('../content/water-alert-pdf-intake').ingestMunicipalPdf(input,adapters);
 }
 return lockStore.withEvent('municipal-discovery-cycle',async()=>{
  const started=now.toISOString();
  const idempotencyKey='water-alert:cycle:'+started;
  const begin=await ledger.beginRun({idempotencyKey,inputScope:'OFFICIAL_MUNICIPAL_DISCOVERY',triggerType:'SCHEDULED',automationId:'MAGOS-WATER-ALERT-01'});
  if(begin.duplicate)return {state:'DUPLICATE'};
  try{
   const providers=await discover();
   const results=[];
   let publicationPerformed=false;
   for(const p of providers){
    if(p.state==='RETRIEVAL_FAILED'){
     results.push({provider:p.provider,state:'RETRIEVAL_FAILED'});
     continue;
    }
    for(const url of (p.candidates||[]).filter(x=>{try{return new URL(x).pathname.toLowerCase().endsWith('.pdf');}catch{return false;}}).slice(0,limit)){
     try{const r=await ingest({provider:p.provider,url});results.push({provider:p.provider,url,state:r.state,drive_file_id:r.drive_file_id,document_state_id:r.document_state_id});}
     catch(e){results.push({provider:p.provider,url,state:'FAILED',reason:String(e.message).slice(0,120)});}
    }
    if(publicationEnabled){
     for(const url of (p.candidates||[]).filter(x=>{try{return !new URL(x).pathname.toLowerCase().endsWith('.pdf');}catch{return false;}}).slice(0,limit)){
      try{
       const notice=await normalizeCandidate({provider:p.provider,url});
       if(!notice||notice.provider!==p.provider||notice.source_url!==url){results.push({provider:p.provider,url,state:'REVIEW_REQUIRED',reason:'CANDIDATE_IDENTITY_UNVERIFIED'});continue;}
       const result=await processCandidate(notice);
       if(result.state==='VERIFIED')publicationPerformed=true;
       results.push({provider:p.provider,url,state:result.state,post_id:result.post_id});
      }catch(e){results.push({provider:p.provider,url,state:'FAILED',reason:String(e.message).slice(0,120)});}
     }
    }
   }
   // HTML candidate normalization and PDF publication are not yet accepted.
   // This worker is deliberately evidence-only; no public writes.
   const failed=results.some(r=>['FAILED','RETRIEVAL_FAILED','PUBLICATION_PENDING','REVIEW_REQUIRED'].includes(r.state));
   const summary={state:failed?'PARTIAL':publicationEnabled?'PUBLICATION_CYCLE':'EVIDENCE_ONLY',started,providers:providers.map(p=>({provider:p.provider,state:p.state,candidate_count:p.candidates?.length||0,attempts:p.attempts})),results,publication_performed:publicationPerformed};
   await ledger.completeRun(idempotencyKey,{state:failed?'REVIEW_REQUIRED':'COMMITTED',readbackSummary:JSON.stringify(summary).slice(0,40000),errorOrBlocker:failed?'Municipal retrieval or evidence failure':''});
   return summary;
  }catch(e){await ledger.completeRun(idempotencyKey,{state:'FAILED',errorOrBlocker:String(e.message).slice(0,200)});throw e;}
 });
}
if(require.main===module){
 require('dotenv').config();
 runWaterAlertCycle().then(r=>{console.log(JSON.stringify(r));if(r.state==='PARTIAL')process.exitCode=1;}).catch(e=>{console.error(e.message);process.exitCode=1;});
}
module.exports={runWaterAlertCycle};
