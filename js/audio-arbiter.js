// RC5.6.5-F2: one place that decides who may make sound.
// Kinds: 'music' (background), 'voice' (NPC / listening material / TTS),
// 'embed' (YouTube / Apple Music official players), 'radio' (stream audio).
// Policy: embed/radio are foreground media and stop voice + music.
// Voice ducks music (handled by music-player) and pauses radio / YouTube.
// Music removes embeds and pauses other <audio> (handled by music-player),
// but never stops voice, so lessons keep talking over quiet music.
const EVENT='ecu:audio-claim';
let current=null;
export function claimAudio(kind){
 if(typeof window==='undefined')return;
 current=kind;
 try{window.dispatchEvent(new CustomEvent(EVENT,{detail:{kind}}));}catch{}
}
export function onAudioClaim(handler){
 if(typeof window==='undefined')return ()=>{};
 const fn=e=>{const kind=e.detail?.kind;if(kind)handler(kind,e.detail.from);};
 window.addEventListener(EVENT,fn);
 return ()=>window.removeEventListener(EVENT,fn);
}
export const currentAudioKind=()=>current;
