'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {collect,REQUIRED}=require('../scripts/session-preflight');
test('preflight distinguishes local evidence, drift, missing policy and external unknowns',t=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'magos-preflight-'));
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',args,{cwd,stdio:'pipe',encoding:'utf8'}).trim();
  git('init','-b','main'); git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  for(const file of REQUIRED){fs.mkdirSync(path.dirname(path.join(cwd,file)),{recursive:true});fs.writeFileSync(path.join(cwd,file),'fixture');}
  git('add','.');git('commit','-m','fixture');
  let report=collect(cwd);
  assert.equal(report.local_checkout,'PASS');assert.equal(Object.keys(report.javascript_capabilities).length,5);assert.ok(REQUIRED.includes('magos/docs/MAGOS-JAVASCRIPT-STANDARD.md'));assert.equal(report.overall,'PARTIAL');assert.equal(report.external.github,'TO_CONFIRM');assert.equal(report.local_main.status,'UNKNOWN');
  git('update-ref','refs/remotes/origin/main','HEAD');
  report=collect(cwd);assert.equal(report.local_main.status,'TO_CONFIRM');assert.equal(report.local_main.ahead,0);assert.equal(report.local_main.behind,0);
  fs.writeFileSync(path.join(cwd,'new.txt'),'dirty');assert.equal(collect(cwd).local_checkout,'PARTIAL');
  fs.unlinkSync(path.join(cwd,'magos/AGENTS.md'));assert.equal(collect(cwd).overall,'BLOCKED');
});
test('non-repository input fails closed',t=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'magos-no-git-'));
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
  assert.throws(()=>collect(cwd));
});

test('external checks distinguish reachability, remote identity and unverified connector access',async()=>{
  const {collectExternal}=require('../scripts/session-preflight');
  const sha='a'.repeat(40), local={sha,local_main:{local_main_sha:sha},overall:'PARTIAL',external:{github:'TO_CONFIRM',wpvibe:'TO_CONFIRM',runtime:'TO_CONFIRM',browser:'TO_CONFIRM',handoff_read:'TO_CONFIRM'}};
  const calls=[];
  const git=(...args)=>args[0]==='remote'?'https://github.com/jacquesmit/myriad-green.git':sha+'\trefs/heads/main';
  const fetch=async(url,options)=>{calls.push([url,options.method,options.redirect]);return {ok:true,status:200,json:async()=>({service:'MAGOS Automation Runtime V1',status:url.endsWith('healthz')?'ok':'ready'})};};
  const report=await collectExternal(local,undefined,{git,fetch,env:{}});
  assert.equal(report.external.github,'PASS');assert.equal(report.remote_main.checkout_matches,true);
  assert.equal(report.external.runtime,'PASS');assert.equal(report.external.wpvibe,'TO_CONFIRM');assert.equal(report.external.runtime_authenticated,'TO_CONFIRM');assert.equal(report.overall,'PARTIAL');
  assert.deepEqual(calls.map(x=>x.slice(1)),[['HEAD','error'],['GET','error'],['GET','error']]);
  const blocked=await collectExternal(local,undefined,{git:()=> 'https://example.invalid/not-approved',fetch:async()=>({ok:false,status:503}),env:{}});
  assert.equal(blocked.external.github,'BLOCKED');assert.equal(blocked.external.runtime,'FAIL');assert.equal(blocked.overall,'BLOCKED');
});

test('optional authenticated build and local browser smoke keep secrets and expected identity separate',async()=>{
  const {collectExternal}=require('../scripts/session-preflight');
  const sha='a'.repeat(40),local={sha,local_main:{local_main_sha:sha},overall:'PARTIAL',external:{github:'TO_CONFIRM',wpvibe:'TO_CONFIRM',runtime:'TO_CONFIRM',browser:'TO_CONFIRM',handoff_read:'TO_CONFIRM'}};
  let authenticated=0,launched=0;
  const git=(...args)=>args[0]==='remote'?'https://github.com/jacquesmit/myriad-green.git':sha+'\trefs/heads/main';
  const env={MAGOS_RUNTIME_TOKEN:'fixture-private-token',MAGOS_EXPECTED_GIT_SHA:sha,MAGOS_QA_PYTHON:'fixture-python',PATH:'fixture-path'};
  const fetch=async(url,options)=>{
    if(url.endsWith('/v1/runtime/build')){authenticated++;assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.headers.authorization,'Bearer fixture-private-token');return {ok:true,status:200,json:async()=>({schema_version:'MAGOS_RUNTIME_BUILD_V1',status:'GIT_CHECKOUT_AND_DEPLOY_DECLARATION_MATCH',commit_sha:sha,checkout_sha_at_process_start:sha,tracked_worktree_clean_at_start:true})};}
    assert.equal(options.headers,undefined);
    return {ok:true,status:200,json:async()=>({service:'MAGOS Automation Runtime V1',status:url.endsWith('healthz')?'ok':'ready'})};
  };
  const launchBrowser=(python,childEnv)=>{launched++;assert.equal(python,'fixture-python');assert.deepEqual(childEnv,{PATH:'fixture-path'});};
  const result=await collectExternal(local,undefined,{git,fetch,env,launchBrowser});
  assert.equal(result.external.runtime_authenticated,'PASS');assert.equal(result.external.deployed_identity,'PASS');assert.equal(result.external.browser,'PASS');assert.equal(result.external.wpvibe,'TO_CONFIRM');assert.equal(result.overall,'PARTIAL');assert.equal(authenticated,1);assert.equal(launched,1);assert.doesNotMatch(JSON.stringify(result),/fixture-private-token/);
  const mismatch=await collectExternal(local,undefined,{git,fetch,env:{...env,MAGOS_EXPECTED_GIT_SHA:'b'.repeat(40)},launchBrowser});
  assert.equal(mismatch.external.deployed_identity,'FAIL');assert.equal(mismatch.overall,'BLOCKED');
});

test('modern native APIs are detected without changing required startup gates',()=>{
  const {javascriptCapabilities}=require('../scripts/session-preflight');
  assert.deepEqual(Object.values(javascriptCapabilities({})),Array(5).fill('UNAVAILABLE'));
  const f=()=>{};
  const runtime={Temporal:{Now:{instant:f},PlainDate:{from:f},ZonedDateTime:{from:f}},Iterator:{from:f,prototype:{map:f,filter:f,take:f,reduce:f}},Set:{prototype:{union:f,intersection:f,difference:f}},Promise:{try:f},RegExp:{escape:f}};
  assert.deepEqual(Object.values(javascriptCapabilities(runtime)),Array(5).fill('AVAILABLE'));
  delete runtime.Set.prototype.intersection;
  assert.equal(javascriptCapabilities(runtime).set_math,'UNAVAILABLE');
  assert.equal(javascriptCapabilities(runtime).promise_try,'AVAILABLE');
});
