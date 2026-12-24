// Checks the original TOEIC-style reading bank and that timed papers stop repeating themselves.
import assert from 'node:assert/strict';
import {PART7_SETS} from '../js/toeic-reading-data.js';
import {TR5,TR6,TR7,lastSeen} from '../js/toeic-reading.js';
import {BANK,MODES,buildPaper,startTimed,timedState,timedPick,timedMove,finishTimed,renderTimed} from '../js/timed-toeic.js';
import {makePractice} from '../js/skill-lab.js';
const items=[...TR5,...TR6.flatMap(s=>s.items),...TR7.flatMap(s=>s.items)];
assert.equal(TR5.length,80);assert.equal(TR6.length,10);assert.equal(TR7.length,25);
assert.equal(new Set(BANK.map(q=>q.id)).size,BANK.length,'Ids are unique');
const spots=[0,0,0,0];
for(const q of items){
 assert.equal(q.options.length,4,q.id);assert.equal(new Set(q.options.map(x=>x.toLowerCase())).size,4,q.id+' has a repeated option');
 assert(q.options[q.answer]&&q.why&&q.skill,q.id);spots[q.answer]++;
 assert(!/[（(][A-D][)）]|第[一二三四]個選項/.test(q.why),q.id+' names an option by its place');
}
assert(spots.every(n=>n>items.length*.17&&n<items.length*.33),'Answers are spread over A to D: '+spots);
for(const q of TR5)assert.equal(q.stem.split('______').length,2,q.id);
assert.equal(new Set(TR5.map(q=>q.stem)).size,80);
for(const s of TR6){assert.equal(s.items.length,4);for(let n=1;n<=4;n++)assert.equal(s.docs[0][1].split('('+n+') ______').length,2,s.id+' blank '+n);assert.equal(s.items.filter(q=>q.stem.includes('sentence')).length,1);}
for(const [i,s] of TR7.entries())for(const [j,q] of s.items.entries()){
 assert.equal(q.options[q.answer],PART7_SETS[i].qs[j][2]);
 assert(q.evidence.length);for(const [d,quote] of q.evidence)assert(s.docs[d]?.[1].includes(quote),q.id+' evidence');
 if(q.family==='insert')for(let n=1;n<=4;n++)assert.equal(s.docs[0][1].split('['+n+']').length,2,q.id);
 if(q.skill==='跨篇定位')assert(s.docs.length>1,q.id);
}
{const all=TR7.flatMap(s=>s.items),long=all.filter(q=>q.options.every((x,i)=>i===q.answer||x.length<q.options[q.answer].length));assert(long.length<all.length*.2,'The longest option is not a giveaway: '+long.length);}
// One learner taking paper after paper.
const same=(a,b)=>a.filter(x=>b.includes(x)).length;
for(const [mode,rounds] of [['reading',5],['half',2]]){
 const mem={},hist={},save=(k,d)=>{mem[k]={...mem[k],...d};return true;},practice=r=>{hist[r.id]=r;return true;},papers=[];
 for(let i=0;i<rounds;i++){
  const now=1.8e12+i*864e5;assert(startTimed(mode,mem,save,now,hist));const s=timedState(mem),m=MODES[mode];
  assert.equal(s.ids.length,m.p5+m.p6*4+m.p7,mode);assert.equal(new Set(s.ids).size,s.ids.length);
  for(const before of papers)assert.equal(same(s.ids,before),0,mode+' round '+(i+1)+' repeats a question');
  papers.push(s.ids);assert(finishTimed(mem,save,practice,now+1000));
 }
}
{ // Answered in the drills counts as seen.
 const hist=Object.fromEntries(TR7.slice(0,20).flatMap(s=>s.items).map((q,i)=>[i,{questionId:q.id,at:'2026-12-24T00:00:00Z'}]));
 const seen=lastSeen(hist);const paper=buildPaper('reading',seen);assert(paper.filter(q=>q.part===7&&q.docs.length>1).every(q=>!seen(q.id)));
}
// A whole passage is answered on one screen; other screens are out of reach.
const mem={},save=(k,d)=>{mem[k]={...mem[k],...d};return true;};startTimed('reading',mem,save,1000,{});
assert(timedPick(0,1,mem,save,2000));assert.equal(timedPick(1,1,mem,save,2000),false);
assert(timedMove(16,mem,save,2000));for(const i of [15,16,17,18])assert(timedPick(i,0,mem,save,2000));assert.equal(timedPick(19,0,mem,save,2000),false);
const html=renderTimed(true,mem,2000);assert.equal(html.split('class="timed-q"').length,5);assert(!html.includes('正解'));
assert.equal(timedPick(16,0,mem,save,mem['timed:toeic'].deadline),false);
// A paper saved by the old version still opens.
const old={'timed:toeic':{ids:['p5-01','scenario:notice:0','scenario:notice:1','scenario:notice:2','p57-r1','p57-r2'],answers:{0:1},index:2,deadline:9e15,done:false,run:'x'}};
assert(timedState(old));assert(renderTimed(true,old,1).includes('STAFF NOTICE'));
globalThis.localStorage={getItem:()=>null,setItem(){}};
const drill=new Set();for(let i=0;i<40;i++)drill.add(makePractice('part6',{},{}).items[0].id);assert(drill.size>5,'The Part 6 drill has more than one passage');
for(let i=0;i<40;i++){const n=makePractice('part7',{},{}).items.length;assert(n>=6&&n<=10,'Part 7 drill '+n);}
console.log('TOEIC reading bank ('+items.length+' new questions), evidence, no repeats and one-screen passages: PASS '+spots);
