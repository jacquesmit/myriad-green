'use strict';
function calculateWaterBill({municipality,category,litres,date},datasets){
 if(!Number.isSafeInteger(litres)||litres<0||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('INVALID_INPUT');
 const matches=datasets.filter(d=>d.municipality===municipality&&d.category===category&&d.verified===true&&d.source_url?.startsWith('https://')&&d.effective_from<=date&&date<=d.effective_to);
 if(matches.length!==1)return {state:'TARIFF_UNAVAILABLE'};
 const d=matches[0];
 if(d.method!=='INCREMENTAL'||d.vat_basis!=='INCLUSIVE'||!Number.isSafeInteger(d.fixed_cents)||d.fixed_cents<0||!Array.isArray(d.bands)||!d.bands.length)return {state:'UNSUPPORTED_TARIFF'};
 let lower=0,remaining=litres,total=BigInt(d.fixed_cents)*1000n;const breakdown=[];
 for(let i=0;i<d.bands.length;i++){
 const b=d.bands[i];
 if(!Number.isSafeInteger(b.rate_cents_per_kl)||b.rate_cents_per_kl<0||(b.up_to_litres===null?i!==d.bands.length-1:!Number.isSafeInteger(b.up_to_litres)||b.up_to_litres<=lower))return {state:'INVALID_TARIFF'};
 const used=b.up_to_litres===null?remaining:Math.min(remaining,b.up_to_litres-lower);
 total+=BigInt(used)*BigInt(b.rate_cents_per_kl);remaining-=used;
 breakdown.push({litres:used,rate_cents_per_kl:b.rate_cents_per_kl});
 if(b.up_to_litres!==null)lower=b.up_to_litres;
 }
 if(remaining)return {state:'INCOMPLETE_TARIFF'};
 const cents=Number((total+500n)/1000n);
 if(!Number.isSafeInteger(cents))return {state:'INVALID_TOTAL'};
 return {state:'CALCULATED',water_only:true,total_cents:cents,breakdown,source_url:d.source_url,effective_from:d.effective_from,effective_to:d.effective_to};
}
module.exports={calculateWaterBill};
