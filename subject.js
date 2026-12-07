document.addEventListener('DOMContentLoaded',()=>{
const D=window.SIR_AIMAN_CONTENT||{subjects:[],resources:[]};const id=document.body.dataset.subject;
const subject=D.subjects.find(s=>s.id===id);if(!subject)return;
const $=x=>document.getElementById(x);const n=(tag,text)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const chapter=$('chapter'),sub=$('subchapter'),type=$('type'),search=$('search'),results=$('results'),count=$('count');
function option(value,label){let o=n('option',label);o.value=value;return o}
function ch(id){return subject.chapters.find(c=>c.id===id)}
function subch(c,id){return c?.subchapters.find(s=>s.id===id)}
function updateSub(){const prev=sub.value;sub.replaceChildren(option('all','All subchapters'));subject.chapters.filter(c=>chapter.value==='all'||chapter.value===c.id).forEach(c=>c.subchapters.forEach(s=>sub.append(option(s.id,c.title+' · '+s.title))));sub.value=Array.from(sub.options).some(o=>o.value===prev)?prev:'all'}
subject.chapters.forEach(c=>chapter.append(option(c.id,c.title)));updateSub();

function resourceTitle(r){return r.title||'Untitled material'}
function render(){
 const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const arr=D.resources.filter(r=>{if(r.subject!==id)return false;const c=ch(r.chapter),sc=subch(c,r.subchapter);const text=[resourceTitle(r),r.title,r.description,r.type,c?.title,sc?.title,...(r.tags||[])].join(' ').toLowerCase();return(type.value==='all'||r.type===type.value)&&(chapter.value==='all'||r.chapter===chapter.value)&&(sub.value==='all'||r.subchapter===sub.value||(r.subchapters||[]).includes(sub.value))&&terms.every(t=>text.includes(t))});
 results.replaceChildren();count.textContent=arr.length+' resources';$('empty').hidden=arr.length>0;
 arr.forEach(r=>{
  if(r.type==='video'){
   const card=n('article');card.className='result video-resource-row';
   const info=n('div');info.className='resource-summary-text';
   const tag=n('span','VIDEO');tag.className='tag';
   info.append(tag,n('h3',resourceTitle(r)));
   const watch=n('a','▶ Watch');watch.className='video-watch-button';
   try{const u=new URL(r.url,location.href);if(u.protocol==='https:'&&(['tiktok.com','www.tiktok.com','m.tiktok.com','vt.tiktok.com','vm.tiktok.com'].includes(u.hostname))){watch.href=u.href;watch.target='_blank';watch.rel='noopener noreferrer'}else{watch.removeAttribute('href')}}catch(e){watch.removeAttribute('href')}
   card.append(info,watch);results.append(card);return;
  }
  const card=n('details');card.className='result resource-accordion'+(r.type==='lab'?' lab-card':'');
  const summary=n('summary');const info=n('div');info.className='resource-summary-text';
  const tag=n('span',({infographic:'INFOGRAPHIC',solution:'WORKED EXAMPLE & SOLUTION',lab:'INTERACTIVE LAB'})[r.type]||r.type);tag.className='tag';
  info.append(tag,n('h3',resourceTitle(r)));summary.append(info);card.append(summary);
  const panel=n('div');panel.className='resource-panel';
  card.addEventListener('toggle',()=>{if(card.open&&!panel.dataset.loaded){populate(panel,r);panel.dataset.loaded='true'}});
  card.append(panel);results.append(card);
 });
}
function populate(body,r){
 if(r.type==='infographic'){
  const u=resolveImage(r.url);
  if(!u){body.append(n('p','Infographic image unavailable.'));return}
  const tools=n('div');tools.className='image-tools';
  const viewport=n('div');viewport.className='image-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Scrollable infographic image');
  const img=n('img');img.src=u.href;img.alt=resourceTitle(r);img.className='infographic-image';img.draggable=false;
  img.onerror=()=>viewport.replaceChildren(n('p','Unable to load this infographic. Please check the image file.'));
  const download=n('a','↓ Download');download.className='image-tool download-tool';download.href=u.href;download.download=resourceTitle(r).replace(/[^a-z0-9_-]+/gi,'-')+'.'+(u.pathname.split('.').pop().match(/^(png|jpe?g|webp|gif)$/i)?.[0]||'png');download.rel='noopener';tools.append(download);
  viewport.append(img);body.append(tools,viewport);
 }else if(r.type==='lab'&&r.url){
  let u;try{u=new URL(r.url,location.href)}catch(e){u=null}
  if(!u||u.origin!==location.origin){body.append(n('p','Lab unavailable.'));return}
  const h=(r.hash&&(r.hash[sub.value]||r.hash.default))||'';if(h)u.hash=h;
  const tools=n('div');tools.className='image-tools';
  const open=n('a','⤢ Open full screen');open.className='image-tool';open.href=u.href;open.target='_blank';open.rel='noopener';tools.append(open);
  if(r.description)tools.append(n('span',r.description));
  const fr=n('iframe');fr.className='lab-frame';fr.src=u.href;fr.title=resourceTitle(r);fr.loading='lazy';fr.setAttribute('allow','fullscreen');fr.setAttribute('allowfullscreen','');
  body.append(tools,fr);
 }else if(r.type==='solution'&&Array.isArray(r.steps)){
  r.steps.forEach(s=>{const box=n('div');box.className='step';box.append(n('strong',s.title),n('p',s.detail));body.append(box)});
 }else if(r.url){
  try{const u=new URL(r.url,location.href);if(['https:','http:'].includes(u.protocol)){const a=n('a','Open material ↗');a.className='btn';a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}}catch(e){}
 }else{body.append(n('p',r.description||'Material not yet available.'))}
}
function resolveImage(url){if(!url)return null;try{const u=new URL(url,location.href);return ['https:','http:'].includes(u.protocol)?u:null}catch(e){return null}}

search.oninput=render;type.onchange=render;chapter.onchange=()=>{updateSub();render()};sub.onchange=render;
$('clear').onclick=()=>{search.value='';type.value='all';chapter.value='all';updateSub();render()};

render();
});