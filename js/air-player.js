// Radio, podcasts and song previews: one player for the whole site. The page around the island owns it, so a station keeps playing when the island is asleep and another page is open.
// On its own page (town/) the island makes one for itself. Every sound comes from its own public source; nothing is stored but how far an episode got.
import {onAudioClaim} from './audio-arbiter.js';
const POS='ecu-pod-pos-',EVENT='ecu:audio-claim';
export const https=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password?x.href:'';}catch{return '';}};
const external=()=>{try{return localStorage.getItem('ecu-external-music-v1')==='1';}catch{return false;}};
export function makeAir(){
 const audio=new Audio(),listeners=new Set();audio.preload='none';
 let now=null,note='',saved=0,turn=0,rate=1;
 const changed=()=>{for(const f of listeners)try{f();}catch{listeners.delete(f);/* the page that asked is gone */}};
 const say=t=>{note=t;changed();};
 const keep=force=>{if(!now?.key||!Number.isFinite(audio.currentTime)||!force&&Date.now()-saved<5000)return;saved=Date.now();try{localStorage.setItem(POS+now.key,String(Math.floor(audio.currentTime)));}catch{/* no room: the place is not kept */}};
 function pause(){if(audio.paused)return;keep(true);audio.pause();say('暫停：'+now.title);}
 function play(url,title,kind,key=''){
  if(external()){say('外部音樂模式開著。到網站手機的音樂 App 關閉後再播。');return false;}
  const u=https(url);if(!u){say('這個來源不是安全的公開網址，不能播。');return false;}
  keep(true);audio.pause();window.dispatchEvent(new CustomEvent(EVENT,{detail:{kind:'radio',from:'air'}}));const me=++turn;now={title,kind,key,url:u};saved=Date.now();
  if(audio.src!==u||kind==='radio'||audio.error||audio.ended)audio.src=u;audio.defaultPlaybackRate=audio.playbackRate=kind==='pod'?rate:1;let from=0;try{from=key&&audio.readyState<1?Number(localStorage.getItem(POS+key))||0:0;}catch{/* starts from the top */}
  audio.onloadedmetadata=()=>{if(me===turn&&from>5&&audio.duration>from+5)audio.currentTime=from;};
  say('連線中：'+title);
  audio.play().then(()=>{if(me===turn)say('播放中：'+title);}).catch(e=>{if(me===turn&&e?.name!=='AbortError')say(e?.name==='NotAllowedError'?'瀏覽器擋下了這次播放，請再按一次。':title+' 播不出來，可能是來源失效或有地區限制。換一個試試。');});
  return true;
 }
 audio.addEventListener('timeupdate',()=>keep());audio.addEventListener('pause',()=>{keep(true);changed();});
 audio.addEventListener('ended',()=>{if(now?.key){try{localStorage.removeItem(POS+now.key);}catch{/* nothing kept */}now.key='';}say('播完了：'+(now?.title||''));});
 audio.addEventListener('error',()=>{if(now&&audio.getAttribute('src'))say(now.title+' 播不出來，可能是來源失效或有地區限制。換一個試試。');});
 addEventListener('pagehide',()=>keep(true));
 onAudioClaim((kind,from)=>{if(from!=='air')pause();}); // music, a voice, a video or the phone's own radio: only one of them at a time
 return {play,pause,say,toggle(){if(!now)return;if(audio.paused)play(now.url,now.title,now.kind,now.key);else pause();},
  setRate(v){rate=audio.defaultPlaybackRate=audio.playbackRate=v;},
  state:()=>({now,note,rate,playing:!audio.paused}),
  watch(f){listeners.add(f);return ()=>listeners.delete(f);}};
}
