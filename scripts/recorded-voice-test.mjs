// Every sentence the detective bureau reads aloud, and the approved exam items, has its Gemini recording in the right accent.
import assert from 'node:assert/strict';
import {readdir,stat} from 'node:fs/promises';
import {DETECTIVE_CASES,ORIGINAL_EXTRA} from '../js/detective-cases.js';
import {fromOriginal} from '../js/detective-play.js';
import {cases,caseMeta} from '../js/original-cases.js';
import {IELTS_LISTEN} from '../js/exam-packs.js';
import {OUTPUTS} from '../js/studios.js';
import {matchRecordedAudio,matchAudio,asRecorded} from '../js/human-audio.js';
import {CHARACTER_AUDIO} from '../js/character-voice-catalog.js';
import {CHARACTER_RECORDINGS,CHARACTER_RECORDING_BASE,TONE_ONLY_RECORDINGS} from '../js/character-recordings.js';
import {EXPRESSION_STYLES} from '../js/voice-expression.js';
import {RECORDED_LINES,RECORDED_LINE_BASE} from '../js/recorded-lines-catalog.js';
const used=new Set(),line=(text,accent,at)=>{
 const [item]=matchRecordedAudio(text,{accent}).items;assert(item,at+': no recording for "'+text.slice(0,60)+'"');
 assert.equal(matchRecordedAudio(text,{accent:accent==='en-GB'?'en-US':'en-GB'}).items.length,0,at+': the other accent keeps its own voice');
 assert(item.neural&&!item.human&&/非真人/.test(item.credit),at+': labelled as an AI voice');
 assert.equal(matchAudio(text,{accent}).items.length,0,at+': a human recording would come first');used.add(item.id.slice(9));
};
const voice=c=>c.region==='us'?'en-US':'en-GB';
for(const c of DETECTIVE_CASES){
 line(c.intro[0],voice(c),c.id);line(c.end[0],voice(c),c.id);
 for(const x of Object.values(c.clues))line(x[2],voice(c),c.id);
 for(const s of c.steps){if(s.type==='talk')s.qa.forEach(q=>line(q[2],voice(c),c.id));if(s.type==='listen')line(s.text,voice(c),c.id);}
}
cases.forEach((row,i)=>{const c=fromOriginal(row,ORIGINAL_EXTRA[i],i,caseMeta[i][0]);line(c.intro[0],voice(c),row[0]);line(c.end[0],voice(c),row[0]);c.records.forEach(r=>line(r.en,voice(c),row[0]));});
line(IELTS_LISTEN.find(q=>q.id==='il-05').transcript,'en-GB','IELTS listening');
const speaking=OUTPUTS.filter(p=>p.view==='ielts'&&p.kind==='speaking'&&matchRecordedAudio(p.prompt).items.length);
assert.equal(speaking.length,6);speaking.forEach(p=>line(p.prompt,'en-GB',p.title));
const files=(await readdir(new URL('../'+RECORDED_LINE_BASE+'/',import.meta.url))).filter(f=>f.endsWith('.mp3')).map(f=>f.replace('.mp3','')).sort();
assert.deepEqual(files,Object.keys(RECORDED_LINES).sort(),'Files and catalogue match');
assert.deepEqual([...used].sort(),files,'Nothing is left unused');
for(const f of files)assert((await stat(new URL('../'+RECORDED_LINE_BASE+'/'+f+'.mp3',import.meta.url))).size>4000,f);
console.log('Recorded voices: '+files.length+' lines, right accent, labelled as AI: PASS');

// Characters with a chosen recording use it for every clip, and keep the older voice to go back to.
const clips=new Set(),older=[];let own=0;
for(const x of CHARACTER_AUDIO){
 const y=asRecorded(x);if(!Object.hasOwn(CHARACTER_RECORDINGS,x.character)){assert.equal(y,x,x.character+' keeps the approved voice');continue;}
 if(!y.older){older.push(x.id);continue;}
 assert(/^Gemini /.test(y.voice)&&/非真人/.test(y.credit)&&y.neural&&!y.human,x.id);
 for(const k of ['id','text','accent','character','expression'])assert.equal(y[k],x[k],x.id+' '+k);
 assert.equal(asRecorded(y),y);clips.add(y.url.split('/').pop());own++;
}
assert.deepEqual(older.sort(),['clarisse','george','jason','theodore'].map(n=>'cast-'+n+'-v5-11u1w93y6ml37'),'Only the shared sample sentence of these four is still the older voice');
for(const n of TONE_ONLY_RECORDINGS)for(const k of Object.keys(EXPRESSION_STYLES))clips.add(n.toLowerCase()+'-tone-'+k+'.mp3');
const kept=(await readdir(new URL('../'+CHARACTER_RECORDING_BASE,import.meta.url))).sort();
assert.deepEqual([...clips].sort(),kept,'Character files and catalogue match');
for(const f of kept)assert((await stat(new URL('../'+CHARACTER_RECORDING_BASE+f,import.meta.url))).size>2000,f);
assert.deepEqual(Object.keys(CHARACTER_RECORDINGS).filter(n=>['Harry','Adrian','Hermione','Percy','Annabeth','Cassian','Fred','Rowan','Vale','Moss'].includes(n)),[],'Approved voices are not replaced');
console.log('Character recordings: '+own+' clips from '+kept.length+' files, older voices kept: PASS');
