'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {makeOfficialXIntake}=require('../content/water-alert-official-x');

const options={provider:'CITY_OF_TSHWANE',account:'citytshwane'};
const post={id:'12345',author_id:'42',text:'Mixed water supply recovery',
  created_at:'2026-12-06T08:30:00Z',attachments:{media_keys:['one','two']}};
const users=[{id:'42',username:'CityTshwane'}];
const media=['one','two'].map(media_key=>({media_key,type:'photo',
  url:'https://pbs.twimg.com/media/'+media_key+'.jpg'}));

test('discovers exact registered posts and retrieves both notice images with digests, without authorizing publication',async()=>{
  const calls=[];
  const request=async (url,opts)=>{
    calls.push([new URL(url),opts]);
    return calls.length===1?Response.json({data:[post],includes:{users,media}}):
      new Response(Buffer.from([255,216,calls.length,255,217]),{headers:{'content-type':'image/jpeg'}});
  };
  const result=await makeOfficialXIntake({request,token:'test'})(options);
  assert.equal(result.state,'SOURCE_RETRIEVED');
  assert.equal(result.evidence[0].source_url,'https://x.com/CityTshwane/status/12345');
  assert.equal(result.evidence[0].source_event_id,'12345');
  assert.equal(result.evidence[0].requires_ocr,true);
  assert.equal(result.evidence[0].publication_eligible,false);
  assert.equal(result.evidence[0].attachments.length,2);
  assert.notEqual(...result.evidence[0].attachments.map(r=>r.sha256));
  assert.equal(calls[0][0].hostname,'api.x.com');
  assert.match(calls[0][0].searchParams.get('query'),/^from:CityTshwane /);
  for(const [url,opts] of calls.slice(1)){
    assert.equal(url.hostname,'pbs.twimg.com');
    assert.equal(opts.headers.Authorization,undefined);
    assert.equal(opts.redirect,'error');
  }
});

test('no registered credential or unknown account fails without any network request',async()=>{
  const request=()=>assert.fail('unexpected network request');
  const run=makeOfficialXIntake({request,token:''});
  assert.equal((await run(options)).reason_code,'X_API_NOT_CONFIGURED');
  assert.equal((await run({...options,account:'CityTshwaneNews'})).reason_code,'X_ACCOUNT_NOT_REGISTERED');
});

test('direct post lookup fails closed with untrusted author or missing second page',async()=>{
  for(const [body,code] of [
    [{data:post,includes:{users:[{id:'42',username:'CityTshwaneNews'}],media}},'X_POST_PROVENANCE_UNVERIFIED'],
    [{data:post,includes:{users,media:media.slice(0,1)}},'X_ATTACHMENTS_INCOMPLETE']
  ]){
    const request=async url=>{
      const u=new URL(url);
      if(u.hostname==='api.x.com'){
        assert.equal(u.pathname,'/2/tweets/12345');
        return Response.json(body);
      }
      return new Response(Buffer.from([255,216,255,217]),{headers:{'content-type':'image/jpeg'}});
    };
    const result=await makeOfficialXIntake({request,token:'test'})({...options,postId:'12345'});
    assert.equal(result.state,'REVIEW_REQUIRED');
    assert.equal(result.rejected[0].reason_code,code);
    assert.equal(result.evidence.length,0);
  }
});

test('distinguishes transient errors, throttling and an actual empty response',async()=>{
  let calls=0;
  const retry=makeOfficialXIntake({token:'test',sleep:async()=>{},request:async()=>
    ++calls===1?new Response(null,{status:503}):Response.json({meta:{result_count:0}})});
  assert.equal((await retry(options)).state,'NO_MATCH');
  assert.equal(calls,2);
  const limited=makeOfficialXIntake({token:'test',request:async()=>
    new Response(null,{status:429})});
  assert.equal((await limited(options)).reason_code,'X_API_RATE_LIMITED');
});

test('an exact replay cannot pass if a declared page is absent or another page is duplicated',async()=>{
  for(const media_keys of [['one'],['one','two']]){
    let downloads=0;
    const request=async url=>{
      if(new URL(url).hostname==='api.x.com')
        return Response.json({data:{...post,attachments:{media_keys}},includes:{users,media}});
      downloads++;
      return new Response(Buffer.from([255,216,255,217]),{headers:{'content-type':'image/jpeg'}});
    };
    const result=await makeOfficialXIntake({request,token:'test'})({
      ...options,postId:post.id,expectedPhotoCount:2
    });
    assert.equal(result.state,'REVIEW_REQUIRED');
    assert.equal(result.evidence.length,0);
    assert.equal(downloads,media_keys.length===1?0:2);
    assert.equal(result.rejected[0].reason_code,
      media_keys.length===1?'X_EXPECTED_PHOTO_COUNT_MISMATCH':'X_ATTACHMENTS_INCOMPLETE');
  }
});
