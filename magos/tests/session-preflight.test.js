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
  assert.equal(report.local_checkout,'PASS');assert.equal(report.overall,'PARTIAL');assert.equal(report.external.github,'TO_CONFIRM');assert.equal(report.local_main.status,'UNKNOWN');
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
