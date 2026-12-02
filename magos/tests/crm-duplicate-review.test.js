'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {findCandidates,preview,readCandidates}=require('../processor/crm-duplicate-review');
const rows=[
 {crm_id:'A',company:'Fixture',phone:'082 123 4567',email:'Example@example.invalid'},
 {crm_id:'B',company:'Fixture 2',whatsapp_number:'+27 (82) 123-4567',preferred_email:'example@example.invalid'},
 {crm_id:'C',company:'Fixture',email:'unrelated@example.invalid'},
 {crm_id:'D',phone:'0820000000'},
 {crm_id:'D',phone:'0821234567'}
];
test('exact normalized contact matches across different IDs are review suggestions only',()=>{
 const result=findCandidates(rows,'A');
 assert.equal(result.state,'REVIEW_REQUIRED');
 assert.deepEqual(result.candidates,[{crm_id:'B',matched_by:['EMAIL','PHONE'],canonical_id_conflict:false},{crm_id:'D',matched_by:['PHONE'],canonical_id_conflict:true}]);
 assert.equal(result.resolution_authorized,false);
 assert.equal(result.side_effects,false);
});
test('preview compares fields, binds snapshot and never authorizes merge',()=>{
 const result=preview(rows,'A','B');
 assert.equal(result.state,'REVIEW_REQUIRED');
 assert.equal(result.comparison.find(x=>x.field==='company').conflict,true);
 assert.equal(result.relationship_impact,'NOT_VERIFIED');
 assert.equal(result.resolution_authorized,false);
 assert.notEqual(result.snapshot_fingerprint,preview(rows.map(x=>x.crm_id==='B'?{...x,company:'Changed'}:x),'A','B').snapshot_fingerprint);
 assert.equal(preview(rows,'A','D').state,'CANONICAL_ID_UNRESOLVED');
 assert.equal(preview(rows,'A','C').state,'NO_EXACT_CONTACT_MATCH');
});
test('source limits and errors do not claim no duplicates',async()=>{
 assert.equal(findCandidates(Array(10001).fill(rows[0]),'A').state,'SOURCE_LIMIT_OR_UNAVAILABLE');
 await assert.rejects(readCandidates({crm:{readObjects:async()=>{throw Error('source unavailable')}}},'A'),/source unavailable/);
});
test('does not infer matches through an intermediary record',()=>{
 const data=[{crm_id:'A',phone:'0821234567'},{crm_id:'B',phone:'0821234567',email:'test@example.invalid'},{crm_id:'C',email:'test@example.invalid'}];
 assert.deepEqual(findCandidates(data,'A').candidates.map(x=>x.crm_id),['B']);
 assert.equal(preview(data,'A','C').state,'NO_EXACT_CONTACT_MATCH');
});

test('comparison includes known linked records and reports unavailable invoice source as unknown',async()=>{
 const fixtures={
  CRM_Master:rows,
  Jobs_Opportunities:[{opportunity_id:'O-1',client_crm_id:'A',job_id:'J-1'},{opportunity_id:'O-2',client_crm_id:'C',job_id:'J-2'}],
  Quotes:[{quote_id:'Q-1',opportunity_id:'O-1',job_id:'J-1'},{quote_id:'Q-2',opportunity_id:'O-2',job_id:'J-2'}],
  'Job Execution':[{ 'Execution ID':'X-1','CRM ID':'A',opportunity_id:'O-1','Job ID':'J-1'}],
  Intake_Queue:[{intake_id:'I-1',matched_crm_id:'B',matched_opportunity_id:'O-1'}]
 };
 const store={async readObjects(sheet){if(!Object.hasOwn(fixtures,sheet))throw Error('unavailable');return fixtures[sheet];}};
 const report=await readCandidates({crm:store,commercial:store},'A','B');
 const bySheet=Object.fromEntries(report.impact.sources.map(s=>[s.sheet,s]));
 assert.deepEqual(bySheet.Quotes.ids,['Q-1']);
 assert.deepEqual(bySheet.Jobs_Opportunities.ids,['O-1']);
 assert.equal(bySheet.Invoices.count,null);
 assert.equal(bySheet.Invoices.state,'UNAVAILABLE');
 assert.equal(report.impact.complete,false);
 assert.equal(report.resolution_authorized,false);
 assert.equal(report.side_effects,false);
});
