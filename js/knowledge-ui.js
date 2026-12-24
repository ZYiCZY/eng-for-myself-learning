// News rows, article rows and topic chips shared by open-knowledge.html and the 1F reading room.
import {safeSource} from './library-pack.js?v=20261223-mystery1';
export const KEYS={read:'ecu-news-read-v1',saved:'ecu-news-saved-v1',notes:'ecu-news-notes-v1'};
export const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
export const load=(key,empty)=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'&&Array.isArray(v)===Array.isArray(empty)?v:empty;}catch{return empty;}};
const store=(key,v,row)=>{try{localStorage.setItem(key,JSON.stringify(v));return true;}catch{const old=row.querySelector('[role=alert]');if(!old){const m=el('p','瀏覽器無法儲存，這次變更未保存。','small');m.setAttribute('role','alert');row.append(m);}return false;}};
const ago=d=>{const t=+new Date(d);if(!d||Number.isNaN(t))return '';const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':m<10080?Math.round(m/1440)+' 天前':new Date(t).toLocaleDateString();};

export function chips(root,values,current,pick){root.replaceChildren(...values.map(v=>{const b=el('button',v,'ok-chip');b.type='button';b.setAttribute('aria-pressed',String(v===current));b.onclick=()=>{for(const c of root.children)c.setAttribute('aria-pressed',String(c===b));pick(v);};return b;}));}

function noteEditor(item,row,done){
 const old=row.querySelector('.ok-note');if(old){old.remove();return;}
 const box=el('div',null,'ok-note'),area=el('textarea',null,'field'),save=el('button','儲存筆記','btn primary sm');
 area.maxLength=4000;area.placeholder='單字、摘要或自己的想法';area.setAttribute('aria-label','新聞筆記');area.value=load(KEYS.notes,{})[item.url]||'';save.type='button';
 save.onclick=()=>{const v=load(KEYS.notes,{}),t=area.value.trim();delete v[item.url];if(t)v[item.url]=t;for(const k of Object.keys(v).slice(0,Math.max(0,Object.keys(v).length-Math.max(500,Object.keys(load(KEYS.notes,{})).length))))delete v[k];if(store(KEYS.notes,v,row)){box.remove();done(!!t);}};
 box.append(area,save);row.append(box);area.focus();
}
export function newsRow(item,onChange=()=>{}){
 const row=el('article',null,'ok-item is-outside'),meta=el('div',null,'ok-meta'),a=el('a',item.title,'ok-title'),actions=el('div',null,'ok-actions');row.dataset.newsUrl=item.url;
 meta.append(el('b',item.source));if(ago(item.date))meta.append(el('span',ago(item.date)));if(item.topic)meta.append(el('span',item.topic));meta.append(el('span','在原網站讀 ↗'));
 a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';
 const act=(name,on,fn)=>{const b=el('button',null,'ok-act');b.type='button';b.dataset.act=name;const set=v=>{b.textContent=v?on[1]:on[0];b.setAttribute('aria-pressed',String(v));};b.onclick=()=>fn(set);actions.append(b);return set;};
 const isRead=()=>load(KEYS.read,[]).includes(item.url),isSaved=()=>load(KEYS.saved,[]).some(x=>x.url===item.url);
 const paint=v=>{row.classList.toggle('is-read',v);setRead(v);};
 const mark=v=>{const list=load(KEYS.read,[]).filter(x=>x!==item.url);if(v)list.push(item.url);if(store(KEYS.read,list.slice(-Math.max(1000,load(KEYS.read,[]).length)),row))paint(v);};
 const setSaved=act('save',['☆ 收藏','★ 已收藏'],set=>{const had=isSaved(),list=load(KEYS.saved,[]).filter(x=>x.url!==item.url);if(!had)list.push({title:item.title,url:item.url,source:item.source,date:item.date});if(store(KEYS.saved,list.slice(-Math.max(500,load(KEYS.saved,[]).length)),row)){set(!had);onChange();}});
 const setNote=act('note',['✎ 筆記','✎ 有筆記'],set=>noteEditor(item,row,v=>{set(v);onChange();}));
 const setRead=act('read',['○ 未讀','✓ 已讀'],()=>mark(!isRead()));
 a.addEventListener('click',()=>mark(true));
 setSaved(isSaved());setNote(!!load(KEYS.notes,{})[item.url]);paint(isRead());row.append(meta,a,actions);return row;
}

// Take turns between sources so one busy newsroom does not fill the page.
export function mix(items){const by=new Map();for(const i of items)by.has(i.source)?by.get(i.source).push(i):by.set(i.source,[i]);const out=[],lists=[...by.values()];for(let n=0;out.length<items.length;n++)for(const l of lists)if(l[n])out.push(l[n]);return out;}

export async function loadNews(){
 const r=await fetch('./data/open-news.json',{cache:'no-cache'});if(!r.ok)throw Error();const data=await r.json(),items=[];let updated='';
 for(const [source,s] of Object.entries(data.sources||{})){if(s.updated>updated)updated=s.updated;for(const i of s.items||[]){const url=safeSource(i.url);if(url)items.push({...i,url,source,topic:s.topic||'其他'});}}
 if(!items.length)throw Error();return {items,updated};
}
// Full text comes from two files: licensed articles (refreshed daily) and ECU's own features (books/features/). One failing does not hide the other.
export async function loadArticles(){
 const lists=await Promise.all(['open-articles','ecu-features'].map(async name=>{try{const r=await fetch('./data/'+name+'.json',{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return Object.entries((await r.json()).sources||{});}catch(e){console.warn(name,e);return [];}}));
 const items=lists.flat().flatMap(([source,s])=>(s.items||[]).filter(i=>safeSource(i.url)&&i.text).map(i=>({...i,source,topic:s.topic,section:i.section||sectionOf(source,s.topic),licence:s.licence,licenceUrl:s.licenceUrl})));
 if(!items.length)throw Error('no articles');return items;
}
// Each full-text source belongs to one section of the paper.
const SECTIONS={'Global Voices':'國際時事','Eurasianet':'國際時事','African Arguments':'國際時事','Mongabay':'自然・科學','NASA':'自然・科學','KFF Health News':'健康・教育・社會','The Hechinger Report':'健康・教育・社會','360info':'健康・教育・社會','EFF':'科技・網路','The Public Domain Review':'文化藝術','Library of Congress Folklife':'文化藝術','Library of Congress Film & Sound':'文化藝術','Library of Congress':'歷史・人文','Library of Congress Newspapers & Comics':'歷史・人文','US National Archives':'歷史・人文','Wikipedia featured article':'每日百科'};
const ORDER=['國際時事','生活・美食・旅遊','文化藝術','自然・科學','科技・網路','商業・消費','健康・教育・社會','運動','歷史・人文','每日百科'],sectionOf=(source,topic)=>SECTIONS[source]||topic||'其他';
export const sections=items=>{const has=[...new Set(items.map(i=>i.section))];return [...ORDER.filter(s=>has.includes(s)),...has.filter(s=>!ORDER.includes(s))];};
const time=i=>{const t=+new Date(i.date);return t<=Date.now()?t:0;};
export const newestFirst=items=>mix([...items].sort((a,b)=>time(b)-time(a)));
// The title button carries data-open-article; whoever hosts the row opens it in the reader, which shows the source and licence links.
export function articleRow(i){
 const row=el('article',null,'ok-item'),meta=el('div',null,'ok-meta'),b=el('button',i.title,'ok-title'),foot=el('div',null,'ok-meta');b.type='button';b.dataset.openArticle=i.url;
 meta.append(el('b',i.source),el('span',i.section));
 if(i.level)foot.append(el('span',i.level));foot.append(el('span','約 '+Math.max(1,Math.round(i.words/180))+' 分鐘 · '+i.words+' 字'),...(i.source==='ECU 自編'?[]:[el('span',ago(i.date))]),el('span',i.licence));row.append(meta,b,foot);return row;
}
