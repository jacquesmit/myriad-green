'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {processNotice}=require('./water-alert-automation');
const notice={provider:'CITY_OF_TSHWANE',source_channel:'OFFICIAL_WEB',source_url:'https://www.tshwane.gov.za/?p=108870',source_event_id:'108870',effective_date:'2026-12-03',alert_type:'WATER_INTERRUPTION',title:'Water interruption',summary:'Water interruption in Newlands',affected_areas:['Newlands']};
function fixture(){
 let record, writes=0;
 const options={now:new Date('2026-12-01T12:00:00Z'),wait:async()=>{},verify:async()=>({verified:true}),store:{withEvent:async(key,fn)=>fn({read:async()=>record,record:async value=>{record=value;}})},wordpress:{upsert:async()=>{writes++;return {post_id:123};},verify:async()=>({http:true,content:true,canonical:true,schema:true,sitemap:true})}};
 return {options,writes:()=>writes};
}
test('verified publication and duplicate replay',async()=>{
 const f=fixture();
 assert.equal((await processNotice(notice,f.options)).state,'VERIFIED');
 assert.equal((await processNotice(notice,f.options)).state,'DUPLICATE_NO_OP');
 assert.equal(f.writes(),1);
});
test('retrieval exhaustion prevents publication',async()=>{
 const f=fixture();let attempts=0;
 f.options.verify=async()=>{attempts++;return {verified:false,reason_code:'SOURCE_RETRIEVAL_FAILED'};};
 assert.equal((await processNotice(notice,f.options)).state,'REVIEW_REQUIRED');
 assert.equal(attempts,3);assert.equal(f.writes(),0);
});
test('failed QA remains pending and can recover',async()=>{
 const f=fixture();const good=f.options.wordpress.verify;
 f.options.wordpress.verify=async()=>({http:true});
 assert.equal((await processNotice(notice,f.options)).state,'PUBLICATION_PENDING');
 f.options.wordpress.verify=good;
 assert.equal((await processNotice(notice,f.options)).state,'VERIFIED');
});
test('historical notice cannot publish',async()=>{
 const f=fixture();f.options.now=new Date('2026-12-20T12:00:00Z');
 assert.equal((await processNotice(notice,f.options)).state,'REVIEW_REQUIRED');
 assert.equal(f.writes(),0);
});

test('temporary retrieval failure preserves verified identity and prevents duplicate writes',async()=>{
 const f=fixture();const good=f.options.verify;
 assert.equal((await processNotice(notice,f.options)).state,'VERIFIED');
 f.options.verify=async()=>({verified:false,reason_code:'SOURCE_RETRIEVAL_FAILED'});
 assert.equal((await processNotice(notice,f.options)).state,'REVIEW_REQUIRED');
 f.options.verify=good;
 assert.equal((await processNotice(notice,f.options)).state,'DUPLICATE_NO_OP');
 assert.equal(f.writes(),1);
});

test('canonical verification requires exactly one matching public head link',async()=>{
 const {verifyCanonical}=require('./water-alert-wordpress-bridge');
 const url='https://myriadgreen.co.za/journal/test/';
 const check=html=>verifyCanonical(url,async()=>({status:200,text:async()=>html}));
 const link='<link href="'+url+'" rel="canonical">';
 assert.equal(await check('<head>'+link+'</head>'),true);
 assert.equal(await check('<head></head><body>'+link+'</body>'),false);
 assert.equal(await check('<head>'+link+link+'</head>'),false);
 assert.equal(await check('<head><!--'+link+'--></head>'),false);
 assert.equal(await check('<head><link rel="canonical" href="https://myriadgreen.co.za/"></head>'),false);
 assert.equal(await verifyCanonical('https://example.org/',async()=>{throw Error('unexpected request');}),false);
});
test('durable ledger adapter persists across instances and excludes overlapping workers',async()=>{
 const {makeWaterAlertStore}=require('./water-alert-event-store');
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const lockDir=await fs.mkdtemp(path.join(os.tmpdir(),'mgos-alert-'));
 const rows=new Map();
 const ledger={findByKey:async(s,h,k)=>rows.get(k),beginRun:async({idempotencyKey:k})=>{rows.set(k,{object:{run_state:'RUNNING'}});},completeRun:async(k,v)=>{rows.set(k,{object:{run_state:v.state,readback_summary:v.readbackSummary}});}};
 try{
  const a=makeWaterAlertStore({ledger,lockDir}),b=makeWaterAlertStore({ledger,lockDir});
  const receipt={state:'VERIFIED',post_id:123};
  await a.withEvent('event',async tx=>{
   await assert.rejects(b.withEvent('event',async()=>{}),/EVENT_LOCKED/);
   await tx.record(receipt);
  });
  await b.withEvent('event',async tx=>assert.deepEqual(await tx.read(),receipt));
  await assert.rejects(a.withEvent('event',async()=>{throw Error('fixture failure');}),/fixture failure/);
  await b.withEvent('event',async tx=>assert.deepEqual(await tx.read(),receipt));
 }finally{await fs.rm(lockDir,{recursive:true,force:true});}
});

test('kernel releases event lock when separate worker is killed', {timeout:10000}, async()=>{
 const {makeWaterAlertStore}=require('./water-alert-event-store');
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const {spawn}=require('node:child_process');
 const {once}=require('node:events');
 const lockDir=await fs.mkdtemp(path.join(os.tmpdir(),'mgos-crash-'));
 const modulePath=require.resolve('./water-alert-event-store');
 const worker=spawn(process.execPath,['-e',
  'const {makeWaterAlertStore}=require(process.argv[1]);const s=makeWaterAlertStore({ledger:{},lockDir:process.argv[2]});s.withEvent("crash",async()=>{process.stdout.write("LOCKED\\n");await new Promise(()=>{setInterval(()=>{},1000);});}).catch(e=>{console.error(e);process.exit(1);});',
  modulePath,lockDir],{stdio:['ignore','pipe','pipe']});
 const closed=once(worker,'close');
 try{
  await new Promise((resolve,reject)=>{
   let out='';const timer=setTimeout(()=>reject(Error('WORKER_LOCK_TIMEOUT')),4000);
   worker.stdout.on('data',chunk=>{out+=chunk;if(out.includes('LOCKED\n')){clearTimeout(timer);resolve();}});
   worker.once('error',e=>{clearTimeout(timer);reject(e);});
   worker.once('close',code=>{clearTimeout(timer);reject(Error('WORKER_EXIT_'+code));});
  });
  const store=makeWaterAlertStore({ledger:{},lockDir});
  await assert.rejects(store.withEvent('crash',async()=>{}),/EVENT_LOCKED/);
  worker.kill('SIGKILL');
  await closed;
  assert.equal(await store.withEvent('crash',async()=> 'recovered'),'recovered');
 }finally{
  if(worker.exitCode===null&&worker.signalCode===null)worker.kill('SIGKILL');
  await closed;
  await fs.rm(lockDir,{recursive:true,force:true});
 }
});

test('explicit retry cannot create a new event or replay a verified event',async()=>{
 const f=fixture();
 assert.equal((await processNotice(notice,{...f.options,retryOnly:true})).state,'RETRY_NOT_ELIGIBLE');
 assert.equal(f.writes(),0);
 assert.equal((await processNotice(notice,f.options)).state,'VERIFIED');
 assert.equal((await processNotice(notice,{...f.options,retryOnly:true})).state,'RETRY_NOT_ELIGIBLE');
 assert.equal(f.writes(),1);
});
test('explicit retry refuses changed pending content and recovers unchanged content',async()=>{
 const f=fixture();const good=f.options.wordpress.verify;
 f.options.wordpress.verify=async()=>({http:true});
 assert.equal((await processNotice(notice,f.options)).state,'PUBLICATION_PENDING');
 f.options.wordpress.verify=good;
 const changed=await processNotice({...notice,summary:'Water interruption in Newlands — changed notice'},{...f.options,retryOnly:true});
 assert.equal(changed.state,'RETRY_NOT_ELIGIBLE');
 assert.equal(f.writes(),1);
 assert.equal((await processNotice(notice,{...f.options,retryOnly:true})).state,'VERIFIED');
 assert.equal(f.writes(),2);
});
