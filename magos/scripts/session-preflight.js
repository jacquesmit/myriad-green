'use strict';
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const path = require('node:path');
const REQUIRED = ['AGENTS.md','magos/AGENTS.md','magos/docs/MAGOS-CURRENT.md','magos/docs/MAGOS-STATUS.md','magos/docs/MAGOS-UI-DESIGN-STANDARD.md','magos/docs/MAGOS-JAVASCRIPT-STANDARD.md','docs/design/DESIGN_REFERENCE_LIBRARY.md'];
// Presence detection only; this does not certify target runtime support.
function javascriptCapabilities(runtime = globalThis) {
  const fn = value => typeof value === 'function';
  const available = {
    temporal: fn(runtime.Temporal?.Now?.instant) && fn(runtime.Temporal?.PlainDate?.from) && fn(runtime.Temporal?.ZonedDateTime?.from),
    iterator_helpers: fn(runtime.Iterator?.from) && ['map','filter','take','reduce'].every(name => fn(runtime.Iterator?.prototype?.[name])),
    set_math: ['union','intersection','difference'].every(name => fn(runtime.Set?.prototype?.[name])),
    promise_try: fn(runtime.Promise?.try),
    regexp_escape: fn(runtime.RegExp?.escape)
  };
  return Object.fromEntries(Object.entries(available).map(([name, supported]) => [name, supported ? 'AVAILABLE' : 'UNAVAILABLE']));
}
function collect(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8',timeout:10000,stdio:['ignore','pipe','pipe']}).trim();
  const root = git('rev-parse','--show-toplevel');
  const sha = git('rev-parse','HEAD');
  const branch = git('rev-parse','--abbrev-ref','HEAD');
  const missing = REQUIRED.filter(file => !fs.existsSync(path.join(root,file)));
  const handoff_fingerprints = Object.fromEntries(REQUIRED.filter(file=>!missing.includes(file)).map(file=>[file,createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
  const clean = git('status','--porcelain=v1','--untracked-files=normal') === '';
  let tracking = {status:'UNKNOWN', reason:'No local origin/main reference'};
  try {
    const ref = git('rev-parse','--verify','refs/remotes/origin/main');
    const [ahead,behind] = git('rev-list','--left-right','--count',sha+'...'+ref).split(/\s+/).map(Number);
    tracking = {status:'TO_CONFIRM',local_main_sha:ref,ahead,behind,reason:'Local tracking ref only; freshness requires a separately verified fetch.'};
  } catch {}
  const nodeSupported = Number(process.versions.node.split('.')[0]) >= 18;
  return {schema:'MAGOS_SESSION_PREFLIGHT_V1',sha,branch,clean,node:process.versions.node,javascript_capabilities:javascriptCapabilities(),required_docs:{status:missing.length?'BLOCKED':'PASS',missing,fingerprints:handoff_fingerprints},local_main:tracking,local_checkout:missing.length||!nodeSupported?'BLOCKED':clean?'PASS':'PARTIAL',overall:missing.length||!nodeSupported?'BLOCKED':'PARTIAL',external:{github:'TO_CONFIRM',wpvibe:'TO_CONFIRM',runtime:'TO_CONFIRM',browser:'TO_CONFIRM',handoff_read:'TO_CONFIRM'},note:'Local read-only check only. No remote freshness, live access, handoff interpretation or release acceptance asserted.'};
}
const APPROVED_ORIGINS = new Set(['https://github.com/jacquesmit/myriad-green.git','https://github.com/jacquesmit/myriad-green','git@github.com:jacquesmit/myriad-green.git','ssh://git@github.com/jacquesmit/myriad-green.git']);
async function collectExternal(local, cwd = process.cwd(), deps = {}) {
  const git = deps.git || ((...args) => execFileSync('git',args,{cwd,encoding:'utf8',timeout:15000,stdio:['ignore','pipe','pipe'],env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never',GIT_SSH_COMMAND:'ssh -o BatchMode=yes'}}).trim());
  const request = deps.fetch || globalThis.fetch;
  const env = deps.env || process.env;
  const result = {...local,external:{...local.external},checked_at:new Date().toISOString()};
  try {
    if (!APPROVED_ORIGINS.has(git('remote','get-url','origin'))) throw Error('unexpected remote');
    const output = git('ls-remote','--exit-code','origin','refs/heads/main');
    const match = /^([a-f0-9]{40})\s+refs\/heads\/main$/.exec(output);
    if (!match) throw Error('unexpected ref');
    result.external.github='PASS';
    result.remote_main={sha:match[1],checkout_matches:local.sha===match[1],tracking_matches:local.local_main.local_main_sha===match[1]};
  } catch { result.external.github='BLOCKED'; }
  async function check(url, method, expected) {
    try {
      const response=await request(url,{method,redirect:'error',signal:AbortSignal.timeout(12000)});
      if (!response.ok) return {status:'FAIL',http:response.status};
      if (expected) {
        const body=await response.json();
        if (body.service!=='MAGOS Automation Runtime V1'||body.status!==expected) return {status:'FAIL',http:response.status};
      }
      return {status:'PASS',http:response.status};
    } catch { return {status:'BLOCKED'}; }
  }
  const [site,health,ready]=await Promise.all([
    check('https://myriadgreen.co.za/','HEAD'),
    check('https://runtime.myriadgreen.co.za/healthz','GET','ok'),
    check('https://runtime.myriadgreen.co.za/readyz','GET','ready')
  ]);
  result.public_checks={site,health,ready};
  result.external.website=site.status;
  result.external.runtime=health.status==='PASS'&&ready.status==='PASS'?'PASS':health.status==='FAIL'||ready.status==='FAIL'?'FAIL':'BLOCKED';
  // A public health response is not deployed identity, authenticated runtime or connector access.
  result.external.runtime_authenticated='TO_CONFIRM';
  result.external.deployed_identity='TO_CONFIRM';
  // Optional, already-authorized private environment. Never load a secret file automatically,
  // accept another runtime origin, follow redirects or print a response body or credential.
  if (env.MAGOS_RUNTIME_TOKEN) {
    try {
      const response=await request('https://runtime.myriadgreen.co.za/v1/runtime/build',{
        method:'GET',redirect:'error',signal:AbortSignal.timeout(12000),
        headers:{authorization:'Bearer '+env.MAGOS_RUNTIME_TOKEN}
      });
      result.authenticated_build={http:response.status};
      if(!response.ok) {
        result.external.runtime_authenticated=response.status===401||response.status===403?'FAIL':'BLOCKED';
      } else {
        const body=await response.json();
        if(body.schema_version==='MAGOS_RUNTIME_BUILD_V1'&&body.status==='GIT_CHECKOUT_AND_DEPLOY_DECLARATION_MATCH'&&
           /^[a-f0-9]{40}$/.test(body.commit_sha)&&body.commit_sha===body.checkout_sha_at_process_start&&body.tracked_worktree_clean_at_start===true) {
          result.external.runtime_authenticated='PASS';
          result.authenticated_build.commit_sha=body.commit_sha;
          const expected=env.MAGOS_EXPECTED_GIT_SHA;
          if (/^[a-f0-9]{40}$/.test(expected||'')) {
            result.authenticated_build.expected_sha=expected;
            result.external.deployed_identity=body.commit_sha===expected?'PASS':'FAIL';
          }
        } else result.external.runtime_authenticated='FAIL';
      }
    } catch {result.external.runtime_authenticated='BLOCKED';}
  }
  // Local browser smoke, no website interaction and no secrets in the child environment.
  if (env.MAGOS_QA_PYTHON) {
    try {
      const browserEnv=Object.fromEntries(Object.entries(env).filter(([k])=>/^(PATH|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|SYSTEMROOT|WINDIR|TEMP|TMP|TMPDIR|PLAYWRIGHT_BROWSERS_PATH|VIRTUAL_ENV|PATHEXT|COMSPEC|LANG|LC_ALL)$/i.test(k)));
      const launch=deps.launchBrowser||((python,childEnv)=>execFileSync(python,['-c',[
        'from playwright.sync_api import sync_playwright',
        'with sync_playwright() as p:',
        '    browser=p.chromium.launch(headless=True)',
        '    page=browser.new_page()',
        '    page.set_content("<h1>MAGOS QA</h1>")',
        '    assert page.locator("h1").inner_text()=="MAGOS QA"',
        '    browser.close()'
      ].join('\n')],{env:childEnv,timeout:30000,stdio:['ignore','pipe','pipe']}));
      launch(env.MAGOS_QA_PYTHON,browserEnv);
      result.external.browser='PASS';
    } catch {result.external.browser='BLOCKED';}
  }
  result.note='External mode: read-only Git ref, public HTTPS, optional configured authenticated build attestation and optional local browser smoke. Policy fingerprints record exact bytes, not human interpretation. WPVibe and handoff reconciliation require independent authorized connector/agent evidence. No business records, secrets, ref writes or release authorization.';
  result.overall=local.overall==='BLOCKED'||Object.values(result.external).some(s=>s==='BLOCKED'||s==='FAIL')?'BLOCKED':'PARTIAL';
  return result;
}
if (require.main === module) {
  (async()=>{try { const local=collect(); const report=process.argv.includes('--external')?await collectExternal(local):local; console.log(JSON.stringify(report,null,2)); if(report.overall==='BLOCKED')process.exitCode=1; }
  catch { console.error('BLOCKED: Git checkout or startup probe unavailable.'); process.exitCode=1; }})();
}
module.exports={collect,collectExternal,REQUIRED,javascriptCapabilities};
