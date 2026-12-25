// Every line the friends can say has a recording, in the voice that friend has on the rest of the site, and typed lines get the right kind of answer.
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
import {LINES,HERS} from './town-voice-lines.mjs';
import {VOICED} from '../town/js/voiced.js';
import {RECORDED,PRACTICE} from '../town/js/recorded.js';
import {LINES as SAY} from '../town/js/lines.js';
import {clip,older,herWords} from '../town/js/voice.js';
import {KIND,ANSWER} from '../town/js/english.js';
const root=new URL('../',import.meta.url),names=Object.keys(ANSWER);
const missing=LINES.filter(([n,t])=>!older(n,t)).map(l=>l[0]+': '+l[1]);assert.deepEqual(missing,[],'run scripts/generate-town-voices.py');
const files=new Set();for(const [n,t] of LINES){const f=older(n,t).replace('../','').split('?')[0];files.add(f);assert(statSync(new URL(f,root)).size>1500,f);}
for(const n of names)for(const f of readdirSync(new URL(`assets/neural-audio/town/${n.toLowerCase()}/`,root)))assert(files.has(`assets/neural-audio/town/${n.toLowerCase()}/${f}`),`${n}/${f} belongs to no line`);
assert.equal(clip('Harry','No one wrote this line.'),'');assert.equal(clip('barista','Hello'),'');assert.deepEqual(Object.keys(VOICED).sort(),[...names].sort());
// The newer recordings lie on top. Each one listed exists and belongs to a line, and nobody is left half old and half new.
assert.equal(herWords('I’m on it.  (+£12)'),'I’m on it.');assert.equal(herWords('A return, please.  £4.5'),'A return, please.');assert.equal(new Set(HERS.map(l=>l[3])).size,HERS.length);
for(const n in RECORDED){const all=new Set((n==='Chloe'?HERS:LINES.filter(l=>l[0]===n)).map(l=>l[3])),keys=RECORDED[n].keys.split(' ');for(const k of keys){assert(all.has(k),n+' '+k);assert(statSync(new URL(`assets/neural-audio/recorded/town/${n.toLowerCase()}/${k}.mp3`,root)).size>1500,n+' '+k);}if(n!=='Chloe')assert.equal(keys.length,all.size,n);}
const say=new Set(Object.values(SAY).flat().map(l=>l[4]));for(const f of PRACTICE){assert(say.has(f),f);assert(statSync(new URL('assets/neural-audio/recorded/characters/'+f,root)).size>1500,f);}
const site=readFileSync(new URL('js/human-audio.js',root),'utf8'),gen=readFileSync(new URL('scripts/generate-town-voices.py',root),'utf8');
for(const n of names){const a=site.match(new RegExp(`"${n}": \\[\\s*"[^"]+",\\s*"[^"]+",\\s*"([^"]+)",\\s*([\\d.]+)`)),b=gen.match(new RegExp(`"${n}": \\("([^"]+)", ([\\d.]+)\\)`));assert(a&&b,n);assert.equal(a[1],b[1],n+' keeps the same voice');assert.equal(+a[2],+b[2],n+' keeps the same pace');}
for(const n of names){assert.equal(Object.keys(ANSWER[n]).length,19,n);for(const k in ANSWER[n])assert(ANSWER[n][k][0]&&ANSWER[n][k][1],n+' '+k);}
for(const [t,k] of Object.entries({'Nothing, just want to ask.':'askme','I have a question':'askme','Can I ask you something?':'askme','Nothing.':'nothing','never mind':'nothing','hi Harry!':'hi','Hello':'hi','Hey, are you free tonight?':'ask','How are you?':'how','What’s up?':'how','what are you doing':'doing','Can I ask you where the library is?':'ask','ok':'ok','Yes':'ok','Okay, thanks':'thanks','Yes, let’s go!':'yes','I passed my exam!':'good','I didn’t pass, I failed.':'low','I’m not happy':'low','I miss you':'love','Bye!':'bye','See you tomorrow':'bye','I’m sorry':'sorry','Sorry, I can’t come today':'no','No':'no','I don’t know':'unsure','haha':'laugh','I bought a new book today.':'tell','I don’t like rain':'tell','I hate Mondays':'tell'}))assert.equal(KIND(t),k,t);
console.log(`Voices on the island: ${LINES.length} lines, ${files.size} recordings, ${names.length} friends.`);
