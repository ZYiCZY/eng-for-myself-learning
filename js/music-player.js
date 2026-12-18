// One shared background-music player for the island map and the phone's Music app.
// It lives outside the page render, so the song keeps playing while you move between screens.
// Buttons anywhere on the page talk to it through data attributes:
//   data-music-track="<id>"  play that song      data-music="toggle|next|prev|shuffle"
// and these elements are kept up to date: [data-music-label], [data-music="toggle"], [data-music-track].
import {MUSIC_TRACKS} from './music-tracks.js?v=20261217-voice2';
import {claimAudio,onAudioClaim} from './audio-arbiter.js';
onAudioClaim(kind=>{if(kind==='embed'||kind==='radio')pauseMusic();});

const PREF='ecu_music_v1';
const localTracks=[];
const allTracks=()=>[...MUSIC_TRACKS,...localTracks];
function musicDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('ecu-private-music',1);req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function musicStore(mode,operation){const db=await musicDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('tracks',mode);const req=operation(tx.objectStore('tracks'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
let restorePromise;
function restoreMusic(){return restorePromise||(restorePromise=musicStore('readonly',s=>s.getAll()).then(rows=>{for(const row of rows.slice(0,30)){if(!localTracks.some(t=>t.id===row.id))addLocalMusic(row.file,row.id);}return true;}).catch(()=>false));}
export function addLocalMusic(file,storedId){
 if(!file||!(/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(file.name))||file.size>100*1024*1024||localTracks.length>=30)return null;
 const track={id:storedId||'local-'+Date.now()+'-'+Math.random().toString(36).slice(2),title:file.name.replace(/\.[^.]+$/,''),composer:'私人音樂',mood:'本機',src:URL.createObjectURL(file),duration:'',license:'使用者自行匯入',cover:MUSIC_TRACKS[0].cover};
 localTracks.push(track);return track;
}
export function removeLocalMusic(id){
 const i=localTracks.findIndex(t=>t.id===id);if(i<0)return;
 const t=localTracks[i];if(current?.id===id){pauseMusic();if(audio){audio.removeAttribute('src');audio.load();}current=MUSIC_TRACKS[0];save();}
 localTracks.splice(i,1);URL.revokeObjectURL(t.src);paint();
}
const esc0=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let audio=null,current=null,shuffle=false,volume=0.45,ducked=false;
try{const p=JSON.parse(localStorage.getItem(PREF)||'{}');current=MUSIC_TRACKS.find(t=>t.id===p.id)||null;shuffle=!!p.shuffle;if(Number.isFinite(p.volume))volume=Math.max(0,Math.min(1,p.volume));}catch{}

const save=()=>{try{localStorage.setItem(PREF,JSON.stringify({id:current?.id||null,shuffle,volume}));}catch{}};
export const musicTracks=()=>allTracks();
export function musicState(){return {track:current||MUSIC_TRACKS[0],playing:!!audio&&!audio.paused&&!audio.ended,shuffle,volume};}
function applyVol(){if(audio)audio.volume=ducked?Math.min(volume,0.12):volume;}
export function duckMusic(on){ducked=!!on;applyVol();}

function ensure(){
 if(audio)return audio;
 audio=new Audio();audio.preload='none';audio.playsInline=true;try{audio.setAttribute('playsinline','');}catch{}
 applyVol();
 audio.addEventListener('ended',()=>nextTrack(1,true));
 for(const ev of ['play','pause','ended','error'])audio.addEventListener(ev,paint);
 return audio;
}
export function playTrack(id){
 claimAudio('music');
 try{if(typeof navigator!=='undefined'&&navigator.audioSession)navigator.audioSession.type='playback';}catch{}
 document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());
 const t=allTracks().find(x=>x.id===id)||current||MUSIC_TRACKS[0];const a=ensure();
 // Other song players on the page (e.g. an older <audio> element) stop so two songs never overlap.
 document.querySelectorAll('audio').forEach(el=>{if(el!==a&&!el.paused&&!el.closest('#humanAudioDialog'))el.pause();});
 if(current?.id!==t.id||!a.src){a.src=t.src;current=t;save();}
 applyVol();const p=a.play();paint();
 return p&&typeof p.catch==='function'?p.catch(()=>{paint();}):Promise.resolve();
}
export function pauseMusic(){if(audio)audio.pause();paint();}
export function toggleMusic(){const s=musicState();return s.playing?pauseMusic():playTrack(s.track.id);}
export function nextTrack(step=1,auto=false){
 const list=allTracks(),i=Math.max(0,list.findIndex(t=>t.id===(current||list[0]).id));
 let n=(i+step+list.length)%list.length;
 if(shuffle&&list.length>2){do{n=Math.floor(Math.random()*list.length);}while(n===i);}
 if(auto||musicState().playing||step)return playTrack(list[n].id);
}
export function setShuffle(v){shuffle=!!v;save();paint();}
export function setVolume(v){volume=Math.max(0,Math.min(1,Number(v)||0));applyVol();save();}

export function paint(){
 if(typeof document==='undefined')return;
 const s=musicState();
 const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t;},setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
 document.querySelectorAll('[data-music-label]').forEach(el=>setText(el,(s.playing?'♫ ':'')+s.track.title));
 document.querySelectorAll('[data-music="toggle"]').forEach(el=>{setText(el,s.playing?'⏸':'▶');setAttr(el,'aria-label',s.playing?'暫停音樂':'播放音樂');});
 document.querySelectorAll('[data-music="shuffle"]').forEach(el=>{setAttr(el,'aria-pressed',String(s.shuffle));el.classList.toggle('active',s.shuffle);});
 document.querySelectorAll('[data-music-track]').forEach(el=>{const on=el.dataset.musicTrack===s.track.id;el.classList.toggle('active',on);el.classList.toggle('playing',on&&s.playing);});
 document.querySelectorAll('[data-music-switch]').forEach(el=>setText(el,'♫ 音樂'+(s.playing?'開':'關')));
}

let bound=false;
export function bindMusic(){
 if(bound||typeof document==='undefined')return;bound=true;restoreMusic().then(()=>paint());
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-music-track],[data-music],[data-music-switch]');if(!b)return;
  if(b.dataset.musicTrack){const s=musicState();if(s.track.id===b.dataset.musicTrack&&s.playing)pauseMusic();else playTrack(b.dataset.musicTrack);}
  else if(b.dataset.musicSwitch!==undefined)toggleMusic();
  else if(b.dataset.music==='toggle')toggleMusic();
  else if(b.dataset.music==='next')nextTrack(1);
  else if(b.dataset.music==='prev')nextTrack(-1);
  else if(b.dataset.music==='shuffle')setShuffle(!shuffle);
 });
 document.addEventListener('input',e=>{if(e.target?.dataset?.musicVolume!==undefined)setVolume(e.target.value);});
 // Re-apply labels after every page render.
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(document.querySelector('[data-music-label],[data-music],[data-music-track],[data-music-switch]'))paint();});}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
}
export function trackListHTML(esc=esc0){
 const s=musicState();
 return '<div class="music-list">'+allTracks().map((t,i)=>'<button type="button" class="music-row'+(t.id===s.track.id?' active':'')+(t.id===s.track.id&&s.playing?' playing':'')+'" data-music-track="'+esc(t.id)+'"><span class="music-no">'+(i+1)+'</span><span class="music-text"><strong>'+esc(t.title)+'</strong><small>'+esc(t.composer)+' · '+esc(t.mood||'')+'</small></span><span class="music-dur">'+esc(t.duration||'')+'</span></button>').join('')+'</div>';
}
export function controlsHTML(){
 const s=musicState();
 return '<div class="music-controls"><button type="button" data-music="prev" aria-label="上一首">⏮</button><button type="button" data-music="toggle" aria-label="'+(s.playing?'暫停音樂':'播放音樂')+'">'+(s.playing?'⏸':'▶')+'</button><button type="button" data-music="next" aria-label="下一首">⏭</button><button type="button" data-music="shuffle" aria-pressed="'+s.shuffle+'" class="'+(s.shuffle?'active':'')+'" aria-label="隨機播放">🔀</button><label class="music-volume">音量<input type="range" min="0" max="1" step="0.05" value="'+s.volume+'" data-music-volume></label></div><p class="music-now" data-music-label>'+(s.playing?'♫ ':'')+esc0(s.track.title)+'</p>';
}

export function mountLocalMusic(root){
 if(root.dataset.localReady)return;root.dataset.localReady='1';
 const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='audio/*,.m4a,.flac,.opus';input.setAttribute('aria-label','匯入私人音樂');input.style.maxWidth='100%';
 const note=document.createElement('p');note.textContent='私人音樂儲存在此瀏覽器，不會上傳。最多 30 首，每首 100 MB；清除網站資料可能移除音樂。';
 const status=document.createElement('p');status.setAttribute('role','status');const list=document.createElement('div');
 function draw(){list.replaceChildren();for(const t of localTracks){const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const label=document.createElement('span');label.textContent=t.title;label.style.width='100%';const play=document.createElement('button');play.type='button';play.className='btn';play.textContent='播放';play.onclick=()=>{document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());playTrack(t.id);};const del=document.createElement('button');del.type='button';del.className='btn';del.textContent='移除';del.onclick=async()=>{try{await musicStore('readwrite',s=>s.delete(t.id));removeLocalMusic(t.id);draw();}catch{status.textContent='刪除失敗，請重試。';}};row.append(label,play,del);list.append(row);}}
 input.addEventListener('change',async()=>{const files=Array.from(input.files);input.disabled=true;await restoreMusic();let ok=0,bad=0,temp=0;for(const file of files){const t=addLocalMusic(file);if(!t){bad++;continue;}try{await musicStore('readwrite',s=>s.put({id:t.id,file}));ok++;}catch{temp++;}}status.textContent='已保存 '+ok+' 首；僅本次可用 '+temp+' 首；未匯入 '+bad+' 首。';input.value='';input.disabled=false;draw();});
 const h=document.createElement('h4');h.textContent='My Local Music · 私人音樂';root.append(h,note,input,status,list);input.disabled=true;restoreMusic().then(ok=>{input.disabled=false;if(!ok)status.textContent='無法讀取本機音樂庫；仍可暫時匯入。';draw();});
}
