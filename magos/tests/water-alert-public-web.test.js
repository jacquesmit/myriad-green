'use strict';
const {makePublicNoticeScanner,candidateLinks}=require('../content/water-alert-public-web');
const test=require('node:test');
const assert=require('node:assert/strict');
const html=s=>new Response(s,{headers:{'Content-Type':'text/html'}});
const link=(href,label)=>'<article><h3><a href="'+href+'">'+label+'</a></h3></article>';
const notice='<main><article><h1>Water supply recovery</h1><p>Reservoir pressure declined today.</p></article></main>';

test('retrieves a Tshwane notice from public indexes without a key and de-duplicates its evidence',async()=>{
  const seen=[];
  const scan=makePublicNoticeScanner({sleep:async()=>{},request:async (url,options)=>{
    seen.push(url);
    assert.equal(options.redirect,'manual');
    assert.equal(options.headers.Authorization,undefined);
    const u=new URL(url);
    return u.searchParams.has('cat')?html(link('/?p=109210','Water supply recovery across Tshwane')):html(notice);
  }});
  const result=await scan('CITY_OF_TSHWANE');
  assert.equal(result.state,'SOURCE_RETRIEVED');
  assert.equal(result.evidence.length,1);
  assert.equal(result.evidence[0].source_event_id,'WP_109210');
  assert.equal(result.evidence[0].publication_eligible,false);
  assert.equal(result.evidence[0].evidence_sha256.length,64);
  assert.equal(new Set(seen.map(u=>new URL(u).hostname)).size,1);
});

test('recognizes Johannesburg and Rand Water public PDFs and rejects discovery mirrors',()=>{
  const rand='https://www.randwater.co.za/mediastatements.php';
  assert.deepEqual(candidateLinks(link('/media/media_statements/Water%20Supply.pdf','PDF'),rand,'RAND_WATER')
    .map(r=>r.kind),['PDF']);
  const jhb='https://www.johannesburgwater.co.za/daily-water-notices/';
  const markup=link('/wp-content/uploads/2026/12/Daily-Water-Notice.pdf','Download')+
    link('https://esp.info/wp-content/uploads/2026/12/Daily-Water-Notice.pdf','Water notice from ESP');
  assert.equal(candidateLinks(markup,jhb,'JOHANNESBURG_WATER').length,1);
});

test('unapproved redirects do not get fetched or count as a clean search',async()=>{
  const seen=[];
  const scan=makePublicNoticeScanner({request:async url=>{
    seen.push(url);
    return new Response(null,{status:302,headers:{Location:'https://esp.info/outages/water'}});
  }});
  const result=await scan('RAND_WATER');
  assert.equal(result.state,'REVIEW_REQUIRED');
  assert.equal(result.issues[0].reason_code,'SOURCE_REDIRECT_NOT_APPROVED');
  assert.equal(seen.length,1);
});

test('empty or unrecognized index requires review rather than declaring no outages',async()=>{
  const scan=makePublicNoticeScanner({request:async()=>html('<main>Blank</main>')});
  assert.equal((await scan('RAND_WATER')).state,'REVIEW_REQUIRED');
  assert.equal((await scan('ESP')).reason_code,'PUBLIC_INDEX_NOT_CONFIGURED');
});

test('retrieves all pages of the official Johannesburg image gallery, but withholds partial sets',async()=>{
  const asset='/wp-content/uploads/2026/12/WhatsApp-Image-2026-12-03-at-';
  for(const missing of [false,true]){
    const scan=makePublicNoticeScanner({sleep:async()=>{},request:async url=>{
      if(url.endsWith('/daily-water-notices/'))return html('<img src="'+asset+'08.57.48-1024x1024.jpeg">'+
        '<a href="'+asset+'08.57.48.jpeg">original</a><img src="'+asset+'08.57.49.jpeg">');
      if(missing&&url.endsWith('08.57.49.jpeg'))return new Response(null,{status:503});
      return new Response(Buffer.from([255,216,255,217]),{headers:{'content-type':'image/jpeg'}});
    }});
    const result=await scan('JOHANNESBURG_WATER');
    assert.equal(result.state,missing?'REVIEW_REQUIRED':'SOURCE_RETRIEVED');
    assert.equal(result.evidence.length,missing?0:1);
    if(!missing){
      assert.equal(result.evidence[0].attachments.length,2);
      assert.equal(result.evidence[0].requires_ocr,true);
      assert.equal(result.evidence[0].publication_eligible,false);
    }
  }
});

test('OCR never emits an incomplete batch or makes it eligible to publish',()=>{
  const {extractImageSet}=require('../content/water-alert-image-text');
  const attachments=[1,2].map(i=>({url:'https://www.johannesburgwater.co.za/'+i+'.jpeg',
    sha256:String(i),bytes:Buffer.from([255,216,255,i])}));
  const readable={text:'This is a readable notice text for the water outage scanner.',word_count:12,mean_word_confidence:88};
  let result=extractImageSet({attachments},{extract:bytes=>bytes[3]===1?readable:{...readable,mean_word_confidence:50}});
  assert.equal(result.state,'REVIEW_REQUIRED');
  assert.equal(result.pages.length,0);
  result=extractImageSet({attachments},{extract:()=>readable});
  assert.equal(result.state,'TEXT_EXTRACTED');
  assert.equal(result.publication_eligible,false);
  assert.equal(result.pages.length,2);
});
