// Every guided case must be complete, solvable and translated. Pure data and rules; no browser.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {DETECTIVE_CASES,ORIGINAL_EXTRA} from '../js/detective-cases.js';
import {STEP,shuffled,starsFor,caseProgress,fromOriginal,deskKey} from '../js/detective-play.js';
import {cases} from '../js/original-cases.js';
import {nextMove,cleanState,chapters} from '../js/advanced-mystery.js';
const pair=(p,where)=>{assert(Array.isArray(p)&&p.length>=2&&p[0].trim()&&/[\u4e00-\u9fff]/.test(p[1]),'Needs English and Chinese: '+where+' '+JSON.stringify(p));};
const index=(i,list,where)=>assert(Number.isInteger(i)&&i>=0&&i<list.length,'Answer out of range: '+where);
assert.equal(new Set(DETECTIVE_CASES.map(c=>c.id)).size,DETECTIVE_CASES.length);
assert.equal(DETECTIVE_CASES[0].starter,true);
for(const c of DETECTIVE_CASES){
 assert(existsSync(new URL('../assets/mystery/scenes/'+c.img+'.webp',import.meta.url)),c.img);
 pair(c.intro,c.id);pair(c.end,c.id);assert(['uk','us'].includes(c.region));
 for(const [k,x] of Object.entries(c.clues)){pair([x[0],x[1]],k);pair([x[2],x[3]],k);}
 const found=new Set();
 for(const s of c.steps){
  const at=c.id+' '+s.type;assert(STEP[s.type],at);
  if(s.type==='search')for(const [k,x,y,w,h] of s.find){assert(c.clues[k],at);assert(x>=0&&y>=0&&x+w<=100&&y+h<=100,at+' '+k);found.add(k);}
  if(s.type==='talk'){s.qa.forEach(q=>{pair([q[0],q[1]],at);pair([q[2],q[3]],at);});pair(s.check.q,at);s.check.options.forEach(o=>pair(o,at));index(s.check.answer,s.check.options,at);}
  if(s.type==='order')s.items.forEach(o=>pair(o,at));
  if(s.type==='lie'){s.lines.forEach(o=>pair(o,at));index(s.wrong,s.lines,at);assert(found.has(s.clue),at+': the clue must be found before the lie');}
  if(s.type==='listen'){pair([s.text,s.zh],at);for(const q of s.qs){pair(q.q,at);index(q.answer,q.options,at);}}
  if(s.type==='match'){assert.equal(s.answer.length,s.left.length);s.answer.forEach(a=>index(a,s.right,at));}
  if(s.type==='code'){assert(/^\d{4}$/.test(s.answer));assert.equal(s.lines.length,4);}
  if(s.type==='accuse'){index(s.culprit,c.people,at);c.people.forEach((_,i)=>assert(i===s.culprit||s.no[i],at+': say why not'));assert(s.proofs.includes(s.proof));s.proofs.forEach(k=>assert(found.has(k),at+' '+k));}
  if(s.type==='report'){assert.equal((s.text.match(/\{\d\}/g)||[]).length,s.answers.length);assert.equal(new Set([...s.answers,...s.extra]).size,s.answers.length+s.extra.length);}
 }
 c.words.forEach(w=>{assert.equal(w.length,5);pair([w[0],w[3]],c.id);});
}
// The seating puzzle has exactly one answer, and it is the stored one.
{const s=DETECTIVE_CASES.find(c=>c.id==='night-train-to-edinburgh').steps[0],fits=[];
 for(const p of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])if(p[2]===2&&Math.abs(p[1]-p[2])>1)fits.push(p);
 assert.deepEqual(fits,[s.answer]);}
assert.equal(ORIGINAL_EXTRA.length,cases.length);
cases.forEach((row,i)=>{const c=fromOriginal(row,ORIGINAL_EXTRA[i],i,'uk');pair(c.intro,row[0]);c.records.forEach(r=>{pair([r.en,r.zh],row[0]);assert(r.time,row[0]);});const lie=c.steps[1];index(lie.wrong,lie.lines,row[0]);index(lie.record,c.records,row[0]);lie.lines.forEach(l=>pair(l,row[0]));c.steps[4].options.forEach(o=>pair(o,row[0]));assert.equal(c.steps[3].support.length,2);});
for(let n=2;n<9;n++)for(let seed=0;seed<30;seed++){const a=shuffled(n,seed);assert.deepEqual([...a].sort((x,y)=>x-y),[...Array(n).keys()]);assert(a.some((v,i)=>v!==i),'Never shown already solved');}
assert.deepEqual([0,1,2,4,5].map(starsFor),[3,3,2,2,1]);
// Records written by the earlier version still count as solved and never crash the new one.
const old=caseProgress('astral-case:0',5,{'astral-case:0':{read:[0,1],pins:[2],order:[0],solved:true,note:'mine'}});
assert.equal(old.solved,true);assert.equal(old.gStep,-1);assert.equal(old.note,'mine');
assert.equal(caseProgress(deskKey('x'),5,{'detective:x':{gStep:99,gFound:'bad',gSlips:'no'}}).gStep,5);
// The long case: following "next" always reaches the end of each episode.
for(let chapter=0;chapter<4;chapter++){let s=cleanState({chapter}),n=0;while(chapters[chapter].required.some(x=>!s.read.includes(x))){const m=nextMove(s);assert(m?.tab&&n++<20);const id=m.text.match(/[E]\d+/)?.[0]||chapters[chapter].required.find(x=>!s.read.includes(x));s=cleanState({...s,read:[...s.read,id]});}}
console.log('Detective cases: '+DETECTIVE_CASES.length+' new, '+cases.length+' retold; answers, clues, translations and older saves: PASS');
