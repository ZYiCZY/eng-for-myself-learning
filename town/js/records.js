// The record shop's real music. It is the study site's own player and list, so a song chosen here is the one on the phone, with the same hearts.
// Inside the site the page around the island plays it, and it carries on when another page opens. On its own page the island loads the player itself.
const OWN='../../js/music-player.js?v=20261217-voice2';
import {plannedOriginals,LABELS} from '../../js/ecu-originals.js?v=20261224-orig5';
import {PREVIEW_STARTS} from '../../js/preview-starts.js';
export const planned=plannedOriginals;
export const label=t=>`《${t.album}》　${LABELS[t.label].join(' ')}`;
const from=u=>new URL(u,home.location.href).href; // files are named from the page that owns the player
export const cover=t=>from(t.cover);
/* The short preview at the counter. Anything else that plays stops it, and it stops everything else. */
let clip=null,over=null;
export const sampling=()=>clip?.dataset.id||'';
export function stopSample(){const a=clip,f=over;clip=over=null;if(a){a.pause();a.removeAttribute('src');f?.();}}
export function sample(t,done){stopSample();deck.pauseMusic();tune();const a=clip=new Audio(from(t.preview||t.src));over=done;a.dataset.id=t.id;a.volume=state().volume;const end=bad=>{if(clip===a){stopSample();if(bad)done(true);}};a.onended=()=>end();if(!t.preview){const at=PREVIEW_STARTS[t.id]||0;let from=null;a.onloadedmetadata=()=>{if(at&&at<a.duration-5)a.currentTime=at;};a.onseeked=()=>{from=a.currentTime;};a.ontimeupdate=()=>{from??=a.currentTime;if(a.currentTime-from>=30)end();};} // no clip of its own: half a minute from the middle of the record
 a.onerror=()=>end(true);a.play().catch(()=>end(true));}
addEventListener('town:tune',stopSample);addEventListener('pagehide',stopSample);
let deck=null,home=null;
export async function open(){if(deck)return deck;
 try{if(window.parent!==window&&window.parent.ecuMusic){deck=window.parent.ecuMusic;home=window.parent;return deck;}}catch{/* framed by someone else */}
 const m=await import(OWN);for(const t of m.musicTracks())for(const k of ['src','cover'])if(t[k]?.startsWith('./assets/'))t[k]='.'+t[k]; // this page sits one folder deeper
 m.bindMusic();deck=m;home=window;return m;}
export const library=()=>deck;
export const duck=on=>deck?.duckMusic?.(on);
export const state=()=>deck?deck.musicState():null;
export const playing=()=>!!state()?.playing;
export const tracks=()=>deck?deck.musicTracks():[];
const tune=()=>dispatchEvent(new Event('town:tune')); // the radio and the telly make way
export const play=(id,view)=>{tune();return deck.library?deck.library.play(id,view):deck.playTrack(id);},pause=()=>deck?.pauseMusic(),next=()=>{tune();return deck.nextTrack(1);};
export const external=()=>!!deck?.externalMusicMode();
const pref=()=>{try{return JSON.parse(localStorage.getItem('ecu_music_v1'))||{};}catch{return {};}};
export const hearts=()=>new Set(Array.isArray(pref().favorites)?pref().favorites:[]);
export function heart(id){const d=home.document,b=d.createElement('button');b.hidden=true;b.dataset.musicFav=id;d.body.append(b);b.click();b.remove();} // the player keeps the hearts and listens for this button
// iPhone and iPad ignore a page's volume setting, so say so rather than show a slider that does nothing.
let fixed=null;export function volumeFixed(){if(fixed===null){const a=new Audio();a.volume=.5;fixed=Math.abs(a.volume-.5)>.01;}return fixed;}
export const volume=v=>deck.setVolume(v);
