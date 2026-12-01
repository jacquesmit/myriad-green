'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {runWaterAlertCycle}=require('../workers/water-alert-cycle.worker');
const now=new Date('2026-12-01T18:00:00Z');
function fixture(){
 const calls=[];
 const opts={enabled:true,publicationEnabled:false,now,lockStore:{withEvent:async(k,fn)=>{calls.push(['lock',k]);return fn({read:async()=>undefined});}},ledger:{beginRun:async x=>{calls.push(['begin',x]);return {duplicate:false};},completeRun:async(k,x)=>{calls.push(['complete',k,x]);}},discover:async()=>[{provider:'JOHANNESBURG_WATER',state:'CANDIDATES_FOUND',candidates:['https://www.johannesburgwater.co.za/a.pdf','https://www.johannesburgwater.co.za/article','https://www.johannesburgwater.co.za/b.pdf'],attempts:[]}],ingest:async x=>{calls.push(['ingest',x]);return {state:'EXTRACTED_REVIEW_REQUIRED',drive_file_id:'file1',document_state_id:'DSR1'};}};
 return {calls,opts};
}
test('disabled cycle does not invoke any external dependencies',async()=>{const {calls,opts}=fixture();assert.deepEqual(await runWaterAlertCycle({...opts,enabled:false}),{state:'DISABLED'});assert.deepEqual(calls,[]);});
test('cycle acquires shared lock, bounds PDF collection, records evidence and never publishes',async()=>{const {calls,opts}=fixture();const r=await runWaterAlertCycle({...opts,limit:1});assert.equal(r.state,'EVIDENCE_ONLY');assert.equal(r.publication_performed,false);assert.equal(r.results.length,1);assert.equal(r.results[0].drive_file_id,'file1');assert.deepEqual(calls.map(x=>x[0]),['lock','begin','ingest','complete']);assert.equal(calls[3][2].state,'COMMITTED');});
test('duplicate cycle does not retrieve or ingest',async()=>{const {calls,opts}=fixture();opts.ledger.beginRun=async()=>({duplicate:true});opts.discover=async()=>{throw Error('unexpected');};assert.deepEqual(await runWaterAlertCycle(opts),{state:'DUPLICATE'});assert.equal(calls.length,1);});
test('provider and document failures recorded without losing other evidence',async()=>{const {calls,opts}=fixture();const original=opts.discover;opts.discover=async()=>[{provider:'RAND_WATER',state:'RETRIEVAL_FAILED',attempts:[]},...await original()];const ingest=opts.ingest;opts.ingest=async x=>{if(x.url.endsWith('a.pdf'))throw Error('archive unavailable');return ingest(x);};const r=await runWaterAlertCycle(opts);assert.equal(r.state,'PARTIAL');assert.deepEqual(r.results.map(x=>x.state),['RETRIEVAL_FAILED','FAILED','EXTRACTED_REVIEW_REQUIRED']);assert.equal(calls.at(-1)[2].state,'REVIEW_REQUIRED');});
test('fatal discovery failure recorded and propagated',async()=>{const {calls,opts}=fixture();opts.discover=async()=>{throw Error('source failure');};await assert.rejects(runWaterAlertCycle(opts),/source failure/);assert.equal(calls.at(-1)[2].state,'FAILED');});

test('scheduled HTML handoff rejects mismatched identity and records verified outcome',async()=>{
 const {calls,opts}=fixture();
 const provider='JOHANNESBURG_WATER',good='https://www.johannesburgwater.co.za/good',bad='https://www.johannesburgwater.co.za/bad';
 opts.discover=async()=>[{provider,state:'CANDIDATES_FOUND',candidates:[good,bad],attempts:[]}];
 const processed=[];
 const r=await runWaterAlertCycle({...opts,publicationEnabled:true,normalizeCandidate:async({url})=>({provider,source_url:url===bad?good:url}),processCandidate:async n=>{processed.push(n.source_url);return {state:'VERIFIED',post_id:123};}});
 assert.deepEqual(processed,[good]);assert.equal(r.publication_performed,true);assert.equal(r.state,'PARTIAL');assert.equal(r.results[0].post_id,123);assert.equal(r.results[1].reason,'CANDIDATE_IDENTITY_UNVERIFIED');
});
test('unverified or pending publication cannot be recorded as verified',async()=>{
 const {opts}=fixture();
 const r=await runWaterAlertCycle({...opts,publicationEnabled:true,normalizeCandidate:async({provider,url})=>({provider,source_url:url}),processCandidate:async()=>({state:'PUBLICATION_PENDING'})});
 assert.equal(r.publication_performed,false);assert.equal(r.state,'PARTIAL');
});

test('durable pause blocks scheduled publication before discovery or ledger writes',async()=>{
 const {calls,opts}=fixture();
 opts.lockStore={withEvent:async(key,fn)=>{calls.push(['lock',key]);return fn({read:async()=>({state:'VERIFIED',paused:true})});}};
 opts.discover=async()=>{throw Error('unexpected discovery');};
 const result=await runWaterAlertCycle({...opts,publicationEnabled:true,normalizeCandidate:async()=>{throw Error('unexpected normalization');},processCandidate:async()=>{throw Error('unexpected publication');}});
 assert.deepEqual(result,{state:'PAUSED',publication_performed:false});
 assert.deepEqual(calls,[['lock','municipal-discovery-cycle'],['lock','municipal-publication-control']]);
});
