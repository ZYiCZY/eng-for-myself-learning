import assert from 'node:assert/strict'
import {validate,hash,decide,domains} from '../js/sync-policy.mjs'
const base={hash:'a'}
assert.equal(decide(null,'a',null),'push')
assert.equal(decide(null,null,'a'),'pull')
assert.equal(decide(null,'a','b'),'conflict')
assert.equal(decide(base,'a','b'),'pull')
assert.equal(decide(base,'b','a'),'push')
assert.equal(decide(base,'b','c'),'conflict')
assert.equal(decide(base,null,'a'),'conflict')
assert.equal(decide(base,'a',null),'conflict')
assert.equal(decide(base,'b','b'),'same')
assert.equal(await hash(null),null)
assert.notEqual(await hash('甲'),await hash('乙'))
assert.throws(()=>validate('ecu_town_v1','{}'))
assert.throws(()=>validate('ecu_progress_v2','{}'))
assert.throws(()=>validate('ecu_game_v1','好'.repeat(300001)))
assert.throws(()=>validate('password','{}'))
assert.equal(Object.keys(domains).length,6)
console.log('Sync policy OK')
// Run the real decision loop against an in-memory Firestore substitute.
import {readFile} from 'node:fs/promises'
const url=new URL('../js/live-sync.js',import.meta.url)
const src=(await readFile(url,'utf8')).replace('./sync-policy.mjs',new URL('./sync-policy.mjs',url).href)
 .replace("await import('./cloud-backup.js?v=auto2')","globalThis.fakeConnection")
const {tick}=await import('data:text/javascript;base64,'+Buffer.from(src+'\nexport {tick}').toString('base64'))
const db=new Map(),local=new Map(),k='ecu_game_v1'
globalThis.localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)}
globalThis.document={getElementById:()=>null,createElement:()=>({style:{}}),body:{append(){}}}
const get=async ref=>({exists:()=>db.has(ref),data:()=>db.get(ref)})
let before=()=>{}
const c={a:{currentUser:{uid:'A'}},cfg:{projectId:'ecu'},epoch:0,db,fs:{
 doc:(...parts)=>parts.at(-1),getDocFromServer:get,serverTimestamp:()=>1,
 runTransaction:async (_,fn)=>{before();await fn({get,set:(k,v)=>db.set(k,v)})}
}}
globalThis.fakeConnection={connect:async()=>c}
local.set('ecu-auto-v1',JSON.stringify({owner:'["ecu","A"]',enabled:true}))
local.set(k,'{"xp":1}')
await tick(true)
assert.equal(db.get(k).value,local.get(k))
local.set(k,'{"xp":2}')
before=()=>{c.a.currentUser.uid='B';c.epoch++}
await tick(true)
assert.equal(db.get(k).value,'{"xp":1}')
c.a.currentUser.uid='A'
before=()=>db.set(k,{value:'{"xp":3}'})
await tick(true)
assert.equal(db.get(k).value,'{"xp":3}')
assert.equal(local.get(k),'{"xp":2}')
console.log('Account and concurrent update guards OK')

before=()=>{}
local.delete('ecu-auto-v1:checked')
local.set('ecu_town_v1','x'.repeat(900001))
local.set(k,'{"xp":3}')
local.set('ecu_skill_practice_v1','{"quiz":{"score":7}}')
await tick(true)
assert.equal(db.get('ecu_skill_practice_v1').value,local.get('ecu_skill_practice_v1'))
assert.equal(db.has('ecu_town_v1'),false)
assert.equal(local.has('ecu-auto-v1:checked'),false)
console.log('Oversized island save did not interrupt practice sync')

local.delete('ecu_town_v1')
local.set(k,'{"xp":10}')
db.set(k,{value:'{"xp":11}'})
const dialogs=[]
document.createElement=tag=>({
 style:{},children:[],append(child){this.children.push(child)},remove(){},
 setAttribute(){},showModal(){
  dialogs.push(this)
  this.children.find(b=>b.textContent==='稍後決定').onclick()
 },
 close(value){this.returnValue=value;this.onclose()}
})
await tick(true)
assert.equal(dialogs.length,1)
assert.equal(db.get(k).value,'{"xp":11}')
assert.equal(local.get(k),'{"xp":10}')
local.set(k,'{"xp":11}')
await tick(true)
db.set(k,{value:'{"xp":12}'})
globalThis.confirm=()=>{db.set(k,{value:'{"xp":13}'});return true}
await tick(true)
assert.equal(local.get(k),'{"xp":11}')
console.log('Skip and cloud change during restore OK')
