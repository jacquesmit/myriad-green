'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {auditJournalEcommerce}=require('../content/journal-ecommerce-qa');
const origin='https://myriadgreen.co.za';
const url=origin+'/product/test-booster-pump/';
const category=origin+'/product-category/booster-pressure-pumps/';
const product={id:1,name:'Example booster pump',permalink:url,is_in_stock:true,is_purchasable:true,categories:[{slug:'booster-pressure-pumps',link:category}]};
const pages=[url,category].map(u=>({url:u,canonical:u,status:200}));
const links='<a href="'+url+'">Pump</a> <a href="'+category+'">Category</a>';
const audit=(articleHtml=links,products=[product],publicPages=pages,catalogue_status=200)=>auditJournalEcommerce({articleHtml,checks:[{intent:'pressure',catalogue_status,products}],publicPages});
test('eligible contextual product and category links both required',()=>{
 assert.equal(audit().state,'PASS');
 assert.equal(audit('<a href="'+url+'">Pump</a>').state,'FAIL');
 assert.equal(audit('<a href="'+category+'">Category</a>').state,'FAIL');
 assert.equal(audit('<p>'+links.replaceAll('<','&lt;')+'</p>').state,'FAIL');
});
test('unavailable, unrelated, external and unverified candidates cannot pass',()=>{
 for(const p of [{...product,is_in_stock:false},{...product,is_purchasable:false},{...product,name:'Irrigation controller'},{...product,permalink:'https://evil.example/product/a/'},{...product,categories:[]}]){
  assert.equal(audit(links,[p]).state,'REVIEW_REQUIRED');
 }
 assert.equal(audit(links,[product],[]).state,'REVIEW_REQUIRED');
 assert.equal(audit(links,[product],pages,503).state,'REVIEW_REQUIRED');
 assert.equal(audit(links,[]).state,'REVIEW_REQUIRED');
});
test('script/comment or noncanonical link cannot satisfy the gate',()=>{
 assert.equal(audit('<script>'+links+'</script><!--'+links+'-->').state,'FAIL');
 assert.equal(audit(links.replace(url,url+'?tracking=true')).state,'FAIL');
 assert.equal(audit(links.replaceAll('href=', 'data-href=')).state,'FAIL');
 assert.equal(audit(links,[product],[{url,canonical:url+'other/',status:200},pages[1]]).state,'REVIEW_REQUIRED');
});
