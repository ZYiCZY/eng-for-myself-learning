// The guild's rules, without a browser: every question has one right answer, and a whole descent can be finished.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {BANK}=await import('../js/challenge-bank.js');
const Q=await import('../js/challenge.js');
const D=await import('../js/dungeon.js');
const {CHAPTERS,EVENTS,RELICS,NAMES,MOVES}=await import('../js/dungeon-data.js');
const {todaysBounties,BOUNTIES,bumpDeed,claimBounty,deedsToday}=await import('../js/guild-deeds.js');
const {loadGameProfile}=await import('../js/game.js');
const file=p=>existsSync(new URL('../'+p,import.meta.url)),cjk=/[\u4e00-\u9fff]/;
for(const [kind,list] of Object.entries(BANK)){
 assert.equal(new Set(list.map(q=>(q.parts||[q.stem||q.text]).join(' '))).size,list.length,kind+' repeats');
 for(const l of [1,2,3])assert.ok(list.filter(q=>q.level===l).length>=8,kind+' level '+l);
 for(const q of list){
  assert.ok(q.why,q.id);
  if(kind==='order'){assert.ok(q.parts.length>=3&&/^[A-Z]/.test(q.parts[0])&&/[.?!]$/.test(q.parts.at(-1)),q.id);assert.equal(new Set(q.parts).size,q.parts.length);assert.ok(cjk.test(q.zh));}
  if(kind==='error')assert.ok(q.parts[q.answer]&&q.fix&&q.fix!==q.parts[q.answer],q.id);
  if(q.options){assert.ok(q.options[q.answer],q.id);assert.equal(new Set(q.options).size,q.options.length,q.id);}
  if(kind==='fill')assert.equal(q.stem.split('____').length,2,q.id);
 }
}
for(const e of EVENTS){assert.equal(e.choices.filter(c=>c[2]).length,1,e.id);for(const c of e.choices){assert.ok(cjk.test(c[0][1])&&cjk.test(c[1][1]),e.id);const x=c[1][2];if(!c[2])assert.ok(!(x.hp>0||x.max||x.relic),e.id+': a careless choice is not the best one');}}
for(const c of CHAPTERS){assert.ok(file('assets/guild/'+c.art+'.webp'));for(const m of [...c.mobs,c.elite,c.boss])assert.ok(NAMES[m]&&(file('assets/monsters/'+m+'-v2.svg')||file('assets/monsters/'+m+'.svg')),m);}
assert.ok(Q.sameWord('Colour','color')&&Q.sameWord('organise','organize')&&!Q.sameWord('from','form')&&!Q.sameWord('',''));
for(let i=0;i<300;i++){const m=D.buildMap();for(let r=0;r<m.length-1;r++){m[r].forEach((_,a)=>assert.ok(m[r+1].some((_,b)=>D.linked(m,r,a,b)),'dead end'));m[r+1].forEach((_,b)=>assert.ok(m[r].some((_,a)=>D.linked(m,r,a,b)),'unreachable'));}}
const vocab='anchor,balance,captain,danger,enough,foreign,gather,harvest,island,journey,kingdom,lantern,mirror,narrow,orchard'.split(',').map((word,i)=>({word,zh:'字'+i,en:'meaning number '+i,example:'The '+word+' is here.'}));
// Each kind of question can be answered the way a person answers it.
for(const kind of Object.keys(MOVES))for(let i=0;i<40;i++){const q=Q.makeQuestion(kind,1+i%3,vocab,[]),u=Q.freshAnswer(),tap=(ch,i)=>Q.answerWith(q,u,{dataset:{ch,i:String(i)}});let ok;if(i%2)Q.nudge(q,u);if(kind==='order'){for(let n=u.order.length;n<q.parts.length;n++)tap('tile',n);ok=tap('send');}else if(kind==='type')ok=Q.answerText(q,u,q.word);else{assert.ok(!u.gone.includes(q.answer));ok=tap('pick',q.answer);}assert.equal(ok,true,q.id);assert.ok(Q.questionHtml(q,u,{graded:true}).length>50);}
function play(skill,hard,careful=true){
 const s=D.newRun(hard,['Percy','Ron','Draco']);let n=0;const types=['shield','heal','strike'];
 while(!s.over){assert.ok(++n<3000,'stuck');const r=s.room;
  if(!r){const row=s.map[s.at.row+1],open=row.map((t,i)=>i).filter(i=>D.canGo(s,i));assert.ok(open.length);const want=s.hp<25?['camp','treasure','shop','event','fight','boss','elite']:['treasure','elite','event','shop','camp','fight','boss'];open.sort((a,b)=>want.indexOf(row[a])-want.indexOf(row[b]));assert.ok(D.enter(s,open[0]));}
  else if(r.stage==='choose'){if(s.hp<30||r.type!=='fight')s.party.forEach((p,i)=>D.helper(s,p,types[i]));const k=D.intentOf(s)==='s'&&r.hand.includes('error')?'error':[...r.hand].sort((a,b)=>MOVES[b].dmg-MOVES[a].dmg)[0];assert.ok(D.choose(s,k,vocab));}
  else if(r.stage==='ask')D.resolve(s,Math.random()<skill);
  else if(r.stage==='result')D.afterTurn(s);
  else if(r.type==='event'){const e=EVENTS.find(x=>x.id===r.id),good=e.choices.findIndex(c=>c[2]);if(!D.decide(s,Math.random()<skill?good:0))for(let i=0;i<e.choices.length&&r.chose<0;i++)D.decide(s,i);assert.ok(D.leave(s));}
  else if(r.type==='camp'){D.rest(s);assert.ok(D.leave(s));}
  else if(r.type==='shop'){D.buy(s,'potion');D.buy(s,'relic');assert.ok(D.leave(s));}
  else{if(r.relics.length)assert.ok(D.take(s,r.relics[0]));assert.ok(D.leave(s));}
  assert.ok(s.hp<=s.max&&s.coins>=0&&new Set(s.relics).size===s.relics.length);
 }
 return s;
}
const rate=(skill,hard)=>{let w=0,a=0;for(let i=0;i<250;i++){const s=play(skill,hard);w+=s.over==='won';a+=s.asked;}return [Math.round(w/2.5),Math.round(a/250)];};
const table={};for(const h of [0,1,2])for(const k of [.5,.65,.8,.95])table[h+' @'+k]=rate(k,h);
if(process.env.SHOW)console.log(table);
assert.ok(table['0 @0.8'][0]>60,'the first level is fair: '+table['0 @0.8']);assert.ok(table['0 @0.5'][0]<50,'guessing is not enough: '+table['0 @0.5']);assert.ok(table['2 @0.8'][0]<table['0 @0.8'][0]);assert.ok(table['2 @0.95'][0]>25,'the hardest level can be won: '+table['2 @0.95']);
// Rewards are paid once.
const s=D.newRun(0,[]);s.over='won';s.rooms=10;s.right=30;const before=loadGameProfile().xp;assert.ok(D.settle(s)&&D.settle(s));assert.equal(loadGameProfile().xp,before+D.reward(s).xp);assert.equal(D.dungeonRecord().clears[0],1);
// The daily board is the same all day, and pays each bounty once.
for(let i=1;i<29;i++){const d='2027-01-'+String(i).padStart(2,'0'),t=todaysBounties(d);assert.equal(new Set(t.map(x=>x[0])).size,3);assert.deepEqual(t,todaysBounties(d));}
const b=todaysBounties()[0];assert.equal(claimBounty(b[0]),false);bumpDeed(b[4],b[5]);const gold=loadGameProfile().gold;assert.equal(claimBounty(b[0]).gold,b[6]);assert.equal(claimBounty(b[0]),false);assert.equal(loadGameProfile().gold,gold+b[6]);assert.equal(deedsToday().claimed.length,1);
assert.equal(RELICS.length,12);assert.equal(BOUNTIES.length,10);
console.log('Guild: questions, map, whole descents, rewards and daily board hold together.');
