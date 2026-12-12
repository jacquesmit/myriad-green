/* Cache transition for the eight published Local Water Alerts. Canonicals remain unchanged. */
(()=>{const paths=new Set(["/journal/heights-hl-reservoir-water-restriction-8-9-december-2026/","/journal/menlyn-pretoria-east-water-interruption-3-december-2026/","/journal/tshwane-water-supply-update-24-november-2026/","/journal/tshwane-region-7-water-tanker-distribution-24-november-2026/","/journal/tshwane-water-supply-under-pressure-22-november-2026/","/journal/johannesburg-water-emergency-bulk-meter-closure-20-21-november-2026/","/journal/northriding-water-interruption-10-june-2026/","/journal/pretoria-east-water-interruption-11-june-2026/"]);
function route(){if(!document.body||!(document.body.classList.contains('category-local-water-alerts')||location.pathname==='/journal/'))return;
for(const a of document.querySelectorAll('#main .rey-postList article a[href]')){const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&paths.has(u.pathname)&&!u.searchParams.has('v')){u.searchParams.set('v','water-parity-20261212-r1');a.href=u.href;}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});else route();
})();
