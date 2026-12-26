// Music and radio on every page. The ♫ button sits in the top bar (and the side menu on a wide screen) and turns while something plays; it opens a small panel that does not cover the whole page.
import * as player from './music-player.js?v=20261217-voice2';
import {mountMusicLibrary} from './music-library.js';
import {mountWorldRadio,showStation} from './world-radio.js';
import {makeAir} from './air-player.js';
import {mountStations} from './ecu-radio-view.js?v=20261225-own1';
const {musicState,paint}=player;
export const air=window.ecuAir=makeAir();
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=text;return n;};
const btn=(text,fn,cls='btn sm')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
const write=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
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
 const songs=el('div','mini-row');songs.innerHTML='<button type="button" class="btn sm" data-music="prev" aria-label="上一首">⏮</button><button type="button" class="btn sm primary" data-music="toggle"></button><button type="button" class="btn sm" data-music="next" aria-label="下一首">⏭</button><button type="button" class="btn sm" data-music="shuffle" aria-label="隨機播放">🔀</button><button type="button" class="btn sm" data-music="loop" aria-label="循環播放">🔁</button><button type="button" class="btn sm" data-music="repeat" aria-label="單曲重播">🔂</button><small class="muted" role="status" data-music-mode></small>';
 const radio=btn('',()=>air.toggle(),'btn sm primary');row.append(songs,radio);
 const x=btn('✕',close,'btn sm mini-close');x.setAttribute('aria-label','關閉音樂面板');top.append(art,text,x);
 const fresh=()=>{const box=el('div');page.replaceChildren(box);return box;};
 const PAGES={songs(){mine=mountMusicLibrary(fresh(),{player,part:'songs'});},mine(){mine=mountMusicLibrary(fresh(),{player,part:'mine'});},
  ecu(){const own=el('div','er');fresh().append(own);mountStations(own,{player:air});},
  world(){mine=mountWorldRadio(fresh(),{player:air});page.append(btn('到英語島聽 Podcast、看電視 →',islandRadio));}};
 const show=k=>{mine=null;for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.k===k);PAGES[k]();paint();update();};
 for(const [k,t] of [['world','真實電臺'],['ecu','ECU 電臺'],['songs','歌曲'],['mine','我的音樂']]){const b=btn(t,()=>show(k));b.dataset.k=k;tabs.append(b);}
 update=()=>{const n=now();write(title,n.title);write(sub,n.sub||'');songs.hidden=n.air;radio.hidden=!n.air;write(radio,n.playing?'⏸ 暫停':'▶ 播放');art.classList.toggle('turning',n.playing);img.hidden=n.air;if(!n.air&&img.getAttribute('src')!==n.cover)img.src=n.cover;mine?.update();};
 panel.append(top,row,tabs,page);document.body.append(panel);
 const r=from.getBoundingClientRect(),side=from.closest('#sidebar');panel.style.top=side?'auto':Math.max(8,r.bottom+8)+'px';if(side){panel.style.bottom='16px';panel.style.left=Math.round(side.getBoundingClientRect().right+12)+'px';panel.style.right='auto';}
 const n=now().air&&air.state().now;if(n&&n.kind==='radio')showStation(n);show(!n?'songs':n.kind==='ecu'?'ecu':'world');}
function tick(){const n=now();[...document.querySelectorAll('[data-mini-open]'),...window.ecuPaper?.buttons()||[]].forEach(b=>{b.classList.toggle('turning',n.playing);const t=n.playing?'音樂與電臺，正在播放 '+n.title:'音樂與電臺';if(b.getAttribute('aria-label')!==t)b.setAttribute('aria-label',t);});update();}
const toggle=window.ecuMini=b=>{if(panel)close();else open(b);}; // the newspaper's own ♫ button calls this too
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mini-open]');if(b)toggle(b);});
addEventListener('ecu:paper-open',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)close();});
new MutationObserver(()=>{if(panel&&document.body.classList.contains('town-home')&&!document.body.classList.contains('paper-open'))close();}).observe(document.body,{attributes:true,attributeFilter:['class']}); // the island has its own
air.watch(tick);setInterval(tick,700);tick();
