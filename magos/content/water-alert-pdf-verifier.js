'use strict';
const {normalizeNotice,verifyOfficialSource}=require('./water-alert-publisher');
const {approvedUrl}=require('./water-alert-source-verifier');
const {classifyVerifiedExtract}=require('./water-alert-semantic-classifier');
const norm=v=>String(v??'').normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
const fail=reason_code=>({verified:false,reason_code});
// Evidence must come from the governed intake in the same execution, never caller JSON.
function verifyPdfExtract(input,evidence){
 const n=normalizeNotice(input);
 if(!verifyOfficialSource(n).verified||n.source_channel!=='OFFICIAL_WEB')return fail('SOURCE_IDENTITY_UNVERIFIED');
 const u=approvedUrl(n.source_url,n.provider);
 if(!u||!u.pathname.toLowerCase().endsWith('.pdf')||evidence?.provider!==n.provider||evidence.source_url!==u.href||evidence.state!=='EXTRACTED_REVIEW_REQUIRED'||!evidence.drive_file_id||!evidence.document_state_id||!/^[a-f0-9]{64}$/.test(evidence.sha256||''))return fail('PDF_EVIDENCE_UNVERIFIED');
 if(n.tanker_points.length||n.restrictions.length||n.faq.length||n.valid_until)return fail('STRUCTURED_CLAIMS_REVIEW_REQUIRED');
 if(!n.title||!n.summary||!n.affected_areas.length||!/^\d{4}-\d{2}-\d{2}$/.test(n.effective_date))return fail('SOURCE_CLAIMS_INCOMPLETE');
 const date=new Date(n.effective_date+'T00:00:00Z');
 if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==n.effective_date)return fail('SOURCE_DATE_INVALID');
 const lines=String(evidence.text||'').split(/\r?\n/).map(norm).filter(Boolean);
 const heading=norm(n.title),summary=norm(n.summary);
 const headings=lines.map((x,i)=>x===heading?i:-1).filter(i=>i>=0);
 // Narrow lane: one exact standalone heading followed by one exact standalone extract.
 if(headings.length!==1||lines[headings[0]+1]!==summary)return fail('PDF_EXTRACT_AMBIGUOUS');
 const formatted=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(date);
 if(![n.effective_date,formatted].some(d=>summary.includes(norm(d))))return fail('SOURCE_EFFECTIVE_DATE_UNVERIFIED');
 if(!n.affected_areas.every(a=>summary.includes(norm(a))))return fail('SOURCE_AREAS_UNVERIFIED');
 const classification=classifyVerifiedExtract(n);
 if(!classification.verified)return classification;
 // Remain review-only until representative real PDFs validate layout and full-document context.
 return {...classification,verified:false,reason_code:'PDF_LIVE_ACCEPTANCE_REQUIRED',exact_extract_verified:true,source_sha256:evidence.sha256,source_url:u.href,drive_file_id:evidence.drive_file_id,document_state_id:evidence.document_state_id};
}
module.exports={verifyPdfExtract};
