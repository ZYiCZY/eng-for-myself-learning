// Every original on the shelf has a real recording and cover of the stated length, and says it is AI-made; planned ones stay off the shelf.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {ORIGINALS,LABELS,originalTracks,plannedOriginals} from '../js/ecu-originals.js';
import {MUSIC_TRACKS} from '../js/music-tracks.js';
import {PREVIEW_STARTS} from '../js/preview-starts.js';
const RATES=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],HZ=[44100,48000,32000],dir='assets/music/originals/';
function seconds(b){let i=b.toString('latin1',0,3)==='ID3'?10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]):0,t=0;
 while(i+4<b.length&&b[i]===255&&(b[i+1]&0xfe)===0xfa){const hz=HZ[b[i+2]>>2&3],size=Math.floor(144000*RATES[b[i+2]>>4]/hz)+(b[i+2]>>1&1);assert(size>0,'a broken frame');t+=1152/hz;i+=size;}return t;}
assert.equal(new Set(MUSIC_TRACKS.map(t=>t.id)).size,MUSIC_TRACKS.length,'song ids repeat');
for(const o of ORIGINALS)assert(o.title&&o.artist&&o.album&&LABELS[o.label]&&/^[a-z0-9-]+$/.test(o.id),o.id);
for(const t of originalTracks()){
 assert(MUSIC_TRACKS.some(x=>x.id===t.id),t.id+' is missing from the library');assert.match(t.license,/^AI 生成/);
 const [m,s]=t.duration.split(':').map(Number),real=seconds(readFileSync(t.src));assert(Math.abs(real-(m*60+s))<2,`${t.id}: listed ${t.duration}, really ${real.toFixed(1)} s`);
 if(t.preview){const s=seconds(readFileSync(t.preview));assert(Math.abs(s-t.sample)<1&&s<real/2,`${t.id}: the preview is ${s.toFixed(1)} s`);}
 assert.equal(readFileSync(t.cover).toString('latin1',8,12),'WEBP',t.cover);
}
for(const o of plannedOriginals()){assert(!MUSIC_TRACKS.some(t=>t.id==='ecu-'+o.id));assert(!existsSync(dir+o.id+'.mp3'),o.id+' has a recording: add made and duration to its line');}
for(const f of readdirSync(dir))assert(ORIGINALS.some(o=>o.made&&(f.startsWith(o.id+'.')||o.sample&&f===o.id+'-preview.mp3')),f+' belongs to no song');
for(const t of MUSIC_TRACKS.filter(t=>!t.original)){const at=PREVIEW_STARTS[t.id];assert(at>=0&&at+30<=seconds(readFileSync(t.src))+2,`${t.id}: the preview starts inside the recording`);}
console.log(`originals: ${originalTracks().length} on the shelf, ${plannedOriginals().length} planned`);
