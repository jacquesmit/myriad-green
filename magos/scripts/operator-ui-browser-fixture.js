'use strict';
// CI-only read-only fixture for visual acceptance of the ACTUAL operator app.
// No production origin, provider credentials, Sheets, customer data or writer.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {operatorPage}=require('../runtime/operator-page');
const root=path.resolve(__dirname,'../runtime');
const views=[
 'overview','system','systems','gates','packages','automations','exceptions',
 'leads','clients','prospects','provenance','conversions','quotes','jobs',
 'dispatch','evidence','variations','finance','labour','procurement','suppliers','registers'
];
const ids={
 leads:'LEAD-FIXTURE-01',clients:'CRM-FIXTURE-01',jobs:'JOB-FIXTURE-01',
 quotes:'Q-FIXTURE-01',finance:'INV-FIXTURE-01',procurement:'PROC-FIXTURE-01'
};
const record=type=>({
 id:ids[type]||type.toUpperCase()+'-FIXTURE-01',
 title:'Synthetic '+type.replaceAll('_',' ')+' record',
 status:type==='quotes'?'ARCHIVED':type==='jobs'?'IN_PROGRESS':'REVIEW_REQUIRED',
 next_action:'Inspect synthetic evidence and next controls; no actual business records',
 details:{
  'Fixture notice':'SYNTHETIC TEST DATA — NOT MYRIAD GREEN RECORDS',
  opportunity_id:'OPP-FIXTURE-01',
  job_id:type==='jobs'?'JOB-FIXTURE-01':'',
  'Source state':'TO_CONFIRM',
  'Owner action':'Independent verification required'
 }
});
const departments=Object.fromEntries(views.filter(k=>k!=='overview').map(k=>[k,{
 state:'PARTIAL',records:k==='registers'?[]:[record(k)],
 source:{url:'https://docs.google.com/spreadsheets/d/fixture-not-a-real-record'}
}]));
const counts={
 open_leads:10,outbound_prospects:5,provenance_review:3,attributed_jobs:2,
 inbound_linked_opportunities:8,attribution_exceptions:4,pending_quotes:26,
 quotes_validity_review:6,variations_review:2,active_jobs:10,job_status_review:3,
 jobs_with_recorded_id:27,contracts_with_balance:9,labour_cost_review:7,
 procurement_review:12,open_exceptions:102
};
const fixture={
 schema_version:'MAGOS_OPERATOR_DASHBOARD/V1',side_effects:false,
 checked_at:'2026-11-29T18:00:00.000Z',departments,
 overview_counts:counts,
 attention:[
 {type:'EXCEPTION',department:'exceptions',id:'EXCEPT-FIXTURE-01',
 next_action:'Review synthetic intake exception — no actual client'},
 {type:'QUOTE_FOLLOWUP',department:'quotes',id:'Q-FIXTURE-01',
 next_action:'Archived fixture quote: inspection only'}
 ],links:[]
};
const bootstrap=`'use strict';
window.addEventListener('load',()=>{
 setTimeout(async()=>{
  const p=new URLSearchParams(location.search);
  const input=document.getElementById('credential');
  input.value='ui-fixture-only';
  document.getElementById('login').requestSubmit();
  let found=false;
  for(let n=0;n<50;n++){
   await new Promise(r=>setTimeout(r,80));
   const badge=document.getElementById('connection');
   if(badge.textContent==='Live data'||badge.textContent==='Partial data'){found=true;break;}
  }
  if(!found){document.body.dataset.previewFailed='login';return;}
  const view=p.get('view')||'overview';
  const target=document.querySelector('[data-department="'+view+'"]');
  if(target)target.click();
  if(p.get('record')==='1'){
   for(let n=0;n<20;n++){
    const first=document.querySelector('#rows button.row-link');
    if(first){first.click();break;}
    await new Promise(r=>setTimeout(r,70));
   }
  }
  if(p.get('theme')==='light')document.getElementById('operator-theme').click();
  document.body.dataset.previewReady='true';
 },120);
});`;
const html=operatorPage().replace('</body>',`<aside id="synthetic-preview-mark" style="position:fixed;z-index:9999;right:12px;bottom:12px;padding:7px 12px;border-radius:9px;background:#b85627;color:white;font:700 12px system-ui;box-shadow:0 4px 24px #0005;pointer-events:none">SYNTHETIC CI PREVIEW · NO CUSTOMER DATA</aside><script defer src="/__preview_bootstrap.js"></script></body>`);
function send(res,status,type,body){res.writeHead(status,{'content-type':type,'cache-control':'no-store','x-robots-tag':'noindex, nofollow'});res.end(body);}
const port=Number(process.env.PREVIEW_PORT||18779);
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:'+port);
 if(url.pathname==='/operator')return send(res,200,'text/html; charset=utf-8',html);
 if(url.pathname==='/operator.css')return send(res,200,'text/css; charset=utf-8',fs.readFileSync(path.join(root,'operator.css')));
 if(url.pathname==='/operator.js')return send(res,200,'application/javascript; charset=utf-8',fs.readFileSync(path.join(root,'operator.js')));
 if(url.pathname==='/__preview_bootstrap.js')return send(res,200,'application/javascript; charset=utf-8',bootstrap);
 if(url.pathname==='/operator/auth/status')return send(res,200,'application/json',JSON.stringify({configured:false,available:false,authenticated:false,expires_at:null}));
 if(url.pathname==='/v1/operator/dashboard'){
  if(req.headers['x-magos-operator-token']!=='ui-fixture-only')return send(res,401,'application/json','{"error":"UNAUTHORIZED"}');
  return send(res,200,'application/json',JSON.stringify(fixture));
 }
 if(url.pathname==='/v1/operator/deployment')return send(res,202,'application/json',JSON.stringify({
  schema_version:'MAGOS_OPERATOR_DEPLOYMENT_V1',side_effects:false,status:'NOT_VERIFIED',commit_sha:null
 }));
 if(url.pathname==='/v1/operator/coverage')return send(res,200,'application/json',JSON.stringify({
  schema_version:'MAGOS_SYSTEM_COVERAGE_V1',side_effects:false,capabilities:[],
  inventory:{systems:{state:'PARTIAL',records:[record('systems')]},
    gates:{state:'PARTIAL',records:[record('gates')]},
    packages:{state:'PARTIAL',records:[record('packages')]},
    automations:{state:'PARTIAL',records:[record('automations')]}},
  delivery:null
 }));
 // All mutation routes deliberately absent; there is no writer behind this server.
 return send(res,404,'application/json','{"error":"FIXTURE_ONLY_ROUTE_UNAVAILABLE"}');
}).listen(port,'127.0.0.1',()=>console.log('MAGOS_UI_FIXTURE_BROWSER_READY port='+port+' views='+views.length+' metrics='+Object.keys(counts).length));
