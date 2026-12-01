'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {ingestMunicipalPdf}=require('./water-alert-pdf-intake');
const {makeMunicipalEvidenceAdapters}=require('../adapters/municipal-evidence');
const input={provider:'JOHANNESBURG_WATER',url:'https://www.johannesburgwater.co.za/notices/test.pdf'};
const bytes=Buffer.from('%PDF-1.4\nsynthetic fixture');
const sha=crypto.createHash('sha256').update(bytes).digest('hex');
function fixture(){
 const calls=[];
 const deps={request:async()=>new Response(bytes,{headers:{'content-type':'application/pdf'}}),archive:{putVerified:async i=>{calls.push('archive');assert.equal(i.sha256,sha);return {verified:true,sha256:sha,driveFileId:'file1',evidenceLink:'https://drive.google.com/file/d/file1/view'};}},extract:async()=>{calls.push('extract');return {method:'PDF_PARSE',quality:{usable:true},text:'fixture notice'};},register:{record:async i=>{calls.push('register');assert.equal(i.sha256,sha);assert.equal(i.reviewRequired,true);return {documentStateId:'DSR1'};}}};
 return {calls,deps};
}
test('PDF archives before extraction and registration and cannot authorize publication',async()=>{
 const {calls,deps}=fixture();const r=await ingestMunicipalPdf(input,deps);
 assert.deepEqual(calls,['archive','extract','register']);assert.equal(r.sha256,sha);assert.equal(r.document_state_id,'DSR1');assert.equal(r.publication_eligible,false);
});
test('unverified archive stops extraction and registration',async()=>{
 const {calls,deps}=fixture();deps.archive.putVerified=async()=>({verified:true,sha256:'wrong'});
 await assert.rejects(ingestMunicipalPdf(input,deps),/ARCHIVE_UNVERIFIED/);assert.deepEqual(calls,[]);
});
test('unapproved source and invalid PDF signature never archive',async()=>{
 const {calls,deps}=fixture();await assert.rejects(ingestMunicipalPdf({...input,url:'https://example.com/test.pdf'},deps),/UNAPPROVED/);
 deps.request=async()=>new Response('html disguised as PDF',{headers:{'content-type':'application/pdf'}});
 await assert.rejects(ingestMunicipalPdf(input,deps),/SIGNATURE_INVALID/);assert.deepEqual(calls,[]);
});
test('unusable extraction retains original and registers review',async()=>{
 const {deps}=fixture();deps.extract=async()=>({method:'PDF_PARSE_FAILED',quality:{usable:false}});
 const r=await ingestMunicipalPdf(input,deps);assert.equal(r.state,'EXTRACTION_REVIEW_REQUIRED');assert.equal(r.text,'');assert.equal(r.publication_eligible,false);
});
test('archive adapter verifies original bytes, deduplicates and registers existing ledger',async()=>{
 const folderId='folder123456',files=[],rows=new Map();let creates=0,exceptions=0,corrupt=false;
 const drive={files:{get:async ({fileId,alt})=>({data:fileId===folderId?{id:folderId,mimeType:'application/vnd.google-apps.folder'}:alt==='media'?(corrupt?Buffer.from('bad'):bytes):files.find(x=>x.id===fileId)}),list:async()=>({data:{files}}),create:async({requestBody})=>{creates++;files.push({...requestBody,id:'file1'});return {data:{id:'file1'}};}}};
 const ledger={recordDocumentState:async i=>{rows.set(i.driveFileId,{document_state_id:'DSR1',document_type:i.documentType,evidence_link:i.evidenceLink});return 'DSR1';},findByKey:async(s,k,id)=>({object:rows.get(id)}),raiseSyncException:async()=>{exceptions++;return 'EX1';}};
 const lockStore={withEvent:async(k,fn)=>fn({})};
 const deps=makeMunicipalEvidenceAdapters({folderId,drive,ledger,lockStore});
 const data={provider:input.provider,sourceUrl:input.url,sha256:sha,buffer:bytes,mimeType:'application/pdf'};
 const a=await deps.archive.putVerified(data);const b=await deps.archive.putVerified(data);assert.deepEqual(a,b);assert.equal(creates,1);
 assert.equal((await deps.register.record({...data,...a,reviewRequired:true})).documentStateId,'DSR1');assert.equal(exceptions,1);
 corrupt=true;await assert.rejects(deps.archive.putVerified(data),/HASH_MISMATCH/);
});
