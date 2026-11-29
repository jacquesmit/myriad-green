'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http');
const {createRuntimeApp}=require('../runtime/app');
test('isolated UI preview serves only synthetic assets without touching business data',async()=>{
 const app=createRuntimeApp({token:'private-test-token',writerFactory:()=>{throw Error('BUSINESS_DATA_ACCESS_FORBIDDEN')}});
 const server=http.createServer(app);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try {
  const base='http://127.0.0.1:'+server.address().port;
  const root=await fetch(base+'/operator/ui-preview',{redirect:'manual'});
  assert.equal(root.status,302);
  assert.equal(root.headers.get('location'),'/operator/ui-preview/workspace.html');
  for(const file of ['workspace.html','showcase.html','magos-ui.css','workspace.css','workspace.js','showcase.js']){
   const response=await fetch(base+'/operator/ui-preview/'+file);
   assert.equal(response.status,200,file);
   assert.match(response.headers.get('content-security-policy'),/connect-src 'none'/);
   assert.equal(response.headers.get('cache-control'),'no-store');
   const body=await response.text();
   assert.doesNotMatch(body,/private-test-token/);
  }
  assert.notEqual((await fetch(base+'/operator/ui-preview/README.md')).status,200);
  assert.equal((await fetch(base+'/operator')).status,200);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
