// Every line the friends can say has a recording, in the voice that friend has on the rest of the site, and typed lines get the right kind of answer.
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
import {LINES,HERS} from './town-voice-lines.mjs';
import {lineKey} from '../js/voice-key.js';
import {VOICED} from '../town/js/voiced.js';
import {RECORDED,PRACTICE} from '../town/js/recorded.js';
import {LINES as SAY} from '../town/js/lines.js';
import {clip,older,herWords} from '../town/js/voice.js';
import {MORE} from '../town/js/replies-more.js';
import {REACT,FOLLOW} from '../town/js/replies-reactions.js';
import {NEW_LINES,HER_LINES} from '../town/js/carry.js';
import {ELSEWHERE,WHERE} from '../town/js/life.js';
import {MISSIONS} from '../town/js/data.js';
import {KIND,ANSWER} from '../town/js/english.js';
const root=new URL('../',import.meta.url),names=Object.keys(ANSWER);
const missing=LINES.filter(([n,t])=>!older(n,t)).map(l=>l[0]+': '+l[1]);assert.deepEqual(missing,[],'run scripts/generate-town-voices.py');
const files=new Set();for(const [n,t] of LINES){const f=older(n,t).replace('../','').split('?')[0];files.add(f);assert(statSync(new URL(f,root)).size>1500,f);}
for(const n of names)for(const f of readdirSync(new URL(`assets/neural-audio/town/${n.toLowerCase()}/`,root)))assert(files.has(`assets/neural-audio/town/${n.toLowerCase()}/${f}`),`${n}/${f} belongs to no line`);
assert.equal(clip('Harry','No one wrote this line.'),'');assert.equal(clip('barista','Hello'),'');assert.deepEqual(Object.keys(VOICED).sort(),[...names].sort());
// The newer recordings lie on top. Each one listed exists and belongs to a line, and nobody is left half old and half new.
assert.equal(herWords('I’m on it.  (+£12)'),'I’m on it.');assert.equal(herWords('A return, please.  £4.5'),'A return, please.');assert.equal(new Set(HERS.map(l=>l[3])).size,HERS.length);
// A line written after the recordings were made may wait for the next session, and is silent until then. Only the later replies, the talk that carries on from the phone and the second and third errands (all after the first ten) may.
const waiting=new Set([MORE,REACT].flatMap(t=>Object.entries(t)).flatMap(([n,m])=>Object.values(m).flat().map(l=>n+lineKey(l[0]))).concat(Object.entries(FOLLOW).flatMap(([n,l])=>l.flatMap(c=>Object.values(c)).map(x=>n+lineKey(x[0])))).concat(Object.entries(NEW_LINES).flatMap(([n,l])=>l.map(x=>n+lineKey(x[0]))),HER_LINES.map(t=>'Chloe'+lineKey(t)),Object.values(MISSIONS).slice(10).flatMap(d=>[[d.who,d.ask],[d.to||d.who,d.end],[d.who,d.q],[d.who,d.no],...(d.clues||[]).map(c=>['Chloe',c])]).filter(([,l])=>l).map(([n,l])=>n+lineKey(l[0])),Object.entries(ELSEWHERE).flatMap(([n,w])=>Object.values(w).flatMap(([places,l])=>places.map(p=>n+lineKey(l[0].replace('{p}',WHERE[p][0])))))));let asked=0;
for(const n in RECORDED){const all=new Set((n==='Chloe'?HERS:LINES.filter(l=>l[0]===n)).map(l=>l[3])),keys=RECORDED[n].keys.split(' ');for(const k of keys){assert(all.has(k),n+' '+k);assert(statSync(new URL(`assets/neural-audio/recorded/town/${n.toLowerCase()}/${k}.mp3`,root)).size>1500,n+' '+k);}for(const k of all)if(!keys.includes(k)){assert(waiting.has(n+k),n+' is half old and half new: '+k);asked++;}}
const say=new Set(Object.values(SAY).flat().map(l=>l[4]));for(const f of PRACTICE){assert(say.has(f),f);assert(statSync(new URL('assets/neural-audio/recorded/characters/'+f,root)).size>1500,f);}
const site=readFileSync(new URL('js/human-audio.js',root),'utf8'),gen=readFileSync(new URL('scripts/generate-town-voices.py',root),'utf8');
for(const n of names){const a=site.match(new RegExp(`"${n}": \\[\\s*"[^"]+",\\s*"[^"]+",\\s*"([^"]+)",\\s*([\\d.]+)`)),b=gen.match(new RegExp(`"${n}": \\("([^"]+)", ([\\d.]+)\\)`));assert(a&&b,n);assert.equal(a[1],b[1],n+' keeps the same voice');assert.equal(+a[2],+b[2],n+' keeps the same pace');}
for(const n of names){assert.deepEqual(Object.keys(ANSWER[n]).sort(),Object.keys(ANSWER.Harry).sort(),n);for(const k in ANSWER[n])for(const l of ANSWER[n][k])assert(l.length===2&&l[0]&&l[1],n+' '+k);const all=Object.values(ANSWER[n]).flat().map(l=>l[0]);assert.equal(new Set(all).size,all.length,n+' says each line for one kind only');}
for(const [t,k] of Object.entries({'Nothing, just want to ask.':'askme','I have a question':'askme','Can I ask you something?':'askme','Nothing.':'nothing','never mind':'nothing','hi Harry!':'hi','Hello':'hi','Hey, are you free tonight?':'invite','How are you?':'how','What’s up?':'how','what are you doing':'doing','Can I ask you where the library is?':'book','ok':'ok','Yes':'ok','Okay, thanks':'thanks','Yes, let’s go!':'yes','I passed my exam!':'good','I didn’t pass, I failed.':'low','I’m not happy':'low','I miss you':'love','Bye!':'bye','See you tomorrow':'bye','I’m sorry':'sorry','Sorry, I can’t come today':'no','No':'no','I don’t know':'unsure','haha':'laugh','I bought a new book today.':'book','I don’t like rain':'weather','I hate Mondays':'tell','I bought a new bag':'tell','Where is Ron?':'ask','Do you like pizza?':'food','I have an exam tomorrow':'study','I can’t sleep':'sleep','What music do you like?':'music','I watched a movie last night':'film','I’m going to Japan next month':'trip','I have a cat':'animal','Tell me a joke':'joke','You’re so funny':'praise','Let’s go to the cinema':'invite','I’m bored':'bored','Merry Christmas!':'festive','Happy new year!':'festive','Who are you?':'who','What’s your favourite colour?':'taste','Can you help me?':'help','I’m so angry':'cross','Really?':'really','What do you mean?':'really','I have to work late':'work','It doesn’t work':'tell','No, thanks':'no','I want to die':'crisis','I don’t want to live anymore':'crisis'}))assert.equal(KIND(t),k,t);
console.log(`Voices on the island: ${LINES.length} lines, ${files.size} recordings, ${names.length} friends. ${asked} later replies wait for a new recording.`);
