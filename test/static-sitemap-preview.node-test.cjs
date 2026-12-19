'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {allowed,preview}=require('../scripts/preview-static-sitemap');
test('static preview excludes private, archived, template and checkout files',()=>{
 for(const name of ['.history/contact.html','backups/foo.html','magos/index.html','checkout.html','thank-you.html','blog/post-template.html/a.html','shop/.hidden/a.html','shop/draft-item.html'])assert.equal(allowed(name),false,name);
 for(const name of ['index.html','shop/a.html','blog/index.html'])assert.equal(allowed(name),true,name);
});
test('isolated preview never edits repository files or publishes an indexable origin',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'static-preview-test-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const repo=path.join(root,'repo'), out=path.join(root,'artifact');
 fs.mkdirSync(path.join(repo,'scripts'),{recursive:true});
 fs.copyFileSync(path.join(__dirname,'../scripts/generate-sitemap.js'),path.join(repo,'scripts/generate-sitemap.js'));
 fs.writeFileSync(path.join(repo,'index.html'),'<html>test</html>');
 fs.writeFileSync(path.join(repo,'sitemap.xml'),'sentinel');
 fs.mkdirSync(path.join(repo,'magos'));
 fs.writeFileSync(path.join(repo,'magos/index.html'),'<html>private</html>');
 execFileSync('git',['init','-q',repo]);execFileSync('git',['-C',repo,'add','.']);
 assert.throws(()=>preview(path.join(repo,'candidate'),repo),/outside/);
 assert.ok(preview(out,repo)>0);
 const xml=fs.readFileSync(path.join(out,'sitemap-preview.xml'),'utf8');
 assert.match(xml,/https:\/\/static-preview\.invalid\//);
 assert.doesNotMatch(xml,/magos|lastmod|localhost/);
 assert.equal(fs.readFileSync(path.join(out,'robots-preview.txt'),'utf8'),'User-agent: *\nDisallow: /\n');
 assert.equal(fs.readFileSync(path.join(repo,'sitemap.xml'),'utf8'),'sentinel');
 assert.throws(()=>preview(out,repo),/new directory/);
});

// Temporary branch-only negative control. MUST NOT MERGE.
test('intentional protection negative control',()=>assert.fail('deliberate branch protection test'));
