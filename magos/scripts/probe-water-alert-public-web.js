'use strict';
const {makePublicNoticeScanner}=require('../content/water-alert-public-web');

async function main(){
  const scan=makePublicNoticeScanner();
  const providers=process.argv.length>2?process.argv.slice(2):
    ['CITY_OF_TSHWANE','JOHANNESBURG_WATER','RAND_WATER'];
  for(const provider of providers){
    const result=await scan(provider);
    const evidence=result.evidence.map(({bytes,...item})=>({...item,byte_length:bytes.length}));
    process.stdout.write(JSON.stringify({provider,...result,evidence})+'\n');
    if(result.state==='REVIEW_REQUIRED')process.exitCode=2;
  }
}
main().catch(()=>{console.error('PUBLIC_SCAN_FAILED');process.exitCode=2;});
