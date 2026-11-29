'use strict';
const MGWorkspace=(()=>{
 const fixtures=Object.freeze([
 ['CRM-01','CRM','TO_CONFIRM','Review enquiry evidence'],['CRM-02','CRM','READY','Inspect qualification'],
 ['QT-01','Quotes','BLOCKED','Check acceptance evidence'],['QT-02','Quotes','TO_CONFIRM','Review scope'],
 ['JOB-01','Jobs','READY','Inspect scheduling readiness'],['JOB-02','Jobs','UNKNOWN','Review job evidence'],
 ['FIN-01','Finance','BLOCKED','Inspect allocation evidence'],['FIN-02','Finance','TO_CONFIRM','Review payment proof']
 ].map(Object.freeze));
 function select(records,{view='All',query='',state='',page=0,size=4}={}){
  const term=String(query).trim().toLowerCase();
  const matches=records.filter(r=>(view==='All'||r[1]===view)&&(!state||r[2]===state)&&r.join(' ').toLowerCase().includes(term));
  const index=Math.max(0,Math.min(page,Math.ceil(matches.length/size)-1));
  return {rows:matches.slice(index*size,(index+1)*size),total:matches.length,page:index,hasNext:(index+1)*size<matches.length};
 }
 function mount(doc){
  const $=id=>doc.getElementById(id);let view='All',page=0;
  const make=(tag,text)=>{const el=doc.createElement(tag);el.textContent=text;return el};
  function render(){
   const result=select(fixtures,{view,query:$('query').value,state:$('state').value,page});page=result.page;
   $('rows').replaceChildren(...result.rows.map(r=>{
    const tr=make('tr',''),td=make('td',''),btn=make('button',r[0]);btn.type='button';btn.className='mg-record';
    btn.addEventListener('click',()=>{$('detail-title').textContent=r[0];$('detail-body').textContent=r.slice(1).join(' — ');$('detail').showModal()});
    td.append(btn);tr.append(td,...r.slice(1).map(v=>make('td',v)));return tr;
   }));
   $('empty').hidden=result.total!==0;$('count').textContent=result.total+' matching sample records · page '+(page+1);
   $('prev').disabled=page===0;$('next').disabled=!result.hasNext;
  }
  function changeView(value){view=value;page=0;$('heading').textContent=value==='All'?'Command Centre':value;for(const b of doc.querySelectorAll('[data-view]')){if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}render()}
  for(const b of doc.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{changeView(b.dataset.view);$('nav').dataset.collapsed='true';$('menu').setAttribute('aria-expanded','false')});
  for(const b of doc.querySelectorAll('[data-filter]'))b.addEventListener('click',()=>changeView(b.dataset.filter));
  $('menu').addEventListener('click',()=>{const open=$('nav').dataset.collapsed==='true';$('nav').dataset.collapsed=String(!open);$('menu').setAttribute('aria-expanded',String(open))});
  $('theme').addEventListener('click',()=>{const light=doc.body.dataset.theme!=='light';doc.body.dataset.theme=light?'light':'dark';$('theme').setAttribute('aria-pressed',String(light));$('theme').textContent=light?'Dark theme':'Light theme'});
  $('query').addEventListener('input',()=>{page=0;render()});$('state').addEventListener('change',()=>{page=0;render()});
  $('reset').addEventListener('click',()=>{$('query').value='';$('state').value='';page=0;render()});
  $('prev').addEventListener('click',()=>{page--;render()});$('next').addEventListener('click',()=>{page++;render()});
  $('close').addEventListener('click',()=>$('detail').close());render();
 }
 return {fixtures,select,mount};
})();
if(typeof module==='object'&&module.exports)module.exports=MGWorkspace;
else if(typeof document!=='undefined')MGWorkspace.mount(document);
