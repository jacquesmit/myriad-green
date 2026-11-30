'use strict';
// Provisional transcription of owner-supplied City of Tshwane infographic, 2026-11-30.
// Water Scale C only; independent tariff schedule and effective date verification required before publication.
const bands = Object.freeze([[9,18,3601,4320],[18,30,4873,7266],[30,42,5613,8972],[42,60,6002,10801]].map(Object.freeze));
function calculateWaterTariff(usage, includeNetwork = true) {
  if (typeof usage !== 'number' || !Number.isFinite(usage) || usage < 0 || usage > 60 || typeof includeNetwork !== 'boolean') throw new RangeError('Expected 0–60 kL and boolean network option');
  const total = index => Math.round(bands.reduce((sum,b) => sum + Math.max(0,Math.min(usage,b[1])-b[0])*b[index],includeNetwork?20370:0));
  const level1Cents=total(2),level2Cents=total(3);
  return {level1Cents,level2Cents,additionalMonthlyCents:level2Cents-level1Cents,annualizedDifferenceCents:12*(level2Cents-level1Cents)};
}
module.exports={calculateWaterTariff};
