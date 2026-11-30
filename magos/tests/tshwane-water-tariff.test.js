'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {calculateWaterTariff:calc}=require('../content/tshwane-water-tariff');
test('matches all three municipal infographic examples',()=>{
 for(const [usage,a,b] of [[12,31173,33330],[30,111255,146442],[60,286647,448524]]) {
 const result=calc(usage);assert.equal(result.level1Cents,a);assert.equal(result.level2Cents,b);assert.equal(result.annualizedDifferenceCents,12*(b-a));
 }
});
test('free tier, optional network charge and fractional usage',()=>{
 assert.equal(calc(9).level2Cents,20370);
 assert.equal(calc(0,false).level1Cents,0);
 assert.equal(calc(9.5,false).level2Cents,2160);
});
test('rejects unsupported inputs rather than extrapolating tariffs',()=>{
 for(const x of [-1,61,NaN,Infinity,'30',null]) assert.throws(()=>calc(x),RangeError);
 assert.throws(()=>calc(30,'yes'),RangeError);
});
