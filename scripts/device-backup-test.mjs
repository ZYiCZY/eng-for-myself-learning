import assert from 'node:assert/strict';
import {makeDeviceBackup,parseDeviceBackup,planDeviceMerge,applyDeviceMerge,backupRevision,deviceStorageStamp,isDeviceBackupKey} from '../js/device-backup.js';
const lesson={id:'fixture',title:'Test',article:'Original text',words:[],quiz:[],grammar:[],phrases:[],summary:[],tracks:[]};
const book={id:'fixture-book',title:'Fixture book',format:'txt',chapters:[{title:'Chapter',text:'Original chapter'}],currentChapter:0,bookmarks:{0:0}};
const local={exportType:'ecu-device-backup',backupVersion:1,exportedAt:'2026-12-17T00:00:00Z',curriculum:{lessons:[lesson]},progress:{wordStates:{known:{level:2}},reading:{},attempts:[]},game:null,missions:null,journey:null,skills:{},studio:{'note:1':{text:'Keep local'}},books:[]};
const incoming=structuredClone(local);incoming.progress.wordStates.known.level=0;incoming.progress.wordStates.fresh={level:1};incoming.studio['note:1']={text:'Do not overwrite'};incoming.studio['note:2']={text:'New note'};incoming.books=[book];
const p=planDeviceMerge(local,incoming);
assert.equal(p.values.progress.wordStates.known.level,2);
assert.equal(p.values.progress.wordStates.fresh.level,1);
assert.equal(p.values.studio['note:1'].text,'Keep local');
assert.equal(p.values.studio['note:2'].text,'New note');
assert.equal(p.books.length,1);
assert.throws(()=>parseDeviceBackup({...incoming,backupVersion:999}));
assert.equal(backupRevision(local),backupRevision({...local,exportedAt:'2026-12-18T00:00:00Z'}));
const changed=structuredClone(local);changed.studio['note:1'].text='Edited since preview';
assert.deepEqual(planDeviceMerge(changed,incoming).summary,p.summary);
assert.notEqual(backupRevision(changed),backupRevision(local));
const memory=new Map([['ecu_progress_v2',JSON.stringify(local.progress)]]);
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
const stamp=deviceStorageStamp(storage);storage.setItem('ecu_studio_v1','{}');assert.notEqual(deviceStorageStamp(storage),stamp);
assert(isDeviceBackupKey('ecu_progress_v2'));assert(isDeviceBackupKey(null));assert(!isDeviceBackupKey('unrelated'));
const before=[...memory.entries()].sort();
await assert.rejects(applyDeviceMerge(storage,p,async()=>{throw Error('Simulated IndexedDB transaction failure');}),/主要本機資料已回復/);
assert.deepEqual([...memory.entries()].sort(),before);
let added=[];await applyDeviceMerge(storage,p,async books=>{added=books});
assert.deepEqual(added,[book]);assert.equal(JSON.parse(memory.get('ecu_studio_v1'))['note:1'].text,'Keep local');
// The walking island's save travels with the backup: a phone that has none receives it, a phone that has one keeps its own.
const town={money:88,need:{food:50}};assert.equal(planDeviceMerge(local,{...incoming,town}).values.town.money,88);assert.equal(planDeviceMerge({...local,town:{money:5,need:{}}},{...incoming,town}).values.town.money,5);assert.equal(planDeviceMerge(local,incoming).values.town,null);assert.throws(()=>parseDeviceBackup({...incoming,town:{money:'x'}}));
await applyDeviceMerge(storage,planDeviceMerge(local,{...incoming,town}),async()=>{});assert.equal(JSON.parse(memory.get('ecu_town_v1')).money,88);
// Opening the home page starts an empty island; that one gives way to a backup, a played one does not.
const untouched={money:60,need:{},outfits:['cardigan','pyjamas'],bond:{},done:{},album:[],inbox:{Percy:[{en:'hi'}]}};assert.equal(planDeviceMerge({...local,town:untouched},{...incoming,town}).values.town.money,88);assert.equal(planDeviceMerge({...local,town:{...untouched,bond:{Percy:1}}},{...incoming,town}).values.town.money,60);
// Pictures of an imported book are files, which JSON cannot hold; the text goes into the backup without them.
const pictured=await makeDeviceBackup({isStorageOK:true,getCurriculum:()=>local.curriculum,getProgress:()=>local.progress},storage,async()=>[{...book,pictures:{a:new Blob(['x'])}}]);
assert.deepEqual(pictured.books,[JSON.parse(JSON.stringify(book))]);
console.log('Device backup: format validation, conflict preservation, same-count content change, storage stamp, rollback and success passed.');
