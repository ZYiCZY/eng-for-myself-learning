// The friends' voices on the island: recordings made with each friend's own voice from the site (AI voices, not real people).
// Every written line has its own file, found by the words themselves. A line without one simply has no button.
import {lineKey} from '../../js/voice-key.js?v=20261215-audio1';
import {VOICED} from './voiced.js';
const BASE='../assets/neural-audio/town/',sets={};
export const clip=(who,text)=>{const v=VOICED[who];if(!v)return '';const k=lineKey(text);return (sets[who]??=new Set(v.keys.split(' '))).has(k)?`${BASE}${who.toLowerCase()}/${k}.mp3?v=${v.rev}`:'';};
/* What to read out for a line that is written the way friends text: small letters, shouting in capitals, hours in figures. */
const HOURS='twelve one two three four five six seven eight nine ten eleven'.split(' ');
export const spoken=t=>{let s=t.replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\b(\d{1,2}):00\b/g,(_,h)=>HOURS[h%12]+" o'clock").replace(/\bomw\b/gi,'on my way').replace(/\bYESSS\b/,'Yes').replace(/\btho\b/g,'though').replace(/!{2,}/g,'!').replace(/\bi\b/g,'I').replace(/&/g,'and').replace(/\b[A-Z]{2,}\b/g,w=>w==='TV'||w==='OK'?w:w.toLowerCase());
 return s.replace(/(^|[.!?…]\s+)([a-z])/g,(_,a,b)=>a+b.toUpperCase());};
export function makeVoices({claim,duck,radio,mode,quiet}){ // mode: 0 speaks by itself, 1 only when 🔊 is tapped, 2 by itself and mixed with other apps' music
 const player=new Audio();player.preload='none';let on='',mark=null;
 const lit=b=>{mark?.classList.remove('live');mark=b||null;mark?.classList.add('live');};
 const over=()=>{if(!on)return;on='';lit(null);duck(false);};
 player.addEventListener('ended',over);player.addEventListener('pause',over);player.addEventListener('error',over);
 function hush(){player.pause();over();}
 async function play(url,b){quiet();player.pause();over();try{if(navigator.audioSession)navigator.audioSession.type=mode()===2?'ambient':'playback';}catch{/* older browsers */}
  player.src=url;on=url;lit(b);claim('voice');duck(true);try{await player.play();return true;}catch(e){if(on===url&&e?.name!=='AbortError')over();return false;}}
 // iPhones only let a sound start by itself on a player that was first touched by a finger. Loading nothing is enough, and is silent.
 const wake=()=>{if(!on)player.load();};for(const e of ['pointerup','touchend','click'])addEventListener(e,wake,{capture:true,once:true});
 addEventListener('pagehide',hush);document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});
 return {hush,on:()=>on,has:clip,
  say(who,text,b){const u=clip(who,text);if(u&&mode()!==1&&!radio()&&!document.hidden)play(u,b);else hush();},
  button(who,text){const u=clip(who,text);if(!u)return null;const b=document.createElement('button');b.type='button';b.className='hear';b.textContent='🔊';b.setAttribute('aria-label',`聽 ${who} 說這句`);b.onclick=async e=>{e.stopPropagation();if(b.classList.contains('live'))return hush();if(!await play(u,b)&&b.isConnected&&!on){b.title='播不出來，再按一次試試';b.classList.add('bad');}else b.classList.remove('bad');};return b;}};
}
