#!/usr/bin/env node
'use strict';
// Isolated historical static-site preview. Rank Math owns the live sitemap.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const ROOT = path.resolve(__dirname,'..');
const DIRS = new Set(['irrigation','shop','blog','boreholes','landscaping','leak-detection','pumps','rain-water-harvesting','waste-water-systems','water-filtration','water-storage-tanks']);
const ROOT_PAGES = new Set(['index.html','about.html','contact.html','shop.html','blog.html','privacy-policy.html','terms-and-conditions.html','cookie-notice.html']);
function allowed(file) {
  const parts=file.split('/');
  if (parts.length===1) return ROOT_PAGES.has(file);
  return DIRS.has(parts[0]) && /\.html$/i.test(file) && parts.every(p=>p && !p.startsWith('.') && !/(?:^|[-_])(?:backup|draft|template|test|staging|preview|checkout|thank-you)(?:[-_.]|$)/i.test(p));
}
function preview(output,root=ROOT) {
  const out=path.resolve(output);
  const relative=path.relative(root,out);
  if (!relative || (!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative))) throw Error('Preview output must be outside the repository');
  if(fs.existsSync(out))throw Error('Preview output must be a new directory');
  const stage=fs.mkdtempSync(path.join(os.tmpdir(),'myriad-static-sitemap-'));
  try {
    const names=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(allowed);
    for(const file of names) {
      const source=path.join(root,file);
      if(!fs.lstatSync(source).isFile())continue;
      const target=path.join(stage,file);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.copyFileSync(source,target);
    }
    fs.mkdirSync(path.join(stage,'scripts'));
    fs.copyFileSync(path.join(root,'scripts/generate-sitemap.js'),path.join(stage,'scripts/generate-sitemap.js'));
    execFileSync(process.execPath,[path.join(stage,'scripts/generate-sitemap.js')],{env:{...process.env,SITE_BASE_URL:'https://static-preview.invalid'},stdio:'pipe'});
    const xml=fs.readFileSync(path.join(stage,'sitemap.xml'),'utf8');
    const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    if(!locs.length||locs.some(loc=>!loc.startsWith('https://static-preview.invalid/')))throw Error('Unexpected candidate sitemap origin');
    fs.mkdirSync(out,{recursive:true});
    // Do not retain the legacy generator's synthetic lastmod timestamps or permissive robots file.
    fs.writeFileSync(path.join(out,'sitemap-preview.xml'),xml.replace(/\s*<lastmod>[^<]*<\/lastmod>/g,''));
    fs.writeFileSync(path.join(out,'robots-preview.txt'),'User-agent: *\nDisallow: /\n');
    fs.writeFileSync(path.join(out,'README.txt'),'DIAGNOSTIC ONLY. Historical static-site candidates, not approved public URLs. The .invalid origin is intentional. Do not upload, deploy, submit to search engines, or replace live Rank Math sitemap/robots. No tracked files were updated.\n');
    return locs.length;
  } finally { fs.rmSync(stage,{recursive:true,force:true}); }
}
if(require.main===module){
  if(process.argv.length!==3)throw Error('Usage: node scripts/preview-static-sitemap.js <new external output directory>');
  console.log('Generated '+preview(process.argv[2])+' diagnostic URLs (not approved for indexing).');
}
module.exports={allowed,preview};
