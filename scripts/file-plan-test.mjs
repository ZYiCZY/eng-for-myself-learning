// Books and songs on several devices: which way each one goes.
import assert from 'node:assert/strict'
import {plan,used,total,clear,mark,mergeBook,rename,empty,KEEP_GONE} from '../js/file-plan.mjs'
const u=(a,b='main',n=10)=>({p:[[a,1],[b,n]],t:1}),main=id=>id.startsWith('song/')?1:-1
const cloud=(units={},gone={})=>({v:1,units,gone})
const go=(agreed,here,c)=>{const r=plan(Object.fromEntries(Object.entries(agreed).map(([k,v])=>[k,mark(v)])),here,c,main);return Object.fromEntries(Object.entries(r).filter(([,l])=>l.length))}
assert.deepEqual(go({},{'song/a':u('1')},empty()),{up:['song/a']})
assert.deepEqual(go({},{},cloud({'song/a':u('1')})),{down:['song/a']})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('1')},cloud({'song/a':u('1')})),{})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('2')},cloud({'song/a':u('1')})),{up:['song/a']})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('1')},cloud({'song/a':u('2')})),{down:['song/a']})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('2')},cloud({'song/a':u('3')})),{merge:['song/a']})
// Deleted on one side.
assert.deepEqual(go({'song/a':u('1')},{},cloud({'song/a':u('1')})),{forget:['song/a']})
assert.deepEqual(go({'song/a':u('1')},{},cloud({'song/a':u('2')})),{down:['song/a']},'changed elsewhere since: comes back')
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('1')},cloud({},{'song/a':u('1')})),{remove:['song/a']})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('2')},cloud({},{'song/a':u('1')})),{up:['song/a']},'changed here after: stays')
assert.deepEqual(go({},{'song/a':u('1')},cloud({},{'song/a':u('1')})),{up:['song/a']},'a device that never took part loses nothing')
// The same song brought into both devices apart is one song; a book with other text is not.
assert.deepEqual(go({},{'song/mine':u('1','X')},cloud({'song/theirs':u('2','X')})),{twins:[['song/mine','song/theirs']]})
assert.deepEqual(go({},{'song/mine':u('1','X')},cloud({'song/theirs':u('2','Y')})),{up:['song/mine'],down:['song/theirs']})
assert.deepEqual(go({},{'photo/a':u('1','X')},cloud({'photo/b':u('1','X')})),{up:['photo/a'],down:['photo/b']})
assert.deepEqual(go({'song/a':u('1')},{'song/a':u('1')},cloud({'song/a':{...u('1'),lost:1}})),{up:['song/a']})
console.log('Which way OK')
const c=cloud({'song/a':u('1','X',100),'song/b':u('2','X',100),'song/d':{p:[['3',1],['Z',900,'d']],t:1}},{'song/c':{p:[['4',1],['Y',50]],t:0}})
assert.equal(total(used(c)),1+1+1+100+1+50,'the same piece once, and nothing for what is in Google Drive')
assert.deepEqual(clear(c,KEEP_GONE-1),[]);assert.deepEqual(clear(structuredClone(c),KEEP_GONE+1).map(x=>x[0]),['4','Y'])
assert.deepEqual(clear(c,1,100,200).map(x=>x[0]),['4','Y'],'no room: the oldest deleted ones go first');assert(c.gone['song/c'])
console.log('Room OK')
const b=mergeBook({id:'b',lastOpenedAt:'2026-12-30',currentChapter:4,bookmarks:{1:3}},{id:'b',lastOpenedAt:'2026-12-29',currentChapter:2,bookmarks:{2:9},title:'T'})
assert.deepEqual([b.currentChapter,b.bookmarks,b.title],[4,{1:3,2:9},'T'])
assert.deepEqual(rename({'resume:old:1':{paragraph:4,updatedAt:'2026-12-30'},'resume:new:1':{paragraph:2,updatedAt:'2026-12-29'},shelf:{books:{old:'T'}},ids:['old','new','x']},'old','new'),{'resume:new:1':{paragraph:4,updatedAt:'2026-12-30'},shelf:{books:{new:'T'}},ids:['new','x']})
console.log('Books and ids OK')
