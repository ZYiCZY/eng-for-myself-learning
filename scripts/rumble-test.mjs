// Whole matches of the guild's rumble, without a browser. SHOW=1 prints how often each strength is won.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {HEROES,LEVELS,MODES,ARENAS,LIMIT,newMatch,answer,useSuper,useGadget,tick,chargeOf,score,reward,newDeck,nextWord,missWord} from '../js/rumble-rules.js';
import {NAMES} from '../js/dungeon-data.js';
const file=p=>existsSync(new URL('../'+p,import.meta.url)),kinds=Object.keys(LIMIT);
for(const n in HEROES)assert.ok(file('assets/sprites/'+n.toLowerCase()+'.webp'),n);
for(const a of ARENAS){assert.ok(file('assets/guild/'+a.id+'.webp'));for(const f of a.foes)assert.ok(NAMES[f],f);}
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
function play(o,skill){
 const b=newMatch(o);let guard=0;
 while(!b.over){
  assert.ok(++guard<500,'a match must end');const kind=kinds[Math.floor(rnd()*kinds.length)],typed=kind==='fill'||kind==='spell',secs=(typed?7:3.5)+rnd()*5;
  if(b.charge>=chargeOf(b))useSuper(b);if(b.gadgets&&rnd()<.2)useGadget(b);if(b.over)break;
  for(let i=0;i<secs*10&&!b.over;i++)tick(b,.1,LIMIT[kind]);if(b.over)break;
  answer(b,{kind,back:rnd()<.15},rnd()<skill);
  assert.ok(b.hp>=0&&b.hp<=b.max&&b.t>=0);
 }
 assert.ok(score(b)>=0&&reward(b).xp>=0);return b;
}
const rate={};
for(const mode in MODES)for(let level=0;level<3;level++)for(const [name,skill] of [['weak',.45],['fair',.75],['good',.95]]){let won=0,n=0;for(const hero in HEROES)for(let i=0;i<30;i++){n++;if(play({mode,level,hero,arena:i%3},skill).over==='win')won++;}rate[mode+' '+level+' '+name]=Math.round(100*won/n);}
if(process.env.SHOW)console.log(rate);
for(const mode in MODES){assert.ok(rate[mode+' 0 fair']>=35,mode+' is too hard at the start: '+rate[mode+' 0 fair']);assert.ok(rate[mode+' 2 good']>=8,mode+' cannot be won at the top: '+rate[mode+' 2 good']);assert.ok(rate[mode+' 0 good']>rate[mode+' 2 good']||rate[mode+' 2 good']===100,mode);assert.ok(rate[mode+' 0 weak']<rate[mode+' 0 good'],mode+' should reward knowing the words');}
// Words: what is due comes first, a missed word comes back soon, and lesson words only fill in for a beginner.
const now=1e12,w=(k,s)=>({key:k,word:k,zh:k,state:s}),on=s=>!!s?.on;
const v=[w('later',{on:1,dueAt:now+9}),w('old',{on:1,dueAt:now-9}),w('new',{}),w('saved',{seen:true}),w('older',{on:1,dueAt:now-99})],d=newDeck(v,on,now);
assert.deepEqual(d.keys,['older','old','later','saved','new']);assert.equal(d.due,2);
assert.equal(nextWord(d).key,'older');missWord(d,'older');const next=[nextWord(d),nextWord(d),nextWord(d)];assert.deepEqual(next.map(x=>x.back),[false,false,true]);assert.equal(next[2].key,'older');
assert.equal(newDeck(Array.from({length:12},(_,i)=>w('k'+i,{on:1,dueAt:0})).concat(v[2]),on,now).keys.length,12);
assert.equal(nextWord(newDeck([],on,now)),null);
console.log('Rumble: '+Object.keys(rate).length*240+' matches finished; every mode can be won.');
