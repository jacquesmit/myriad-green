'use strict';

const {spawnSync}=require('node:child_process');

function readImage(bytes){
  const result=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm','3','tsv'],{
    input:bytes,encoding:'utf8',timeout:12000,maxBuffer:250000,windowsHide:true
  });
  if(result.error?.code==='ENOENT')throw new Error('OCR_NOT_INSTALLED');
  if(result.error||result.status!==0)throw new Error('OCR_TOOL_FAILED');
  const words=[];
  for(const line of result.stdout.split(/\r?\n/).slice(1)){
    const col=line.split('\t');
    if(col[0]!=='5'||!col[11]?.trim())continue;
    const score=Number(col[10]);
    if(Number.isFinite(score)&&score>=0&&score<=100)words.push({word:col[11],score});
  }
  const mean=words.length?words.reduce((acc,w)=>acc+w.score,0)/words.length:0;
  return {text:words.map(w=>w.word).join(' '),word_count:words.length,mean_word_confidence:Math.round(mean)};
}

function extractImageSet(evidence,{extract=readImage}={}){
  if(!Array.isArray(evidence?.attachments)||!evidence.attachments.length||
     evidence.attachments.length>8)return {state:'REVIEW_REQUIRED',reason_code:'OCR_IMAGE_SET_INVALID',pages:[]};
  const pages=[];
  for(const photo of evidence.attachments){
    if(!Buffer.isBuffer(photo.bytes)||photo.bytes.length<4||photo.bytes.length>3500000)
      return {state:'REVIEW_REQUIRED',reason_code:'OCR_IMAGE_INVALID',pages:[]};
    try{
      const page=extract(photo.bytes);
      if(typeof page.text!=='string'||page.text.length<30||!Number.isFinite(page.word_count)||
         !Number.isFinite(page.mean_word_confidence)||page.word_count<12||page.mean_word_confidence<65)
        return {state:'REVIEW_REQUIRED',reason_code:'OCR_PAGE_UNCLEAR',pages:[]};
      pages.push({source_url:photo.url,attachment_sha256:photo.sha256,...page});
    }catch(error){
      return {state:'REVIEW_REQUIRED',reason_code:error.message==='OCR_NOT_INSTALLED'?'OCR_NOT_INSTALLED':'OCR_TOOL_FAILED',pages:[]};
    }
  }
  return {state:'TEXT_EXTRACTED',pages,publication_eligible:false};
}
module.exports={extractImageSet};
