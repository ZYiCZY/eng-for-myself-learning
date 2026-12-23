// The island's English: three levels that line up, words that really appear, and typed answers that find the right reply.
import assert from 'node:assert/strict';
import {LEVELS,levelOf,levelled,TALK_LEVELS,GLOSS,PHRASES,pieces,check,closest,KIND,ANSWER} from '../town/js/english.js';
import {VOICE,CASES} from '../town/js/voices.js';
import {TALKS} from '../town/js/friends.js';
import {MISSIONS,CITIES} from '../town/js/data.js';
import {THANKS} from '../town/js/highstreet.js';
import {TEXTS} from '../town/js/life.js';
const talks=n=>[...VOICE[n].talks,...TALKS.filter(e=>e.n===n)],all=[];
assert.deepEqual(Object.keys(LEVELS),['easy','normal','stretch']);assert.equal(levelOf({}),'normal');assert.equal(levelOf({level:'easy'}),'easy');
for(const n of Object.keys(ANSWER)){
 const l=talks(n);assert.equal(TALK_LEVELS[n].length,l.length,n+' has every talk at every level');
 for(const k of ['low','thanks','ask','yes','no','tell','rude'])assert.ok(ANSWER[n][k][0]&&ANSWER[n][k][1],n+' answers '+k);
 l.forEach((t,i)=>{const e=levelled(n,i,t,'easy'),h=levelled(n,i,t,'stretch');assert.equal(e.choices.length,t.choices.length);assert.equal(e.choices[0].delta,t.choices[0].delta);assert.notEqual(e.t,t.t);assert.notEqual(h.t,t.t);assert.equal(levelled(n,i,t,'normal'),t);
  all.push(t.t,h.t,e.t,...t.choices.flatMap(c=>[c.t,c.r]),...e.choices.flatMap(c=>[c.t,c.r]));
  const o=t.choices.map((c,j)=>[c.t,e.choices[j].t]);o.forEach((ws,j)=>ws.forEach(w=>assert.equal(closest(w,o),j,n+': “'+w+'”')));assert.equal(closest('zebra umbrella quantum',o),-1);});}
const lines=v=>typeof v==='string'?(/[a-z]{3}/i.test(v)?[v]:[]):v&&typeof v==='object'?Object.values(v).flatMap(lines):[];
all.push(...CASES.flatMap(c=>c.text),...lines(VOICE),...lines(ANSWER),...lines(MISSIONS),...lines(CITIES),...lines(TEXTS),...lines(THANKS));
const used=new Set(all.flatMap(t=>pieces(t).filter(x=>x[1]).map(x=>x[0].toLowerCase())));
assert.deepEqual([...Object.keys(GLOSS),...Object.keys(PHRASES)].filter(k=>!used.has(k.toLowerCase())),[],'explained but never said');
for(const t of all)assert.equal(pieces(t).map(x=>x[0]).join(''),t);
assert.deepEqual([...new Set(all)].map(t=>[t,check(t)]).filter(x=>x[1].fix.toLowerCase()!==x[0].trim().toLowerCase()).map(x=>x[0]+' → '+x[1].fix),[],'written lines called wrong'); // small letters are how some friends text
for(const [bad,good] of [['i want go to the beach','I want to go to the beach'],['He don’t like tea','He doesn’t like tea'],['I am agree','I agree'],['She have a cat','She has a cat'],['I can to swim','I can swim']])assert.equal(check(bad).fix,good);
for(const fine of ['I need help.','Does he like tea?','What does she want?','Let it go.','Make him come here.','I saw her go.'])assert.equal(check(fine).why.length,0,fine);
assert.equal(KIND('Where is he?'),'ask');assert.equal(KIND('Thank you so much'),'thanks');assert.equal(KIND('I’m so tired'),'low');
console.log('English on the island: '+all.length+' lines, '+used.size+' words to keep');
