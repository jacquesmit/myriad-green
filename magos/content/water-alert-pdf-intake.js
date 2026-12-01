'use strict';
const crypto=require('node:crypto');
const {approvedUrl}=require('./water-alert-source-verifier');
const {extractNative}=require('../processor/native-extract');
const MAX_BYTES=10*1024*1024;
async function ingestMunicipalPdf({provider,url},{request=globalThis.fetch,archive,register,extract=extractNative}={}){
 const u=approvedUrl(url,provider);
 if(!u||!u.pathname.toLowerCase().endsWith('.pdf')||u.search)throw Error('UNAPPROVED_MUNICIPAL_PDF');
 if(typeof archive?.putVerified!=='function'||typeof register?.record!=='function')throw Error('MUNICIPAL_EVIDENCE_ADAPTERS_REQUIRED');
 const response=await request(u.href,{method:'GET',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Accept:'application/pdf'}});
 if(response.status!==200||(response.url&&response.url!==u.href)||!/^application\/pdf\b/i.test(response.headers.get('content-type')||''))throw Error('PDF_RESPONSE_INVALID');
 if(Number(response.headers.get('content-length'))>MAX_BYTES)throw Error('PDF_TOO_LARGE');
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('PDF_TOO_LARGE');chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
 const buffer=Buffer.concat(chunks);
 if(buffer.subarray(0,5).toString()!=='%PDF-')throw Error('PDF_SIGNATURE_INVALID');
 const sha256=crypto.createHash('sha256').update(buffer).digest('hex');
 const receipt=await archive.putVerified({provider,sourceUrl:u.href,sha256,buffer,mimeType:'application/pdf'});
 if(receipt?.verified!==true||receipt.sha256!==sha256||!receipt.driveFileId||!receipt.evidenceLink)throw Error('PDF_ARCHIVE_UNVERIFIED');
 const native=await extract({buffer,mimeType:'application/pdf'});
 const usable=native?.quality?.usable===true&&native.method==='PDF_PARSE';
 const state=await register.record({provider,sourceUrl:u.href,sha256,driveFileId:receipt.driveFileId,evidenceLink:receipt.evidenceLink,extractionMethod:native?.method||'UNKNOWN',quality:native?.quality||{},reviewRequired:true});
 if(!state?.documentStateId)throw Error('PDF_REGISTER_UNVERIFIED');
 return {state:usable?'EXTRACTED_REVIEW_REQUIRED':'EXTRACTION_REVIEW_REQUIRED',provider,source_url:u.href,sha256,drive_file_id:receipt.driveFileId,evidence_link:receipt.evidenceLink,document_state_id:state.documentStateId,text:usable?native.text:'',publication_eligible:false};
}
module.exports={ingestMunicipalPdf};
