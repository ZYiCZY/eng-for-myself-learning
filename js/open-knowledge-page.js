// open-knowledge.html: news, licensed articles, textbooks and saved items in four tabs.
import {safeSource} from './library-pack.js?v=20261222-open1';
import {mountOpenTextbooks} from './open-library.js?v=20261222-open1';
const $=id=>document.getElementById(id),PAGE=15,KEYS={read:'ecu-news-read-v1',saved:'ecu-news-saved-v1',notes:'ecu-news-notes-v1'};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const load=(key,empty)=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'&&Array.isArray(v)===Array.isArray(empty)?v:empty;}catch{return empty;}};
const store=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true;}catch{$('newsStatus').textContent='瀏覽器無法儲存，這次變更未保存。';return false;}};
const ago=d=>{const t=+new Date(d);if(!d||Number.isNaN(t))return '';const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':m<10080?Math.round(m/1440)+' 天前':new Date(t).toLocaleDateString();};

const TABS=['daily-news','articles','books','saved-news'];
function showTab(){const id=TABS.includes(location.hash.slice(1))?location.hash.slice(1):TABS[0];
 for(const s of document.querySelectorAll('[data-ok-tab]'))s.hidden=s.id!==id;
 for(const a of document.querySelectorAll('.ok-tabs a'))a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(id==='saved-news')drawSaved();if(id==='daily-news')drawNews();scrollTo(0,0);}
addEventListener('hashchange',showTab);

function chips(root,values,current,pick){root.replaceChildren(...values.map(v=>{const b=el('button',v,'ok-chip');b.type='button';b.setAttribute('aria-pressed',String(v===current));b.onclick=()=>{for(const c of root.children)c.setAttribute('aria-pressed',String(c===b));pick(v);};return b;}));}

function noteEditor(item,row,done){
 const old=row.querySelector('.ok-note');if(old){old.remove();return;}
 const box=el('div',null,'ok-note'),area=el('textarea',null,'field'),save=el('button','儲存筆記','btn primary sm');
 area.maxLength=4000;area.placeholder='單字、摘要或自己的想法';area.setAttribute('aria-label','新聞筆記');area.value=load(KEYS.notes,{})[item.url]||'';save.type='button';
 save.onclick=()=>{const v=load(KEYS.notes,{}),t=area.value.trim();delete v[item.url];if(t)v[item.url]=t;for(const k of Object.keys(v).slice(0,Math.max(0,Object.keys(v).length-500)))delete v[k];if(store(KEYS.notes,v)){box.remove();done(!!t);}};
 box.append(area,save);row.append(box);area.focus();
}
function newsRow(item){
 const row=el('article',null,'ok-item'),meta=el('div',null,'ok-meta'),a=el('a',item.title,'ok-title'),actions=el('div',null,'ok-actions');row.dataset.newsUrl=item.url;
 meta.append(el('b',item.source));if(ago(item.date))meta.append(el('span',ago(item.date)));if(item.topic)meta.append(el('span',item.topic));
 a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';
 const act=(name,on,fn)=>{const b=el('button',null,'ok-act');b.type='button';b.dataset.act=name;const set=v=>{b.textContent=v?on[1]:on[0];b.setAttribute('aria-pressed',String(v));};b.onclick=()=>fn(set);actions.append(b);return set;};
 const isRead=()=>load(KEYS.read,[]).includes(item.url),isSaved=()=>load(KEYS.saved,[]).some(x=>x.url===item.url);
 const paint=v=>{row.classList.toggle('is-read',v);setRead(v);};
 const mark=v=>{const list=load(KEYS.read,[]).filter(x=>x!==item.url);if(v)list.push(item.url);if(store(KEYS.read,list.slice(-1000)))paint(v);};
 const setSaved=act('save',['☆ 收藏','★ 已收藏'],set=>{const had=isSaved(),list=load(KEYS.saved,[]).filter(x=>x.url!==item.url);if(!had)list.push({title:item.title,url:item.url,source:item.source,date:item.date});if(store(KEYS.saved,list.slice(-500))){set(!had);if(!$('saved-news').hidden)drawSaved();}});
 const setNote=act('note',['✎ 筆記','✎ 有筆記'],set=>noteEditor(item,row,v=>{set(v);if(!$('saved-news').hidden)drawSaved();}));
 const setRead=act('read',['○ 未讀','✓ 已讀'],()=>mark(!isRead()));
 a.addEventListener('click',()=>mark(true));
 setSaved(isSaved());setNote(!!load(KEYS.notes,{})[item.url]);paint(isRead());row.append(meta,a,actions);return row;
}

let news=[],topic='全部',limit=PAGE,updated='';
// Take turns between sources so one busy newsroom does not fill the page.
function mix(items){const by=new Map();for(const i of items)by.has(i.source)?by.get(i.source).push(i):by.set(i.source,[i]);const out=[],lists=[...by.values()];for(let n=0;out.length<items.length;n++)for(const l of lists)if(l[n])out.push(l[n]);return out;}
function drawNews(){
 if(!news.length)return;const q=$('newsQuery').value.trim().toLowerCase(),source=$('newsSource').value;
 const list=mix(news.filter(i=>(topic==='全部'||i.topic===topic)&&(!source||i.source===source)&&(!q||i.title.toLowerCase().includes(q))));
 $('news-results').replaceChildren(...list.slice(0,limit).map(newsRow));$('newsMore').hidden=list.length<=limit;
 $('newsStatus').textContent=(list.length?list.length+' 則':'沒有符合的新聞')+(updated?' · 更新於 '+new Date(updated).toLocaleString():'')+' · 點標題前往原站';
}
function sourceOptions(){const names=[...new Set(news.filter(i=>topic==='全部'||i.topic===topic).map(i=>i.source))];$('newsSource').replaceChildren(...['',...names].map(v=>{const o=el('option',v||'全部來源');o.value=v;return o;}));}
fetch('./data/open-news.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
 for(const [source,s] of Object.entries(data.sources||{})){if(s.updated>updated)updated=s.updated;for(const i of s.items||[]){const url=safeSource(i.url);if(url)news.push({...i,url,source,topic:s.topic||'其他'});}}
 if(!news.length)throw Error();
 chips($('newsTopics'),['全部',...new Set(news.map(i=>i.topic))],topic,v=>{topic=v;limit=PAGE;sourceOptions();drawNews();});sourceOptions();drawNews();
}).catch(()=>{$('newsStatus').textContent='新聞暫時無法載入，請稍後重新整理。';});
$('newsQuery').oninput=$('newsSource').onchange=()=>{limit=PAGE;drawNews();};$('newsMore').onclick=()=>{limit+=PAGE;drawNews();};

fetch('./data/open-articles.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(({sources})=>{
 const root=$('article-results'),all=Object.entries(sources||{}).filter(([,s])=>s.items?.length);
 const draw=name=>{root.replaceChildren();const items=mix(all.filter(([k])=>name==='全部'||k===name).flatMap(([source,s])=>s.items.map(i=>({...i,source,s}))));
  for(const i of items){const row=el('article',null,'ok-item'),meta=el('div',null,'ok-meta'),b=el('button',i.title,'ok-title'),foot=el('div',null,'ok-meta');b.type='button';b.dataset.openArticle=i.url;
   meta.append(el('b',i.source),el('span',i.s.topic));const link=(u,t)=>{const a=el('a',t);a.href=safeSource(u);a.target='_blank';a.rel='noopener noreferrer';return a;};
   foot.append(el('span','約 '+Math.max(1,Math.round(i.words/180))+' 分鐘 · '+i.words+' 字'),el('span',ago(i.date)),link(i.url,'原文 ↗'),link(i.s.licenceUrl,i.s.licence));row.append(meta,b,foot);root.append(row);}};
 chips($('articleTopics'),['全部',...all.map(([k])=>k)],'全部',draw);draw('全部');
}).catch(()=>{$('article-results').textContent='文章暫時無法載入，請稍後重新整理。';});

const textbooks=mountOpenTextbooks($('inAppBooks'));
function filterBooks(){const q=$('q').value.trim().toLowerCase();let n=0;for(const c of document.querySelectorAll('#books article')){c.hidden=!c.textContent.toLowerCase().includes(q);if(!c.hidden)n++;}
 for(const d of document.querySelectorAll('.ok-subject')){const has=!!d.querySelector('article:not([hidden])');d.hidden=!has;d.open=!!q&&has;}
 $('inAppBooks').hidden=!$('inAppBooks').querySelector('article:not([hidden])');$('count').textContent=n+' 個資源';}
$('q').oninput=filterBooks;textbooks.finally(filterBooks);

function drawSaved(){
 const saved=load(KEYS.saved,[]).filter(x=>safeSource(x?.url)),notes=load(KEYS.notes,{}),known=new Map([...news,...saved].map(i=>[i.url,i]));
 $('saved-news-list').replaceChildren(...(saved.length?[...saved].reverse().map(newsRow):[el('p','還沒有收藏。在新聞下方按「☆ 收藏」就會出現在這裡。','muted')]));
 const rows=Object.entries(notes).filter(([u,t])=>safeSource(u)&&typeof t==='string').reverse().map(([url,t])=>{const box=el('article',null,'ok-item'),a=el('a',known.get(url)?.title||url,'ok-title');a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a,el('p',t,'ok-note-text'));return box;});
 $('news-notes-list').replaceChildren(...(rows.length?rows:[el('p','還沒有筆記。','muted')]));
}
// Books and articles open in the main app's reader.
document.addEventListener('click',e=>{const b=e.target.closest('[data-open-pack],[data-open-article],[data-library-textbook]');if(!b)return;const {openPack,openArticle,libraryTextbook,libraryTitle}=b.dataset;
 try{sessionStorage.setItem('ecu_open_request',JSON.stringify({openPack,openArticle,libraryTextbook,libraryTitle}));}catch{}location.href='./#/novels';});
$('okTheme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ecu_theme_hint',t);}catch{}};
showTab();
