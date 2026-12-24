// open-knowledge.html: news, licensed articles, textbooks and saved items in four tabs.
import {safeSource} from './library-pack.js?v=20261223-mystery1';
import {mountOpenTextbooks} from './open-library.js?v=20261223-mystery1';
import {ENGRAVING_NOTE,engravingFor} from './newspaper.js?v=20261223-book1';
import {getPressCover} from './press-covers.js?v=20261223-paper1';
import {KEYS,el,load,chips,newsRow,mix,loadNews,loadArticles,articleRow} from './knowledge-ui.js?v=20261223-mystery1';
import {lookupBilingual,dictionaryReachable} from './dictionary.js?v=20261224-dict1';
import {mountSelectLookup} from './select-lookup.js?v=20261224-dict1';
mountSelectLookup({lookup:async w=>await lookupBilingual(w)||{word:w,unreachable:!(await dictionaryReachable(w))}});
const $=id=>document.getElementById(id),PAGE=15,row=i=>newsRow(i,()=>{if(!$('saved-news').hidden)drawSaved();});

const TABS=['daily-news','articles','books','saved-news'];
function showTab(){const id=TABS.includes(location.hash.slice(1))?location.hash.slice(1):TABS[0];
 for(const s of document.querySelectorAll('[data-ok-tab]'))s.hidden=s.id!==id;
 for(const a of document.querySelectorAll('.ok-tabs a'))a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(id==='saved-news')drawSaved();if(id==='daily-news')drawNews();scrollTo(0,0);}
addEventListener('hashchange',showTab);

$('npDate').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

let news=[],articles=[],topic='全部',limit=PAGE,updated='';
// Front page: one full-text lead, one illustrated ECU reading, then a few headlines per topic.
// News feeds carry no licensed photos, so the picture always comes from ECU's own reading room.
const FEATURES=[['PRESS-002','press-iea-energy-ai-20250410','The Electricity Behind Artificial Intelligence','International Energy Agency'],['PRESS-001','press-oecd-ai-20260119','AI in Education: Better Answers or Better Learning?','OECD'],['PRESS-005','press-bis-tokenisation-20260623',"Can Tomorrow's Money Still Be Trusted?",'Bank for International Settlements'],['PRESS-004','press-unep-waste-20240228','When Rubbish Becomes an Economic Resource','UNEP'],['PRESS-003','press-nist-csf-20240226','Cybersecurity Is a Management Problem, Too','NIST']];
const columns=(cls,items)=>{const o=el('div',null,'np-cols '+cls),g=el('div');g.append(...items);o.append(g);return o;};
const time=i=>{const t=+new Date(i.date);return t<=Date.now()?t:0;};
const newest=()=>mix([...articles].filter(i=>i.source!=='Wikipedia featured article').sort((a,b)=>time(b)-time(a)));
function leadStory(i){
 const box=el('article',null,'np-lead'),b=el('button',i.title,'ok-title'),go=el('button','繼續閱讀全文 →','np-go');
 for(const n of [b,go]){n.type='button';n.dataset.openArticle=i.url;}
 const paras=i.text.split(/\n+/).map(p=>p.trim()).filter(p=>p.length>90&&!/originally published|was produced by|creative commons|^(photo|image|\[)/i.test(p)).slice(0,2);
 const fig=el('figure',null,'news-figure'),pic=el('img');pic.src=engravingFor(i.source,i.title);pic.alt='';pic.width=960;pic.height=640;fig.append(pic,el('figcaption',ENGRAVING_NOTE));
 box.append(el('span','頭條 · 站內全文','np-kick'),b,fig,el('div',[i.author&&'By '+i.author,i.source,i.licence,'約 '+Math.max(1,Math.round(i.words/180))+' 分鐘'].filter(Boolean).join(' · '),'ok-meta'),...paras.map(p=>el('p',p)),go);return box;
}
function feature(){
 const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5),[ep,id,title,from]=FEATURES[day%FEATURES.length],cover=getPressCover(ep),href='./#/press/'+id;
 const box=el('article',null,'np-feature'),pic=el('a'),img=el('img'),h=el('h2'),a=el('a',title),more=el('a','翻開外刊雜誌 →','np-go');
 pic.href=a.href=href;more.href='./#/press';pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');img.src=cover.src;img.alt='';img.width=640;img.height=380;pic.append(img);h.append(a);
 box.append(pic,h,el('p',cover.teaser),el('small','ECU 學習版改寫，資料來源：'+from+' · 插畫：ECU 外刊研究室'),more);return box;
}
function drawFront(){
 const seen=new Set(),pick=(t,n)=>mix(news.filter(i=>i.topic===t)).filter(i=>!seen.has(i.title)&&seen.add(i.title)).slice(0,n);
 const section=(t,n)=>{const s=el('section',null,'np-sec'),h=el('header'),more=el('button','更多 →','np-go');more.type='button';more.setAttribute('aria-label','更多'+t+'新聞');more.onclick=()=>{[...$('newsTopics').children].find(c=>c.textContent===t)?.click();$('newsTopics').scrollIntoView({block:'center'});};h.append(el('h2',t),more);s.append(h,...pick(t,n).map(row));return s;};
 const topics=[...new Set(news.map(i=>i.topic))],[lead,...rest]=newest(),parts=[];
 if(topics.length)parts.push(columns('np-top',[...(lead?[leadStory(lead)]:[]),feature(),section(topics[0],4)]));
 if(rest.length){const s=el('section',null,'np-full');s.append(el('h2','在站內讀全文，點字就能查'),columns('',rest.slice(0,4).map(articleRow)));parts.push(s);}
 parts.push(columns('',topics.slice(1).map(t=>section(t,3))));
 $('frontPage').replaceChildren(...parts);
}
function drawNews(){
 if(!news.length)return;const q=$('newsQuery').value.trim().toLowerCase(),source=$('newsSource').value,front=topic==='全部'&&!q&&!source;
 $('frontPage').hidden=!front;$('news-results').hidden=front;
 if(front){drawFront();$('news-results').replaceChildren();$('newsMore').hidden=true;$('newsStatus').textContent=(updated?'新聞更新於 '+new Date(updated).toLocaleString()+' · ':'')+'新聞標題會前往原站，站內全文可直接讀';return;}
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
 articles=all;drawNews();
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
