'use strict';
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const REQUIRED = ['AGENTS.md','magos/AGENTS.md','magos/docs/MAGOS-CURRENT.md','magos/docs/MAGOS-STATUS.md','magos/docs/MAGOS-UI-DESIGN-STANDARD.md','docs/design/DESIGN_REFERENCE_LIBRARY.md'];
function collect(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8',timeout:10000,stdio:['ignore','pipe','pipe']}).trim();
  const root = git('rev-parse','--show-toplevel');
  const sha = git('rev-parse','HEAD');
  const branch = git('rev-parse','--abbrev-ref','HEAD');
  const missing = REQUIRED.filter(file => !fs.existsSync(path.join(root,file)));
  const clean = git('status','--porcelain=v1','--untracked-files=normal') === '';
  let tracking = {status:'UNKNOWN', reason:'No local origin/main reference'};
  try {
    const ref = git('rev-parse','--verify','refs/remotes/origin/main');
    const [ahead,behind] = git('rev-list','--left-right','--count',sha+'...'+ref).split(/\s+/).map(Number);
    tracking = {status:'TO_CONFIRM',local_main_sha:ref,ahead,behind,reason:'Local tracking ref only; freshness requires a separately verified fetch.'};
  } catch {}
  const nodeSupported = Number(process.versions.node.split('.')[0]) >= 18;
  return {schema:'MAGOS_SESSION_PREFLIGHT_V1',sha,branch,clean,node:process.versions.node,required_docs:{status:missing.length?'BLOCKED':'PASS',missing},local_main:tracking,local_checkout:missing.length||!nodeSupported?'BLOCKED':clean?'PASS':'PARTIAL',overall:missing.length||!nodeSupported?'BLOCKED':'PARTIAL',external:{github:'TO_CONFIRM',wpvibe:'TO_CONFIRM',runtime:'TO_CONFIRM',browser:'TO_CONFIRM',handoff_read:'TO_CONFIRM'},note:'Local read-only check only. No remote freshness, live access, handoff interpretation or release acceptance asserted.'};
}
if (require.main === module) {
  try { const report=collect(); console.log(JSON.stringify(report,null,2)); if(report.overall==='BLOCKED')process.exitCode=1; }
  catch { console.error('BLOCKED: Git checkout unavailable or unreadable.'); process.exitCode=1; }
}
module.exports={collect,REQUIRED};
