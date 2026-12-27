'use strict';
const {makePublicNoticeScanner}=require('../content/water-alert-public-web');
const {extractImageSet}=require('../content/water-alert-image-text');

async function main(){
  const scan=makePublicNoticeScanner();
  const args=process.argv.slice(2);
  const ocr=args.includes('--ocr');
  const requested=args.filter(v=>v!=='--ocr');
  const providers=requested.length?requested:
    ['CITY_OF_TSHWANE','JOHANNESBURG_WATER','RAND_WATER'];
  for(const provider of providers){
    const result=await scan(provider);
    const evidence=result.evidence.map(({bytes,attachments,...item})=>({...item,byte_length:bytes?.length,
      attachments:attachments?.map(({bytes,...attachment})=>({...attachment,byte_length:bytes.length}))}));
    const extraction=ocr?result.evidence.filter(e=>e.requires_ocr).map(e=>{
      const {pages,...status}=extractImageSet(e);
      return {source_event_id:e.source_event_id,...status,pages:pages.map(({text,...page})=>page)};
    }):undefined;
    process.stdout.write(JSON.stringify({provider,...result,evidence,extraction})+'\n');
    if(result.state==='REVIEW_REQUIRED'||extraction?.some(x=>x.state==='REVIEW_REQUIRED'))process.exitCode=2;
  }
}
main().catch(()=>{console.error('PUBLIC_SCAN_FAILED');process.exitCode=2;});
