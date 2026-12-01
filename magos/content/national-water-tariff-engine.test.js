'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {calculateWaterBill:calc}=require('./national-water-tariff-engine');
// Synthetic rates only; not municipal tariff data.
const d={municipality:'FIXTURE',category:'RESIDENTIAL',verified:true,source_url:'https://example.org/fixture',effective_from:'2026-07-01',effective_to:'2027-06-30',method:'INCREMENTAL',vat_basis:'INCLUSIVE',fixed_cents:1000,bands:[{up_to_litres:6000,rate_cents_per_kl:0},{up_to_litres:10000,rate_cents_per_kl:2000},{up_to_litres:null,rate_cents_per_kl:3000}]};
const input={municipality:'FIXTURE',category:'RESIDENTIAL',date:'2026-12-01',litres:10000};
test('exact band boundary',()=>assert.equal(calc(input,[d]).total_cents,9000));
test('next band',()=>assert.equal(calc({...input,litres:11000},[d]).total_cents,12000));
test('zero consumption fixed charge',()=>assert.equal(calc({...input,litres:0},[d]).total_cents,1000));
test('unverified and expired tariffs rejected',()=>{assert.equal(calc(input,[{...d,verified:false}]).state,'TARIFF_UNAVAILABLE');assert.equal(calc({...input,date:'2027-07-01'},[d]).state,'TARIFF_UNAVAILABLE');});
test('no substitution for another municipality',()=>assert.equal(calc({...input,municipality:'OTHER'},[d]).state,'TARIFF_UNAVAILABLE'));
test('overlapping datasets rejected',()=>assert.equal(calc(input,[d,d]).state,'TARIFF_UNAVAILABLE'));
test('unsupported VAT basis rejected',()=>assert.equal(calc(input,[{...d,vat_basis:'EXCLUSIVE'}]).state,'UNSUPPORTED_TARIFF'));
test('invalid calendar date rejected',()=>assert.throws(()=>calc({...input,date:'2026-02-30'},[d])));
