'use strict';
const crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {approvedUrl}=require('../content/water-alert-source-verifier');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const FIELDS='id,name,mimeType,parents,webViewLink,trashed,appProperties';
function makeMunicipalEvidenceAdapters({folderId=process.env.MAGOS_WATER_ALERT_EVIDENCE_FOLDER_ID,drive,ledger,lockStore}={}){
 if(!/^[A-Za-z0-9_-]{10,}$/.test(folderId||''))throw Error('MUNICIPAL_EVIDENCE_FOLDER_REQUIRED');
 if(!drive){const {google}=require('googleapis');const {createGoogleAuth}=require('./google-auth');drive=google.drive({version:'v3',auth:createGoogleAuth(['https://www.googleapis.com/auth/drive'])});}
 ledger=ledger||new (require('./audit-ledger').AuditLedger)();
 lockStore=lockStore||require('../content/water-alert-event-store').makeWaterAlertStore({ledger});
 const evidenceKey=({provider,sourceUrl,sha256})=>hash(Buffer.from(JSON.stringify([provider,sourceUrl,sha256])));
 return {
  archive:{async putVerified(input){
   const {provider,sourceUrl,sha256,buffer,mimeType}=input;
   if(!approvedUrl(sourceUrl,provider)||mimeType!=='application/pdf'||!Buffer.isBuffer(buffer)||hash(buffer)!==sha256||buffer.subarray(0,5).toString()!=='%PDF-')throw Error('INVALID_MUNICIPAL_EVIDENCE');
   const key=evidenceKey(input);
   return lockStore.withEvent('municipal-pdf:'+key,async()=>{
    const folder=(await drive.files.get({fileId:folderId,fields:'id,mimeType,trashed'})).data;
    if(folder.id!==folderId||folder.trashed||folder.mimeType!=='application/vnd.google-apps.folder')throw Error('INVALID_EVIDENCE_FOLDER');
    const found=await drive.files.list({q:"'"+folderId+"' in parents and trashed = false and appProperties has { key='municipalEvidenceKey' and value='"+key+"' }",fields:'nextPageToken,files('+FIELDS+')',pageSize:2});
    const files=found.data.files||[];
    if(found.data.nextPageToken||files.length>1)throw Error('DUPLICATE_PDF_EVIDENCE');
    let id=files[0]?.id;
    if(!id){const created=await drive.files.create({requestBody:{name:provider+'-'+key+'.pdf',parents:[folderId],mimeType,description:sourceUrl,appProperties:{municipalEvidenceKey:key,sha256,provider}},media:{mimeType,body:Readable.from([buffer])},fields:'id'});id=created.data.id;}
    if(!id)throw Error('PDF_ARCHIVE_ID_MISSING');
    const meta=(await drive.files.get({fileId:id,fields:FIELDS})).data;
    if(meta.id!==id||meta.trashed||meta.mimeType!==mimeType||!meta.parents?.includes(folderId)||meta.appProperties?.municipalEvidenceKey!==key||meta.appProperties?.sha256!==sha256)throw Error('PDF_ARCHIVE_METADATA_MISMATCH');
    const bytes=await drive.files.get({fileId:id,alt:'media'},{responseType:'arraybuffer'});
    if(hash(Buffer.from(bytes.data))!==sha256)throw Error('PDF_ARCHIVE_HASH_MISMATCH');
    return {verified:true,sha256,driveFileId:id,evidenceLink:meta.webViewLink||'https://drive.google.com/file/d/'+id+'/view'};
   });
  }},
  register:{async record(input){
   const key=evidenceKey(input);
   return lockStore.withEvent('municipal-register:'+key,async()=>{
    const notes=JSON.stringify({provider:input.provider,sourceUrl:input.sourceUrl,sha256:input.sha256,extractionMethod:input.extractionMethod,quality:input.quality,reviewRequired:input.reviewRequired});
    const documentStateId=await ledger.recordDocumentState({driveFileId:input.driveFileId,familyId:'DOC-'+input.sha256.slice(0,20).toUpperCase(),documentType:'MUNICIPAL_WATER_NOTICE',evidenceLink:input.evidenceLink,notes});
    const row=await ledger.findByKey('Document_State_Register','drive_file_id',input.driveFileId);
    if(!documentStateId||row?.object?.document_state_id!==documentStateId||row.object.document_type!=='MUNICIPAL_WATER_NOTICE'||row.object.evidence_link!==input.evidenceLink)throw Error('PDF_REGISTER_READBACK_MISMATCH');
    if(input.reviewRequired)await ledger.raiseSyncException({idempotencyKey:'municipal-pdf:'+key,entityType:'DOCUMENT_EXTRACTION',recordId:input.driveFileId,sourceSystem:'MAGOS Water Intelligence',destinationSystem:'Water Alert Publisher',exceptionType:'MUNICIPAL_PDF_VERIFICATION_REQUIRED',severity:'MEDIUM',sourceValue:notes,actionRequired:'Verify source claims before publication.',evidence:input.evidenceLink,ruleId:'MAGOS-WATER-ALERT-01'});
    return {documentStateId};
   });
  }}
 };
}
module.exports={makeMunicipalEvidenceAdapters};
