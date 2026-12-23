// Radio, podcasts, song previews and television on the island. Every sound comes from its own public source or an official player; nothing is copied or stored here.
// Favourites are the same lists the phone keeps, so a station saved in one place is there in the other.
import {mediaLink,mediaSearch} from '../../js/media-links.js';
import {makeAir,https} from '../../js/air-player.js';
import {mountFilms} from '../../js/film-player.js';
import {mountStations,mountShows,makeShow} from '../../js/ecu-radio-view.js';
const RADIO='ecu-radio-fav-v1',PODS='ecu-pod-sub-v1',MEDIA='ecu-pocket-media-v1',POS='ecu-pod-pos-';
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];}catch{return [];}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
const two=n=>String(n).padStart(2,'0'),mins=s=>`${Math.floor(s/60)}:${two(Math.floor(s%60))}`;
/* Channels whose address we checked. The others are links, because we could not confirm an address that plays here. */
const TV=[['TED-Ed','動畫短片，英文字幕清楚','https://www.youtube.com/playlist?list=UUsooa4yRKGN_zEE8iknghZA']];
const AWAY=[['BBC Learning English','英式英文，每天幾分鐘','https://www.youtube.com/@bbclearningenglish']];
// The page around the island has its own music. Both sides announce when they start, so only one thing plays.
const EVENT='ecu:audio-claim',outer=()=>{try{return window.parent!==window&&window.parent.document?window.parent:window;}catch{return window;}};
export function claim(kind){const w=outer();try{w.dispatchEvent(new w.CustomEvent(EVENT,{detail:{kind,from:'island'}}));}catch{/* no one to tell */}}

export function makeAirwaves({el,button,sheet,toast,hush,external,hour,lines}){
 const player=outer().ecuAir||makeAir(),{say}=player;
 let tab='ecu',draw=()=>{},telly=null,show=null,film=null; // film: the player on the films page or in the cinema
 const screen=(root,o={})=>{film?.stop();const f=film=mountFilms(root,{say:lines,playing:()=>{if(external())return false;player.pause();hush();closeTelly();claim('embed');return true;},...o});show={pause:()=>f.pause()};return ()=>{f.stop();if(film===f)film=show=null;};};
 const forget=player.watch(()=>draw());addEventListener('pagehide',forget);
 function stop(){player.pause();show?.pause();if(telly)tellyPause();}
 function play(...a){hush();if(player.play(...a))closeTelly();}
 addEventListener('town:tune',()=>off());
 outer().addEventListener(EVENT,e=>{if(e.detail?.from==='island'&&e.detail.kind!=='voice')return;if(show?.loop)show.muted=true;else show?.pause();if(telly)e.detail?.kind==='voice'?tellyPause():closeTelly();});
 /* ---- the television: YouTube's own player, always in sight, small enough to walk around with ---- */
 function tellyPause(){try{telly.querySelector('iframe').contentWindow.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube.com');}catch{/* already gone */}}
 // Below the top row of buttons, however many lines they take on this screen.
 const clearOfButtons=()=>telly?.style.setProperty('--under',Math.max(...[...document.querySelectorAll('#hud nav,#hud .stats')].map(e=>e.getBoundingClientRect().bottom))+10+'px');addEventListener('resize',()=>clearOfButtons());
 function closeTelly(){telly?.remove();telly=null;}
 function watch(raw,title){if(external())return say('外部音樂模式開著。到網站手機的音樂 App 關閉後再播。');const m=mediaLink(raw,'youtube');if(!m)return say('這不是 YouTube 的影片或播放清單網址。');
  player.pause();hush();claim('embed');closeTelly();telly=el('aside');telly.id='telly';telly.setAttribute('aria-label','YouTube 官方播放器');
  const bar=el('div'),f=document.createElement('iframe'),a=el('a','','YouTube ↗'),big=button('Bigger','放大',()=>{const on=telly.classList.toggle('big');big.firstChild.textContent=on?'Smaller':'Bigger';big.lastChild.textContent=on?'縮小':'放大';});
  a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';f.src=m.src;f.title=title||'YouTube';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  bar.append(a,big,button('Turn it off','關掉',closeTelly));telly.append(bar,f);document.body.append(telly);clearOfButtons();sheet.close();toast('Press play on the telly.','在電視上按播放鍵。看不了的話，按 YouTube 到官方網站看。');}
 /* ---- looking things up ---- */
 async function get(url,as='json',ms=8000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r[as]();}finally{clearTimeout(t);}}
 async function stations(name,country){const q=new URLSearchParams({limit:'40',hidebroken:'true',order:'clickcount',reverse:'true',language:'english'});if(name)q.set('name',name);if(country)q.set('countrycode',country);
  for(const h of ['de1','nl1','at1'])try{const l=await get(`https://${h}.api.radio-browser.info/json/stations/search?${q}`,'json',6000);if(Array.isArray(l)){const seen=new Set();return l.filter(x=>https(x.url_resolved)&&!/\.m3u8(\?|$)/i.test(x.url_resolved)&&['MP3','AAC','AAC+','OGG'].includes((x.codec||'').toUpperCase())&&!seen.has(x.name.trim())&&seen.add(x.name.trim())).slice(0,20);}}catch{/* the next mirror */}
  throw Error('radio');}
 async function episodes(feed){const x=new DOMParser().parseFromString(await get(feed,'text',12000),'text/xml'),l=[...x.querySelectorAll('item')].slice(0,20).map(i=>({title:i.querySelector('title')?.textContent.trim()||'Untitled',url:https(i.querySelector('enclosure')?.getAttribute('url')||''),date:new Date(i.querySelector('pubDate')?.textContent||NaN)})).filter(e=>e.url);if(!l.length)throw Error('empty');return l;}
 /* ---- the sheet ---- */
 function open(which){if(which)tab=which;sheet('Radio & TV','電臺、電視、電影、Podcast、歌曲試聽和 YouTube',b=>{b.classList.add('menu','deck','air');
  const top=el('div','now'),name=el('b'),state=el('p','zhalways'),row=el('div','row'),go=button('Play','播放',()=>player.toggle()),speed=document.createElement('select'),tabs=el('div','tabs'),page=el('div','page');state.setAttribute('role','status');
  speed.setAttribute('aria-label','播放速度');for(const v of [.75,1,1.25,1.5]){const o=el('option','',v+'×');o.value=v;speed.append(o);}speed.onchange=()=>player.setRate(+speed.value);row.append(go,speed);top.append(name,state,row);
  const text=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
  draw=()=>{if(!b.isConnected)return;const {now,note,playing:on,rate}=player.state();text(name,now?now.title:'Nothing on yet');text(state,note||(now?'':'選一個來聽。走路和做事時會繼續播。'));text(go.firstChild,on?'Pause':'Play');text(go.lastChild,on?'暫停':'播放');row.hidden=!now;speed.hidden=!['pod','ecu'].includes(now?.kind);speed.value=String(rate);page.querySelectorAll('[data-url]').forEach(li=>{const me=li.dataset.url===now?.url;li.classList.toggle('on',me);li.firstChild.setAttribute('aria-current',me);});};
  // The one she chose keeps its green frame, playing or paused.
  const sound=(url,li)=>{li.dataset.url=https(url);li.classList.toggle('on',li.dataset.url===player.state().now?.url);return li;};
  const pressed=(box,b)=>box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  let look=0;const looking=t=>{const m=++look;page.querySelector('.found')?.replaceChildren(el('li','zhalways',t));return ()=>m===look&&page.isConnected;};
  const search=(label,fn,value='')=>{const f=el('form','type'),i=document.createElement('input'),k=el('button','','Search');i.type='search';i.maxLength=80;i.placeholder=label;i.setAttribute('aria-label',label);i.value=value;k.type='submit';f.append(i,k);f.onsubmit=e=>{e.preventDefault();i.blur();fn(i.value.trim());};return f;};
  const line=(title,sub,fn,...more)=>{const li=el('li');li.append(button(title,sub,fn,'song'),...more);return li;},heart=(on,label,fn)=>{const h=el('button','heart',on?'♥':'♡');h.type='button';h.setAttribute('aria-label',label);h.setAttribute('aria-pressed',on);h.onclick=()=>{const v=fn();h.textContent=v?'♥':'♡';h.setAttribute('aria-pressed',v);};return h;};
  const toggle=(k,field,x)=>{const l=read(k),had=l.some(y=>y[field]===x[field]);if(!write(k,had?l.filter(y=>y[field]!==x[field]):[...l,x]))say('瀏覽器空間不足，沒有存到收藏。');return !had;};
  const PAGES={
   films(){const box=el('div','fm');page.append(box);screen(box);},
   ecu(){const box=el('div','er');page.append(box);mountStations(box,{player,hour:hour(),before:()=>{hush();closeTelly();}});},
   radio(){const list=el('ul','kept found'),mine=el('ul','kept'),fav=x=>heart(read(RADIO).some(y=>y.url===x.url),'收藏 '+x.name,()=>{const v=toggle(RADIO,'url',x);own();return v;}),own=()=>{const l=read(RADIO).filter(x=>https(x.url));mine.replaceChildren(...l.map(x=>sound(x.url,line(x.name||'Radio','收藏的電臺',()=>play(x.url,x.name||'Radio','radio'),heart(true,'移除 '+x.name,()=>{const v=toggle(RADIO,'url',x);own();return v;})))));},
     find=async(q,c='')=>{const live=looking('找電臺中……');try{const l=await stations(q,c);if(live())list.replaceChildren(...(l.length?l.map(s=>sound(s.url_resolved,line(s.name.trim(),[s.country,s.tags?.split(',').slice(0,2).join('、')].filter(Boolean).join('・'),()=>play(s.url_resolved,s.name.trim(),'radio'),fav({name:s.name.trim(),url:s.url_resolved})))):[el('li','zhalways','找不到，換個字試試。')]));}catch{if(live())list.replaceChildren(el('li','zhalways','電臺目錄現在連不上，等一下再試。'));}};
    own();const quick=el('div','three');for(const [k,en,zh] of [['GB','Britain','英國'],['US','America','美國'],['AU','Australia','澳洲']]){const c=button(en,zh+'電臺',()=>{pressed(quick,c);find('',k);});quick.append(c);}
    page.append(mine,search('Station name 電臺名稱',q=>{pressed(quick);find(q);}),quick,list,el('p','zhalways','來源：Radio Browser 公開目錄。播的是電臺自己的直播，會不會通由電臺決定。'));},
   pods(){const list=el('ul','kept found'),mine=el('ul','kept'),shows=async(feed,title)=>{const live=looking('載入《'+title+'》……');try{const l=await episodes(feed);if(live())list.replaceChildren(el('li','zhalways',title+'　最新 '+l.length+' 集'),...l.map(e=>{const key=encodeURIComponent(e.url).slice(0,120);let at=0;try{at=Number(localStorage.getItem(POS+key))||0;}catch{/* from the top */}return sound(e.url,line(e.title,[isNaN(e.date)?'':e.date.toLocaleDateString('zh-TW'),at>5?'上次聽到 '+mins(at):''].filter(Boolean).join('・'),()=>play(e.url,e.title,'pod',key)));}));}catch{if(live())list.replaceChildren(el('li','zhalways','這個節目不讓別的網站讀取集數，或來源失效了。換一個節目試試。'));}},
     own=()=>mine.replaceChildren(...read(PODS).filter(x=>https(x.feed)).map(x=>line(x.name||'Podcast','訂閱中',()=>shows(x.feed,x.name||'Podcast'),heart(true,'取消訂閱 '+x.name,()=>{const v=toggle(PODS,'feed',x);own();return v;})))),
     find=async q=>{if(!q)return;const live=looking('找節目中……');try{const l=(await get('https://itunes.apple.com/search?media=podcast&limit=15&term='+encodeURIComponent(q))).results.filter(x=>https(x.feedUrl));if(live())list.replaceChildren(...(l.length?l.map(x=>line(x.collectionName,x.artistName||'',()=>shows(x.feedUrl,x.collectionName),heart(read(PODS).some(y=>y.feed===x.feedUrl),'訂閱 '+x.collectionName,()=>{const v=toggle(PODS,'feed',{name:x.collectionName,feed:x.feedUrl});own();return v;}))):[el('li','zhalways','找不到，換個字試試。')]));}catch{if(live())list.replaceChildren(el('li','zhalways','節目目錄現在連不上，等一下再試。'));}};
    own();const quick=el('div','three');for(const [en,zh] of [['6 Minute English','BBC 英語'],['Luke’s English Podcast','英式閒聊'],['TED Talks Daily','每日演講']]){const c=button(en,zh,()=>{pressed(quick,c);find(en.replace('’',"'"));});quick.append(c);}
    page.append(mine,search('Podcast name 節目名稱',q=>{pressed(quick);find(q);}),quick,list,el('p','zhalways','節目由 Apple 公開目錄搜尋，聲音來自節目自己的網站。會記住聽到哪裡。'));},
   songs(){const list=el('ul','kept found'),find=async q=>{if(!q)return;const live=looking('找歌中……');try{const l=(await get('https://itunes.apple.com/search?media=music&entity=song&limit=15&country=TW&term='+encodeURIComponent(q))).results.filter(x=>https(x.previewUrl));if(live())list.replaceChildren(...(l.length?l.map(x=>{const page1=https(x.trackViewUrl),links=el('div','links');for(const [t,h] of [['Apple Music ↗',page1],['YouTube ↗',mediaSearch(x.trackName+' '+x.artistName,'youtube')]])if(h){const a=el('a','',t);a.href=h;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}return sound(x.previewUrl,line(x.trackName,`${x.artistName}　官方試聽約 30 秒`,()=>play(x.previewUrl,x.trackName+'（試聽）','song'),links));}):[el('li','zhalways','找不到可以試聽的，換個字試試。')]));}catch{if(live())list.replaceChildren(el('li','zhalways','Apple 的歌曲目錄現在連不上，等一下再試。'));}};
    page.append(search('Song or singer 歌名或歌手',find),list,el('p','zhalways','這裡只有 Apple 提供的官方試聽片段。整首要到 Apple Music（需要訂閱），或用 YouTube 找免費的官方版本。'));},
   tv(){const ecu=el('div','er'),shows=()=>{show?.pause();show=null;ecu.replaceChildren();mountShows(ecu,s=>{const {box,video}=makeShow(document,s),back=button('All programmes','所有節目',shows,'er-small er-back');video.addEventListener('play',()=>{if(s.loop&&video.muted){closeTelly();return;}if(external()){video.pause();say('外部音樂模式開著。到網站手機的音樂 App 關閉後再播。');return;}if(s.loop){closeTelly();return;}player.pause();hush();closeTelly();claim('embed');});if(s.loop)video.addEventListener('volumechange',()=>{if(!video.muted&&external())video.muted=true;});show=video;ecu.replaceChildren(back,box);void video.play().catch(()=>{/* she presses play herself */});});};shows();
    const list=el('ul','kept'),own=()=>{const l=read(MEDIA).filter(x=>x.kind==='youtube'&&mediaLink(x.url,'youtube'));list.replaceChildren(...l.map(x=>line(x.title||x.url,'收藏的影片',()=>watch(x.url,x.title),heart(true,'移除 '+(x.title||'影片'),()=>{write(MEDIA,read(MEDIA).filter(y=>!(y.kind==='youtube'&&y.url===x.url)));own();return false;}))));};
    const paste=search('Paste a YouTube link 貼上影片或播放清單網址',v=>{const m=mediaLink(v,'youtube');if(!m)return say('這不是 YouTube 的影片或播放清單網址。');const l=read(MEDIA);if(l.length<200&&!l.some(x=>x.kind==='youtube'&&x.url===m.url))write(MEDIA,[...l,{kind:'youtube',url:m.url,title:''}]);watch(v,'');});paste.lastChild.textContent='Watch';
    const out=(t,h)=>{const a=el('a','main link');a.href=h;a.target='_blank';a.rel='noopener noreferrer';a.append(el('b','',t[0]+' ↗'),el('span','',t[1]));return a;};own();
    page.append(ecu,el('h3','','YouTube'),...TV.map(([n,zh,u])=>button(n,zh,()=>watch(u,n),'main')),paste,list,...AWAY.map(([n,zh,u])=>out([n,zh+'（到 YouTube 看，複製網址回來就能在這裡播）'],u)),el('p','zhalways','用的是 YouTube 官方播放器，廣告和能不能播都由 YouTube 決定。貼過的影片會收在這裡，和網站手機共用。'));}};
  const turnTo=k=>{tab=k;look++;show?.pause();film?.stop();show=film=null;page.textContent='';PAGES[k]();tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k));};
  for(const [k,en,zh] of [['ecu','ECU Radio','ECU 電臺'],['radio','World radio','世界電臺'],['pods','Podcasts','節目'],['songs','Songs','歌曲試聽'],['tv','Telly','電視、YouTube'],['films','Films','整部電影']]){const e=button(en,zh,()=>turnTo(k));e.dataset.k=k;tabs.append(e);}
  b.append(top,tabs,page);turnTo(tab);draw();},()=>{draw=()=>{};show?.pause();film?.stop();show=film=null;});}
 function off(){stop();closeTelly();}
 return {open,stop,off,screen,sleep(){show?.pause();if(telly)tellyPause();},playing:()=>player.state().playing}; // the radio plays on while other pages are open
}
