// What the phone shows on its lock screen, in the Dynamic Island and on headphones: the title, the picture and the previous / next buttons.
// Play and pause are left to the browser on purpose. iPhones put a paused page to sleep, so a play button answered by the page can do nothing; the browser's own one still works.
// Where tapping the card leads is decided by iOS, not here. With several web apps on the home screen it can open another one: https://developer.apple.com/forums/thread/852546
import {onAudioClaim} from './audio-arbiter.js';
const ICON=new URL('../assets/app/icon-512.png',import.meta.url).href;
const session=()=>typeof navigator!=='undefined'&&navigator.mediaSession&&typeof MediaMetadata!=='undefined'?navigator.mediaSession:null;
let owner=null;
/* A button with nothing behind it is taken away; the phone then offers its own 10-second skips. */
function button(name,fn){try{session().setActionHandler(name,fn||null);}catch{/* this browser does not have the button */}}
export function showPlaying(audio,{title,artist='',album='ECU 英語島',cover=''},{prev=null,next=null}={}){
 if(!session())return;owner=audio;
 try{session().metadata=new MediaMetadata({title,artist,album,artwork:[{src:cover?new URL(cover,document.baseURI).href:ICON}]});}catch{session().metadata=null;}
 button('previoustrack',prev);button('nexttrack',next);
}
/* A voice, a video or another app took over and ours stopped: its name and its buttons must not stay on someone else's sound. */
onAudioClaim(()=>queueMicrotask(()=>{if(!owner?.paused)return;owner=null;session().metadata=null;button('previoustrack');button('nexttrack');}));
