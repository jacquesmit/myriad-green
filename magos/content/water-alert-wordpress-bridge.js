'use strict';
const {makeWordPressWaterAlertPublisher}=require('./wordpress-water-alert-publisher');
function makeAutomationWordPressBridge(publisher=makeWordPressWaterAlertPublisher()){
 return {
  async upsert(plan,{idempotencyKey}={}){
   if(!idempotencyKey||idempotencyKey!==plan.source_key)throw Error('SOURCE_KEY_MISMATCH');
   const result=await publisher.publish({plan,notice:plan.notice});
   if(result.verified!==true||result.source_key!==plan.source_key||result.content_fingerprint!==plan.content_fingerprint||!result.post_id)throw Error(result.reason_code||'WP_PUBLICATION_UNVERIFIED');
   return result;
  },
  async verify(result,plan){
   const matched=result.verified===true&&result.source_key===plan.source_key&&result.content_fingerprint===plan.content_fingerprint;
   return {http:matched&&result.public_readback===true,content:matched&&result.public_readback===true,canonical:matched&&result.public_readback===true,schema:matched&&result.faq_schema_verified===true,sitemap:matched&&result.sitemap_verified===true};
  }
 };
}
module.exports={makeAutomationWordPressBridge};
