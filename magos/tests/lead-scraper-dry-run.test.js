'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { SCHEMA, CONTEXT, HEADERS, preview, mapKeys, normalizePhone, keyFor } =
  require('../scraper/lead-scraper-dry-run');
const { classifyCrmProvenance, assessInboundEvent } = require('../processor/lead-provenance');

const placeId = x => 'SYNTHETIC_' + x;
const place = (x, extra={}) => ({ id:placeId(x), name:'places/'+placeId(x), ...extra });
const record = (x, extra={}) => ({
  place_id:placeId(x), company:'Synthetic business '+x, address:'Synthetic address '+x,
  source_ref:'fixture://evidence/'+x, ...extra
});
const row = (x, extra={}) => ({
  crm_id:'CRM-SYNTHETIC-'+x, company:'Synthetic business '+x, address:'Synthetic address '+x,
  source_message_id:'GOOGLE_PLACES:'+placeId(x), lead_direction:'OUTBOUND',
  record_origin:'SCRAPER', acquisition_source:'OUTBOUND_PROSPECTING',
  first_contact_channel:'GOOGLE_PLACES', do_not_contact:'NO', ...extra
});
const page = (places, nextPageToken, request_page_token='') => ({
  request_page_token, response:{places, ...(nextPageToken===undefined?{}:{nextPageToken})}
});
const fixture = ({places=[place('A')], rows=[], evidence=[record('A')], searches}={}) => ({
  schema_version:SCHEMA, mode:'SYNTHETIC_ONLY', context:{...CONTEXT},
  snapshot:{sheet:'CRM_Master',coverage:'COMPLETE_SYNTHETIC_FIXTURE',row_count:rows.length,headers:[...HEADERS],rows},
  searches:searches||[{query:'Synthetic query',pages:[page(places)]}],evidence
});
const decide = (result,x) => result.decisions.find(d=>d.preview_key===keyFor(placeId(x)));
const noWrites = (r) => {
  assert.equal(r.production_ready,false); assert.equal(r.approval_required,true);
  assert.equal(r.writes,0); assert.equal(r.provider_calls,0); assert.equal(r.outreach_actions,0);
  assert.equal(r.side_effects,false);
  for(const d of r.decisions){assert.equal(d.authoritative_write_allowed,false);assert.equal(d.outreach_allowed,false);assert.equal(d.approval_required,true);}
};
test('new independent fixture is reviewable, never importable or contactable',()=>{
  const r=preview(fixture()); assert.equal(r.counts.CANDIDATE_FOR_APPROVAL,1); noWrites(r);
  assert.equal(classifyCrmProvenance(r.prospect_classification).kind,'OUTBOUND_PROSPECT');
  assert.equal(assessInboundEvent({source:'GOOGLE_PLACES',payload:{lead:r.prospect_classification}}).allowed,false);
});
test('complete pagination and overlapping queries consolidate identical provider ID',()=>{
  const i=fixture({searches:[{query:'Synthetic 1',pages:[page([place('A')],'token1'),page([place('A')],undefined,'token1')]},{query:'Synthetic 2',pages:[page([place('A')])]}]});
  const r=preview(i); assert.equal(r.observations,3);assert.equal(r.unique_place_ids,1);assert.equal(r.repeat_observations,2);
  assert.equal(decide(r,'A').distinct_query_count,2); noWrites(r);
});
test('same snapshot replay returns a byte-identical deterministic preview',()=>{
  const i=fixture();assert.deepEqual(preview(i),preview(structuredClone(i)));
});
test('simulated later snapshot containing same place ID suppresses another candidate',()=>{
  const before=preview(fixture());const after=preview(fixture({rows:[row('A')]}));
  assert.equal(decide(before,'A').preview_key,decide(after,'A').preview_key);
  assert.equal(after.counts.EXISTING_SOURCE,1);assert.equal(after.counts.CANDIDATE_FOR_APPROVAL,0);noWrites(after);
});
test('explicit Google Maps place ID matches namespaced preview identity',()=>{
  const r=preview(fixture({rows:[row('A',{source_message_id:'',google_maps_link:'https://www.google.com/maps/search/?api=1&query=synthetic&query_place_id=SYNTHETIC_A'})]}));
  assert.equal(r.counts.EXISTING_SOURCE,1);
});
test('legacy feature reference can match only an explicitly linked provider URI',()=>{
  const link='https://www.google.com/maps/place/Synthetic/data=!4m2!1s0xabc:0xdef!8m2';
  const existing=row('A',{source_message_id:'',google_maps_link:link});
  const matched=preview(fixture({places:[place('A',{googleMapsUri:link})],rows:[existing]}));
  assert.equal(matched.counts.EXISTING_SOURCE,1);
  const unmatched=preview(fixture({places:[place('B')],evidence:[record('B')],rows:[existing]}));
  assert.equal(unmatched.counts.REVIEW_REQUIRED,1);assert.ok(decide(unmatched,'B').reasons.includes('UNRESOLVED_LEGACY_PLACE_ID_MAPPING'));
});
test('two distinct place IDs sharing a feature reference both held',()=>{
  const link='https://www.google.com/maps/place/Synthetic/data=!1s0xabc:0xdef';
  const r=preview(fixture({places:[place('A',{googleMapsUri:link}),place('B',{googleMapsUri:link})],evidence:[record('A'),record('B')]}));
  assert.equal(r.counts.REVIEW_REQUIRED,2);
});
test('conflicting explicit place ID in URL held',()=>{
  const r=preview(fixture({places:[place('A',{googleMapsUri:'https://www.google.com/maps/search/?query_place_id=SYNTHETIC_B'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,1);assert.ok(decide(r,'A').reasons.includes('CONFLICTING_PROVIDER_REFERENCE'));
});
test('reject lookalike hosts, non-HTTPS URLs, generic map search links as source identity',()=>{
  assert.deepEqual(mapKeys('https://www.google.com.evil.invalid/maps/?place_id=SYNTHETIC_A'),[]);
  assert.deepEqual(mapKeys('http://maps.google.com/maps/?place_id=SYNTHETIC_A'),[]);
  assert.deepEqual(mapKeys('https://www.google.com/maps/search/?query=synthetic'),[]);
});
test('phone normalization is limited to well-formed SA values, not loose concatenation',()=>{
  assert.equal(normalizePhone('010 000 0001'),'+27100000001');
  assert.equal(normalizePhone('0027 (10) 000-0001'),'+27100000001');
  assert.equal(normalizePhone('0100000001 ext 2'),'');
  assert.equal(normalizePhone('0100000001,0100000002'),'');
  assert.equal(normalizePhone('not a phone'),'');
});
test('shared normalized phone across distinct providers holds both, not just later arrival',()=>{
  const r=preview(fixture({places:[place('A'),place('B')],evidence:[record('A',{phone:'010 000 0001'}),record('B',{phone:'+27 10 000 0001'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,2);assert.ok(r.decisions.every(d=>d.reasons.includes('SHARED_IDENTITY_WITHIN_BATCH')));
});
test('case-insensitive email review against inbound CRM record; no merge',()=>{
  const r=preview(fixture({rows:[row('B',{lead_direction:'INBOUND',record_origin:'WEBSITE',acquisition_source:'WEBSITE',first_contact_channel:'WEBSITE',source_message_id:'fixture-inbound',email:'CASE@example.invalid'})],evidence:[record('A',{email:'case@example.invalid'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,1);
  assert.ok(decide(r,'A').reasons.includes('POSSIBLE_EXISTING_IDENTITY_MATCH'));noWrites(r);
});
test('domain and exact normalized company/address are review-only',()=>{
  for(const [rows,evidence] of [[
    [row('B',{website:'https://www.example.invalid/contact'})],[record('A',{website:'example.invalid'})]
  ],[
    [row('B',{company:'SYNTHETIC-Business A',address:'Synthetic Address A'})],[record('A')]
  ]]){
    const r=preview(fixture({rows,evidence}));assert.equal(r.counts.REVIEW_REQUIRED,1);
  }
});
test('suppression applies to DNC source and shared identity, regardless of case/format',()=>{
  const r=preview(fixture({places:[place('A'),place('B')],rows:[row('A',{do_not_contact:'YES'}),row('Z',{website_phone_numbers:'0100000002; 0100000003',do_not_contact:true})],evidence:[record('A'),record('B',{phone:'+27 10 000 0003'})]}));
  assert.equal(r.counts.SUPPRESSED_DNC,2);noWrites(r);
});
test('non-DNC does not imply consent, even if no collision',()=>{
  noWrites(preview(fixture({rows:[row('B',{do_not_contact:'NO'})]})));
});
test('multiple canonical source rows hold even if identifiers repeat',()=>{
  const r=preview(fixture({rows:[row('A'),row('B',{source_message_id:'GOOGLE_PLACES:SYNTHETIC_A'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,1);
  assert.ok(decide(r,'A').reasons.includes('MULTIPLE_EXISTING_SOURCE_MATCHES'));
});
test('duplicate existing CRM canonical ID is never silently accepted',()=>{
  const r=preview(fixture({rows:[row('A'),row('B',{crm_id:'CRM-SYNTHETIC-A'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,1);assert.ok(decide(r,'A').reasons.includes('REPEATED_CANONICAL_CRM_ID'));
});
test('exact provider match with inbound conflicting provenance is a hold',()=>{
  const r=preview(fixture({rows:[row('A',{lead_direction:'INBOUND'})]}));
  assert.equal(r.counts.REVIEW_REQUIRED,1);assert.ok(decide(r,'A').reasons.includes('EXISTING_SOURCE_PROVENANCE_REVIEW'));
});
test('missing, ambiguous and insufficient independent evidence held',()=>{
  for(const evidence of [[],[record('A'),record('A',{company:'Other synthetic'})],[record('A',{address:''})]]){
    assert.equal(preview(fixture({evidence})).counts.REVIEW_REQUIRED,1);
  }
});
test('invalid evidence ref, extra provider PII fields, actual-looking IDs and live modes rejected',()=>{
  assert.throws(()=>preview(fixture({evidence:[record('A',{source_ref:'https://example.invalid'})]})),/UNVERIFIED/);
  assert.throws(()=>preview(fixture({places:[place('A',{displayName:{text:'Not permitted'}})]})),/UNSUPPORTED_PROVIDER_FIELD/);
  assert.throws(()=>preview(fixture({places:[{id:'ChIJActualLooking'}],evidence:[]})),/INVALID_SYNTHETIC/);
  assert.throws(()=>preview({...fixture(),mode:'LIVE'}),/SYNTHETIC_DRY_RUN/);
  assert.throws(()=>preview({...fixture(),approved:true}),/INVALID_DRY_RUN_INPUT/);
  assert.throws(()=>preview({...fixture(),context:{...CONTEXT,branch:'OTHER'}}),/CONTEXT_MISMATCH/);
});
test('partial snapshots, missing headers, duplicate headers and incorrect count fail closed',()=>{
  for(const change of [{coverage:'PARTIAL'},{row_count:1},{headers:HEADERS.slice(1)},{headers:[...HEADERS,HEADERS[0]]}]){
    const i=fixture(); Object.assign(i.snapshot,change);assert.throws(()=>preview(i),/SNAPSHOT_/);
  }
});
test('non-synthetic or malformed canonical IDs blocked',()=>{
  for(const crm_id of ['CRM-REAL-ID',123])assert.throws(()=>preview(fixture({rows:[row('A',{crm_id})]})),/NON_SYNTHETIC_CRM_ID/);
});
test('incomplete, wrong and repeated paging tokens fail closed',()=>{
  for(const pages of [
    [page([place('A')],'more')],
    [page([place('A')],'first'),page([place('A')],undefined,'wrong')],
    [page([place('A')],'next'),page([place('A')],'next','next')],
    [page([place('A')]),page([place('A')])]
  ]) assert.throws(()=>preview(fixture({searches:[{query:'Synthetic',pages}]})),/PAGE_CHAIN|PAGE_TOKEN/);
});
test('complete empty response creates no candidates',()=>{
  const r=preview(fixture({places:[],evidence:[]}));assert.equal(r.unique_place_ids,0);noWrites(r);
});
test('large batch is rejected at preset page limit',()=>{
  const i=fixture({places:Array.from({length:21},(_,n)=>place('T'+n)),evidence:[]});
  assert.throws(()=>preview(i),/INVALID_PROVIDER_PLACES/);
});
test('no raw business, email, phone, evidence reference or source link emitted',()=>{
  const e=record('A',{company:'SensitiveSyntheticCompany',phone:'010 000 0001',email:'sensitive@example.invalid',website:'sensitive.example.invalid'});
  const r=JSON.stringify(preview(fixture({evidence:[e]})));
  for(const value of [e.company,e.phone,e.email,e.address,e.website,e.source_ref,'SYNTHETIC_A']) assert.ok(!r.includes(value));
});
test('CLI has no apply mode, returns generic errors for unsafe input',()=>{
  const cli=path.resolve(__dirname,'../scripts/lead-scraper-dry-run.js');
  const r=spawnSync(process.execPath,[cli,'--apply'],{encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/BLOCKED/);assert.equal(r.stdout,'');
});
test('checked-in demo executes and accounts for every place observation',()=>{
  const cli=path.resolve(__dirname,'../scripts/lead-scraper-dry-run.js');
  const sample=path.resolve(__dirname,'../fixtures/lead-scraper-synthetic.json');
  const r=spawnSync(process.execPath,[cli,sample],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  const report=JSON.parse(r.stdout);
  assert.equal(report.observations,8);assert.equal(report.unique_place_ids,6);assert.equal(report.repeat_observations,2);
  assert.deepEqual(report.counts,{CANDIDATE_FOR_APPROVAL:1,EXISTING_SOURCE:1,REVIEW_REQUIRED:3,SUPPRESSED_DNC:1});noWrites(report);
});
test('missing canonical identity or unknown DNC on an exact existing match requires review',()=>{
  for(const [change,reason] of [[{crm_id:''},'MISSING_CANONICAL_CRM_ID'],[{do_not_contact:'UNKNOWN'},'EXISTING_DNC_STATE_UNKNOWN']]){
    const r=preview(fixture({rows:[row('A',change)]}));
    assert.equal(r.counts.REVIEW_REQUIRED,1); assert.ok(decide(r,'A').reasons.includes(reason));
  }
});
test('invalid supplied contact evidence is held without inventing a replacement',()=>{
  for(const e of [{phone:'unknown'},{email:'invalid'},{website:'not a host'}]){
    const r=preview(fixture({evidence:[record('A',e)]}));
    assert.equal(r.counts.REVIEW_REQUIRED,1);assert.ok(decide(r,'A').reasons.includes('INVALID_INDEPENDENT_CONTACT_EVIDENCE'));
  }
});
test('reversing input order does not select a different shared-identity winner',()=>{
  const a=record('A',{phone:'0100000001'}),b=record('B',{phone:'+27100000001'});
  assert.deepEqual(preview(fixture({places:[place('A'),place('B')],evidence:[a,b]})),
    preview(fixture({places:[place('B'),place('A')],evidence:[b,a]})));
});
test('1,325 synthetic existing prospect IDs replay with zero new candidates',()=>{
  const n=1325, ids=Array.from({length:n},(_,i)=>'LOAD_'+i), searches=[];
  for(let start=0;start<n;start+=200){
    const chunk=ids.slice(start,start+200),pages=[];
    for(let i=0;i<chunk.length;i+=20){
      const request=i?'fixture-page-'+i:'';
      pages.push(page(chunk.slice(i,i+20).map(x=>place(x)),i+20<chunk.length?'fixture-page-'+(i+20):undefined,request));
    }
    searches.push({query:'Synthetic query '+start,pages});
  }
  const r=preview(fixture({searches,evidence:ids.map(x=>record(x)),rows:ids.map(x=>row(x))}));
  assert.equal(r.observations,n);assert.equal(r.counts.EXISTING_SOURCE,n);
  assert.equal(r.counts.CANDIDATE_FOR_APPROVAL,0);assert.equal(r.counts.REVIEW_REQUIRED,0);noWrites(r);
});
