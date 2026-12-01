'use strict';
// Durable pause control uses the same event serialization and ledger as the worker.
// Missing control means the deployment configuration governs; corrupt/unavailable
// control fails closed. No browser read credential may mutate this record.
const KEY='municipal-publication-control';
function makeWaterAlertControl(store){
 if(typeof store?.withEvent!=='function')throw Error('WATER_CONTROL_STORE_REQUIRED');
 async function read(){
  return store.withEvent(KEY,async tx=>{
   const value=await tx.read();
   if(!value)return {paused:false,control_state:'NOT_SET'};
   if(value.state!=='VERIFIED'||typeof value.paused!=='boolean')throw Error('INVALID_WATER_CONTROL');
   return {paused:value.paused,control_state:value.paused?'PAUSED':'RESUMED',changed_at:value.changed_at};
  });
 }
 async function setPaused(paused,{now=new Date()}={}){
  if(typeof paused!=='boolean')throw Error('INVALID_PAUSE_STATE');
  // Serialize with the entire scheduled cycle, then update control. A busy
  // cycle returns lock contention rather than claiming it has been stopped.
  return store.withEvent('municipal-discovery-cycle',()=>store.withEvent(KEY,async tx=>{
   const previous=await tx.read();
   if(previous&& (previous.state!=='VERIFIED'||typeof previous.paused!=='boolean'))throw Error('INVALID_WATER_CONTROL');
   if(previous?.paused===paused)return {paused,control_state:paused?'PAUSED':'RESUMED',changed_at:previous.changed_at,duplicate:true};
   const record={state:'VERIFIED',paused,changed_at:now.toISOString()};
   await tx.record(record);
   const actual=await tx.read();
   if(actual?.paused!==paused||actual?.changed_at!==record.changed_at)throw Error('WATER_CONTROL_READBACK_MISMATCH');
   return {paused,control_state:paused?'PAUSED':'RESUMED',changed_at:record.changed_at,duplicate:false};
  }));
 }
 return {read,setPaused};
}
module.exports={makeWaterAlertControl};
