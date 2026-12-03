'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../scripts/operator-ui-browser-fixture.js'),'utf8');
const workflow=fs.readFileSync(path.resolve(__dirname,'../../.github/workflows/magos-ui-browser-acceptance.yml'),'utf8');
test('real PR129 operator HTML/CSS/JS—not synthetic showcase assets—are served by visual fixture',()=>{
 assert.match(source,/require\('\.\.\/runtime\/operator-page'\)/);
 assert.match(source,/fs\.readFileSync\(path\.join\(root,'operator\.css'\)\)/);
 assert.match(source,/fs\.readFileSync\(path\.join\(root,'operator\.js'\)\)/);
 assert.doesNotMatch(source,/showcase\.html|workspace\.html/);
});
test('fixture has all 22 views and 16 metrics, no real sources and no write paths',()=>{
 const list=source.match(/const views=\[([\s\S]*?)\];/);
 assert.ok(list);
 const keys=[...list[1].matchAll(/'([a-z_-]+)'/g)].map(x=>x[1]);
 assert.equal(keys.length,22);
 assert.equal(new Set(keys).size,22);
 const counts=source.match(/const counts=\{([\s\S]*?)\};/);
 assert.ok(counts);
 assert.equal([...counts[1].matchAll(/([a-z_]+):\d+/g)].length,16);
 assert.match(source,/FIXTURE_ONLY_ROUTE_UNAVAILABLE/);
 assert.match(source,/SYNTHETIC CI PREVIEW/);
 assert.match(source,/127\.0\.0\.1/);
 assert.doesNotMatch(source,/MAGOS_RUNTIME_TOKEN|MAGOS_OPERATOR_READ_TOKEN|Google_Calendar|SpreadsheetApp/);
});
test('browser workflow captures responsive scenarios without deployment or production tokens',()=>{
 assert.match(workflow,/headless=new/);
 assert.match(workflow,/data-preview-ready/);
 for(const viewport of ['1440,900','768,1024','390,844','320,700'])
  assert.ok(workflow.includes(viewport),viewport);
 assert.match(workflow,/desktop-quote-detail-light/);
 assert.match(workflow,/mobile-small-job-detail/);
 assert.match(workflow,/upload-artifact/);
 assert.doesNotMatch(workflow,/MAGOS_APPROVE_LIVE_DEPLOY|hostafrica-release\.sh deploy|production\.myriadgreen/);
});
