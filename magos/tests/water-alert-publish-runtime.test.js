'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createRuntimeApp}=require('../runtime/app');

async function withServer(app,fn){
 const server=app.listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 const {port}=server.address();
 try{return await fn('http://127.0.0.1:'+port);}
 finally{await new Promise(resolve=>server.close(resolve));}
}
const notice={
 provider:'CITY_OF_TSHWANE',source_channel:'OFFICIAL_SOCIAL',source_account:'CityTshwane',
 source_url:'https://x.com/CityTshwane/status/123',source_event_id:'x:CityTshwane:123',
 effective_date:'2026-11-24',alert_type:'WATER_INTERRUPTION',
 title:'Tshwane water interruption — 24 November 2026',summary:'Verified interruption.',
 affected_areas:['Wierdapark'],faq:[{q:'Is Wierdapark affected?',a:'Yes.'}],
 evidence:[{type:'OFFICIAL_NOTICE',ref:'https://x.com/CityTshwane/status/123'}]
};
const pubToken='publisher-token-that-is-more-than-thirty-two-characters';
function app(overrides={}){
 return createRuntimeApp({
   token:'runtime-secret',
   waterAlertPublishToken:pubToken,
   waterAlertAutomationEnabled:false,
   waterAlertNow:()=>new Date('2026-11-24T12:00:00Z'),
   startupGitStateReader:()=>({sha:'a'.repeat(40),dirty:false}),
   waterAlertPublisherFactory:()=>({
     discoverAreaPages:async()=>[{area:'Wierdapark',status:'publish',url:'https://myriadgreen.co.za/irrigation-system-installation-wierda-park/'}],
     publish:async({plan})=>({state:'CREATE_NEW',verified:true,post_id:123,url:'https://myriadgreen.co.za/journal/test/',source_key:plan.source_key,content_fingerprint:plan.content_fingerprint,sitemap_verified:true})
   }),
   ...overrides
 });
}
test('water alert publish endpoint uses separate credential and publishes only verified active plan',async()=>{
 await withServer(app(),async base=>{
   const denied=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notice})});
   assert.equal(denied.status,401);
   const ok=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':pubToken},body:JSON.stringify({notice})});
   assert.equal(ok.status,200);
   const body=await ok.json();
   assert.equal(body.state,'CREATE_NEW');
   assert.equal(body.endpoint_mode,'WORDPRESS_PUBLISH_AND_READBACK');
 });
});
test('unverified news/community signal cannot reach publisher',async()=>{
 let calls=0;
 await withServer(app({waterAlertPublisherFactory:()=>({
   discoverAreaPages:async()=>[],
   publish:async()=>{calls++;return {state:'CREATE_NEW',verified:true};}
 })}),async base=>{
   const bad={...notice,source_account:'CommunityPage',source_url:'https://x.com/CommunityPage/status/9'};
   const r=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':pubToken},body:JSON.stringify({notice:bad})});
   assert.equal(r.status,202);
   const body=await r.json();
   assert.equal(body.state,'REVIEW_REQUIRED');
   assert.equal(body.publishing_performed,false);
   assert.equal(calls,0);
 });
});
test('publisher credential cannot reuse runtime credential',async()=>{
 const reused='same-secret-that-is-more-than-thirty-two-characters';
 await withServer(app({token:reused,waterAlertPublishToken:reused}),async base=>{
   const r=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':reused},body:JSON.stringify({notice})});
   assert.equal(r.status,503);
   assert.equal((await r.json()).error,'WATER_ALERT_PUBLISHER_NOT_CONFIGURED');
 });
});

test('autonomous publishing route preserves auth, metadata and fail-closed results',async()=>{
 let calls=0,storeCalls=0,legacyCalls=0,bridgeCalls=0;
 const store={withEvent:async(key,fn)=>fn({read:async()=>undefined})},bridge={};
 let outcome={state:'VERIFIED',post_id:123};
 await withServer(app({
  waterAlertAutomationEnabled:true,
  waterAlertFeaturedMediaId:42,
  waterAlertStoreFactory:()=>{storeCalls++;return store;},
  waterAlertBridgeFactory:(publisher,media)=>{bridgeCalls++;assert.equal(media,42);return bridge;},
  waterAlertPublisherFactory:()=>({
   discoverAreaPages:async()=>[{area:'Wierdapark'}],
   publish:async()=>{legacyCalls++;throw Error('legacy route must not run');}
  }),
  waterAlertProcess:async(input,opts)=>{
   calls++;
   assert.deepEqual(input,notice);
   assert.equal(opts.store,store);
   assert.equal(opts.wordpress,bridge);
   assert.deepEqual(opts.siteIndex,{area_pages:[{area:'Wierdapark'}]});
   return outcome;
  }
 }),async base=>{
  const send=(body,auth=true)=>fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json',...(auth?{'x-magos-water-alert-token':pubToken}:{})},body:JSON.stringify(body)});
  assert.equal((await send({notice},false)).status,401);
  assert.equal((await send({})).status,400);
  assert.equal(calls,0);assert.equal(storeCalls,0);
  const ok=await send({notice});assert.equal(ok.status,200);assert.equal((await ok.json()).endpoint_mode,'AUTONOMOUS_VERIFIED_PUBLICATION');
  outcome={state:'DUPLICATE_NO_OP'};assert.equal((await send({notice})).status,200);
  outcome={state:'REVIEW_REQUIRED'};assert.equal((await send({notice})).status,202);
  outcome={state:'PUBLICATION_PENDING'};assert.equal((await send({notice})).status,503);
  assert.equal(calls,4);assert.equal(storeCalls,4);assert.equal(bridgeCalls,4);assert.equal(legacyCalls,0);
 });
});
test('autonomous storage failure never falls back to legacy publication',async()=>{
 let calls=0;
 await withServer(app({waterAlertAutomationEnabled:true,
  waterAlertStoreFactory:()=>{throw Error('storage unavailable');},
  waterAlertPublisherFactory:()=>({discoverAreaPages:async()=>[],publish:async()=>{calls++;}}),
  waterAlertProcess:async()=>{calls++;throw Error('unexpected');}
 }),async base=>{
  const r=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':pubToken},body:JSON.stringify({notice})});
  assert.equal(r.status,503);assert.equal(calls,0);
 });
});

test('operator water status requires read authority and never invokes publication',async()=>{
 let writes=0;
 const operatorReadToken='isolated-operator-read-token';
 await withServer(app({operatorReadToken,waterAlertAutomationEnabled:true,waterAlertPublisherFactory:()=>{writes++;throw Error('unexpected publisher');}}),async base=>{
  const url=base+'/v1/operator/water-alert/status';
  assert.equal((await fetch(url)).status,401);
  assert.equal((await fetch(url,{headers:{'X-MAGOS-Operator-Token':pubToken}})).status,401);
  const response=await fetch(url,{headers:{'X-MAGOS-Operator-Token':operatorReadToken}});
  assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.schema_version,'MAGOS_WATER_ALERT_STATUS_V1');
  assert.equal(result.publication_configured_enabled,true);
  assert.equal(result.last_run,'UNKNOWN');
  assert.equal(result.live_acceptance,'NOT_VERIFIED');
  assert.equal(result.side_effects,false);
  assert.equal(writes,0);
 });
});

test('paused direct autonomous publication cannot invoke processing or legacy writes',async()=>{
 let writes=0;
 const store={withEvent:async(key,fn)=>fn({read:async()=>({state:'VERIFIED',paused:true})})};
 await withServer(app({waterAlertAutomationEnabled:true,waterAlertStoreFactory:()=>store,
  waterAlertPublisherFactory:()=>({discoverAreaPages:async()=>[],publish:async()=>{writes++;}}),
  waterAlertProcess:async()=>{writes++;}}),async base=>{
   const response=await fetch(base+'/v1/content/water-alert/publish',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':pubToken},body:JSON.stringify({notice})});
   assert.equal(response.status,202);assert.equal((await response.json()).state,'PAUSED');assert.equal(writes,0);
 });
});
test('pause endpoint requires separate publisher authority and explicit confirmation',async()=>{
 let record;
 const store={withEvent:async(key,fn)=>fn({read:async()=>record,record:async value=>{record=value;}})};
 const operatorReadToken='isolated-operator-read-token';
 await withServer(app({operatorReadToken,waterAlertStoreFactory:()=>store}),async base=>{
  const send=(token,body)=>fetch(base+'/v1/content/water-alert/control',{method:'POST',headers:{'content-type':'application/json','x-magos-water-alert-token':token},body:JSON.stringify(body)});
  assert.equal((await send(operatorReadToken,{paused:true,confirm:true})).status,401);
  assert.equal((await send(pubToken,{paused:true})).status,400);
  assert.equal(record,undefined);
  const paused=await send(pubToken,{paused:true,confirm:true});assert.equal(paused.status,200);assert.equal((await paused.json()).paused,true);
  const replay=await send(pubToken,{paused:true,confirm:true});assert.equal((await replay.json()).duplicate,true);
  const resumed=await send(pubToken,{paused:false,confirm:true});assert.equal((await resumed.json()).paused,false);
 });
});
