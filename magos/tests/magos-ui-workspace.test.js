'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {fixtures,select}=require('../runtime/ui/workspace.js');
test('workspace combines view, search and state filters without mutating fixtures',()=>{
 assert.equal(select(fixtures).total,8);
 assert.deepEqual(select(fixtures,{view:'Finance',state:'BLOCKED',query:'allocation'}).rows.map(r=>r[0]),['FIN-01']);
 assert.equal(select(fixtures,{view:'CRM',state:'BLOCKED'}).total,0);
 assert.equal(fixtures.length,8);
});
test('pagination clamps and empty results are explicit',()=>{
 assert.equal(select(fixtures).hasNext,true);
 assert.equal(select(fixtures,{page:99}).page,1);
 assert.equal(select(fixtures,{page:-1}).page,0);
 assert.deepEqual(select(fixtures,{query:'not found',page:5}),{rows:[],total:0,page:0,hasNext:false});
});
test('prototype is local and synthetic with accessible navigation and native dialog',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../runtime/ui/workspace.html'),'utf8');
 const css=fs.readFileSync(path.join(__dirname,'../runtime/ui/workspace.css'),'utf8');
 assert.match(html,/Illustrative fixtures only/);assert.match(html,/aria-controls="nav"/);assert.match(html,/<dialog/);
 assert.doesNotMatch(html,/https?:|<form|<iframe/);
 assert.match(css,/max-width:700px/);assert.match(css,/\.mg-ui/);
});
