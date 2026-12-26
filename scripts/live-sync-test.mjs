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
 .replace("import('./cloud-backup.js?v=auto3')","Promise.resolve(globalThis.fakeConnection)").replace('WAIT=12000','WAIT=80')
const {tick}=await import('data:text/javascript;base64,'+Buffer.from(src+'\nexport {tick}').toString('base64'))
const db=new Map(),local=new Map(),k='ecu_game_v1'
globalThis.localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)}
globalThis.innerHeight=800
const node=()=>({style:{},dataset:{},children:[],get firstChild(){return this.children[0]},append(...n){this.children.push(...n)},setAttribute(){},remove(){}})
globalThis.document={getElementById:()=>null,querySelector:()=>null,createElement:node,body:{append(){}}}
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
// Dialogs are answered by the label to press; `asked` keeps what each one offered.
const asked=[];let answers=[]
document.createElement=tag=>Object.assign(node(),tag!=='dialog'?{}:{
 showModal(){
  const buttons=this.children.filter(b=>b.onclick);asked.push(buttons.map(b=>b.textContent))
  const label=answers.shift(),b=buttons.find(b=>b.textContent===label)
  assert(b&&!b.disabled,'can press '+label+' in '+asked.at(-1));b.onclick()
 },
 close(value){this.returnValue=value;this.onclose()}
})
answers=['稍後決定']
await tick(true)
assert.equal(asked.length,1)
assert.equal(db.get(k).value,'{"xp":11}')
assert.equal(local.get(k),'{"xp":10}')
// The old copy cannot be replaced before it has been downloaded, and cancelling leaves both.
answers=['保留雲端，更新本機','取消，兩份都不動']
await tick(true)
assert.equal(db.get(k).value,'{"xp":11}')
assert.equal(local.get(k),'{"xp":10}')
answers=['保留雲端，更新本機','已存好，繼續替換'] // refused by the disabled button: the dialog throws
await tick(true)
assert.equal(local.get(k),'{"xp":10}')
local.set(k,'{"xp":11}')
answers=[]
await tick(true)
console.log('Skip, cancel and backup before replacing OK')

// A newer cloud save is never applied by the background check.
db.set(k,{value:'{"xp":12}'})
asked.length=0
await tick()
assert.equal(asked.length,0)
assert.equal(local.get(k),'{"xp":11}')
assert.equal(db.get(k).value,'{"xp":12}')
console.log('Background check only reports OK')

// A connection that never answers is given up, reopened, and asked again. (Firestore itself waits for ever.)
let dead=true,opened=0
c.fs.disableNetwork=async()=>{};c.fs.enableNetwork=async()=>{dead=false;opened++}
c.fs.getDocFromServer=ref=>dead?new Promise(()=>{}):get(ref)
local.set('ecu_daily_journey_v1','{"day":1}')
await tick()
assert.equal(opened,1)
assert.equal(db.get('ecu_daily_journey_v1').value,'{"day":1}')
// A tap while a background check is stuck waits for it, and then asks.
dead=true;answers=['稍後決定'];asked.length=0
const background=tick();await Promise.all([tick(true),tick(true),background])
assert.equal(asked.length,1)
console.log('Dead connection and tap during a check OK')

// A write that is answered after we stopped waiting does not go through.
local.set('ecu_daily_journey_v1','{"day":2}')
const quick=c.fs.runTransaction;let late
c.fs.runTransaction=(_,fn)=>new Promise((yes,no)=>setTimeout(()=>{late=fn({get,set:(k,v)=>db.set(k,v)}).then(yes,no)},200))
answers=['稍後決定']
await tick(true);await new Promise(r=>setTimeout(r,250));await late
assert.equal(db.get('ecu_daily_journey_v1').value,'{"day":1}')
c.fs.runTransaction=quick
console.log('Late write is dropped OK')
