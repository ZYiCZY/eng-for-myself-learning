// The thread pack format: what is accepted, what is refused and where it says the mistake is. The sample here is made up for the test.
import assert from 'node:assert/strict';import fs from 'node:fs';
import {readPack,readFileText,decode,parseJson,summary,compare,mergeProgress,searchThreads,NOTHING,LIMITS} from '../js/thread-pack.js';
const c=(id,parentId=null,more={})=>({id,parentId,author:'neighbour',body:'Reply '+id,...more});
const t=(id,more={})=>({id,title:'Thread '+id,category:'Garden Club',level:'B1',author:'gardener',body:'Who moved the shed?',comments:[c('a'),c('b','a')],...more});
const pack=(more={})=>({format:'ecu.thread-pack',schemaVersion:1,packId:'garden',revision:1,title:'Garden',language:'en',visibility:'private',fictional:true,collection:'Village',threads:[t('1')],...more});
const errors=(raw,...parts)=>{let e;try{readPack(raw);}catch(x){e=x;}assert(e?.list,'refused: '+parts[0]);const all=e.list.join('\n');for(const p of parts)assert(all.includes(p),p+' in\n'+all);return e;};
const inThread=(more,...parts)=>errors(pack({threads:[t('1',more)]}),...parts);

// The example in the published description is accepted as it stands.
const doc=fs.readFileSync(new URL('../docs/THREAD_PACK_FORMAT.md',import.meta.url),'utf8'),example=doc.match(/```json\n([\s\S]+?)\n```/)[1];
{const {kind,pack:p}=readFileText(example);assert.equal(kind,'pack');assert.deepEqual([summary(p).threads,summary(p).comments],[1,3]);}

readPack(pack());readPack(pack({threads:[t('1',{comments:[]})]}));
readPack(pack({threads:[t('1',{comments:[c('b','a'),c('a')]})]})); // a reply may stand before its parent
readPack(pack({threads:[t('1',{score:null,learning:null}),t('2',{score:-3,learning:{}}),t('3',{learning:{vocabulary:[{term:'shed',meaningZh:'工具間'}]}})]}));
readPack(pack({threads:[t('__proto__',{comments:[c('constructor'),c('__proto__','constructor')]})]}));
assert(!('extra' in readPack(pack({extra:1}))));
errors([], '最外層');errors(pack({format:'x'}),'format');errors(pack({schemaVersion:2}),'schemaVersion','2');errors(pack({schemaVersion:'1'}),'schemaVersion');
errors(pack({packId:' x',revision:0,visibility:'public',fictional:'true',language:'english!',title:' '}),'packId','revision','visibility','fictional','language','title');
errors(pack({revision:1.5}),'revision');errors(pack({threads:[]}),'至少要有一篇');errors(pack({threads:{}}),'threads');errors(pack({threads:[t('1'),t('2'),t('1')]}),'threads[2].id','threads[0]');
inThread({level:'B2+'},'threads[0].level');inThread({body:undefined},'threads[0].body');inThread({score:'9'},'threads[0].score');inThread({title:5},'threads[0].title');inThread({comments:undefined},'threads[0].comments');
inThread({comments:[c('a'),c('a')]},'threads[0].comments[1].id');inThread({comments:[c('a'),c('b','zz')]},'comments[1].parentId','zz');
{const x=c('a');delete x.parentId;inThread({comments:[x]},'comments[0].parentId','null');}
assert.equal(inThread({comments:[c('a','c'),c('b','a'),c('c','b'),c('d','c')]},'繞成一圈').total,1);inThread({comments:[c('a','a')]},'繞成一圈');
const chain=n=>Array.from({length:n},(_,i)=>c('n'+i,i?'n'+(i-1):null));
readPack(pack({threads:[t('1',{comments:chain(20)})]}));readPack(pack({threads:[t('1',{comments:chain(20).reverse()})]}));
assert.equal(inThread({comments:chain(25)},'comments[20]','第 21 層').total,1);inThread({comments:chain(21).reverse()},'comments[0]','第 21 層');
const flat=n=>Array.from({length:n},(_,i)=>c('n'+i));readPack(pack({threads:[t('1',{comments:flat(1000)})]}));inThread({comments:flat(1001)},'1001','1000');
const many=n=>Array.from({length:n},(_,i)=>t('t'+i));readPack(pack({threads:many(500)}));errors(pack({threads:many(501)}),'501','500');
const q=(more={})=>({learning:{quiz:[{question:'Q',options:['a','b'],answerIndex:1,explanationZh:'因為',...more}]}});
readPack(pack({threads:[t('1',q())]}));inThread(q({answerIndex:2}),'quiz[0].answerIndex');inThread(q({answerIndex:'1'}),'answerIndex');inThread(q({options:['a']}),'quiz[0].options');inThread(q({options:['a',2]}),'options[1]');
inThread({learning:{vocabulary:[{term:'x'}]}},'vocabulary[0].meaningZh');
{const e=errors(pack({threads:Array.from({length:40},()=>({}))}),'threads[0]');assert.equal(e.list.length,12);assert(e.total>100);}

// Broken JSON says the line, the same in every browser.
const spot=(s,...parts)=>{let e;try{parseJson(s);}catch(x){e=x;}assert(e?.list);for(const p of parts)assert(e.message.includes(p),e.message);};
spot('{\n "a":1,\n}','第 3 行第 1 個字','多了一個逗號');spot('{\n “a”:1}','第 2 行第 2 個字','半形雙引號');spot('```json\n{}\n```','第 1 行第 1 個字');spot('{"a":"x\ny"}','第 1 行第 8 個字','\\n');spot('{"a":[1,2','斷了');spot('{"a":1} hi','多餘');spot('{"a":"\\x"}','反斜線');spot('{"a" 1}','冒號');spot('{"a":"b','引號');spot('[1 2]','逗號');spot('{"a":01}','第 1 行第 7 個字');
assert.throws(()=>decode(new Uint8Array([0xff,0xfe,0x7b])),/UTF-8/);assert.throws(()=>decode(new Uint8Array(LIMITS.bytes+1)),/10 MB/);assert.throws(()=>decode(new Uint8Array()),/空的/);
assert.equal(readFileText(decode(new TextEncoder().encode('\ufeff'+JSON.stringify(pack())))).kind,'pack');

const old=readPack(pack({threads:[t('1'),t('2')]}));
assert.equal(compare(old,null).state,'new');assert.equal(compare(old,old).state,'same');assert.equal(compare(old,{...old,revision:3}).state,'older');
assert.deepEqual(compare(readPack(pack({revision:2,threads:[t('2'),t('3')]})),old),{state:'newer',from:1,added:1,kept:1,gone:1});
const progress={format:'ecu.thread-progress',schemaVersion:1,packId:'garden',revision:1,threads:[{threadId:'1',read:true,note:'mine',replies:[{id:'r1',parentId:'a',text:'Hello',at:'2026-01-01'}],quiz:[{key:'k',picked:0}]}]};
{const r=readFileText(JSON.stringify(progress));assert.equal(r.kind,'progress');const g=r.progress.threads[0],m=mergeProgress({...NOTHING,note:'here',replies:[{id:'r1',text:'kept'}]},g);assert.deepEqual([m.read,m.note,m.replies.length,m.replies[0].text,m.quiz.length],[true,'here',1,'kept',1]);assert.equal(mergeProgress(undefined,g).note,'mine');}
assert.throws(()=>readFileText(JSON.stringify({...progress,threads:[{threadId:'1',read:'yes'}]})),/threads\[0\]\.read/);
const rows=old.threads.map((thread,i)=>({pack:old,thread,progress:{...NOTHING,read:!i}}));
assert.deepEqual(['shed','reply B','thread 2','nothing'].map(query=>searchThreads(rows,{query}).length),[2,2,1,0]);assert.equal(searchThreads(rows,{state:'unread'}).length,1);assert.equal(searchThreads(rows,{level:'C1'}).length,0);

// The private library must stay off every road that leaves this browser.
const js=n=>fs.readFileSync(new URL('../js/'+n,import.meta.url),'utf8');
for(const f of ['file-rows.mjs','file-sync.js','file-plan.mjs','google-drive.mjs','sync-merge.mjs','sync-kept.mjs','sync-policy.mjs','live-sync.js','cloud-backup.js','cloud-codec.js','device-backup.js'])assert(!/private_threads|thread-vault|thread-private/.test(js(f)),f+' must not know the private threads');
for(const f of ['thread-pack.js','thread-vault.js','thread-private.js'])assert(!/innerHTML|insertAdjacentHTML|localStorage|XMLHttpRequest|sendBeacon/.test(js(f)),f+' writes text only and keeps nothing outside IndexedDB');
assert.deepEqual([...js('thread-private.js').matchAll(/fetch\(([^,)]*)/g)].map(m=>m[1]),["'./docs/THREAD_PACK_FORMAT.md'"],'The only thing the private library fetches is the format description');
// The player is one: a second address for the same file would be a second player that the site cannot stop.
for(const f of ['speech.js','human-audio.js']){const v=n=>js(n).match(new RegExp(f.replace('.','\\.')+'\\?v=[\\w.-]+'))[0];assert.equal(v('thread-private.js'),v('app.js'));}
console.log('Thread packs: format, limits, places of mistakes, merging, search and privacy checks passed');
