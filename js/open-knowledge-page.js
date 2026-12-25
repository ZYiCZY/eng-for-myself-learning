// open-knowledge.html: news, licensed articles, textbooks and saved items in four tabs.
import {safeSource} from './library-pack.js?v=20261223-mystery1';
import {mountOpenTextbooks} from './open-library.js?v=20261224-read2';
import {mountMysteryShelf} from './mystery-shelf.js?v=20261224-read2';
import {ENGRAVING_NOTE,engravingFor} from './newspaper.js?v=20261224-read2';
import {getPressCover} from './press-covers.js?v=20261223-paper1';
import {KEYS,el,load,chips,newsRow,mix,loadNews,loadArticles,articleRow,sections,newestFirst} from './knowledge-ui.js?v=20261224-read2';
import {lookupBilingual,dictionaryReachable} from './dictionary.js?v=20261224-dict1';
import {mountSelectLookup} from './select-lookup.js?v=20261224-dict1';
mountSelectLookup({lookup:async w=>await lookupBilingual(w)||{word:w,unreachable:!(await dictionaryReachable(w))}});
// Opened from the site, this page lies over it so that the music goes on (paper-layer.js); its links then steer the site underneath.
const site=(()=>{try{return window.parent!==window&&window.parent.ecuPaper||null;}catch{return null;}})(),leave=hash=>{if(site)site.leave(hash);else location.href='./'+hash;};
const turn=tab=>{if(site)site.open(tab);else location.hash=tab;};
if(site){document.addEventListener('click',e=>{const a=e.target.closest('a[href^="./#"],.ok-tabs a');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();const to=a.getAttribute('href');if(to[0]==='#')turn(to);else leave(to.slice(2));});
 const b=el('button','','btn sm');b.type='button';b.dataset.miniOpen='';b.setAttribute('aria-label','音樂與電臺');b.append(el('i','♫'));b.onclick=()=>site.music(b);document.getElementById('okTheme').before(b);}
const $=id=>document.getElementById(id),PAGE=15,row=i=>newsRow(i,()=>{if(!$('saved-news').hidden)drawSaved();});

const TABS=['daily-news','articles','books','saved-news'];
function showTab(){const id=TABS.includes(location.hash.slice(1))?location.hash.slice(1):TABS[0];
 for(const s of document.querySelectorAll('[data-ok-tab]'))s.hidden=s.id!==id;
 for(const a of document.querySelectorAll('.ok-tabs a'))a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(id==='saved-news')drawSaved();if(id==='daily-news')drawNews();scrollTo(0,0);}
addEventListener('hashchange',showTab);

$('npDate').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

let news=[],articles=[],topic='全部',limit=PAGE,outTopic='全部',outLimit=PAGE,updated='';
// Front page: everything on it opens here. One lead, one illustrated ECU reading, then a few stories per section.
// Headlines that can only be read on the publisher's own site wait in a folded list underneath.
// News feeds carry no licensed photos, so the picture always comes from ECU's own reading room.
const FEATURES=[['PRESS-002','press-iea-energy-ai-20250410','The Electricity Behind Artificial Intelligence','International Energy Agency'],['PRESS-001','press-oecd-ai-20260119','AI in Education: Better Answers or Better Learning?','OECD'],['PRESS-005','press-bis-tokenisation-20260623',"Can Tomorrow's Money Still Be Trusted?",'Bank for International Settlements'],['PRESS-004','press-unep-waste-20240228','When Rubbish Becomes an Economic Resource','UNEP'],['PRESS-003','press-nist-csf-20240226','Cybersecurity Is a Management Problem, Too','NIST']];
const columns=(cls,items)=>{const o=el('div',null,'np-cols '+cls),g=el('div');g.append(...items);o.append(g);return o;};
const newest=()=>newestFirst(articles.filter(i=>!['Wikipedia featured article','ECU 自編'].includes(i.source)));
function leadStory(i){
 const box=el('article',null,'np-lead'),b=el('button',i.title,'ok-title'),go=el('button','繼續閱讀全文 →','np-go');
 for(const n of [b,go]){n.type='button';n.dataset.openArticle=i.url;}
 const paras=i.text.split(/\n+/).map(p=>p.trim()).filter(p=>p.length>90&&!/originally published|was produced by|creative commons|^(photo|image|\[)/i.test(p)).slice(0,2);
 const fig=el('figure',null,'news-figure'),pic=el('img');pic.src=engravingFor(i.source,i.title);pic.alt='';pic.width=960;pic.height=640;fig.append(pic,el('figcaption',ENGRAVING_NOTE));
 box.append(el('span','頭條','np-kick'),b,fig,el('div',[i.author&&'By '+i.author,i.source,i.licence,'約 '+Math.max(1,Math.round(i.words/180))+' 分鐘'].filter(Boolean).join(' · '),'ok-meta'),...paras.map(p=>el('p',p)),go);return box;
}
function feature(){
 const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5),[ep,id,title,from]=FEATURES[day%FEATURES.length],cover=getPressCover(ep),href='./#/press/'+id;
 const box=el('article',null,'np-feature'),pic=el('a'),img=el('img'),h=el('h2'),a=el('a',title),more=el('a','翻開外刊雜誌 →','np-go');
 pic.href=a.href=href;more.href='./#/press';pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');img.src=cover.src;img.alt='';img.width=640;img.height=380;pic.append(img);h.append(a);
 box.append(pic,h,el('p',cover.teaser),el('small','ECU 學習版改寫，資料來源：'+from+' · 插畫：ECU 外刊研究室'),more);return box;
}
function drawFront(){
 const [lead]=newest(),names=sections(articles),used=new Set([lead?.url]),parts=[];
 const section=(t,n)=>{const s=el('section',null,'np-sec'),h=el('header'),more=el('button','更多 →','np-go');more.type='button';more.setAttribute('aria-label','更多'+t+'文章');more.onclick=()=>{[...$('newsTopics').children].find(c=>c.textContent===t)?.click();$('newsTopics').scrollIntoView({block:'center'});};h.append(el('h2',t),more);
  const list=newestFirst(articles.filter(i=>i.section===t&&!used.has(i.url))).slice(0,n);for(const i of list)used.add(i.url);s.append(h,...list.map(articleRow));return s;};
 // ECU's own articles from the fuller sections; those in the thin sections stay there.
 const own=articles.filter(i=>i.source==='ECU 自編'&&articles.filter(x=>x.section===i.section&&x.source!==i.source).length>3).slice(0,4),middle=el('div'),main=feature();middle.append(main);
 if(own.length){const s=el('section',null,'np-sec np-own'),h=el('header'),more=el('button','更多 →','np-go');more.type='button';more.setAttribute('aria-label','更多 ECU 自編文章');more.onclick=()=>{turn('#articles');[...$('articleTopics').children].find(c=>c.textContent==='ECU 自編')?.click();};h.append(el('h2','ECU 自編專題'),more);s.append(h,...own.map(articleRow));for(const i of own)used.add(i.url);middle.append(s);}
 parts.push(columns('np-top',[...(lead?[leadStory(lead)]:[]),middle,section(names[0],7)]));
 parts.push(columns('',names.slice(1).map(t=>section(t,3)).filter(s=>s.querySelector('.ok-item'))));
 $('frontPage').replaceChildren(...parts);
}
function drawNews(){
 if(!articles.length)return;const q=$('newsQuery').value.trim().toLowerCase(),front=topic==='全部'&&!q;
 $('frontPage').hidden=!front;$('news-results').hidden=front;
 if(front){drawFront();$('news-results').replaceChildren();$('newsMore').hidden=true;$('newsStatus').textContent='這一頁的文章都能在站內讀完，也能點字查詞。';return;}
 const list=newestFirst(articles.filter(i=>(topic==='全部'||i.section===topic)&&(!q||(i.title+' '+i.source).toLowerCase().includes(q))));
 $('news-results').replaceChildren(...list.slice(0,limit).map(articleRow));$('newsMore').hidden=list.length<=limit;
 $('newsStatus').textContent=list.length?list.length+' 篇，都能在站內讀':'站內沒有符合的文章'+(outside().length?'，下面的外站標題有 '+outside().length+' 則':'');
}
function outside(){const q=$('newsQuery').value.trim().toLowerCase(),source=$('newsSource').value;return mix(news.filter(i=>(outTopic==='全部'||i.topic===outTopic)&&(!source||i.source===source)&&(!q||i.title.toLowerCase().includes(q))));}
function drawOutside(){
 if(!news.length)return;const list=outside();
 $('outside-results').replaceChildren(...list.slice(0,outLimit).map(row));$('outsideMore').hidden=list.length<=outLimit;
 $('outsideStatus').textContent=(list.length?list.length+' 則':'沒有符合的標題')+(updated?' · 更新於 '+new Date(updated).toLocaleString():'');
}
function sourceOptions(){const names=[...new Set(news.filter(i=>outTopic==='全部'||i.topic===outTopic).map(i=>i.source))];$('newsSource').replaceChildren(...['',...names].map(v=>{const o=el('option',v||'全部來源');o.value=v;return o;}));}
loadNews().then(r=>{
 news=r.items;updated=r.updated;
 chips($('outsideTopics'),['全部',...new Set(news.map(i=>i.topic))],outTopic,v=>{outTopic=v;outLimit=PAGE;sourceOptions();drawOutside();});sourceOptions();drawOutside();if($('newsQuery').value)drawNews();
}).catch(()=>{$('outsideStatus').textContent='外站標題暫時無法載入，請稍後重新整理。';});
$('newsQuery').oninput=()=>{limit=outLimit=PAGE;drawNews();drawOutside();};$('newsSource').onchange=()=>{outLimit=PAGE;drawOutside();};
$('newsMore').onclick=()=>{limit+=PAGE;drawNews();};$('outsideMore').onclick=()=>{outLimit+=PAGE;drawOutside();};

loadArticles().then(all=>{
 articles=all;chips($('newsTopics'),['全部',...sections(all)],topic,v=>{topic=v;limit=PAGE;drawNews();});drawNews();
 const root=$('article-results'),draw=name=>root.replaceChildren(...newestFirst(all.filter(i=>name==='全部'||i.source===name)).map(articleRow));
 chips($('articleTopics'),['全部',...new Set(all.map(i=>i.source))],'全部',draw);draw('全部');
}).catch(()=>{$('newsStatus').textContent=$('article-results').textContent='文章暫時無法載入，請稍後重新整理。';});

const textbooks=Promise.all([mountMysteryShelf($('storyBooks')),mountOpenTextbooks($('openBooks'))]);
function filterBooks(){const q=$('q').value.trim().toLowerCase(),shown=root=>[...root.querySelectorAll('article')].filter(c=>{c.hidden=!c.textContent.toLowerCase().includes(q);return !c.hidden;}).length;
 let here=0;for(const s of document.querySelectorAll('.ok-shelf')){const n=shown(s);s.hidden=!!q&&!n;here+=n;}
 const away=shown($('outsideBooks'));for(const d of document.querySelectorAll('.ok-subject')){const has=!!d.querySelector('article:not([hidden])');d.hidden=!has;d.open=!!q&&has;}
 $('outsideBooks').hidden=!away;$('outsideBooks').open=!!q&&!here&&!!away;$('count').textContent='站內可讀 '+here+' 本'+(q&&away?'，外站另有 '+away+' 個':'');}
$('q').oninput=filterBooks;textbooks.finally(filterBooks);

function drawSaved(){
 const saved=load(KEYS.saved,[]).filter(x=>safeSource(x?.url)),notes=load(KEYS.notes,{}),known=new Map([...news,...saved].map(i=>[i.url,i]));
 $('saved-news-list').replaceChildren(...(saved.length?[...saved].reverse().map(row):[el('p','還沒有收藏。在外站標題下方按「☆ 收藏」就會出現在這裡。','muted')]));
 const rows=Object.entries(notes).filter(([u,t])=>safeSource(u)&&typeof t==='string').reverse().map(([url,t])=>{const box=el('article',null,'ok-item'),a=el('a',known.get(url)?.title||url,'ok-title');a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a,el('p',t,'ok-note-text'));return box;});
 $('news-notes-list').replaceChildren(...(rows.length?rows:[el('p','還沒有筆記。','muted')]));
}
// Books and articles open in the main app's reader.
document.addEventListener('click',e=>{const b=e.target.closest('[data-open-pack],[data-open-article],[data-open-novel],[data-library-textbook]');if(!b)return;const {openPack,openArticle,openNovel,libraryTextbook,libraryTitle}=b.dataset;
 try{sessionStorage.setItem('ecu_open_request',JSON.stringify({openPack,openArticle,openNovel,libraryTextbook,libraryTitle,from:'#/paper'+(TABS.includes(location.hash.slice(1))&&location.hash.slice(1)!==TABS[0]?'/'+location.hash.slice(1):'')}));}catch{}leave('#/novels');});
$('okTheme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ecu_theme_hint',t);}catch{}};
// A shared link to one of ECU's own articles opens it straight away.
const shared=new URLSearchParams(location.search).get('feature');
if(/^[a-z0-9-]+$/.test(shared||''))loadArticles().then(all=>{const i=all.find(x=>x.url.endsWith('?feature='+shared));if(!i)return;const b=el('button');b.hidden=true;b.dataset.openArticle=i.url;document.body.append(b);history.replaceState(null,'','./open-knowledge.html');b.click();}).catch(()=>{});
showTab();
