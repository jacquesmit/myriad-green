/* Temporary cache transition for three revised Water Alert article cards. Keep rel=canonical unchanged. */
(()=>{const revisions=new Map([
['/journal/northriding-water-interruption-10-june-2026/','june-notice-columns-20261212'],
['/journal/pretoria-east-water-interruption-11-june-2026/','june-notice-columns-20261212'],
['/journal/johannesburg-water-emergency-bulk-meter-closure-20-21-november-2026/','water-article-layout-20261212']
]);function apply(){
 if(!document.body || !(document.body.classList.contains('category-local-water-alerts') || location.pathname==='/journal/'))return;
 for(const link of document.querySelectorAll('#main .rey-postList :is(#post-6922,#post-6940,#post-10471) a[href]')){
  const url=new URL(link.getAttribute('href'),location.href),rev=revisions.get(url.pathname);
  if(url.origin===location.origin&&rev&&!url.searchParams.has('v')){url.searchParams.set('v',rev);link.href=url.href;}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
