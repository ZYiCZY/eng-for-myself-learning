// Every fixed text with a listen button has a recording, so the phone's own robotic voice is never used for it.
import assert from 'node:assert/strict';
import {readdir,stat} from 'node:fs/promises';
import {narration,recorded,BOOK_LEVELS,OUTSIDE_LEVELS} from './narration-lines.mjs';
import {NEURAL_LINES,NEURAL_LINE_BASE} from '../js/neural-lines-catalog.js';
import {BOOK_LINES,BOOK_LINE_BASE} from '../js/book-lines-catalog.js';
import {findOnlineWord} from '../js/human-audio.js';
const missing=(await narration([...BOOK_LEVELS,...OUTSIDE_LEVELS])).filter(x=>!recorded(x));
assert.equal(missing.length,0,missing.length+' texts need the narrator, first: "'+missing[0]?.text.slice(0,80)+'". Run scripts/generate-narration.py');
for(const [code,dir] of [['g','gb'],['u','us']]){
 const base=new URL('../'+NEURAL_LINE_BASE+'/'+dir+'/',import.meta.url),files=new Set((await readdir(base)).map(f=>f.replace('.mp3','')));
 for(const [key,codes] of Object.entries(NEURAL_LINES))if(codes.includes(code)){assert(files.has(key),dir+'/'+key+' is in the catalogue but has no file');assert((await stat(new URL(key+'.mp3',base))).size>900,dir+'/'+key+' is empty');}
}
// The long textbooks play from the other branch, and only when the site itself has no copy.
assert(BOOK_LINES.size>2000);assert.match(BOOK_LINE_BASE,/^https:\/\/raw\.githubusercontent\.com\/ZYiCZY\/eng-for-myself-learning\/voice-books\/gb$/);
for(const k of BOOK_LINES)assert(!NEURAL_LINES[k],k+' is kept twice');
// Online recordings: the right accent first, never a guess for a word with two readings, never a file from elsewhere.
const seen=[],clip=(title,url)=>({title,videoinfo:[{extmetadata:{Artist:{value:'<a>Someone</a>'},LicenseShortName:{value:'CC0'}},derivatives:[{type:'audio/mpeg',src:url}]}]});
globalThis.fetch=async u=>{seen.push(String(u));return {ok:true,json:async()=>({query:{pages:[clip('File:En-us-pendulum.ogg','https://upload.wikimedia.org/us.mp3'),clip('File:LL-Q1860 (eng)-Vealhurl-pendulum.wav','https://upload.wikimedia.org/gb.mp3'),clip('File:En-us-lantern.ogg','https://elsewhere.example/x.mp3')]}})};};
assert.equal((await findOnlineWord('pendulum','en-GB')).url,'https://upload.wikimedia.org/gb.mp3');
assert.equal((await findOnlineWord('Pendulum','en-US')).accent,'en-US');
assert.equal((await findOnlineWord('pendulum','en-GB')).speaker,'Someone');
assert.equal(await findOnlineWord('lantern'),null);assert.equal(await findOnlineWord('record'),null);assert.equal(await findOnlineWord('two words'),null);
assert(seen.every(u=>u.startsWith('https://commons.wikimedia.org/w/api.php?')));
console.log('Narration: every text has its voice');
