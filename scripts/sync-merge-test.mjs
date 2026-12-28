// Two devices, one save: nothing either of them did may go missing or be counted twice.
import assert from 'node:assert/strict'
import {merge,started,MORE} from '../js/sync-merge.mjs'
const j=JSON.stringify,go=(k,o,l,r,n)=>JSON.parse(merge(k,o&&j(o),j(l),j(r),n))
const P='ecu_progress_v2',G='ecu_game_v1',T='ecu_town_v1',X='ecu_more'
const at=d=>'2026-12-'+d+'T08:00:00.000Z'

// Study records
const base={schemaVersion:2,attempts:[{attemptId:'1',timestamp:at(20),score:1}],wordStates:{harbour:{level:1,seenAt:at(20),lastReviewedAt:at(20),reviewCount:3}},reading:{a:{notes:'one',updatedAt:at(20)}},novelWords:[{word:'keen',bookTitles:['A']}],settings:{accent:'uk',rate:1},updatedAt:at(20)}
const here=structuredClone(base),there=structuredClone(base)
here.attempts.push({attemptId:'3',timestamp:at(23),score:1});there.attempts.push({attemptId:'2',timestamp:at(22),score:0})
here.wordStates.harbour={level:2,seenAt:at(20),lastReviewedAt:at(23),reviewCount:5};there.wordStates.harbour={level:0,seenAt:at(20),lastReviewedAt:at(22),reviewCount:4}
there.wordStates.lantern={level:1};here.reading.a={notes:'one, here',updatedAt:at(23)};there.reading.a={notes:'one, there',updatedAt:at(22),done:true}
here.novelWords=[];there.novelWords.push({word:'gloom',bookTitles:['B']});here.settings.accent='us';there.settings.rate=.8
here.updatedAt=at(23);there.updatedAt=at(22)
const p=go(P,base,here,there,true)
assert.deepEqual(p.attempts.map(a=>a.attemptId),['1','2','3'])
assert.equal(p.wordStates.harbour.level,2);assert.equal(p.wordStates.harbour.reviewCount,6);assert.equal(p.wordStates.lantern.level,1)
assert(p.reading.a.notes.includes('one, here')&&p.reading.a.notes.includes('one, there')&&p.reading.a.done)
assert.deepEqual(p.novelWords.map(w=>w.word),['gloom'],'a word taken out here stays out')
assert.deepEqual(p.settings,{accent:'us',rate:.8});assert.equal(p.updatedAt,at(23))
assert.deepEqual(go(P,base,there,here).attempts,p.attempts,'the same from the other side')
const first=go(P,null,here,there,true)
assert.equal(first.wordStates.harbour.reviewCount,5,'start unknown: the higher count, not the sum');assert.equal(first.novelWords.length,2);assert.equal(first.attempts.length,3)
console.log('Study records OK')

// Coins and medals
const g={xp:100,gold:50,defeatedCount:4,bestCombo:3,relics:['a'],equippedRelic:'',hero:null,campaignCleared:{}}
const g1={...g,xp:130,gold:20,relics:['a','b'],bestCombo:9},g2={...g,xp:110,gold:60,relics:['a','c'],campaignCleared:{x:true}}
const gm=go(G,g,g1,g2)
assert.equal(gm.xp,140);assert.equal(gm.gold,30);assert.equal(gm.bestCombo,9);assert.deepEqual([...gm.relics].sort(),['a','b','c']);assert(gm.campaignCleared.x)
assert.equal(go(G,null,g1,g2).xp,130)
assert.equal(merge(G,null,j(g),j(Object.fromEntries(Object.entries(g).reverse()))),j(Object.fromEntries(Object.entries(g).reverse())),'key order alone changes nothing')
console.log('RPG OK')

// The island
const t={money:100,bond:{Mina:2},need:{fun:50},x:1,inbox:{Mina:[{en:'Hi',t:1}]},diary:[{at:1,en:'a'}],ledger:[{d:1,n:-5,en:'tea'}],larder:{milk:2},house:{n:1,items:['bed']},bank:{open:true,pot:10,card:0,own:{},cost:{},px:{a:1},n:1},words:[{w:'tide',d:1}]}
const t1=structuredClone(t),t2=structuredClone(t)
Object.assign(t1,{money:80,x:5,need:{fun:20}});t1.bond.Mina=4;t1.inbox.Mina.push({en:'From here',t:3,me:true});t1.ledger.push({d:2,n:-20,en:'cake'});t1.larder.milk=1;t1.words.push({w:'gull',d:2})
Object.assign(t2,{money:150,x:9,need:{fun:70}});t2.bond.Mina=3;t2.bond.Bo=1;t2.inbox.Mina[0].read=true;t2.inbox.Mina.push({en:'From there',t:2});t2.ledger.push({d:3,n:50,en:'shift'});t2.diary.push({at:2,en:'b'});t2.bank.px={a:2};t2.bank.n=2
const tm=go(T,t,t1,t2)
assert.equal(tm.money,130);assert.equal(tm.ledger.length,3);assert.deepEqual(tm.bond,{Mina:5,Bo:1});assert.deepEqual(tm.larder,{milk:1})
assert.deepEqual(tm.inbox.Mina.map(m=>m.en),['Hi','From there','From here']);assert(tm.inbox.Mina[0].read);assert.equal(tm.diary.length,2);assert.equal(tm.words.length,2)
assert.deepEqual([tm.x,tm.need.fun],[9,70],'where she is comes from one side, whole');assert.equal(go(T,t,t1,t2,true).x,5)
t1.house.items=['bed','lamp'];t2.house.items=['bed','rug'];const both=go(T,t,t1,t2)
assert.equal(both.money,150);assert.deepEqual(both.house.items,['bed','rug'],'two different purchases: furniture, money and record from one side together');assert.deepEqual(both.ledger,t2.ledger)
assert.equal(started(T,j({money:1})),true);assert.equal(started(P,j({attempts:[],wordStates:{},reading:{}})),false);assert.equal(started(G,null),false)
console.log('Island OK')

// Missions and the smaller records
const m=go('ecu_story_missions_v1',null,{a:{updatedAt:at(23),stars:1,endings:['x']}},{a:{updatedAt:at(20),stars:3,completed:true,endings:['y']},b:{stars:1}})
assert.deepEqual([m.a.stars,m.a.completed,[...m.a.endings].sort(),m.b.stars],[3,true,['x','y'],1])
const read=k=>JSON.parse(k)
const e=go(X,null,{'ecu-news-notes-v1':j({n:'mine'}),'ecu-news-saved-v1':j(['a']),ecu_films_v1:j({films:{f:{d:1,seen:'10',note:'x'}}}),ecu_studio_v1:j({q:{updatedAt:at(23),v:1}})},{'ecu-news-notes-v1':j({n:'theirs'}),'ecu-news-saved-v1':j(['b']),ecu_films_v1:j({films:{f:{d:2,seen:'01',note:'y'}}}),ecu_studio_v1:j({q:{updatedAt:at(20),v:2}}),ecu_acting_v1:j({a:1})})
assert(/mine/.test(read(e['ecu-news-notes-v1']).n)&&/theirs/.test(read(e['ecu-news-notes-v1']).n));assert.equal(read(e['ecu-news-saved-v1']).length,2)
assert.equal(read(e.ecu_films_v1).films.f.seen,'11');assert.equal(read(e.ecu_studio_v1).q.v,1);assert.equal(read(e.ecu_acting_v1).a,1);assert(MORE.ecu_studio_v1)
// Merging what is already merged changes nothing.
for(const [k,o,l,r] of [[P,base,here,there],[G,g,g1,g2],[T,t,t1,t2]]){const once=merge(k,j(o),j(l),j(r));assert.equal(merge(k,j(r),once,once),once)}
console.log('Smaller records OK')
