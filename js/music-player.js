// One shared background-music player for the island map and the phone's Music app.
// It lives outside the page render, so the song keeps playing while you move between screens.
// Buttons anywhere on the page talk to it through data attributes:
//   data-music-track="<id>"  play that song      data-music="toggle|next|prev|shuffle|loop|repeat"
// and these elements are kept up to date: [data-music-label], [data-music="toggle"], [data-music-track].
import {MUSIC_TRACKS} from './music-tracks.js?v=20261217-voice2';
import {claimAudio,onAudioClaim} from './audio-arbiter.js';
import {showPlaying} from './now-playing.js';
onAudioClaim(kind=>{if(kind==='embed'||kind==='radio'||kind==='external')pauseMusic();});

const PREF='ecu_music_v1';
const LOCAL_LIMIT=3000; // only so the list stays usable; the browser's own space usually runs out first
let externalMode=false;try{externalMode=localStorage.getItem('ecu-external-music-v1')==='1';}catch{}
export function setExternalMusicMode(on){externalMode=!!on;try{localStorage.setItem('ecu-external-music-v1',on?'1':'0');}catch{}if(on){pauseMusic();claimAudio('external');}paint();}
export const externalMusicMode=()=>externalMode;
const localTracks=[];
const allTracks=()=>[...MUSIC_TRACKS,...localTracks];
function musicDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('ecu-private-music',1);req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function musicStore(mode,operation){const db=await musicDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('tracks',mode);const req=operation(tx.objectStore('tracks'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
// Some browsers will not keep a file as a file (Safari in a private window); its bytes are kept instead.
async function keepSong(id,file,meta){try{await musicStore('readwrite',s=>s.put({id,file,meta}));}catch{const data=await file.arrayBuffer();await musicStore('readwrite',s=>s.put({id,data,name:file.name,type:file.type,lastModified:file.lastModified,meta}));}}
const songFile=row=>row.file||new File([row.data],row.name,{type:row.type,lastModified:row.lastModified});
async function fingerprint(file){try{return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');}catch{return '';}}
let restorePromise;
// Songs, playlists and hearts that came in from another device. The song that is on goes on.
async function takeIn(renamed={}){
 await restoreMusic();const rows=new Map((await musicStore('readonly',s=>s.getAll())).map(r=>[r.id,r]));
 for(const t of [...localTracks]){
  const id=renamed[t.id];if(id&&!localTracks.some(x=>x.id===id)){t.id=id;}
  const r=rows.get(t.id);if(!r){if(t.kept)forget(t.id);continue;}
  const m=r.meta||{};if(m.title)t.title=m.title;if(m.composer)t.composer=m.composer;if(m.album!==undefined)t.album=m.album;rows.delete(t.id);
 }
 for(const r of rows.values())addLocalMusic(songFile(r),r.id,r.meta);
 paint();changed();
}
if(typeof window!=='undefined'){
 window.addEventListener('ecu-files',e=>{if(e.detail.kinds.includes('song'))takeIn(e.detail.renamed).catch(err=>console.warn('Songs not refreshed',err));});
 window.addEventListener('storage',e=>{if(e.storageArea!==localStorage||e.newValue===null)return;
  if(e.key==='ecu-local-playlists-v2'){readLists();changed();}
  else if(e.key===GROUPS){readGroups();changed();}
  else if(e.key===PREF)try{const f=JSON.parse(e.newValue).favorites;if(Array.isArray(f)){favorites=new Set(f.filter(x=>typeof x==='string'));paint();changed();}}catch{/* left as it was */}
 });
}
function restoreMusic(){return restorePromise||(restorePromise=musicStore('readonly',s=>s.getAll()).then(rows=>{for(const row of rows.slice(0,LOCAL_LIMIT)){if(!localTracks.some(t=>t.id===row.id))addLocalMusic(songFile(row),row.id,row.meta);}return true;}).catch(()=>false));}
export function addLocalMusic(file,storedId,meta={}){
 if(!file||!(/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(file.name))||file.size>100*1024*1024||localTracks.length>=LOCAL_LIMIT)return null;
 if(!storedId&&localTracks.some(t=>t.file.name===file.name&&t.file.size===file.size&&t.file.lastModified===file.lastModified))return null;
 const track={file,kept:!!storedId,album:String(meta.album||'').slice(0,120),id:storedId||'local-'+Date.now()+'-'+Math.random().toString(36).slice(2),title:String(meta.title||file.name.replace(/\.[^.]+$/,'')).slice(0,120),composer:String(meta.composer||'私人音樂').slice(0,120),mood:'本機',src:URL.createObjectURL(file),duration:'',license:'使用者自行匯入',cover:MUSIC_TRACKS[0].cover};
 localTracks.push(track);return track;
}
export function removeLocalMusic(id){forget(id);paint();}
function forget(id){
 const i=localTracks.findIndex(t=>t.id===id);if(i<0)return;
 const t=localTracks[i];if(current?.id===id){pauseMusic();if(audio){audio.removeAttribute('src');audio.load();}current=MUSIC_TRACKS[0];save();}
 localTracks.splice(i,1);if(favorites.delete(id))save();URL.revokeObjectURL(t.src);
}
const esc0=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let playlistIds=[];try{const p=JSON.parse(localStorage.getItem('ecu-local-playlist-v1')||'[]');if(Array.isArray(p))playlistIds=p.filter(x=>typeof x==='string').slice(0,LOCAL_LIMIT);}catch{}
let playlists=[],activePlaylist='default';
function readLists(){try{const p=JSON.parse(localStorage.getItem('ecu-local-playlists-v2')||'null');if(Array.isArray(p?.lists)&&p.lists.length){playlists=p.lists.filter(x=>typeof x.id==='string'&&typeof x.name==='string'&&Array.isArray(x.ids)).slice(0,20);activePlaylist=p.active;}}catch{}if(!playlists.length)playlists=[{id:'default',name:'我的播放清單',ids:playlistIds}];if(!playlists.some(x=>x.id===activePlaylist))activePlaylist=playlists[0].id;playlistIds=playlists.find(x=>x.id===activePlaylist).ids;}
readLists();
function savePlaylist(){playlists.find(x=>x.id===activePlaylist).ids=playlistIds;let ok=true;try{localStorage.setItem('ecu-local-playlists-v2',JSON.stringify({lists:playlists,active:activePlaylist}));localStorage.setItem('ecu-local-playlist-v1',JSON.stringify(playlistIds));}catch{ok=false;}changed();return ok;}
// Her own categories: any song can be in one of them, the built-in ones too.
const GROUPS='ecu-music-groups-v1';
let groups=[],groupOf={};
function readGroups(){groupOf={};try{const g=JSON.parse(localStorage.getItem(GROUPS)||'null');if(Array.isArray(g?.groups))groups=g.groups.filter(x=>typeof x?.id==='string'&&typeof x.name==='string').slice(0,30);if(g?.of&&typeof g.of==='object')for(const [k,v] of Object.entries(g.of))if(groups.some(x=>x.id===v))groupOf[k]=v;}catch{}}
readGroups();
function saveGroups(){let ok=true;try{localStorage.setItem(GROUPS,JSON.stringify({groups,of:groupOf}));}catch{ok=false;}changed();return ok;}
const watchers=new Set();
function changed(){for(const w of [...watchers])try{if(w.el.isConnected)w.fn();else watchers.delete(w);}catch{watchers.delete(w);/* its page is gone */}}
// What plays after this song: '' for everything, or 'local', 'site', 'ours', 'classic', 'fav', 'list:<id>', 'group:<id>'.
let queue='';
let audio=null,current=null,shuffle=false,volume=0.45,ducked=false,repeat=false,loop=true,lastError='',favorites=new Set(),query='',onlyFavorites=false;
try{const p=JSON.parse(localStorage.getItem(PREF)||'{}');current=MUSIC_TRACKS.find(t=>t.id===p.id)||null;shuffle=!!p.shuffle;repeat=!!p.repeat;loop=p.loop!==false;if(Array.isArray(p.favorites))favorites=new Set(p.favorites.filter(x=>typeof x==='string'));if(Number.isFinite(p.volume))volume=Math.max(0,Math.min(1,p.volume));}catch{}

const save=()=>{try{localStorage.setItem(PREF,JSON.stringify({id:current?.id||null,shuffle,volume,repeat,loop,favorites:[...favorites]}));}catch{}};
export const musicTracks=()=>allTracks();
export function musicState(){return {track:current||MUSIC_TRACKS[0],playing:!!audio&&!audio.paused&&!audio.ended&&!audio.error,shuffle,volume,repeat,loop,mode:modeText(),error:lastError};}
// 🔀 the order, 🔁 whether the list starts again, 🔂 the same song again. 🔂 wins over 🔁 until it is switched off.
const modeText=()=>(shuffle?'隨機播放':'照順序播放')+'，'+(repeat?'這首一直重播':loop?'播完整份再從頭循環':'播完整份就停');
function applyVol(){if(audio)audio.volume=ducked?Math.min(volume,0.12):volume;}
export function duckMusic(on){ducked=!!on;applyVol();}

function ensure(){
 if(audio)return audio;
 audio=new Audio();audio.preload='none';audio.playsInline=true;try{audio.setAttribute('playsinline','');}catch{}
 applyVol();
 audio.addEventListener('ended',()=>repeat&&current?start(current.id):nextTrack(1,true));
 audio.addEventListener('playing',()=>{lastError='';paint();});
 audio.addEventListener('error',()=>{if(audio.getAttribute('src'))fail();});
 for(const ev of ['play','pause','ended','error'])audio.addEventListener(ev,paint);
 audio.addEventListener('play',()=>{if(!current)return;const more=upNext().length>1;showPlaying(audio,{title:current.title,artist:[current.composer,current.performer].filter(Boolean).join('・'),album:current.album||undefined,cover:current.cover},more?{prev:()=>nextTrack(-1),next:()=>nextTrack(1)}:{});});
 return audio;
}
const PLAY_BLOCKED='瀏覽器擋下了這次播放，請再按一次 ▶。';
function fail(err){
 // Switching songs or pausing before the file loads also rejects play(); that is not a failure.
 if(err?.name==='AbortError')return;
 const name='「'+(current||MUSIC_TRACKS[0]).title+'」';
 lastError=err?.name==='NotAllowedError'?PLAY_BLOCKED
  :audio?.error?.code===2||(typeof navigator!=='undefined'&&navigator.onLine===false)?name+'載入中斷，請檢查網路後再按一次 ▶。'
  :name+'播放失敗，請再按一次 ▶，或換一首。';
 paint();
}
// A song she picks herself starts a new shuffle from there.
export function playTrack(id){if(id&&id!==current?.id)order=[];return start(id);}
function start(id){
 if(externalMode){paint();return Promise.resolve(false);}
 claimAudio('music');
 try{if(typeof navigator!=='undefined'&&navigator.audioSession)navigator.audioSession.type='playback';}catch{}
 document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());
 const t=allTracks().find(x=>x.id===id)||current||MUSIC_TRACKS[0];const a=ensure();
 // Other song players on the page (e.g. an older <audio> element) stop so two songs never overlap.
 document.querySelectorAll('audio').forEach(el=>{if(el!==a&&!el.paused&&!el.closest('#humanAudioDialog'))el.pause();});
 if(current?.id!==t.id||!a.src){a.src=t.src;current=t;save();}else if(a.error||a.ended)a.load(); // a finished song is loaded again: going back to its start can leave Safari stuck at 0:00
 lastError='';applyVol();const p=a.play();paint();
 return p&&typeof p.catch==='function'?p.catch(err=>{if(current?.id===t.id)fail(err);}):Promise.resolve();
}
export function pauseMusic(){if(audio)audio.pause();paint();}
export function toggleMusic(){const s=musicState();return s.playing?pauseMusic():playTrack(s.track.id);}
const upNext=()=>{const chosen=queue?library.songs(queue):[];return chosen.length?chosen:allTracks();};
// Shuffled, every song comes once before any comes again, and ⏮ goes back to the one just heard.
let order=[];
function deal(ids){const first=ids.includes(current?.id)?[current.id]:[],rest=ids.filter(id=>id!==first[0]);for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}order=[...first,...rest];}
export function nextTrack(step=1,auto=false){
 let ids=upNext().map(t=>t.id);
 if(shuffle){if(order.length!==ids.length||ids.some(id=>!order.includes(id)))deal(ids);ids=order;}
 const at=ids.indexOf((current||MUSIC_TRACKS[0]).id),last=at===ids.length-1;
 if(auto&&last&&!loop){paint();return;}
 if(shuffle&&last&&step>0){deal(ids);ids=order;return start(ids[1%ids.length]);}
 return start(ids[at<0?0:(at+step+ids.length)%ids.length]);
}
export function setShuffle(v){shuffle=!!v;order=[];save();paint();}
export function setRepeat(v){repeat=!!v;save();paint();}
export function setLoop(v){loop=!!v;repeat=false;save();paint();}
const tapLoop=()=>setLoop(repeat||!loop);
function toggleFavorite(id){if(!favorites.delete(id))favorites.add(id);save();paint();changed();}
export function setVolume(v){volume=Math.max(0,Math.min(1,Number(v)||0));applyVol();save();}

export function paint(){
 if(typeof document==='undefined')return;
 const s=musicState();
 const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t;},setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
 document.querySelectorAll('[data-music-label]').forEach(el=>setText(el,externalMode?'外部音樂模式 · 站內音樂暫停':(s.playing?'♫ ':'')+s.track.title));
 document.querySelectorAll('[data-external-music]').forEach(el=>{setText(el,externalMode?'關閉外部音樂模式':'開啟外部音樂模式');setAttr(el,'aria-pressed',String(externalMode));});
 document.querySelectorAll('[data-music="toggle"]').forEach(el=>{setText(el,s.playing?'⏸':'▶');setAttr(el,'aria-label',s.playing?'暫停音樂':'播放音樂');});
 document.querySelectorAll('[data-music="shuffle"]').forEach(el=>{setAttr(el,'aria-pressed',String(s.shuffle));el.classList.toggle('active',s.shuffle);});
 document.querySelectorAll('[data-music="loop"]').forEach(el=>{const on=loop&&!repeat;setAttr(el,'aria-pressed',String(on));el.classList.toggle('active',on);});
 document.querySelectorAll('[data-music-mode]').forEach(el=>setText(el,modeText()));
 document.querySelectorAll('[data-music="repeat"]').forEach(el=>{setAttr(el,'aria-pressed',String(repeat));el.classList.toggle('active',repeat);});
 document.querySelectorAll('[data-music-error]').forEach(el=>{setText(el,lastError);if(el.hidden!==!lastError)el.hidden=!lastError;});
 document.querySelectorAll('[data-music-fav]').forEach(el=>{const on=favorites.has(el.dataset.musicFav);setText(el,on?'♥':'♡');setAttr(el,'aria-pressed',String(on));});
 document.querySelectorAll('[data-music-library]').forEach(filterLibrary);
 document.querySelectorAll('[data-music-track]').forEach(el=>{const on=el.dataset.musicTrack===s.track.id;el.classList.toggle('active',on);el.classList.toggle('playing',on&&s.playing);});
 document.querySelectorAll('[data-music-switch]').forEach(el=>setText(el,'♫ 音樂'+(s.playing?'開':'關')));
}

let bound=false;
export function bindMusic(){
 if(bound||typeof document==='undefined')return;bound=true;restoreMusic().then(()=>paint());
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-music-track],[data-music],[data-music-switch],[data-music-fav]');if(!b)return;
  if(b.dataset.musicFav){toggleFavorite(b.dataset.musicFav);return;}
  if(b.dataset.musicTrack){queue='';const s=musicState();if(s.track.id===b.dataset.musicTrack&&s.playing)pauseMusic();else playTrack(b.dataset.musicTrack);}
  else if(b.dataset.musicSwitch!==undefined)toggleMusic();
  else if(b.dataset.music==='toggle')toggleMusic();
  else if(b.dataset.music==='next')nextTrack(1);
  else if(b.dataset.music==='prev')nextTrack(-1);
  else if(b.dataset.music==='shuffle')setShuffle(!shuffle);
  else if(b.dataset.music==='loop')tapLoop();
  else if(b.dataset.music==='repeat')setRepeat(!repeat);
  else if(b.dataset.music==='favorites'){onlyFavorites=!onlyFavorites;paint();}
 });
 document.addEventListener('input',e=>{if(e.target?.dataset?.musicVolume!==undefined)setVolume(e.target.value);if(e.target?.dataset?.musicSearch!==undefined){query=e.target.value;paint();}});
 // Re-apply labels after every page render.
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(document.querySelector('[data-music-label],[data-music],[data-music-track],[data-music-switch]'))paint();});}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
}
const matches=t=>{
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean),text=[t.title,t.composer,t.performer,t.mood].filter(Boolean).join(' ').toLowerCase();
 return words.every(w=>text.includes(w))&&(!onlyFavorites||favorites.has(t.id));
};
const emptyText=()=>onlyFavorites&&!favorites.size?'還沒有收藏。按歌曲右邊的 ♡ 就會出現在這裡。':'找不到符合的歌曲。';
function filterLibrary(panel){
 const byId=new Map(allTracks().map(t=>[t.id,t]));let shown=0,total=0;
 panel.querySelectorAll('[data-music-item]').forEach(el=>{const t=byId.get(el.dataset.musicItem),hide=!t||!matches(t);total++;if(!hide)shown++;if(el.hidden!==hide)el.hidden=hide;});
 const set=(sel,fn)=>{const el=panel.querySelector(sel);if(el)fn(el);};
 set('[data-music-search]',el=>{if(el.value!==query)el.value=query;});
 set('[data-music="favorites"]',el=>{if(el.getAttribute('aria-pressed')!==String(onlyFavorites))el.setAttribute('aria-pressed',String(onlyFavorites));el.classList.toggle('active',onlyFavorites);});
 set('[data-music-count]',el=>{const text=shown+' / '+total+' 首';if(el.textContent!==text)el.textContent=text;});
 set('[data-music-empty]',el=>{const text=emptyText();if(el.textContent!==text)el.textContent=text;if(el.hidden!==shown>0)el.hidden=shown>0;});
}
// One searchable list for the map card and the phone; `phone` only switches the row styling.
export function trackListHTML(esc=esc0,phone=false){
 const s=musicState(),tracks=phone?MUSIC_TRACKS:allTracks(),shown=tracks.filter(matches).length;
 const css=phone?{row:'ip-track-row',no:'ip-track-num',text:'ip-track-info',dur:'small muted'}:{row:'music-row',no:'music-no',text:'music-text',dur:'music-dur'};
 return '<div class="music-library" data-music-library><div class="music-tools"><input class="field" type="search" data-music-search value="'+esc(query)+'" placeholder="搜尋歌名、作曲家或風格" aria-label="搜尋內建歌曲"><button type="button" class="btn sm'+(onlyFavorites?' active':'')+'" data-music="favorites" aria-pressed="'+onlyFavorites+'">♥ 收藏</button><small class="muted" data-music-count>'+shown+' / '+tracks.length+' 首</small></div><div class="'+(phone?'ip-music-list':'music-list')+'">'+tracks.map((t,i)=>{
  const on=t.id===s.track.id,fav=favorites.has(t.id);
  return '<div class="music-item" data-music-item="'+esc(t.id)+'"'+(matches(t)?'':' hidden')+'><button type="button" class="'+css.row+(on?' active':'')+(on&&s.playing?' playing':'')+'" data-music-track="'+esc(t.id)+'"><span class="'+css.no+'">'+(i+1)+'</span><span class="'+css.text+'"><strong>'+esc(t.title)+'</strong><small class="muted">'+esc(t.composer)+' · '+esc(t.mood||'')+'</small></span><span class="'+css.dur+'">'+esc(t.duration||'')+'</span></button><button type="button" class="music-fav" data-music-fav="'+esc(t.id)+'" aria-pressed="'+fav+'" aria-label="收藏 '+esc(t.title)+'">'+(fav?'♥':'♡')+'</button></div>';
 }).join('')+'</div><p class="small muted" data-music-empty'+(shown?' hidden':'')+'>'+emptyText()+'</p></div>';
}
export function controlsHTML(){
 const s=musicState();
 return '<div class="music-controls"><button type="button" data-music="prev" aria-label="上一首">⏮</button><button type="button" data-music="toggle" aria-label="'+(s.playing?'暫停音樂':'播放音樂')+'">'+(s.playing?'⏸':'▶')+'</button><button type="button" data-music="next" aria-label="下一首">⏭</button><button type="button" data-music="shuffle" aria-pressed="'+s.shuffle+'" class="'+(s.shuffle?'active':'')+'" aria-label="隨機播放">🔀</button><button type="button" data-music="loop" aria-pressed="'+(loop&&!repeat)+'" class="'+(loop&&!repeat?'active':'')+'" aria-label="循環播放">🔁</button><button type="button" data-music="repeat" aria-pressed="'+repeat+'" class="'+(repeat?'active':'')+'" aria-label="單曲重播">🔂</button><label class="music-volume">音量<input type="range" min="0" max="1" step="0.05" value="'+s.volume+'" data-music-volume></label></div><p class="small muted" role="status" data-music-mode>'+modeText()+'</p><p class="music-now" data-music-label>'+(s.playing?'♫ ':'')+esc0(s.track.title)+'</p><p class="music-error" role="alert" data-music-error'+(lastError?'':' hidden')+'>'+esc0(lastError)+'</p>';
}

const nameOf=(v,n)=>String(v||'').trim().slice(0,n),newId=k=>k+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
function listOf(id){return playlists.find(p=>p.id===id);}
function keepLists(){playlistIds=listOf(activePlaylist).ids;return savePlaylist();}
/* One library for every place that shows music: the ♫ panel, the island and the phone. Files stay in this browser. */
export const library={
 limit:LOCAL_LIMIT,
 ready:()=>restoreMusic(),
 watch(el,fn){watchers.add({el,fn});},
 songs(view=''){const all=allTracks(),[kind,id]=view.split(':');
  if(kind==='local')return [...localTracks];
  if(kind==='site')return [...MUSIC_TRACKS];
  if(kind==='ours')return all.filter(t=>t.original);
  if(kind==='classic')return MUSIC_TRACKS.filter(t=>!t.original);
  if(kind==='fav')return all.filter(t=>favorites.has(t.id));
  if(kind==='group')return all.filter(t=>groupOf[t.id]===id);
  if(kind==='list'){const by=new Map(all.map(t=>[t.id,t]));return (listOf(id)?.ids||[]).map(x=>by.get(x)).filter(Boolean);}
  return all;},
 play(id,view=''){queue=view;return playTrack(id);},
 isFavorite:id=>favorites.has(id),favorite:toggleFavorite,
 lists:()=>playlists.map(p=>({id:p.id,name:p.name,ids:[...p.ids]})),
 addList(name){name=nameOf(name,80);if(!name||playlists.length>=20)return '';const id=newId('list');playlists.push({id,name,ids:[]});savePlaylist();return id;},
 renameList(id,name){name=nameOf(name,80);const p=listOf(id);if(!p||!name)return false;p.name=name;return savePlaylist();},
 removeList(id){if(playlists.length<2||!listOf(id))return false;playlists=playlists.filter(p=>p.id!==id);if(activePlaylist===id)activePlaylist=playlists[0].id;if(queue==='list:'+id)queue='';return keepLists();},
 toggleInList(id,song){const p=listOf(id);if(!p)return false;p.ids=p.ids.includes(song)?p.ids.filter(x=>x!==song):[...p.ids,song];return keepLists();},
 moveInList(id,song,step){const p=listOf(id),ids=library.songs('list:'+id).map(t=>t.id),i=ids.indexOf(song),j=i+step;if(i<0||j<0||j>=ids.length)return false;[ids[i],ids[j]]=[ids[j],ids[i]];p.ids=ids;return keepLists();},
 groups:()=>groups.map(g=>({...g})),groupOf:id=>groupOf[id]||'',
 addGroup(name){name=nameOf(name,40);if(!name||groups.length>=30)return '';const had=groups.find(g=>g.name===name);if(had)return had.id;const id=newId('group');groups.push({id,name});saveGroups();return id;},
 renameGroup(id,name){name=nameOf(name,40);const g=groups.find(x=>x.id===id);if(!g||!name)return false;g.name=name;return saveGroups();},
 removeGroup(id){groups=groups.filter(g=>g.id!==id);for(const k of Object.keys(groupOf))if(groupOf[k]===id)delete groupOf[k];if(queue==='group:'+id)queue='';return saveGroups();},
 setGroup(song,id){if(id&&groups.some(g=>g.id===id))groupOf[song]=id;else delete groupOf[song];return saveGroups();},
 async edit(id,meta){const t=localTracks.find(x=>x.id===id);if(!t)return false;const m={title:nameOf(meta.title,120)||t.title,composer:nameOf(meta.composer,120)||'私人音樂',album:nameOf(meta.album,120)};try{await keepSong(id,t.file,m);}catch{return false;}Object.assign(t,m);paint();changed();return true;},
 remove:id=>library.removeMany([id]),
 // All of them or none: one transaction. Only songs she brought in can be deleted.
 async removeMany(ids){const gone=new Set(ids.filter(id=>localTracks.some(t=>t.id===id)));if(!gone.size)return false;
  try{await musicStore('readwrite',s=>{let r;for(const id of gone)r=s.delete(id);return r;});}catch{return false;}
  for(const id of gone){forget(id);delete groupOf[id];}for(const p of playlists)p.ids=p.ids.filter(x=>!gone.has(x));keepLists();saveGroups();paint();return true;},
 // step(done) is told after each file. ok: kept in this browser. temp: plays until the page closes. The rest were not taken, by reason.
 async importFiles(files,step=()=>{}){await restoreMusic();const n={ok:0,temp:0,same:0,big:0,kind:0,full:0,ids:[]};let at=0;
  for(const file of files){step(at++);if(file.size>100*1024*1024){n.big++;continue;}if(localTracks.length>=LOCAL_LIMIT){n.full++;continue;}
   const hash=await fingerprint(file);let twin=false;if(hash)for(const t of localTracks.filter(t=>t.file.size===file.size)){t.hash=t.hash||await fingerprint(t.file);if(t.hash===hash){twin=true;break;}}
   if(twin){n.same++;continue;}const t=addLocalMusic(file);if(!t){n.kind++;continue;}t.hash=hash;n.ids.push(t.id);
   try{await keepSong(t.id,file);t.kept=true;n.ok++;}catch{n.temp++;}}
  paint();changed();return n;}
};

export function mountLocalMusic(root){
 if(root.dataset.localReady)return;root.dataset.localReady='1';
 const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='audio/*,.m4a,.flac,.opus';input.setAttribute('aria-label','匯入私人音樂');input.style.maxWidth='100%';
 const note=document.createElement('p');note.textContent='私人音樂存在此瀏覽器。登入「帳號備份」後會放進你自己的帳號，不會公開。最多 '+LOCAL_LIMIT+' 首，每首 100 MB；清除網站資料可能移除音樂。';
 const status=document.createElement('p');status.setAttribute('role','status');const list=document.createElement('div');
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.className='btn';b.onclick=fn;return b;};
 const search=el('input');search.className='field';search.placeholder='搜尋歌曲、歌手、專輯';search.setAttribute('aria-label','搜尋私人音樂');search.style.width='100%';
 const sort=el('select');sort.setAttribute('aria-label','音樂排序');for(const [v,t] of [['recent','匯入順序'],['title','歌曲名稱'],['composer','歌手'],['album','專輯']]){const o=el('option',t);o.value=v;sort.append(o);}
 const storage=el('p'),quota=el('p'),playlist=el('div');
 async function estimate(){try{const e=await navigator.storage.estimate();quota.textContent='網站剩餘估計空間：'+Math.max(0,(e.quota-e.usage)/1048576).toFixed(0)+' MB（非保證容量）';}catch{quota.textContent='瀏覽器未提供容量估算。';}}
 function draw(){estimate();list.replaceChildren();playlist.replaceChildren(el('h4','我的播放清單'));const chooser=el('select');chooser.setAttribute('aria-label','選擇播放清單');for(const p of playlists){const o=el('option',p.name);o.value=p.id;chooser.append(o);}chooser.value=activePlaylist;chooser.onchange=()=>{savePlaylist();activePlaylist=chooser.value;playlistIds=playlists.find(p=>p.id===activePlaylist).ids;savePlaylist();draw();};const pname=el('input');pname.className='field';pname.maxLength=80;pname.placeholder='播放清單名稱';pname.setAttribute('aria-label','播放清單名稱');playlist.append(chooser,pname,btn('新增清單',()=>{const name=pname.value.trim();if(!name||playlists.length>=20){status.textContent='請輸入名稱，最多 20 個清單。';return;}savePlaylist();activePlaylist='list-'+Date.now();playlistIds=[];playlists.push({id:activePlaylist,name,ids:playlistIds});savePlaylist();draw();}),btn('重新命名',()=>{if(!pname.value.trim())return;playlists.find(p=>p.id===activePlaylist).name=pname.value.trim();savePlaylist();draw();}),btn('刪除清單',()=>{if(playlists.length===1){status.textContent='至少保留一個清單。';return;}if(!confirm('刪除此播放清單？音檔不會刪除。'))return;playlists=playlists.filter(p=>p.id!==activePlaylist);activePlaylist=playlists[0].id;playlistIds=playlists[0].ids;savePlaylist();draw();}));const query=search.value.trim().toLowerCase();const tracks=localTracks.filter(t=>[t.title,t.composer,t.album].some(v=>v.toLowerCase().includes(query)));if(sort.value!=='recent')tracks.sort((a,b)=>a[sort.value].localeCompare(b[sort.value]));
 storage.textContent=localTracks.length+' / '+LOCAL_LIMIT+' 首 · 音檔 '+(localTracks.reduce((n,t)=>n+t.file.size,0)/1048576).toFixed(1)+' MB';
 for(const t of tracks){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const label=el('span',t.title+' · '+t.composer+(t.album?' · '+t.album:''));label.style.width='100%';
 const edit=el('div');edit.hidden=true;edit.style.width='100%';const fields=['title','composer','album'].map((k,i)=>{const f=el('input');f.className='field';f.value=t[k];f.maxLength=120;f.setAttribute('aria-label',['歌曲名稱','歌手','專輯'][i]);f.style.width='100%';edit.append(f);return f;});
 edit.append(btn('儲存資料',async()=>{const meta={title:fields[0].value.trim()||t.title,composer:fields[1].value.trim()||'私人音樂',album:fields[2].value.trim()};if(await library.edit(t.id,meta))draw();else status.textContent='歌曲資料保存失敗。';}));
 row.append(label,btn('播放',()=>{queue='';playTrack(t.id);}),btn('編輯',()=>{edit.hidden=!edit.hidden;}),btn(playlistIds.includes(t.id)?'移出清單':'加入清單',()=>{playlistIds=playlistIds.includes(t.id)?playlistIds.filter(id=>id!==t.id):[...playlistIds,t.id];if(!savePlaylist())status.textContent='清單僅本次有效。';draw();}),btn('下載原始音檔',()=>{const a=el('a');a.href=t.src;a.download=t.file.name;a.click();}),btn('移除',async()=>{if(await library.remove(t.id))draw();else status.textContent='刪除失敗，請重試。';}),edit);list.append(row);}
 const selected=library.songs('list:'+activePlaylist);if(!selected.length)playlist.append(el('p','尚未加入歌曲。'));else{playlist.append(btn('播放清單',()=>{queue='list:'+activePlaylist;playTrack(selected[0].id);}));for(const t of selected){const row=el('div');row.append(el('span',t.title));for(const [label,step] of [['上移',-1],['下移',1]])row.append(btn(label,()=>{const i=playlistIds.indexOf(t.id),j=i+step;if(j<0||j>=playlistIds.length)return;[playlistIds[i],playlistIds[j]]=[playlistIds[j],playlistIds[i]];savePlaylist();draw();}));playlist.append(row);}}
 }
 search.oninput=draw;sort.onchange=draw;
 const exportMeta=btn('匯出音樂資料 JSON',()=>{const data={type:'ecu-local-music-metadata',version:1,tracks:localTracks.map(t=>({id:t.id,filename:t.file.name,size:t.file.size,lastModified:t.file.lastModified,title:t.title,composer:t.composer,album:t.album})),playlist:playlistIds,playlists:playlists.map(p=>({id:p.id,name:p.name,ids:p.ids})),groups,groupOf};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='ecu-music-metadata.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});

 const importMeta=btn('還原音樂資料 JSON',()=>{const picker=el('input');picker.type='file';picker.accept='.json,application/json';picker.onchange=async()=>{try{const file=picker.files[0];if(!file||file.size>8*1048576)throw Error();const data=JSON.parse(await file.text());if(data.type!=='ecu-local-music-metadata'||data.version!==1||!Array.isArray(data.tracks)||data.tracks.length>LOCAL_LIMIT)throw Error();await restoreMusic();const map=new Map();let count=0;for(const x of data.tracks){if(!x||typeof x.id!=='string')continue;const matches=localTracks.filter(t=>t.file.name===x.filename&&t.file.size===x.size&&(x.lastModified===undefined||t.file.lastModified===x.lastModified));if(matches.length!==1)continue;const t=matches[0];const meta={title:String(x.title||t.title).slice(0,120),composer:String(x.composer||t.composer).slice(0,120),album:String(x.album||'').slice(0,120)};await keepSong(t.id,t.file,meta);Object.assign(t,meta);map.set(x.id,t.id);count++;}if(Array.isArray(data.playlist)){playlistIds=[...new Set([...playlistIds,...data.playlist.map(id=>map.get(id)).filter(Boolean)])].slice(0,LOCAL_LIMIT);savePlaylist();}if(Array.isArray(data.playlists)){for(const p of data.playlists.slice(0,20)){if(!p||typeof p.name!=='string'||!Array.isArray(p.ids)||playlists.length>=20)continue;const ids=[...new Set(p.ids.map(id=>map.get(id)).filter(Boolean))];if(!ids.length||playlists.some(x=>x.name===p.name&&JSON.stringify(x.ids)===JSON.stringify(ids)))continue;playlists.push({id:'import-'+Date.now()+'-'+playlists.length,name:p.name.slice(0,80),ids});}savePlaylist();}if(Array.isArray(data.groups)&&data.groupOf&&typeof data.groupOf==='object'){for(const g of data.groups.slice(0,30)){if(!g||typeof g.name!=='string')continue;const mine=groups.find(x=>x.name===g.name.slice(0,40))?.id||library.addGroup(g.name);if(!mine)continue;for(const [k,v] of Object.entries(data.groupOf)){const id=map.get(k)||(MUSIC_TRACKS.some(t=>t.id===k)?k:'');if(v===g.id&&id)groupOf[id]=mine;}}saveGroups();}paint();draw();status.textContent='已還原 '+count+' 首資料；未配對 '+(data.tracks.length-count)+' 首。請先匯入原始音檔。';}catch{status.textContent='還原失敗，部分資料可能已保存；請檢查備份。';}};picker.click();});
 input.addEventListener('change',async()=>{const files=Array.from(input.files);input.disabled=true;const n=await library.importFiles(files);status.textContent='已保存 '+n.ok+' 首；僅本次可用 '+n.temp+' 首；未匯入（重複、格式或容量限制） '+(n.same+n.big+n.kind+n.full)+' 首。';input.value='';input.disabled=false;draw();});
 const h=document.createElement('h4');h.textContent='My Local Music · 私人音樂';root.append(h,note,input,status,storage,quota,search,sort,exportMeta,importMeta,list,playlist);input.disabled=true;restoreMusic().then(ok=>{input.disabled=false;if(!ok)status.textContent='無法讀取本機音樂庫；仍可暫時匯入。';draw();library.watch(root,draw);});
}
