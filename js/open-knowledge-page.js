// open-knowledge.html: news, licensed articles, textbooks and saved items in four tabs.
import {safeSource} from './library-pack.js?v=20261222-open1';
import {mountOpenTextbooks} from './open-library.js?v=20261223-f1';
import {KEYS,el,load,chips,newsRow,mix,loadNews,loadArticles,articleRow} from './knowledge-ui.js?v=20261223-f1';
const $=id=>document.getElementById(id),PAGE=15,row=i=>newsRow(i,()=>{if(!$('saved-news').hidden)drawSaved();});

const TABS=['daily-news','articles','books','saved-news'];
function showTab(){const id=TABS.includes(location.hash.slice(1))?location.hash.slice(1):TABS[0];
 for(const s of document.querySelectorAll('[data-ok-tab]'))s.hidden=s.id!==id;
 for(const a of document.querySelectorAll('.ok-tabs a'))a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(id==='saved-news')drawSaved();if(id==='daily-news')drawNews();scrollTo(0,0);}
addEventListener('hashchange',showTab);

let news=[],topic='全部',limit=PAGE,updated='';
function drawNews(){
 if(!news.length)return;const q=$('newsQuery').value.trim().toLowerCase(),source=$('newsSource').value;
 const list=mix(news.filter(i=>(topic==='全部'||i.topic===topic)&&(!source||i.source===source)&&(!q||i.title.toLowerCase().includes(q))));
 $('news-results').replaceChildren(...list.slice(0,limit).map(row));$('newsMore').hidden=list.length<=limit;
 $('newsStatus').textContent=(list.length?list.length+' 則':'沒有符合的新聞')+(updated?' · 更新於 '+new Date(updated).toLocaleString():'')+' · 點標題前往原站';
}
function sourceOptions(){const names=[...new Set(news.filter(i=>topic==='全部'||i.topic===topic).map(i=>i.source))];$('newsSource').replaceChildren(...['',...names].map(v=>{const o=el('option',v||'全部來源');o.value=v;return o;}));}
loadNews().then(r=>{
 news=r.items;updated=r.updated;
 chips($('newsTopics'),['全部',...new Set(news.map(i=>i.topic))],topic,v=>{topic=v;limit=PAGE;sourceOptions();drawNews();});sourceOptions();drawNews();
}).catch(()=>{$('newsStatus').textContent='新聞暫時無法載入，請稍後重新整理。';});
$('newsQuery').oninput=$('newsSource').onchange=()=>{limit=PAGE;drawNews();};$('newsMore').onclick=()=>{limit+=PAGE;drawNews();};

loadArticles().then(all=>{
 const root=$('article-results'),draw=name=>root.replaceChildren(...mix(all.filter(i=>name==='全部'||i.source===name)).map(articleRow));
 chips($('articleTopics'),['全部',...new Set(all.map(i=>i.source))],'全部',draw);draw('全部');
}).catch(()=>{$('article-results').textContent='文章暫時無法載入，請稍後重新整理。';});

const textbooks=mountOpenTextbooks($('inAppBooks'));
function filterBooks(){const q=$('q').value.trim().toLowerCase();let n=0;for(const c of document.querySelectorAll('#books article')){c.hidden=!c.textContent.toLowerCase().includes(q);if(!c.hidden)n++;}
 for(const d of document.querySelectorAll('.ok-subject')){const has=!!d.querySelector('article:not([hidden])');d.hidden=!has;d.open=!!q&&has;}
 $('inAppBooks').hidden=!$('inAppBooks').querySelector('article:not([hidden])');$('count').textContent=n+' 個資源';}
$('q').oninput=filterBooks;textbooks.finally(filterBooks);

function drawSaved(){
 const saved=load(KEYS.saved,[]).filter(x=>safeSource(x?.url)),notes=load(KEYS.notes,{}),known=new Map([...news,...saved].map(i=>[i.url,i]));
 $('saved-news-list').replaceChildren(...(saved.length?[...saved].reverse().map(row):[el('p','還沒有收藏。在新聞下方按「☆ 收藏」就會出現在這裡。','muted')]));
 const rows=Object.entries(notes).filter(([u,t])=>safeSource(u)&&typeof t==='string').reverse().map(([url,t])=>{const box=el('article',null,'ok-item'),a=el('a',known.get(url)?.title||url,'ok-title');a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a,el('p',t,'ok-note-text'));return box;});
 $('news-notes-list').replaceChildren(...(rows.length?rows:[el('p','還沒有筆記。','muted')]));
}
// Books and articles open in the main app's reader.
document.addEventListener('click',e=>{const b=e.target.closest('[data-open-pack],[data-open-article],[data-library-textbook]');if(!b)return;const {openPack,openArticle,libraryTextbook,libraryTitle}=b.dataset;
 try{sessionStorage.setItem('ecu_open_request',JSON.stringify({openPack,openArticle,libraryTextbook,libraryTitle}));}catch{}location.href='./#/novels';});
$('okTheme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ecu_theme_hint',t);}catch{}};
showTab();
