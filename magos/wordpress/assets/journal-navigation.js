(()=>{'use strict';
function mountJournalNav(){
 var b=document.body,m=document.getElementById('main');
 if(!b||!m||m.querySelector('.mg-journal-nav'))return;
 var home=b.classList.contains('blog')&&/^\/journal(?:\/|$)/.test(location.pathname);
 var category=b.classList.contains('category');
 var article=b.classList.contains('single-post')&&/^\/journal\//.test(location.pathname);
 if(!home&&!category&&!article)return;
 var place=m.querySelector('.rey-siteMain-inner');if(!place)return;
 var nav=document.createElement('nav');nav.className='mg-journal-nav';nav.setAttribute('aria-label','Journal navigation');
 var used=new Set();
 function link(name,url,back){
  try{var dest=new URL(url,location.origin);if(dest.origin!==location.origin||!/^https?:$/.test(dest.protocol)||used.has(dest.pathname))return;
      used.add(dest.pathname);var a=document.createElement('a');a.textContent=name;a.href=dest.pathname;if(back)a.setAttribute('data-journal-home','');nav.appendChild(a);
  }catch(_){}
 }
 function current(text){if(!text)return;var label=document.createElement('span');label.setAttribute('aria-current','page');label.textContent=text;nav.appendChild(label);}
 var atHome=home&&location.pathname.replace(/\/$/,'')==='/journal';
 if(atHome){current('Journal');used.add('/journal/');}else{link('← Back to Journal','/journal/',true);}
 if(category){var h=m.querySelector('.rey-pageHeader h1 span,.rey-pageHeader h1');current(h?h.textContent.trim().replace(/^Category:\s*/i,''):'');}
 if(article){
  var choices=Array.from(m.querySelectorAll('.rey-postHeader .post-categories a[rel~="category"]'));
  var c=choices.find(function(a){return new URL(a.href,location.origin).pathname==='/local-water-alerts/';})||choices[0];
  if(c)link(c.textContent.trim(),c.href,false);
 }
 if(home){
  link('Local Water Alerts','/local-water-alerts/',false);
  m.querySelectorAll('.rey-postList .rey-postHeader .post-categories a[rel~="category"]').forEach(function(a){if(used.size<5)link(a.textContent.trim(),a.href,false);});
 }
 if(nav.children.length){place.prepend(nav);m.classList.add('mg-journal-nav-ready');}
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',mountJournalNav,{once:true});}else{mountJournalNav();}
})();
