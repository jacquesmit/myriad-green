'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {normalizeArticle,normalizeMunicipalCandidate}=require('./water-alert-notice-normalizer');
const provider='CITY_OF_TSHWANE',url='https://www.tshwane.gov.za/?p=123',now=new Date('2026-12-01T12:00:00Z');
const html='<article><h1>Water interruption</h1><p>Water interruption in Exampleville on 1 December 2026.</p></article>';
const input={provider,url,sourceEventId:'123',html,now};
test('exact current official extract converts into a structured candidate',()=>{const n=normalizeArticle(input);assert.equal(n.source_event_id,'123');assert.equal(n.effective_date,'2026-12-01');assert.deepEqual(n.affected_areas,['Exampleville']);assert.equal(n.alert_type,'WATER_INTERRUPTION');});
test('historical, future, conflicting or multiple paragraphs stay review-only',()=>{for(const h of [html.replace('1 December','30 November'),html.replace('1 December','2 December'),html.replace('</article>','<p>Supply restored.</p></article>'),html.replace('Exampleville','Exampleville and surrounding areas'),html.replace('Water interruption in','Possible water interruption in')])assert.equal(normalizeArticle({...input,html:h}),null);});
test('retrieval uses official source and preserves event identity',async()=>{const n=await normalizeMunicipalCandidate({provider,url},{now,request:async()=>new Response(html,{headers:{'content-type':'text/html'}})});assert.equal(n.source_url,url);assert.equal(n.source_event_id,'123');assert.equal(await normalizeMunicipalCandidate({provider,url:'https://example.com/notice'},{now,request:async()=>{throw Error('must not fetch');}}),null);});
