'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../runtime/ui',name),'utf8');
test('showcase uses local assets and scoped components',()=>{
 const html=read('showcase.html'),css=read('magos-ui.css');
 assert.match(html,/class="mg-ui"/);assert.match(html,/Illustrative fixtures only/);
 assert.doesNotMatch(html,/https?:|<form|<iframe/);
 assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);
 assert.match(css,/\.mg-ui\[data-theme="light"\]/);
 assert.doesNotMatch(css,/@import|url\(/);
});
test('demo controls operate on fixtures only',()=>{
 const nodes=Object.fromEntries(['theme','demo-action','feedback','search','count'].map(id=>[id,{events:{},addEventListener(name,fn){this.events[name]=fn},setAttribute(name,value){this[name]=value}}]));
 const rows=[{textContent:'Example A TO_CONFIRM'},{textContent:'Example B BLOCKED'}];
 const body={dataset:{}};
 vm.runInNewContext(read('showcase.js'),{document:{body,getElementById:id=>nodes[id],querySelectorAll:()=>rows}});
 nodes.theme.events.click();assert.equal(body.dataset.theme,'light');assert.equal(nodes.theme['aria-pressed'],'true');
 nodes.theme.events.click();assert.equal(body.dataset.theme,'dark');
 nodes.search.events.input({target:{value:'blocked'}});assert.equal(rows[0].hidden,true);assert.equal(rows[1].hidden,false);assert.equal(nodes.count.textContent,'1 sample records');
 nodes.search.events.input({target:{value:''}});assert.equal(nodes.count.textContent,'2 sample records');
 nodes['demo-action'].events.click();assert.match(nodes.feedback.textContent,/No business action taken/);
});
