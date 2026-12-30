import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {validate,hash,decide,domains,within} from '../js/sync-policy.mjs'
assert.equal(decide(null,'a',null),'push')
assert.equal(decide(null,null,'a'),'pull')
assert.equal(decide(null,'a','b'),'merge')
assert.equal(decide('a','a','b'),'pull')
assert.equal(decide('a','b','a'),'push')
assert.equal(decide('a','b','c'),'merge')
assert.equal(decide('a','b','b'),'same')
assert.equal(await hash(null),null)
assert.notEqual(await hash('甲'),await hash('乙'))
assert.throws(()=>validate('ecu_town_v1','{}'))
assert.throws(()=>validate('ecu_progress_v2','{}'))
assert.throws(()=>validate('ecu_game_v1','好'.repeat(300001)))
assert.throws(()=>validate('password','{}'))
assert.equal(Object.keys(domains).length,8)
console.log('Sync policy OK')

// The real loop on several devices, against one in-memory Firestore. Each device has its own storage, and its own kept copies.
const file=new URL('../js/live-sync.js',import.meta.url),as=p=>new URL(p,file).href
const source=(await readFile(file,'utf8'))
 .replace("'./sync-policy.mjs?v=6'","'"+as('./sync-policy.mjs')+"'").replace("'./sync-merge.mjs?v=2'","'"+as('./sync-merge.mjs')+"'")
 .replace("import {saveBase,readBase,dropBases,keep,kept} from './sync-kept.mjs?v=2'",'const {saveBase,readBase,dropBases,keep,kept}=globalThis.keptOf')
 .replace("import * as files from './file-sync.js?v=1'",'const files={start(){},signedOut(){}}').replace("import('./cloud-backup.js?v=auto5')",'Promise.resolve(globalThis.fakeConnection)').replace('WAIT=12000','WAIT=80')
const db=new Map(),k='ecu_game_v1',j=JSON.stringify
const get=async ref=>({exists:()=>db.has(ref),data:()=>db.get(ref)})
const c={a:{currentUser:{uid:'A'}},cfg:{projectId:'ecu'},epoch:0,db,fs:{
 doc:(_,...parts)=>parts.slice(2).join('/'),getDocFromServer:get,serverTimestamp:()=>({toMillis:()=>1}),
 disableNetwork:async()=>{},enableNetwork:async()=>{}
}}
let before=()=>{},after=()=>{}
c.fs.runTransaction=async(_,fn)=>{before();const w=[];await fn({get,set:(k,v)=>w.push(()=>db.set(k,v)),delete:k=>w.push(()=>db.delete(k))});w.forEach(x=>x());after()}
globalThis.fakeConnection={connect:async()=>c}
globalThis.innerHeight=800
globalThis.location={pathname:'/'}
globalThis.StorageEvent=class{constructor(type,o){Object.assign(this,o,{type})}}
const heard=[];globalThis.dispatchEvent=e=>heard.push(e.key)
const classes=new Set(),node=()=>({style:{},append(){},setAttribute(){},remove(){}})
globalThis.document={getElementById:()=>null,querySelector:()=>null,createElement:node,body:{append(){},classList:{contains:x=>classes.has(x)}}}
let n=0
async function device(saves={}){
 const local=new Map(Object.entries(saves)),bases=new Map(),copies=[]
 local.set('ecu-auto-v1',j({owner:'["ecu","A"]',enabled:true}))
 const use=()=>{globalThis.localStorage=new Proxy({getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)},{ownKeys:()=>[...local.keys()],getOwnPropertyDescriptor:()=>({configurable:true,enumerable:true})})}
 use();globalThis.keptOf={saveBase:async(o,k,h,v)=>{bases.set(k+h,v)},readBase:async(o,k,h)=>bases.get(k+h)??null,dropBases:async(o,k,but)=>{for(const x of bases.keys())if(x.startsWith(k)&&!but.some(h=>x===k+h))bases.delete(x)},keep:async(k,value,why)=>{copies.push({k,value,why})},kept:async()=>copies}
 const {tick}=await import('data:text/javascript;base64,'+Buffer.from(source+'\nexport {tick}\n//'+ ++n).toString('base64'))
 return {local,copies,bases,tick:why=>{use();return tick(why)},get:k=>JSON.parse(local.get(k)),put:(k,v)=>local.set(k,j(v))}
}
const cloud=k=>JSON.parse(db.get('ecuLive/'+k).value)
const game=(xp,more)=>({xp,gold:0,...more})

// First sign-in: what is only here goes up; what is also in the cloud is put together; nothing is replaced.
const phone=await device({[k]:j(game(5,{relics:['a']})),'ecu-news-saved-v1':j([{url:'x'}]),ecu_curriculum_v2:j({lessons:[{id:'mine',text:'好'.repeat(250000)}]})})
await phone.tick('hand')
assert.deepEqual(cloud(k),phone.get(k));assert(db.get('ecuCloud/latest/chunks/live-head'));assert(db.has('ecuCloud/latest/chunks/course-1'),'cut into parts')
const pad=await device({[k]:j(game(9,{relics:['b']})),'ecu-news-saved-v1':j([{url:'y'}])})
await pad.tick('hand')
assert.equal(pad.get(k).xp,9);assert.deepEqual(pad.get(k).relics.sort(),['a','b']);assert.deepEqual(cloud(k),pad.get(k))
assert.deepEqual(pad.get('ecu-news-saved-v1').map(x=>x.url).sort(),['x','y']);assert.equal(pad.get('ecu_curriculum_v2').lessons[0].text.length,250000)
assert(pad.copies.some(x=>x.k===k&&x.value===j(game(9,{relics:['b']})))&&pad.copies.some(x=>x.k===k&&x.value===j(game(5,{relics:['a']}))),'both copies are kept')
assert(heard.includes('ecu-news-saved-v1'),'the open page is told')
await phone.tick();assert.deepEqual(phone.get(k),pad.get(k));assert.equal(phone.get('ecu-news-saved-v1').length,2)
phone.put('ecu_music_v1',{id:'song-1',volume:.2,favorites:['a']});pad.put('ecu_music_v1',{id:'song-2',volume:.9,favorites:['b']});await phone.tick();await pad.tick();await phone.tick()
assert.deepEqual([phone.get('ecu_music_v1').id,phone.get('ecu_music_v1').volume,phone.get('ecu_music_v1').favorites.sort()],['song-1',.2,['a','b']],'hearts travel, the song that is on does not')
console.log('First sign-in OK')

// Both go on, apart, and meet again.
phone.put(k,{...phone.get(k),xp:19});pad.put(k,{...pad.get(k),xp:12})
await phone.tick();await pad.tick();await phone.tick()
assert.equal(pad.get(k).xp,22);assert.equal(phone.get(k).xp,22);assert.equal(cloud(k).xp,22)
const writes=db.get('ecuLive/'+k);await pad.tick();await phone.tick();assert.equal(db.get('ecuLive/'+k),writes,'nothing new, nothing written')
let asked=[];const plain=c.fs.getDocFromServer;c.fs.getDocFromServer=ref=>{asked.push(ref);return plain(ref)}
await pad.tick();assert.equal(asked.filter(r=>/(live|course)-\d/.test(r)).length,0,'the big bundle is not fetched again when it has not changed');c.fs.getDocFromServer=plain
pad.put('ecu_curriculum_v2',{lessons:[{id:'mine',text:'😀'.repeat(150000)}]});await pad.tick();
for(const [ref,v] of db)if(/(live|course)-\d/.test(ref))assert(!/[\uD800-\uDBFF]$/.test(v.data)&&!/^[\uDC00-\uDFFF]/.test(v.data),'no emoji is cut in half')
await phone.tick();assert.equal(phone.local.get('ecu_curriculum_v2'),pad.local.get('ecu_curriculum_v2'))
console.log('Two devices OK')

// The answer to a backup is lost after it arrived. Coins earned before it are not counted again.
phone.put(k,game(30,{relics:[]}))
after=()=>{throw Error('lost')};await phone.tick('hand');after=()=>{}
assert.equal(cloud(k).xp,30);await pad.tick();pad.put(k,{...pad.get(k),xp:35});await pad.tick()
phone.put(k,{...phone.get(k),xp:32});await phone.tick('hand')
assert.equal(cloud(k).xp,35,'start unknown: the higher number, never the sum')
console.log('Lost answer OK')

// Someone else signs in, or the cloud changes, between reading and writing: nothing is written.
await phone.tick();const held=phone.get(k),was=cloud(k)
phone.put(k,{...held,xp:50});before=()=>{c.a.currentUser={uid:'B'};c.epoch++}
await phone.tick('hand');assert.deepEqual(cloud(k),was);c.a.currentUser={uid:'A'}
before=()=>db.set('ecuLive/'+k,{value:j({...held,xp:36})})
await phone.tick('hand');assert.equal(cloud(k).xp,36);assert.equal(phone.get(k).xp,50);before=()=>{}
await phone.tick('hand');assert.equal(phone.get(k).xp,51);assert.equal(cloud(k).xp,51)
console.log('Account and concurrent update guards OK')

// The page writes while the merge is being worked out: the merge steps back.
db.set('ecuLive/'+k,{value:j({...cloud(k),xp:60})})
const usual=c.fs.getDocFromServer,keepOld=phone.copies.push
phone.copies.push=x=>{phone.copies.push=keepOld;phone.local.set(k,j({...held,xp:99}));return keepOld.call(phone.copies,x)}
await phone.tick('hand');assert.equal(phone.get(k).xp,99);assert.equal(cloud(k).xp,60)
await phone.tick('hand');assert.equal(cloud(k).xp,phone.get(k).xp)
// Kept copies cannot be written: neither side is touched.
phone.copies.push=()=>{throw Error('full')};db.set('ecuLive/'+k,{value:j({...held,xp:7})});const here=phone.local.get(k)
await phone.tick('hand');assert.equal(phone.local.get(k),here);assert.equal(cloud(k).xp,7);phone.copies.push=keepOld;await phone.tick('hand')
console.log('No merge without its kept copies OK')

// The island is not reloaded under her feet; the next opening takes the change.
const T='ecu_town_v1',t=m=>({need:{},money:m,outfits:[],diary:[{at:m}]})
phone.put(T,t(5));await phone.tick();await pad.tick();pad.put(T,t(8));await pad.tick()
classes.add('town-home');await phone.tick('minute');assert.equal(phone.get(T).money,5);assert.equal(cloud(T).money,8)
await phone.tick();assert.equal(phone.get(T).money,8);classes.clear()
console.log('Island in use OK')

// One save that is too big does not stop the others.
phone.local.delete('ecu-auto-v1:checked');phone.local.set(T,'x'.repeat(900001));phone.put('ecu_skill_practice_v1',{quiz:{score:7}})
await phone.tick('hand');assert.equal(cloud('ecu_skill_practice_v1').quiz.score,7);assert.equal(cloud(T).money,8);assert(!phone.local.has('ecu-auto-v1:checked'))
phone.put(T,t(8))
console.log('Oversized island save did not interrupt practice sync')

// A connection that never answers is given up, reopened, and asked again. (Firestore itself waits for ever.)
let dead=true,opened=0
c.fs.enableNetwork=async()=>{dead=false;opened++}
c.fs.getDocFromServer=ref=>dead?new Promise(()=>{}):get(ref)
phone.put('ecu_daily_journey_v1',{a:{done:{x:true}}})
const slow=phone.tick();await Promise.all([phone.tick('hand'),phone.tick('hand'),slow])
assert.equal(opened,1);assert(cloud('ecu_daily_journey_v1').a.done.x);assert(phone.local.has('ecu-auto-v1:checked'))
console.log('Dead connection and tap during a check OK')

// A write that is answered after we stopped waiting does not go through.
phone.put('ecu_daily_journey_v1',{a:{done:{x:true,y:true}}})
const at=c.fs.runTransaction;let late
c.fs.runTransaction=(...a)=>new Promise((yes,no)=>setTimeout(()=>{late=at(...a).then(yes,no)},200))
await phone.tick('hand');await new Promise(r=>setTimeout(r,250));await late
assert.equal(cloud('ecu_daily_journey_v1').a.done.y,undefined);c.fs.runTransaction=at
await phone.tick('hand');assert(cloud('ecu_daily_journey_v1').a.done.y)
console.log('Late write is dropped OK')
