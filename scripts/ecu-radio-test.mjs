// ECU's own radio and television: every file is there and as long as it says, every line falls in order, and what is invented says so.
import assert from 'node:assert/strict';import {readFileSync,readdirSync,statSync} from 'node:fs';import {execFileSync} from 'node:child_process';
import {PARTS,PROGRAMMES,STATIONS,FULL_MIX,minutesOf,SHOWS,VIEWS,artOf,videoOf,runOf,onNow,lineAt} from '../js/ecu-radio.js';import {MUSIC_TRACKS} from '../js/music-tracks.js';
const root=new URL('../',import.meta.url),used=new Set(),file=u=>{const p=decodeURIComponent(new URL(u,root).pathname.split('/assets/radio/')[1].split('?')[0]);used.add(p);const s=statSync(new URL('assets/radio/'+p,root));assert(s.size>1000,p);return new URL('assets/radio/'+p,root).pathname;};
let probe=true;try{execFileSync('ffprobe',['-version'],{stdio:'ignore'});}catch{probe=false;}
const long=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();
const talked=new Set(),songs=new Set(MUSIC_TRACKS.map(t=>t.id));
for(const p of PROGRAMMES){file(artOf(p));assert(p.station&&p.title&&p.zh,p.id);const run=runOf(p);assert(run.some(x=>x.part),p.id+' has someone speaking');
 for(const x of p.parts){if(x.talk){assert(PARTS[x.talk],x.talk);talked.add(x.talk);}}
 for(const x of run)if(x.part){const f=file(x.src||x.url);if(probe)assert(Math.abs(long(f)-x.part.seconds)<.6,x.id+' is as long as it says');}}
for(const [id,p] of Object.entries(PARTS)){assert(talked.has(id)||SHOWS.some(s=>s.part===id),id+' is on a station or on television');assert(p.lines.length&&p.zh&&p.ask.length===2,id);let last=-1;for(const [at,line] of p.lines){assert(at>last&&at<p.seconds&&line.trim(),id+': '+line);last=at;}
 assert.equal(lineAt(p,p.lines.at(-1)[0]+.1),p.lines.length-1);assert(p.words.every(w=>w.length===3&&w.every(Boolean)),id);for(const [,u] of p.sources||[])assert(u.startsWith('https://'));}
const home=new Map();for(const s of STATIONS)for(const x of s.parts){const id=x.talk||x.song;assert(!home.has(id),id+' is on '+home.get(id)+' and again on '+s.id);home.set(id,s.id);}
assert.equal(new Set(STATIONS.map(s=>s.station)).size,STATIONS.length,'one card for each station');for(const x of FULL_MIX.parts)assert(home.has(x.talk||x.song),'the long mix is made of what the stations have');assert(minutesOf(FULL_MIX)>=14&&minutesOf(FULL_MIX)<=16);
for(const e of STATIONS.find(p=>p.id==='news').episodes){assert.match(e.date,/^\d{4}-\d\d-\d\d$/);for(const x of e.parts)assert(PARTS[x.talk].sources?.length&&PARTS[x.talk].date===e.date,'real news names its day and its sources');}
assert(PROGRAMMES.find(p=>p.id==='harbour-fm').parts.some(x=>x.talk&&PARTS[x.talk].fiction),'made-up news says so');
for(const s of SHOWS){file(artOf(s));file(videoOf(s));if(s.part)assert(PARTS[s.part],s.part);if(probe)assert(Math.abs(long(file(videoOf(s)))-s.seconds)<=1,s.id+' is as long as it says');if(/news/.test(s.id))assert(s.date);}
for(const v of VIEWS){file(artOf(v));file(videoOf(v));}
for(let h=0;h<24;h++)assert(onNow(h),h+' o’clock');
for(const f of readdirSync(new URL('assets/radio/',root),{recursive:true,withFileTypes:true}))if(f.isFile())assert([...used].some(u=>u.endsWith(f.name)),f.name+' is used');
const missing=PROGRAMMES.flatMap(p=>p.parts.filter(x=>x.song&&!songs.has(x.song)).map(x=>p.id+': '+x.song));assert.deepEqual(missing,[],'every song is on the record shelf');
console.log('ECU radio: '+STATIONS.length+' stations, '+STATIONS.reduce((n,s)=>n+s.episodes.length,0)+' episodes, one long mix, '+SHOWS.length+' shows, '+Object.keys(PARTS).length+' spoken parts'+(probe?'':' (lengths not measured)'));
