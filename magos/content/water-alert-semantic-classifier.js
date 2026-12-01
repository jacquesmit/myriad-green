'use strict';
// Only classify explicit, unambiguous headings and matching source extracts.
// Caller must independently verify the exact heading, extract, date and areas first.
function classifyVerifiedExtract({title,summary,alert_type}={}) {
 const heading=String(title||'').toLowerCase();
 const body=String(summary||'').toLowerCase();
 const fail=reason_code=>({verified:false,reason_code});
 if(!heading||!body)return fail('SOURCE_CLAIMS_INCOMPLETE');
 // Restoration, negation and uncertainty must not be interpreted as an active interruption.
 const ambiguous=/\b(?:restor\w*|resum\w*|cancel\w*|postpon\w*|lifted|resolved|no longer|not affected|may|might|could|possible|potential|unconfirmed|previously)\b/i;
 if(ambiguous.test(heading+' '+body))return fail('SOURCE_CLASSIFICATION_AMBIGUOUS');
 const patterns={
 WATER_INTERRUPTION:/\b(?:water (?:supply )?interruptions?|water (?:supply )?shutdown|water outages?)\b/i,
 LOW_PRESSURE:/\b(?:low water pressure|reduced water pressure)\b/i
 };
 const matches=Object.entries(patterns).filter(([,pattern])=>pattern.test(heading)&&pattern.test(body)).map(([type])=>type);
 if(matches.length!==1)return fail('SOURCE_CLASSIFICATION_UNSUPPORTED');
 if(matches[0]!==alert_type)return fail('SOURCE_CLASSIFICATION_MISMATCH');
 return {verified:true,alert_type:matches[0],basis:'EXPLICIT_HEADING_AND_EXACT_EXTRACT'};
}
module.exports={classifyVerifiedExtract};
