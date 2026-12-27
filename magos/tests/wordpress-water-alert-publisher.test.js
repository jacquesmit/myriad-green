'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {makeWordPressWaterAlertPublisher,tagSlugsFor,scheduledPublicationOutcome}=require('../content/wordpress-water-alert-publisher');
const {buildPublicationPlan}=require('../content/water-alert-publisher');

const secret='water-alert-test-secret-that-is-definitely-long-enough';
const notice={
 provider:'CITY_OF_TSHWANE',source_channel:'OFFICIAL_SOCIAL',source_account:'CityTshwane',
 source_url:'https://x.com/CityTshwane/status/123',source_event_id:'x:CityTshwane:123',
 effective_date:'2026-11-24',alert_type:'TANKER_DISTRIBUTION',
 title:'Tshwane Region 7 Water Tanker Distribution — 24 November 2026',
 summary:'Verified Region 7 tanker distribution.',
 affected_areas:['Bronkhorstspruit'],tanker_points:[{area:'Bronkhorstspruit',points:['Clinic']}],
 faq:[{q:'Where are tankers?',a:'Bronkhorstspruit.'}],
 evidence:[{type:'OFFICIAL_NOTICE',ref:'https://x.com/CityTshwane/status/123'}]
};
const plan=buildPublicationPlan(notice,{now:new Date('2026-11-24T12:00:00Z'),
 site_index:{area_pages:[{area:'Bronkhorstspruit',url:'https://myriadgreen.co.za/irrigation-system-installation-bronkhorstspruit/',status:'publish'}]}});

function response(status,body,{text,contentType}={}){
 return {status,json:async()=>body,text:async()=>text??JSON.stringify(body),headers:{get:()=>contentType}};
}
test('taxonomy uses verified live Tshwane and tanker slugs',()=>{
 assert.deepEqual(tagSlugsFor(notice).sort(),['backup-water','jojo-tanks','tshwane-water','water-tankers'].sort());
});
test('publisher fails closed without dedicated credential or approved origin',async()=>{
 assert.equal((await makeWordPressWaterAlertPublisher({secret:''}).publish({plan,notice})).reason_code,'WP_ALERT_CREDENTIAL_NOT_CONFIGURED');
 assert.equal((await makeWordPressWaterAlertPublisher({secret,siteUrl:'https://evil.example'}).publish({plan,notice})).reason_code,'WP_ALERT_ORIGIN_NOT_APPROVED');
});
const approvalToken='independent-operator-approval-token-for-tests-only';
const revision='a'.repeat(64);
const ecommerce=[{intent:'storage',product_id:10616,name:'JoJo 2,700 L vertical tank',
 url:'https://myriadgreen.co.za/product/test-tank/',category_url:'https://myriadgreen.co.za/product-category/vertical-water-storage-tanks/',
 category_name:'Vertical water storage tanks',media_id:10615,image_url:'https://myriadgreen.co.za/wp-content/uploads/test-tank.jpg',width:500,height:500,alt:'JoJo 2,700 L vertical tank'}];
function mockWordPress({wrongPublic=false,failPublish=false,wrongDraftReadback=false,missingImage=false,badDestination=false,badImage=false,missingManifest=false}={}){
 const calls=[];
 let record=null, writes=0, publications=0;
 const url='https://myriadgreen.co.za/journal/test-water-alert/';
 const identity={source_key:plan.source_key,content_fingerprint:plan.content_fingerprint};
 const request=async(raw,opts)=>{
   const u=new URL(raw); calls.push(u.pathname);
   if(u.pathname.endsWith('/prepare')){
     assert.equal(opts.headers.Authorization,'Bearer '+secret);
     const body=JSON.parse(opts.body);
     assert.equal(body.source_key,identity.source_key);
     assert.equal(body.content_fingerprint,identity.content_fingerprint);
     assert.equal(opts.headers['X-MAGOS-Approval-Token'],undefined);
     if(record)return response(200,{...record,state:'DUPLICATE_NO_OP'});
     writes++;
     record={post_id:10620,status:'draft',url,...identity,draft_revision:revision,ecommerce:missingManifest?[]:ecommerce};
     return response(200,{...record,state:'CREATE_NEW'});
   }
   if(u.pathname.endsWith('/status')){
     assert.equal(u.searchParams.get('source_key'),identity.source_key);
     if(!record)return response(404,{state:'NOT_FOUND'});
     return response(200,{...record,state:'READ_BACK',...(wrongDraftReadback&&record.status==='draft'?{post_id:999}:{})});
   }
   if(u.pathname.endsWith('/publish')){
     assert.equal(opts.headers.Authorization,'Bearer '+secret);
     assert.equal(opts.headers['X-MAGOS-Approval-Token'],approvalToken);
     assert.deepEqual(JSON.parse(opts.body),{...identity,draft_revision:revision});
     if(failPublish)throw Error('transport unavailable');
     if(!record)return response(409,{});
     if(record.status==='publish')return response(200,{...record,state:'DUPLICATE_NO_OP'});
     publications++;
     record={...record,status:'publish'};
     return response(200,{...record,state:'APPROVED_PUBLISH'});
   }
   if(u.pathname==='/journal/test-water-alert/'){
     assert.equal(record.status,'publish');
     const product=ecommerce[0];
     return response(200,null,{text:wrongPublic?'wrong page':'<link rel="canonical" href="'+url+'"><div data-mgos-source="'+require('../content/wordpress-water-alert-publisher').sourceHash(identity.source_key)+'" data-mgos-fingerprint="'+identity.content_fingerprint+'"><a class="mgwa-product-card" href="'+product.url+'">'+(missingImage?'':'<img src="'+product.image_url+'" alt="'+product.alt+'" width="500" height="500" loading="lazy">')+'View product</a><a href="'+product.category_url+'">Category</a></div><script type="application/ld+json">{"@type":"FAQPage"}</script>'});
   }
   if(raw===ecommerce[0].url||raw===ecommerce[0].category_url)return response(200,null,{text:'<link rel="canonical" href="'+(badDestination?'https://myriadgreen.co.za/wrong/':raw)+'">'});
   if(raw===ecommerce[0].image_url)return response(badImage?404:200,null,{contentType:badImage?'text/html':'image/jpeg'});
   if(u.pathname==='/post-sitemap.xml')return response(200,null,{text:'<loc>'+url+'</loc>'});
   throw Error('unexpected '+raw);
 };
 return {request,calls,get writes(){return writes;},get publications(){return publications;},get record(){return record;}};
}
test('prepare and independent approval require canonical readback, public markers, FAQ schema and sitemap; replay is idempotent',async()=>{
 const wp=mockWordPress();
 const p=makeWordPressWaterAlertPublisher({secret,request:wp.request,sitemapDelayMs:0});
 const args={plan,notice};
 const draft=await p.publish(args);
 assert.equal(draft.state,'AWAITING_APPROVAL');
 assert.equal(draft.draft_readback,true);
 assert.equal(draft.verified,false);
 assert.equal(wp.record.status,'draft');
 assert.equal(wp.publications,0);
 const replayDraft=await p.publish(args);
 assert.equal(replayDraft.post_id,draft.post_id);
 assert.equal(wp.writes,1);
 for(const token of [undefined,'short',secret]){
   assert.equal((await p.approve({...args,approvalToken:token})).reason_code,'WP_ALERT_APPROVAL_REQUIRED');
 }
 assert.equal((await p.approve({...args,approvalToken})).reason_code,'WP_ALERT_DRAFT_REVISION_APPROVAL_REQUIRED');
 assert.equal((await p.approve({...args,approvalToken,draftRevision:'b'.repeat(64)})).reason_code,'WP_ALERT_STALE_DRAFT_APPROVAL');
 assert.equal(wp.calls.filter(x=>x.endsWith('/publish')).length,0);
 const out=await p.approve({...args,approvalToken,draftRevision:revision});
 assert.equal(out.state,'APPROVED_PUBLISH');
 assert.equal(out.verified,true);
 assert.equal(out.sitemap_verified,true);
 assert.equal(out.public_readback,true);
 assert.equal(out.faq_schema_verified,true);
 assert.equal(out.ecommerce_verified,true);
 assert.equal(out.post_id,draft.post_id);
 const replay=await p.approve({...args,approvalToken,draftRevision:revision});
 assert.equal(replay.state,'DUPLICATE_NO_OP');
 assert.equal(replay.verified,true);
 assert.equal(replay.post_id,out.post_id);
 assert.equal(wp.writes,1);
 assert.equal(wp.publications,1);
 const scheduledReplay=await p.publish(args);
 assert.equal(scheduledReplay.state,'DUPLICATE_NO_OP');
 assert.equal(scheduledReplay.verified,true);
 assert.equal(scheduledPublicationOutcome(scheduledReplay).status,200);
 assert.equal(wp.publications,1);
});
test('public readback mismatch prevents success claim after independent approval',async()=>{
 const wp=mockWordPress({wrongPublic:true});
 const p=makeWordPressWaterAlertPublisher({secret,request:wp.request});
 assert.equal((await p.prepare({plan,notice})).state,'AWAITING_APPROVAL');
 const out=await p.approve({plan,notice,approvalToken,draftRevision:revision});
 assert.equal(out.state,'REVIEW_REQUIRED');
 assert.equal(out.reason_code,'WP_ALERT_PUBLIC_MARKER_MISMATCH');
 assert.notEqual(out.verified,true);
});
test('draft mismatch blocks prepare success and approval transport failure preserves the draft',async()=>{
 const wrong=mockWordPress({wrongDraftReadback:true});
 const failed=mockWordPress({failPublish:true});
 assert.equal((await makeWordPressWaterAlertPublisher({secret,request:wrong.request}).prepare({plan,notice})).reason_code,'WP_ALERT_DRAFT_READBACK_MISMATCH');
 const p=makeWordPressWaterAlertPublisher({secret,request:failed.request});
 assert.equal((await p.prepare({plan,notice})).state,'AWAITING_APPROVAL');
 assert.equal((await p.approve({plan,notice,approvalToken,draftRevision:revision})).reason_code,'WP_ALERT_PUBLISH_UNAVAILABLE');
 assert.equal(failed.record.status,'draft');
 assert.equal(failed.publications,0);
});
test('area discovery accepts only exact published Myriad Green title/slug matches',async()=>{
 const request=async()=>response(200,[
   {id:1,status:'publish',slug:'irrigation-system-installation-bronkhorstspruit',link:'https://myriadgreen.co.za/irrigation-system-installation-bronkhorstspruit/',title:{rendered:'Irrigation System Installation Bronkhorstspruit'}},
   {id:2,status:'publish',slug:'other-page',link:'https://myriadgreen.co.za/other-page/',title:{rendered:'Mentions Bronkhorstspruit'}}
 ]);
 const p=makeWordPressWaterAlertPublisher({secret,request});
 const found=await p.discoverAreaPages(['Bronkhorstspruit']);
 assert.equal(found.length,1);
 assert.equal(found[0].post_id,1);
});

test('sitemap verification discovers numbered post sitemap and rejects substring and external loc',async()=>{
 const target='https://myriadgreen.co.za/journal/verified-alert/';
 const calls=[];
 const p=makeWordPressWaterAlertPublisher({secret,sitemapAttempts:1,request:async(url)=>{
  calls.push(url);
  const u=new URL(url);
  if(u.pathname==='/post-sitemap.xml')return response(200,null,{text:'<loc>'+target+'other</loc>'});
  if(u.pathname==='/sitemap_index.xml')return response(200,null,{text:'<loc>https://evil.example/post-sitemap2.xml</loc><loc>https://myriadgreen.co.za/page-sitemap.xml</loc><loc>https://myriadgreen.co.za/post-sitemap2.xml</loc>'});
  if(u.pathname==='/post-sitemap2.xml')return response(200,null,{text:'<loc>'+target+'</loc>'});
  throw Error('unexpected');
 }});
 assert.equal((await p.verifySitemap(target)).verified,true);
 assert.equal(calls.length,3);
 assert.ok(calls.every(url=>new URL(url).origin==='https://myriadgreen.co.za'));
});
test('sitemap substring is not proof and bounded retries fail closed',async()=>{
 let reads=0,sleeps=0;
 const p=makeWordPressWaterAlertPublisher({secret,sitemapAttempts:2,sitemapDelayMs:1,sleep:async()=>{sleeps++;},request:async()=>{
  reads++;
  return response(200,null,{text:'<loc>https://myriadgreen.co.za/journal/alert/extra</loc>'});
 }});
 assert.equal((await p.verifySitemap('https://myriadgreen.co.za/journal/alert/')).verified,false);
 assert.equal(reads,4);
 assert.equal(sleeps,1);
});

test('scheduled route reports draft readback as 202 and refuses legacy direct publication success',()=>{
 const d=scheduledPublicationOutcome({state:'AWAITING_APPROVAL',draft_readback:true,verified:false});
 assert.equal(d.status,202);
 assert.equal(d.body.publishing_performed,false);
 assert.equal(d.body.endpoint_mode,'WORDPRESS_PREPARE_AND_READBACK');
 assert.equal(scheduledPublicationOutcome({state:'CREATE_NEW',verified:true}).status,503);
 assert.equal(scheduledPublicationOutcome({state:'DUPLICATE_NO_OP',verified:true}).status,503);
 assert.equal(scheduledPublicationOutcome({state:'REVIEW_REQUIRED'}).status,202);
});

test('ecommerce evidence is mandatory before reporting a prepared draft',async()=>{
 const wp=mockWordPress({missingManifest:true});
 const p=makeWordPressWaterAlertPublisher({secret,request:wp.request});
 assert.equal((await p.prepare({plan,notice})).reason_code,'WP_ALERT_ECOMMERCE_OR_REVISION_UNVERIFIED');
 assert.equal(wp.publications,0);
});
test('public product card image, destination and image response must all verify',async()=>{
 for(const [option,code] of [['missingImage','WP_ALERT_ECOMMERCE_CARD_MISMATCH'],['badDestination','WP_ALERT_ECOMMERCE_DESTINATION_UNVERIFIED'],['badImage','WP_ALERT_ECOMMERCE_IMAGE_UNAVAILABLE']]){
  const wp=mockWordPress({[option]:true});
  const p=makeWordPressWaterAlertPublisher({secret,request:wp.request});
  const draft=await p.prepare({plan,notice});
  assert.equal(draft.state,'AWAITING_APPROVAL');
  const result=await p.approve({plan,notice,approvalToken,draftRevision:draft.draft_revision});
  assert.equal(result.state,'REVIEW_REQUIRED');
  assert.equal(result.reason_code,code);
  assert.notEqual(result.verified,true);
 }
});
