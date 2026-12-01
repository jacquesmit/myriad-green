'use strict';
const {verifyNoticeContent}=require('./water-alert-source-verifier');
const {buildPublicationPlan,normalizeNotice,sourceKey}=require('./water-alert-publisher');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Durable store must serialize by event key; WordPress adapter must upsert by source key,
// including recovery after a write succeeds but its response is lost.
async function processNotice(input,{store,wordpress,verify=verifyNoticeContent,wait=sleep,now=new Date(),siteIndex={},retryOnly=false}={}){
 if(typeof store?.withEvent!=='function'||typeof wordpress?.upsert!=='function'||typeof wordpress?.verify!=='function')throw Error('AUTOMATION_ADAPTERS_REQUIRED');
 const notice=normalizeNotice(input);
 if(!notice.provider||!notice.source_event_id)return {state:'REVIEW_REQUIRED',reason:'MISSING_EVENT_ID'};
 const key=sourceKey(notice);
 return store.withEvent(key,async tx=>{
  const previous=await tx.read();
  if(retryOnly&&previous?.state!=='PUBLICATION_PENDING')return {state:'RETRY_NOT_ELIGIBLE',reason:'NO_PENDING_PUBLICATION'};
  const lastVerified=previous?.state==='VERIFIED'?previous:previous?.last_verified;
  const record=async result=>tx.record(lastVerified&&result.state!=='VERIFIED'?{...result,last_verified:lastVerified}:result);
  let evidence;
  for(let attempt=0;attempt<3;attempt++){
   evidence=await verify(notice);
   if(evidence.verified||evidence.reason_code!=='SOURCE_RETRIEVAL_FAILED')break;
   if(attempt<2)await wait(1000*2**attempt);
  }
  if(!evidence?.verified){const result={state:'REVIEW_REQUIRED',reason:evidence?.reason_code||'VERIFICATION_FAILED'};await record(result);return result;}
  const plan=buildPublicationPlan({...notice,evidence:[evidence]},{now,existing_posts:lastVerified?[lastVerified]:[],site_index:siteIndex});
  if(plan.state==='DUPLICATE_NO_OP')return plan;
  if(retryOnly&&plan.state==='READY_TO_PUBLISH'&&previous.content_fingerprint!==plan.content_fingerprint)return {state:'RETRY_NOT_ELIGIBLE',reason:'CONTENT_CHANGED_REVIEW_REQUIRED'};
  if(plan.state!=='READY_TO_PUBLISH'){await record({state:'REVIEW_REQUIRED',reason:plan.reason_codes||plan.lifecycle});return plan;}
  await record({state:'PUBLICATION_PENDING',source_key:key,content_fingerprint:plan.content_fingerprint});
  try{
   const post=await wordpress.upsert(plan,{idempotencyKey:key});
   if(!post?.post_id)throw Error('MISSING_POST_ID');
   const qa=await wordpress.verify(post,plan);
   if(!qa||!['http','content','canonical','schema','sitemap'].every(k=>qa[k]===true))throw Error('PUBLICATION_QA_FAILED');
   const result={state:'VERIFIED',source_key:key,content_fingerprint:plan.content_fingerprint,post_id:post.post_id,qa};
   await record(result);return result;
  }catch(error){const result={state:'PUBLICATION_PENDING',source_key:key,content_fingerprint:plan.content_fingerprint,reason:String(error.message).slice(0,120)};await record(result);return result;}
 });
}
module.exports={processNotice};
