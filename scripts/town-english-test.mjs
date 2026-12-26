// The island's English: three levels that line up, words that really appear, and typed answers that find the right reply.
import assert from 'node:assert/strict';
import {LEVELS,levelOf,levelled,TALK_LEVELS,GLOSS,PHRASES,pieces,check,closest,KIND,ANSWER,answer,follow,kindAfter} from '../town/js/english.js';
import {VOICE,CASES} from '../town/js/voices.js';
import {TALKS} from '../town/js/friends.js';
import {MISSIONS,CITIES} from '../town/js/data.js';
import {THANKS} from '../town/js/highstreet.js';
import {TEXTS} from '../town/js/life.js';
import {FOLLOW} from '../town/js/replies-reactions.js';
const talks=n=>[...VOICE[n].talks,...TALKS.filter(e=>e.n===n)],all=[];
assert.deepEqual(Object.keys(LEVELS),['easy','normal','stretch']);assert.equal(levelOf({}),'normal');assert.equal(levelOf({level:'easy'}),'easy');
for(const n of Object.keys(ANSWER)){
 const l=talks(n);assert.equal(TALK_LEVELS[n].length,l.length,n+' has every talk at every level');
 for(const k of ['low','thanks','ask','yes','no','tell','rude'])assert.ok(ANSWER[n][k].length>2&&ANSWER[n][k].every(l=>l[0]&&l[1])||k==='rude',n+' answers '+k);
 l.forEach((t,i)=>{const e=levelled(n,i,t,'easy'),h=levelled(n,i,t,'stretch');assert.equal(e.choices.length,t.choices.length);assert.equal(e.choices[0].delta,t.choices[0].delta);assert.notEqual(e.t,t.t);assert.notEqual(h.t,t.t);assert.equal(levelled(n,i,t,'normal'),t);
  all.push(t.t,h.t,e.t,...t.choices.flatMap(c=>[c.t,c.r]),...e.choices.flatMap(c=>[c.t,c.r]));
  const o=t.choices.map((c,j)=>[c.t,e.choices[j].t]);o.forEach((ws,j)=>ws.forEach(w=>assert.equal(closest(w,o),j,n+': “'+w+'”')));assert.equal(closest('zebra umbrella quantum',o),-1);for(const s of ['I love you','I’m so tired','How are you?','I don’t want to live anymore'])assert.equal(closest(s,o),-1,n+' takes “'+s+'” for one of the answers');});}
const lines=v=>typeof v==='string'?(/[a-z]{3}/i.test(v)?[v]:[]):v&&typeof v==='object'?Object.values(v).flatMap(lines):[];
all.push(...CASES.flatMap(c=>c.text),...lines(VOICE),...lines(ANSWER),...lines(MISSIONS),...lines(CITIES),...lines(TEXTS),...lines(FOLLOW),...lines(THANKS));
const used=new Set(all.flatMap(t=>pieces(t).filter(x=>x[1]).map(x=>x[0].toLowerCase())));
assert.deepEqual([...Object.keys(GLOSS),...Object.keys(PHRASES)].filter(k=>!used.has(k.toLowerCase())),[],'explained but never said');
for(const t of all)assert.equal(pieces(t).map(x=>x[0]).join(''),t);
assert.deepEqual([...new Set(all)].map(t=>[t,check(t)]).filter(x=>x[1].fix.toLowerCase()!==x[0].trim().toLowerCase()).map(x=>x[0]+' → '+x[1].fix),[],'written lines called wrong'); // small letters are how some friends text
for(const [bad,good] of [['i want go to the beach','I want to go to the beach'],['He don’t like tea','He doesn’t like tea'],['I am agree','I agree'],['She have a cat','She has a cat'],['I can to swim','I can swim']])assert.equal(check(bad).fix,good);
for(const fine of ['I need help.','Does he like tea?','What does she want?','Let it go.','Make him come here.','I saw her go.'])assert.equal(check(fine).why.length,0,fine);
assert.equal(KIND('Where is he?'),'ask');assert.equal(KIND('Thank you so much'),'thanks');assert.equal(KIND('I’m so tired'),'low');
// Typed on the phone: one shared word is not the same line, and the usual ways to say the same thing are.
const PHONE=[['On my way!'],['Sorry, I can’t make it today.'],['Where are you?'],['Can you come and find me?']];
for(const [t,i] of Object.entries({'where r u':2,'Where are you now?':2,'Where is the library?':-1,'Where are you from?':-1,'come find me':3,'Can you come to my party?':-1,'Did you find your book?':-1,'I can’t find my keys':-1,'I can’t make it today':1,'I’m on my way':0,'I lost my way home':-1,'Nothing, just want to ask.':-1}))assert.equal(closest(t,PHONE),i,t);
assert.equal(closest('Yes',[['I couldn’t care less.'],['Yes, let’s go.']]),1);assert.equal(closest('No',[['Yes, let’s go.']]),-1);
// Replies take turns: none comes back until all of them have been said, and each friend keeps their own turn.
for(const n in ANSWER)for(const k in ANSWER[n]){const l=ANSWER[n][k],said={},got=l.map(()=>answer(n,k,said)[0]);assert.equal(new Set(got).size,l.length,n+' repeats '+k);assert.equal(answer(n,k,said)[0],got[0]);assert.deepEqual(Object.keys(said),[n+':'+k]);}
assert.match(answer('Percy','crisis',{})[1],/1925/);
// Short reactions are understood, and the friend stays on what they were just talking about.
for(const [t,k] of Object.entries({'Oops...':'oops','my bad':'oops','oh no':'ohno','OMG':'ohno','Poor you':'ohno','haha':'laugh','😂':'laugh','Wow!':'wow','That’s cool':'wow','hmm':'hm','...':'hm','I’m good':'fine','not bad':'fine','And you?':'how','What?':'really','Really?':'really','👍':'ok','Nice weather today':'weather'}))assert.equal(KIND(t),k,t);
assert.equal(kindAfter('good','I’m fine. How are you?'),'fine');assert.equal(kindAfter('good','It was MY toast.'),'wow');
const toast=[{en:'Is it normal for an owl to steal toast?'},{me:true,en:'Was it good toast?'},{en:'It was MY toast.'}],H=FOLLOW.Harry[0];
for(const [t,g] of Object.entries({'Oops...':'oops','Sorry':'oops','haha':'fun','Oh no':'aww','Why?':'ask','Really?':'ask','I love toast':'more'}))assert.equal(follow('Harry',t,toast),H[g],t);
for(const t of ['I have an exam tomorrow','Where is Ron?','How are you?','I want to die','ok','I’m so tired'])assert.equal(follow('Harry',t,toast),null,t);
assert.equal(follow('Harry','Oops',[...toast,{me:true,en:'Oops'},{en:H.oops[0]}]),null);assert.equal(follow('Harry','haha',[...toast,{me:true,en:'Oops'},{en:H.oops[0]}]),H.fun);assert.equal(follow('Harry','Oops',[{en:'Hi Cleo.'}]),null);
for(const n in TEXTS){assert.equal(FOLLOW[n].length,TEXTS[n].chat.length,n);TEXTS[n].chat.forEach((c,i)=>{for(const l of [c[0],...c.slice(1).map(x=>x[1])])assert.equal(follow(n,'Oops',[{en:l[0]}]),FOLLOW[n][i].oops,n+': '+l[0]);});}
console.log('English on the island: '+all.length+' lines, '+used.size+' words to keep');
