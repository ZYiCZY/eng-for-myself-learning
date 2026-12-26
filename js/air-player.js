// Radio, podcasts and song previews: one player for the whole site. The page around the island owns it, so a station keeps playing when the island is asleep and another page is open.
// On its own page (town/) the island makes one for itself. Every sound comes from its own public source; nothing is stored but how far an episode got.
import {onAudioClaim} from './audio-arbiter.js';
import {showPlaying} from './now-playing.js';
const POS='ecu-pod-pos-',AT='ecu-radio-at-v1',EVENT='ecu:audio-claim';
const AWAY='外部音樂模式開著。到網站手機的音樂 App 關閉後再播。';
export const https=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password?x.href:'';}catch{return '';}};
const external=()=>{try{return localStorage.getItem('ecu-external-music-v1')==='1';}catch{return false;}};
export function makeAir(){
 const audio=new Audio(),listeners=new Set();audio.preload='none';
 let now=null,note='',saved=0,turn=0,rate=1,run=null,step=0;
 const changed=()=>{for(const f of listeners)try{f();}catch{listeners.delete(f);/* the page that asked is gone */}};
 const say=t=>{note=t;changed();};
 const keep=force=>{if(!now?.key||!Number.isFinite(audio.currentTime)||!force&&Date.now()-saved<5000)return;saved=Date.now();try{localStorage.setItem(POS+now.key,String(Math.floor(audio.currentTime)));}catch{/* no room: the place is not kept */}};
 const failed=()=>now.title+(run?' 讀不到。檢查網路後再按一次播放，或跳到下一段。':' 播不出來，可能是來源失效或有地區限制。換一個試試。');
 function pause(){if(audio.paused)return;keep(true);audio.pause();say('暫停：'+now.title);}
 function play(url,title,kind,key=''){
  if(external()){say(AWAY);return false;}
  const u=https(url);if(!u){say('這個來源不是安全的公開網址，不能播。');return false;}
  run=null;return begin(u,title,kind,key);
 }
 /* Where she got to on each of ECU's own stations, so that opening one again carries on instead of starting over. */
 const places=()=>{try{const v=JSON.parse(localStorage.getItem(AT)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
 function place(id,step){const v=places();if(step)v[id]=step;else delete v[id];try{localStorage.setItem(AT,JSON.stringify(v));}catch{/* no room: it starts from the top next time */}}
 const heard=id=>{const n=places()[id];return Number.isInteger(n)&&n>0?n:0;};
 /* One of the site's own radio programmes: spoken parts and songs, one after another. `run` is the list from ecu-radio.js. */
 function playRun(programme,list,at=0,from){
  if(external()){say(AWAY);return false;}
  if(!list[at])return false;
  run={programme,list};step=at;place(programme,at);const x=list[at];return begin(x.url,x.title+(x.sub?'｜'+x.sub:''),'ecu','',from??x.from);
 }
 function begin(u,title,kind,key,start=0){
  keep(true);audio.pause();window.dispatchEvent(new CustomEvent(EVENT,{detail:{kind:'radio',from:'air'}}));const me=++turn;now={title,kind,key,url:u};saved=Date.now();
  if(audio.src!==u||kind==='radio'||audio.error||audio.ended)audio.src=u;audio.defaultPlaybackRate=audio.playbackRate=kind==='pod'||kind==='ecu'&&run.list[step].part?rate:1;let from=0;try{from=key&&audio.readyState<1?Number(localStorage.getItem(POS+key))||0:0;}catch{/* starts from the top */}
  if(kind==='ecu'&&audio.readyState>0)audio.currentTime=start;
  audio.onloadedmetadata=()=>{if(me!==turn)return;if(kind==='ecu'){if(start)audio.currentTime=start;}else if(from>5&&audio.duration>from+5)audio.currentTime=from;};
  say('連線中：'+title);
  audio.play().then(()=>{if(me===turn)say('播放中：'+title);}).catch(e=>{if(me===turn&&e?.name!=='AbortError')say(e?.name==='NotAllowedError'?'瀏覽器擋下了這次播放，請再按一次。':failed());});
  return true;
 }
 audio.addEventListener('timeupdate',()=>keep());audio.addEventListener('pause',()=>{keep(true);if(now&&note.startsWith('播放中'))note='暫停：'+now.title;changed();});
 // Paused and started again from the lock screen, the words in the panel follow.
 audio.addEventListener('playing',()=>{if(now&&note.startsWith('暫停'))say('播放中：'+now.title);});
 audio.addEventListener('play',()=>{if(!now)return;const x=run?.list[step];if(!x){showPlaying(audio,{title:now.title,artist:now.kind==='pod'?'Podcast':now.kind==='radio'?'電臺':''});return;}
  const to=n=>run.list[n]?()=>playRun(run.programme,run.list,n):null;showPlaying(audio,{title:x.title,artist:x.sub,album:x.album,cover:x.cover},{prev:to(step-1),next:to(step+1)});});
 audio.addEventListener('ended',()=>{if(run&&step+1<run.list.length){playRun(run.programme,run.list,step+1);return;}if(run)place(run.programme,0);if(now?.key){try{localStorage.removeItem(POS+now.key);}catch{/* nothing kept */}now.key='';}say('播完了：'+(now?.title||''));});
 audio.addEventListener('error',()=>{if(now&&audio.getAttribute('src'))say(failed());});
 addEventListener('pagehide',()=>keep(true));
 onAudioClaim((kind,from)=>{if(from!=='air')pause();}); // music, a voice, a video or the phone's own radio: only one of them at a time
 return {play,playRun,heard,pause,say,toggle(){if(!now)return;if(!audio.paused)pause();else if(!run)play(now.url,now.title,now.kind,now.key);else if(external())say(AWAY);else playRun(run.programme,run.list,step,audio.ended||audio.error?undefined:audio.currentTime);},
  setRate(v){rate=audio.defaultPlaybackRate=audio.playbackRate=v;},
  state:()=>({now,note,rate,playing:!audio.paused,run:run&&{programme:run.programme,step},at:audio.currentTime}),
  watch(f){listeners.add(f);return ()=>listeners.delete(f);}};
}
