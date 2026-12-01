'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const {constants}=require('node:fs');
// Linux flock holds a lock on the parent's open file description. The child
// exits after acquisition; the parent retains the descriptor until completion.
async function acquire(file){
 const fd=await fs.open(file,constants.O_CREAT|constants.O_RDWR|constants.O_NOFOLLOW,0o600);
 try{
  const stat=await fd.stat();if(!stat.isFile()||(stat.mode&0o077)!==0)throw Error('UNSAFE_LOCK_FILE');
  await new Promise((resolve,reject)=>{
   const child=spawn('flock',['-n','-E','75','3'],{stdio:['ignore','ignore','ignore',fd.fd]});
   child.once('error',reject);
   child.once('close',code=>code===0?resolve():reject(Error(code===75?'WATER_ALERT_EVENT_LOCKED':'WATER_ALERT_LOCK_UNAVAILABLE')));
  });
  return fd;
 }catch(e){await fd.close();throw e;}
}
const sheet='Automation_Run_Log', header='idempotency_key';
const states=new Set(['VERIFIED','REVIEW_REQUIRED','PUBLICATION_PENDING']);
function makeWaterAlertStore({ledger,lockDir=process.env.MAGOS_WATER_ALERT_LOCK_DIR}={}){
 if(!lockDir||!path.isAbsolute(lockDir))throw Error('PRIVATE_SHARED_LOCK_DIRECTORY_REQUIRED');
 ledger=ledger||new (require('../adapters/audit-ledger').AuditLedger)();
 return {async withEvent(key,fn){
  if(typeof key!=='string'||!key)throw Error('INVALID_EVENT_KEY');
  const digest=crypto.createHash('sha256').update(key).digest('hex');
  const id='water-alert:event:'+digest;
  const root=await fs.lstat(lockDir);
  if(!root.isDirectory()||root.isSymbolicLink()||(root.mode&0o077)!==0)throw Error('UNSAFE_LOCK_DIRECTORY');
  const lock=path.join(lockDir,digest+'.lock');
  const fd=await acquire(lock);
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
  }finally{await fd.close();}
 }};
}
module.exports={makeWaterAlertStore};
