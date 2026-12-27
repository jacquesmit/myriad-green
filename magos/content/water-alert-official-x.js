'use strict';

const {createHash}=require('node:crypto');
const rules=require('../rules/water-alert-publisher.v1.json');

const MAX_PHOTO_BYTES=8*1024*1024;
const MAX_JSON_BYTES=1024*1024;
const digits=value=>typeof value==='string' && /^[0-9]{1,25}$/.test(value);
const digest=value=>createHash('sha256').update(value).digest('hex');

function failure(code){return {state:'REVIEW_REQUIRED',reason_code:code};}

async function readBounded(response,maxBytes){
  const size=Number(response.headers.get('content-length'));
  if(size>maxBytes||!response.body)throw new Error('X_RESPONSE_SIZE_INVALID');
  const reader=response.body.getReader();
  const chunks=[];
  let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>maxBytes){
        await reader.cancel();
        throw new Error('X_RESPONSE_SIZE_INVALID');
      }
      chunks.push(Buffer.from(value));
    }
  }finally{reader.releaseLock();}
  if(total===0)throw new Error('X_RESPONSE_SIZE_INVALID');
  return Buffer.concat(chunks,total);
}

function imageUrl(value){
  try{
    const u=new URL(value);
    return u.origin==='https://pbs.twimg.com' && !u.username && !u.password &&
      !u.hash && /^\/media\/[A-Za-z0-9_.-]+$/.test(u.pathname)?u:null;
  }catch{return null;}
}

function makeOfficialXIntake({
  token=process.env.MAGOS_WATER_ALERT_X_BEARER_TOKEN,request=globalThis.fetch,
  now=()=>new Date(),sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
}={}){
  async function read(url,{auth=false,maxBytes,timeout=8000}){
    for(let attempt=0;attempt<2;attempt++){
      let response;
      try{
        response=await request(url.toString(),{redirect:'error',signal:AbortSignal.timeout(timeout),
          headers:auth?{Authorization:'Bearer '+token,Accept:'application/json'}:{Accept:'image/jpeg,image/png,image/webp'}});
      }catch{
        if(attempt===0){await sleep(300);continue;}
        throw new Error('X_SOURCE_UNREACHABLE');
      }
      if(response.ok)return {type:response.headers.get('content-type')?.split(';')[0],bytes:await readBounded(response,maxBytes)};
      await response.body?.cancel();
      if(response.status>=500&&attempt===0){await sleep(300);continue;}
      if([401,402,403].includes(response.status))throw new Error('X_API_ACCESS_UNAVAILABLE');
      if(response.status===429)throw new Error('X_API_RATE_LIMITED');
      throw new Error('X_HTTP_'+response.status);
    }
  }

  return async function acquire({provider,account,postId,expectedPhotoCount}={}){
    const approved=Object.hasOwn(rules.providers,provider)?rules.providers[provider]?.official_social_accounts:[];
    const canonical=typeof account==='string'&&approved.find(value=>value.toLowerCase()===account.toLowerCase());
    if(!canonical)return failure('X_ACCOUNT_NOT_REGISTERED');
    if(postId!==undefined&&!digits(postId))return failure('X_POST_ID_INVALID');
    if(expectedPhotoCount!==undefined&&(!postId||!Number.isInteger(expectedPhotoCount)||
       expectedPhotoCount<0||expectedPhotoCount>4))return failure('X_EXPECTED_PHOTO_COUNT_INVALID');
    if(!token)return failure('X_API_NOT_CONFIGURED');
    const url=new URL(postId?'/2/tweets/'+postId:'/2/tweets/search/recent','https://api.x.com');
    url.searchParams.set('expansions','author_id,attachments.media_keys');
    url.searchParams.set('tweet.fields','created_at,author_id,attachments,referenced_tweets');
    url.searchParams.set('media.fields','type,url');
    url.searchParams.set('user.fields','username');
    if(!postId){
      url.searchParams.set('query','from:'+canonical+' -is:retweet');
      url.searchParams.set('max_results','10');
    }
    try{
      const {bytes}=await read(url,{auth:true,maxBytes:MAX_JSON_BYTES});
      const body=JSON.parse(bytes.toString('utf8'));
      if(body.errors?.length)return failure('X_API_INCOMPLETE_RESPONSE');
      const posts=postId?(body.data?[body.data]:[]):body.data??[];
      if(!Array.isArray(posts)||posts.length>10)return failure('X_API_INCOMPLETE_RESPONSE');
      const evidence=[],rejected=[];
      for(const post of posts){
        const author=body.includes?.users?.find(u=>u.id===post.author_id);
        const why=code=>rejected.push({post_id:digits(post.id)?post.id:null,reason_code:code});
        if(!digits(post.id)||(postId&&postId!==post.id)||author?.username?.toLowerCase()!==canonical.toLowerCase()||
           (post.referenced_tweets??[]).some(ref=>ref.type==='retweeted')||
           !Number.isFinite(Date.parse(post.created_at))||typeof post.text!=='string'){
          why('X_POST_PROVENANCE_UNVERIFIED');continue;
        }
        const keys=post.attachments?.media_keys??[];
        if(!Array.isArray(keys)||keys.length>4||new Set(keys).size!==keys.length){
          why('X_ATTACHMENTS_INCOMPLETE');continue;
        }
        if(expectedPhotoCount!==undefined&&keys.length!==expectedPhotoCount){
          why('X_EXPECTED_PHOTO_COUNT_MISMATCH');continue;
        }
        const photos=[];
        let incomplete=false;
        for(const key of keys){
          const media=body.includes?.media?.find(asset=>asset.media_key===key);
          const original=media?.type==='photo'&&imageUrl(media.url);
          if(!original){incomplete=true;break;}
          try{
            const asset=await read(original,{maxBytes:MAX_PHOTO_BYTES});
            if(!['image/jpeg','image/png','image/webp'].includes(asset.type)){incomplete=true;break;}
            const b=asset.bytes;
            const formatOk = asset.type==='image/jpeg'? b[0]===255&&b[1]===216 :
              asset.type==='image/png'? b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) :
              b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
            if(!formatOk){incomplete=true;break;}
            photos.push({key,url:original.toString(),mime_type:asset.type,sha256:digest(b),bytes:b});
          }catch{incomplete=true;break;}
        }
        if(incomplete||new Set(photos.map(photo=>photo.sha256)).size!==photos.length){why('X_ATTACHMENTS_INCOMPLETE');continue;}
        evidence.push({provider,source_account:canonical,source_channel:'OFFICIAL_SOCIAL',
          source_event_id:post.id,source_url:'https://x.com/'+canonical+'/status/'+post.id,
          source_published_at:post.created_at,retrieved_at:now().toISOString(),text:post.text,
          evidence_sha256:digest(JSON.stringify([post.id,post.text,photos.map(p=>p.sha256)])),
          attachments:photos,requires_ocr:photos.length>0,publication_eligible:false});
      }
      return {state:rejected.length?'REVIEW_REQUIRED':evidence.length?'SOURCE_RETRIEVED':'NO_MATCH',
        reason_code:rejected.length?'X_SOURCE_PARTIAL':null,evidence,rejected,
        more_available:Boolean(body.meta?.next_token)};
    }catch(error){
      return failure(/^X_[A-Z0-9_]+$/.test(error.message)?error.message:'X_EVIDENCE_UNREADABLE');
    }
  };
}

module.exports={makeOfficialXIntake};
