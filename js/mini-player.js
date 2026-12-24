// Music and radio on every page. The ♫ button sits in the top bar (and the side menu on a wide screen) and turns while something plays; it opens a small panel that does not cover the whole page.
import * as player from './music-player.js?v=20261217-voice2';
import {mountMusicLibrary} from './music-library.js';
import {makeAir,https} from './air-player.js';
import {mountStations} from './ecu-radio-view.js';
const {musicState,paint}=player;
export const air=window.ecuAir=makeAir();
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=text;return n;};
const btn=(text,fn,cls='btn sm')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
const write=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const stations=()=>{try{const l=JSON.parse(localStorage.getItem('ecu-radio-fav-v1')||'[]');return Array.isArray(l)?l.filter(x=>x&&https(x.url)):[];}catch{return [];}};
let panel=null,opener=null,onAir=false,mine=null,update=()=>{};
/* What is on: the radio once it has been started, until a song starts. */
const now=()=>{const s=musicState(),a=air.state();if(a.playing)onAir=true;else if(s.playing)onAir=false;
 return onAir&&a.now?{air:true,title:a.now.title,sub:a.note,playing:a.playing}:{air:false,title:s.track.title,sub:s.error||[s.track.composer,s.track.performer].filter(Boolean).join('・'),playing:s.playing,cover:s.track.cover};};
/* The island is the home page; its own Radio & TV has the search. It may still be loading. */
function islandRadio(){close();window.ecuPaper?.close();document.querySelector('[data-entry="home"]')?.click();let n=0;const t=setInterval(()=>{const w=document.querySelector('#townHost iframe')?.contentWindow;if(++n>60||!document.body.classList.contains('town-home'))return clearInterval(t);if(w?.__ready){clearInterval(t);w.__town.G.air('radio');}},300);}
function close(){if(!panel)return;const inside=panel.contains(document.activeElement);panel.remove();panel=mine=null;update=()=>{};opener?.setAttribute('aria-expanded','false');if(inside)opener?.focus();}
function open(from){close();opener=from;from.setAttribute('aria-expanded','true');panel=el('section','mini-player');panel.setAttribute('aria-label','音樂與電臺');
 const top=el('div','mini-now'),art=el('span','mini-vinyl'),img=el('img'),text=el('div','mini-text'),title=el('strong'),sub=el('small','muted'),row=el('div','mini-row'),tabs=el('div','mini-tabs'),page=el('div','mini-page');
 img.alt='';sub.setAttribute('role','status');art.append(img);text.append(title,sub);
 const songs=el('div','mini-row');songs.innerHTML='<button type="button" class="btn sm" data-music="prev" aria-label="上一首">⏮</button><button type="button" class="btn sm primary" data-music="toggle"></button><button type="button" class="btn sm" data-music="next" aria-label="下一首">⏭</button><button type="button" class="btn sm" data-music="shuffle" aria-label="隨機播放">🔀</button><button type="button" class="btn sm" data-music="repeat" aria-label="單曲循環">🔂</button>';
 const radio=btn('',()=>air.toggle(),'btn sm primary');row.append(songs,radio);
 const x=btn('✕',close,'btn sm mini-close');x.setAttribute('aria-label','關閉音樂面板');top.append(art,text,x);
 const marks=()=>page.querySelectorAll('[data-url]').forEach(b=>{const on=onAir&&air.state().now?.url===b.dataset.url;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
 const PAGES={songs(){page.textContent='';const box=el('div');page.append(box);mine=mountMusicLibrary(box,{player});},
  radio(){page.textContent='';const own=el('div','er');page.append(own);mountStations(own,{player:air});page.append(el('strong','','世界電臺'));const l=stations();for(const s of l){const b=btn(s.name||'Radio',()=>{if(air.state().now?.url===https(s.url)&&air.state().playing)air.pause();else air.play(s.url,s.name||'Radio','radio');},'btn mini-station');b.dataset.url=https(s.url);page.append(b);}
   page.append(el('p','small muted',l.length?'這是妳收藏的電臺。聽單字發音或影片時，電臺會先暫停，再按一次就能繼續。':'還沒有收藏的電臺。到英語島的「Radio & TV」找到喜歡的，按 ♡ 就會出現在這裡。'),btn('到英語島找電臺和 Podcast →',islandRadio));}};
 const show=k=>{mine=null;for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.k===k);PAGES[k]();paint();update();};
 for(const [k,t] of [['songs','♫ 歌曲'],['radio','📻 電臺']]){const b=btn(t,()=>show(k));b.dataset.k=k;tabs.append(b);}
 update=()=>{const n=now();write(title,n.title);write(sub,n.sub||'');songs.hidden=n.air;radio.hidden=!n.air;write(radio,n.playing?'⏸ 暫停':'▶ 播放');art.classList.toggle('turning',n.playing);img.hidden=n.air;if(!n.air&&img.getAttribute('src')!==n.cover)img.src=n.cover;marks();mine?.update();};
 panel.append(top,row,tabs,page);document.body.append(panel);
 const r=from.getBoundingClientRect(),side=from.closest('#sidebar');panel.style.top=side?'auto':Math.max(8,r.bottom+8)+'px';if(side){panel.style.bottom='16px';panel.style.left=Math.round(side.getBoundingClientRect().right+12)+'px';panel.style.right='auto';}
 show(now().air?'radio':'songs');}
function tick(){const n=now();[...document.querySelectorAll('[data-mini-open]'),...window.ecuPaper?.buttons()||[]].forEach(b=>{b.classList.toggle('turning',n.playing);const t=n.playing?'音樂與電臺，正在播放 '+n.title:'音樂與電臺';if(b.getAttribute('aria-label')!==t)b.setAttribute('aria-label',t);});update();}
const toggle=window.ecuMini=b=>{if(panel)close();else open(b);}; // the newspaper's own ♫ button calls this too
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mini-open]');if(b)toggle(b);});
addEventListener('ecu:paper-open',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)close();});
new MutationObserver(()=>{if(panel&&document.body.classList.contains('town-home')&&!document.body.classList.contains('paper-open'))close();}).observe(document.body,{attributes:true,attributeFilter:['class']}); // the island has its own
air.watch(tick);setInterval(tick,700);tick();
