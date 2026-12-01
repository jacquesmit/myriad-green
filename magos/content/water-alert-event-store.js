'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const {AuditLedger}=require('../adapters/audit-ledger');
const sheet='Automation_Run_Log', header='idempotency_key';
const states=new Set(['VERIFIED','REVIEW_REQUIRED','PUBLICATION_PENDING']);
function makeWaterAlertStore({ledger,lockDir=process.env.MAGOS_WATER_ALERT_LOCK_DIR}={}){
 if(!lockDir||!path.isAbsolute(lockDir))throw Error('PRIVATE_SHARED_LOCK_DIRECTORY_REQUIRED');
 ledger=ledger||new AuditLedger();
 return {async withEvent(key,fn){
  if(typeof key!=='string'||!key)throw Error('INVALID_EVENT_KEY');
  const digest=crypto.createHash('sha256').update(key).digest('hex');
  const id='water-alert:event:'+digest;
  const root=await fs.lstat(lockDir);
  if(!root.isDirectory()||root.isSymbolicLink()||(root.mode&0o077)!==0)throw Error('UNSAFE_LOCK_DIRECTORY');
  const lock=path.join(lockDir,digest+'.lock');
  try{await fs.mkdir(lock,{mode:0o700});}catch(e){if(e.code==='EEXIST')throw Error('WATER_ALERT_EVENT_LOCKED');throw e;}
  try{
   const lookup=()=>ledger.findByKey(sheet,header,id);
   const read=async()=>{
    const row=await lookup();
    if(!row)return undefined;
    const raw=row.object.readback_summary;
    if(!raw){if(row.object.run_state==='RUNNING')return undefined;throw Error('INVALID_WATER_ALERT_RECORD');}
    const record=JSON.parse(raw);
    if(!states.has(record.state))throw Error('INVALID_WATER_ALERT_RECORD');
    return record;
   };
   const record=async value=>{
    if(!states.has(value?.state))throw Error('INVALID_WATER_ALERT_RECORD');
    const raw=JSON.stringify(value);
    if(raw.length>40000)throw Error('WATER_ALERT_RECORD_TOO_LARGE');
    if(!await lookup())await ledger.beginRun({idempotencyKey:id,inputScope:key,triggerType:'WATER_ALERT',automationId:'MAGOS-WATER-ALERT-01'});
    await ledger.completeRun(id,{state:value.state==='VERIFIED'?'COMMITTED':value.state==='REVIEW_REQUIRED'?'REVIEW_REQUIRED':'RETRY_REQUIRED',affectedRecordIds:String(value.post_id||''),readbackSummary:raw});
    if(JSON.stringify(await read())!==raw)throw Error('WATER_ALERT_LEDGER_READBACK_MISMATCH');
   };
   return await fn({read,record});
  }finally{await fs.rmdir(lock);}
 }};
}
module.exports={makeWaterAlertStore};
