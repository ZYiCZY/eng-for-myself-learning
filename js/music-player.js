// One shared background-music player for the island map and the phone's Music app.
// It lives outside the page render, so the song keeps playing while you move between screens.
// Buttons anywhere on the page talk to it through data attributes:
//   data-music-track="<id>"  play that song      data-music="toggle|next|prev|shuffle"
// and these elements are kept up to date: [data-music-label], [data-music="toggle"], [data-music-track].
import {MUSIC_TRACKS} from './music-tracks.js?v=20261215-audio1';

const PREF='ecu_music_v1';
const esc0=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let audio=null,current=null,shuffle=false,volume=0.45,repeat=false,lastError='',favorites=new Set();
try{const p=JSON.parse(localStorage.getItem(PREF)||'{}');current=MUSIC_TRACKS.find(t=>t.id===p.id)||null;shuffle=!!p.shuffle;repeat=!!p.repeat;favorites=new Set(Array.isArray(p.favorites)?p.favorites:[]);if(Number.isFinite(p.volume))volume=Math.max(0,Math.min(1,p.volume));}catch{}

const save=()=>{try{localStorage.setItem(PREF,JSON.stringify({id:current?.id||null,shuffle,volume,repeat,favorites:[...favorites]}));}catch{}};
export const musicTracks=()=>MUSIC_TRACKS;
export function musicState(){return {track:current||MUSIC_TRACKS[0],playing:!!audio&&!audio.paused&&!audio.ended,shuffle,volume,repeat,lastError};}

function ensure(){
 if(audio)return audio;
 audio=new Audio();audio.preload='none';audio.volume=volume;
 audio.addEventListener('ended',()=>{if(repeat){audio.currentTime=0;playTrack(current?.id)}else nextTrack(1,true)});
 for(const ev of ['play','pause','ended'])audio.addEventListener(ev,paint);audio.addEventListener('error',()=>{lastError='音檔載入失敗（MediaError '+(audio.error?.code||'未知')+'）。請重試或切換歌曲。';paint()});
 return audio;
}
export function playTrack(id){
 const t=MUSIC_TRACKS.find(x=>x.id===id)||current||MUSIC_TRACKS[0];const a=ensure();
 // Other song players on the page (e.g. an older <audio> element) stop so two songs never overlap.
 document.querySelectorAll('audio').forEach(el=>{if(el!==a&&!el.paused&&!el.closest('#humanAudioDialog'))el.pause();});
 if(current?.id!==t.id||!a.src){a.src=t.src;current=t;save();}
 lastError='';try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}a.muted=false;a.volume=volume;const p=a.play();paint();
 return p&&typeof p.catch==='function'?p.then(()=>{lastError='';paint()}).catch(err=>{if(current?.id===t.id){lastError=err.name==='NotAllowedError'?'瀏覽器限制播放，請再次點按播放鍵。':'播放失敗：'+(err.message||err.name||'未知錯誤');paint()}}):Promise.resolve();
}
export function pauseMusic(){if(audio)audio.pause();paint();}
export function toggleMusic(){const s=musicState();return s.playing?pauseMusic():playTrack(s.track.id);}
export function nextTrack(step=1,auto=false){
 const list=MUSIC_TRACKS,i=Math.max(0,list.findIndex(t=>t.id===(current||list[0]).id));
 let n=(i+step+list.length)%list.length;
 if(shuffle&&list.length>2){do{n=Math.floor(Math.random()*list.length);}while(n===i);}
 if(auto||musicState().playing||step)return playTrack(list[n].id);
}
export function setShuffle(v){shuffle=!!v;save();paint();}
export function setVolume(v){volume=Math.max(0,Math.min(1,Number(v)||0));if(audio)audio.volume=volume;save();}

export function paint(){
 if(typeof document==='undefined')return;
 const s=musicState();
 const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t;},setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
 document.querySelectorAll('[data-music-label]').forEach(el=>setText(el,(s.playing?'♫ ':'')+s.track.title));
 document.querySelectorAll('[data-music="toggle"]').forEach(el=>{setText(el,s.playing?'⏸':'▶');setAttr(el,'aria-label',s.playing?'暫停音樂':'播放音樂');});
 document.querySelectorAll('[data-music="shuffle"]').forEach(el=>{setAttr(el,'aria-pressed',String(s.shuffle));el.classList.toggle('active',s.shuffle);});
 document.querySelectorAll('[data-music-track]').forEach(el=>{const on=el.dataset.musicTrack===s.track.id;el.classList.toggle('active',on);el.classList.toggle('playing',on&&s.playing);});
 document.querySelectorAll('[data-music-error]').forEach(el=>setText(el,lastError));document.querySelectorAll('[data-music="repeat"]').forEach(el=>{setAttr(el,'aria-pressed',String(repeat));el.classList.toggle('active',repeat)});document.querySelectorAll('[data-music-fav]').forEach(el=>{const on=favorites.has(el.dataset.musicFav);setText(el,on?'♥':'♡');setAttr(el,'aria-pressed',String(on))});document.querySelectorAll('[data-music-switch]').forEach(el=>setText(el,'♫ 音樂'+(s.playing?'開':'關')));
}

let bound=false;
export function bindMusic(){
 if(bound||typeof document==='undefined')return;bound=true;
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-music-track],[data-music],[data-music-switch],[data-music-fav]');if(!b)return;
  if(b.dataset.musicFav){const id=b.dataset.musicFav;if(favorites.has(id))favorites.delete(id);else favorites.add(id);save();paint();filterMusic(b.closest('[data-music-library]'));}
  else if(b.dataset.musicTrack){const s=musicState();if(s.track.id===b.dataset.musicTrack&&s.playing)pauseMusic();else playTrack(b.dataset.musicTrack);}
  else if(b.dataset.musicSwitch!==undefined)toggleMusic();
  else if(b.dataset.music==='toggle')toggleMusic();
  else if(b.dataset.music==='next')nextTrack(1);
  else if(b.dataset.music==='prev')nextTrack(-1);
  else if(b.dataset.music==='shuffle')setShuffle(!shuffle);
  else if(b.dataset.music==='repeat'){repeat=!repeat;save();paint()}
  else if(b.dataset.music==='favorites'){const panel=b.closest('[data-music-library]');if(panel){panel.dataset.onlyFavorites=panel.dataset.onlyFavorites==='yes'?'no':'yes';b.setAttribute('aria-pressed',String(panel.dataset.onlyFavorites==='yes'));filterMusic(panel)}}
 });
 document.addEventListener('input',e=>{if(e.target?.dataset?.musicVolume!==undefined)setVolume(e.target.value);if(e.target?.dataset?.musicSearch!==undefined)filterMusic(e.target.closest('[data-music-library]'));});
 // Re-apply labels after every page render.
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(document.querySelector('[data-music-label],[data-music],[data-music-track],[data-music-switch]'))paint();});}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
}
function filterMusic(panel){if(!panel)return;const q=(panel.querySelector('[data-music-search]')?.value||'').trim().toLowerCase(),only=panel.dataset.onlyFavorites==='yes';for(const row of panel.querySelectorAll('[data-music-item]'))row.hidden=(!!q&&!row.textContent.toLowerCase().includes(q))||(only&&!favorites.has(row.dataset.musicItem));const counter=panel.querySelector('[data-music-count]');if(counter)counter.textContent=Array.from(panel.querySelectorAll('[data-music-item]')).filter(el=>!el.hidden).length+' / '+MUSIC_TRACKS.length+' 首';}
export function trackListHTML(esc=esc0){const s=musicState();return '<div data-music-library><div class="ecu-music-search"><input class="field" type="search" data-music-search placeholder="搜尋歌曲、作曲家或風格" aria-label="搜尋音樂"><button type="button" class="btn sm" data-music="favorites" aria-pressed="false">我的收藏</button><small data-music-count>'+MUSIC_TRACKS.length+' 首</small></div><div class="music-list">'+MUSIC_TRACKS.map((t,i)=>'<div class="ecu-music-item" data-music-item="'+esc(t.id)+'"><button type="button" class="music-row'+(t.id===s.track.id?' active':'')+'" data-music-track="'+esc(t.id)+'"><span class="music-no">'+(i+1)+'</span><span class="music-text"><strong>'+esc(t.title)+'</strong><small>'+esc(t.composer)+' · '+esc(t.mood||'')+'</small></span><span class="music-dur">'+esc(t.duration||'')+'</span></button><button type="button" class="btn sm" data-music-fav="'+esc(t.id)+'" aria-label="收藏 '+esc(t.title)+'" aria-pressed="'+favorites.has(t.id)+'">'+(favorites.has(t.id)?'♥':'♡')+'</button></div>').join('')+'</div></div>'}
export function controlsHTML(){
 const s=musicState();
 return '<div class="music-controls"><button type="button" data-music="prev" aria-label="上一首">⏮</button><button type="button" data-music="toggle" aria-label="'+(s.playing?'暫停音樂':'播放音樂')+'">'+(s.playing?'⏸':'▶')+'</button><button type="button" data-music="next" aria-label="下一首">⏭</button><button type="button" data-music="shuffle" aria-pressed="'+s.shuffle+'" class="'+(s.shuffle?'active':'')+'" aria-label="隨機播放">🔀</button><button type="button" data-music="repeat" aria-label="單曲循環" aria-pressed="'+repeat+'">↻</button><label class="music-volume">音量<input type="range" min="0" max="1" step="0.05" value="'+s.volume+'" data-music-volume></label></div><p class="music-now" data-music-label>'+(s.playing?'♫ ':'')+esc0(s.track.title)+'</p><p data-music-error role="status" class="small">'+esc0(lastError)+'</p>';
}
