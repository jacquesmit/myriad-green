'use strict';
const {makeOfficialXIntake}=require('../content/water-alert-official-x');

async function main(){
  const [provider='CITY_OF_TSHWANE',account='CityTshwane',postId,photoCount]=process.argv.slice(2);
  const result=await makeOfficialXIntake()({provider,account,postId,
    expectedPhotoCount:photoCount===undefined?undefined:Number(photoCount)});
  // Receipts only. Never log raw attachments or authorization headers.
  const evidence=result.evidence?.map(({text,attachments,...post})=>({...post,
    attachments:attachments.map(({bytes,...photo})=>({...photo,byte_length:bytes.length}))}));
  console.log(JSON.stringify({...result,evidence},null,2));
  if(result.state!=='SOURCE_RETRIEVED')process.exitCode=2;
}
main().catch(()=>{console.error('X_INTAKE_PROBE_FAILED');process.exitCode=2;});
