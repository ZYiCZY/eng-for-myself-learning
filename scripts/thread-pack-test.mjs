// The thread pack format: what is accepted, what is refused and where it says the mistake is. The sample here is made up for the test.
import assert from 'node:assert/strict';import fs from 'node:fs';
import {sniff,readBundle,writeBundle,writeZip,matchImages,peek,sha,MEDIA} from '../js/thread-bundle.js';import {zipSync} from '../js/vendor/fflate-0.8.4.js';
import {checkProfile,authorOf,weave,order,requestItem,makeRequest,replyPrompt,readResponse,readReplyText,writeBackup,readBackup} from '../js/thread-forum.js';import {OWN} from '../js/thread-vault.js';
import {tally,total,short,counter,likeId,spotKey} from '../js/thread-hearts.js';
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
errors([], '最外層');errors(pack({format:'x'}),'format');errors(pack({schemaVersion:3}),'schemaVersion','1 和 2');errors(pack({schemaVersion:'1'}),'schemaVersion');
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

// Version 2 adds pictures and empty places for them; a version 1 file is read as before.
const v2=(more={},th={})=>pack({schemaVersion:2,assets:[{id:'p1',path:'assets/p1.webp',mimeType:'image/webp'}],threads:[t('1',{mediaSlots:[{id:'s1',label:'Shed',status:'empty'}],attachments:[{assetId:'p1',caption:'Hi',alt:'A shed',slotId:'s1'}],...th})],...more});
{const p=readPack(v2());assert.deepEqual([p.assets.length,p.threads[0].attachments[0].slotId,p.threads[0].mediaSlots.length,summary(p).pictures],[1,'s1',1,1]);}
{const p=readPack(pack({schemaVersion:2}));assert.deepEqual([p.assets,p.threads[0].attachments,p.threads[0].comments[0].attachments],[[],[],[]]);assert.deepEqual(readPack(pack({assets:'x'})).assets,[]);}
errors(v2({assets:[]}),'attachments[0].assetId');errors(v2({},{mediaSlots:[]}),'slotId');errors(v2({packId:'ecu.local'}),'packId');errors(v2({},{comments:[c('a',null,{attachments:[{assetId:'zz'}]})]}),'comments[0].attachments[0].assetId');
for(const path of ['../x.png','assets/../x.png','https://x.y/a.png','assets/a/b.png','/assets/a.png','assets/a.svg','assets/.a.png','assets\\a.png','assets/a..png'])errors(v2({assets:[{id:'p1',path,mimeType:'image/png'}]}),'assets[0].path');
errors(v2({assets:[{id:'p1',path:'assets/a.png',mimeType:'image/svg+xml'}]}),'mimeType');errors(v2({assets:[{id:'p1',path:'assets/a.png',mimeType:'image/jpeg'}]}),'檔名');errors(v2({assets:[{id:'p1',path:'assets/a.png',mimeType:'image/png'},{id:'p2',path:'assets/A.png',mimeType:'image/png'}]}),'assets[1].path','重複');

// ZIP files: names and sizes are looked at before anything is unpacked, and the bytes have to be what they say.
const png=(w=2,h=2)=>{const b=new Uint8Array(40),v=new DataView(b.buffer);v.setUint32(0,0x89504e47);v.setUint32(4,0x0d0a1a0a);b.set([73,72,68,82],12);v.setUint32(16,w);v.setUint32(20,h);return b;},jpg=Uint8Array.from([255,216,255,224,0,4,0,0,255,192,0,11,8,0,3,0,5,1,1,17,0,0]),webp=(()=>{const b=new Uint8Array(30);b.set(new TextEncoder().encode('RIFF'),0);b.set(new TextEncoder().encode('WEBPVP8X'),8);b[24]=6;b[27]=8;return b;})();
assert.deepEqual([sniff(png(3,4)),sniff(jpg),sniff(webp),sniff(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))].map(x=>x&&[x.type,x.width,x.height]),[['image/png',3,4],['image/jpeg',5,3],['image/webp',7,9],null]);
const P={id:'p1',path:'assets/p1.png',mimeType:'image/png'},src=JSON.stringify(v2({assets:[P]})),mani=JSON.stringify({format:'ecu.thread-bundle',schemaVersion:2,threadsFile:'threads.json'}),zip=(more={},base={'manifest.json':mani,'threads.json':src,'assets/p1.png':png()})=>writeZip(Object.fromEntries(Object.entries({...base,...more}).filter(([,v])=>v!=null)));
{const r=readBundle(writeBundle(src,{'assets/p1.png':png()}));assert.equal(r.source,src);assert.equal(r.images.get('p1').width,2);assert.equal(peek(zip()),'ecu.thread-bundle');}
const noZip=(z,...parts)=>{let e;try{readBundle(z);}catch(x){e=x;}assert(e?.list,'refused: '+parts[0]);for(const p of parts)assert(e.list.join('\n').includes(p),p+' in '+e.list);};
readBundle(zip({'__MACOSX/assets/._p1.png':'x','.DS_Store':'x'}));
noZip(zip({'../evil.png':png()}),'不安全');noZip(zip({'assets/../../x':'x'}),'不安全');noZip(zip({'/etc/x':'x'}),'不安全');noZip(zip({'run.exe':'x'}),'不該出現');noZip(zip({'assets/p2.png':png()}),'多出');noZip(zip({'assets/p1.png':null}),'少了圖片');noZip(zip({'assets/P1.png':png()}),'重複');
noZip(zip({'assets/p1.png':'<svg/>'}),'不是 JPEG');noZip(zip({'assets/p1.png':jpg}),'image/jpeg');noZip(zip({'assets/p1.png':png(9000,9000)}),'像素');noZip(zip({'manifest.json':null}),'manifest.json');noZip(zip({'manifest.json':'{"format":"x"}'}),'format');noZip(zip({'threads.json':'{'}),'JSON');noZip(new Uint8Array([80,75,3,4,9,9]),'打不開');
{const big=new Uint8Array(MEDIA.image+1);big.set(png());noZip(zip({'assets/p1.png':big}),'10 MB');noZip(new Uint8Array(MEDIA.zip+1),'30 MB');}
{const z=zipSync({'manifest.json':new Uint8Array(MEDIA.open+10)},{level:9});assert(z.length<1e6);noZip(z,'100 MB');} // a small file that would open into a huge one
{const p=readPack(JSON.parse(src));assert.throws(()=>matchImages(p,new Map()),/少了圖片/);assert.equal(matchImages(p,new Map([['p1.png',png()]])).size,1);assert.equal(matchImages(p,new Map(),{have:{p1:'sha'}}).size,0);}

// The forum: names, how own posts sit among the pack's, and what may come back from an outside AI.
assert.equal(checkProfile({username:' Muddy_1 ',displayName:'小明'}).username,'Muddy_1');for(const username of ['ab','a b c','小明明','x'.repeat(33)])assert.throws(()=>checkProfile({username}),/帳號名稱/);assert.throws(()=>checkProfile({username:'MUDDY'},[{username:'muddy'}]),/用過/);
const me={id:'me-1',username:'me_1',displayName:'Me'},mine={id:'local-1',parentId:'a',packId:'garden',threadId:'1',body:'Why?',author:authorOf(me),createdAt:'2026-01-01'},listed=weave('garden','1',old.threads[0].comments,[mine,{...mine,id:'local-2',parentId:'gone'},{...mine,threadId:'2'}],[]);
assert.deepEqual(listed.map(x=>[x.id,x.parentId,x.who,!!x.lost]),[['a',null,'pack',false],['b','a','pack',false],['local-1','a','me',false],['local-2',null,'me',true]]);assert.equal(old.threads[0].comments.length,2);assert.equal(order(listed,'new')[0].who,'me');
const item=requestItem({pack:old,thread:old.threads[0],comment:listed[2],chain:[listed[0]]}),request=makeRequest('req-1','Village',[item],['neighbour']);assert.deepEqual(Object.keys(item),['packId','threadId','targetCommentId','targetType','author','body','context']);assert(replyPrompt(request).includes('"requestId":"req-1"')||replyPrompt(request).includes('req-1'));
const R=(more={},r={})=>({format:'ecu.interaction-response',schemaVersion:1,requestId:'req-1',replies:[{id:'r1',packId:'garden',threadId:'1',parentId:'local-1',author:'neighbour',body:'Good question.',score:0,...r}],...more}),state={requests:[request],replies:[],usernames:['me_1'],exists:()=>true};
{const r=readResponse(R(),state);assert.equal(r.fresh[0].id,'ai-req-1/r1');assert.deepEqual(r.newAuthors,[]);const again=readResponse(R(),{...state,replies:r.fresh});assert.deepEqual([again.fresh.length,again.had],[0,1]);assert.throws(()=>readResponse(R({},{body:'Changed'}),{...state,replies:r.fresh}),/以前匯入過/);}
{const nested=R();nested.replies.push({...nested.replies[0],id:'r2',parentId:'r1',author:'stranger'});const r=readResponse(nested,state);assert.equal(r.fresh[1].parentId,'ai-req-1/r1');assert.deepEqual(r.newAuthors,['stranger']);}
assert.deepEqual([readResponse(R(),{...state,exists:()=>false}).fresh.length,readResponse(R(),{...state,exists:()=>false}).gone.length],[0,1]);
for(const [raw,why] of [[R({requestId:'req-2'}),/requestId/],[R({format:'ecu.interaction-request'}),/請求檔/],[R({schemaVersion:2}),/schemaVersion/],[R({collection:'Other'}),/collection/],[R({},{parentId:'a'}),/parentId/],[R({},{parentId:null}),/parentId/],[R({},{threadId:'2'}),/parentId/],[R({},{parentId:'r1'}),/一圈/],[R({},{author:'ME_1'}),/冒用/],[R({},{body:' '}),/body/],[R({},{score:'1'}),/score/],[R({replies:[]}),/至少/],[R({replies:[R().replies[0],R().replies[0]]}),/重複/],[[],/format/]])assert.throws(()=>readResponse(raw,state),why);
// Hearts: one from each identity, a simulated total beside them, and an order that only compares neighbours.
{const at={packId:'garden',threadId:'1',commentId:'a'},h=tally([{...at,profileId:'x'},{...at,profileId:'x'},{...at,profileId:'y'}],[{...at,likeCount:2400}]);assert.deepEqual([h(at).own.size,h(at).simulated,total(h(at)),total(h({...at,commentId:null}))],[2,2400,2402,0]);assert.notEqual(likeId('x',at),likeId('y',at));
 assert.deepEqual([0,999,1000,2400,2499,99999,340000,1250000].map(short),['0','999','1k','2.4k','2.4k','99.9k','340k','1.2M']);
 const list=[{id:'p',parentId:null,i:0},{id:'q',parentId:null,i:1},{id:'r',parentId:null,i:2},{id:'s',parentId:'r',i:3},{id:'d',parentId:'r',i:4,deleted:true}],n=counter(list);assert.deepEqual([n('r'),n(null)],[1,4]);assert.deepEqual(order(list.slice(0,3),'hot',{hearts:c=>({q:5})[c.id]||0,replies:c=>n(c.id)}).map(c=>c.id),['q','r','p']);}
{const like=(more={})=>({packId:'garden',threadId:'1',targetCommentId:'local-1',likeCount:2400,...more}),was=(o={})=>({...state,simulated:[{id:spotKey({packId:'garden',threadId:'1',commentId:'local-1'}),likeCount:2400,requestId:'req-1',requestedAt:'',...o}]});
 assert.deepEqual(readResponse(R(),state).likes.fresh,[]);const r=readResponse(R({reactions:[like()]}),state).likes.fresh[0];assert.deepEqual([r.row.commentId,r.row.likeCount,r.from],['local-1',2400,0]);assert.equal(readResponse({...R({reactions:[like({likeCount:0})]}),replies:undefined},state).fresh.length,0);
 assert.deepEqual([readResponse(R({reactions:[like()]}),was()).likes.same,readResponse(R({reactions:[like({likeCount:5})]}),was()).likes.fresh[0].from,readResponse(R({reactions:[like({likeCount:5})]}),was({requestId:'req-9',requestedAt:'2027'})).likes.older,readResponse(R({reactions:[like()]}),{...state,exists:()=>false}).likes.gone],[1,2400,1,1]);
 for(const [reactions,why] of [[{},/陣列/],[[like({likeCount:-1})],/likeCount/],[[like({likeCount:1.5})],/likeCount/],[[like({likeCount:'9'})],/likeCount/],[[like({targetCommentId:'a'})],/targetCommentId/],[[like({targetCommentId:'r1'})],/targetCommentId/],[[like({targetCommentId:null})],/targetCommentId/],[[like({threadId:'2'})],/targetCommentId/],[[like(),like()],/兩次/],[[5],/物件/]])assert.throws(()=>readResponse(R({reactions}),state),why);assert.throws(()=>readResponse(R({replies:[],reactions:[]}),state),/至少/);assert(replyPrompt(request).includes('"reactions":['));}
assert.equal(readReplyText('```json\n{"a":1}\n```').a,1);

// The backup of everything goes in whole or not at all.
{const key=await sha(png()),empty=Object.fromEntries(['packs','progress',...OWN].map(n=>[n,[]])),photo={id:'photo-1',sha:key,name:'a.png',type:'image/png',size:40,width:2,height:2,alt:'',tags:[],collection:'',event:'',aiGenerated:false,addedAt:''};
 const data={...empty,packs:[{packId:'garden',revision:1,source:src,files:{p1:key}}],progress:[{packId:'garden',threadId:'1',read:true,note:'n',replies:[],quiz:[],photos:[{key:'k',text:'A shed.',words:''}]}],mediaItems:[photo],mediaLinks:[{id:'link-1',packId:'garden',threadId:'1',commentId:null,slotId:null,mediaId:'photo-1',caption:'',alt:'',noteZh:'',order:1}],personalComments:[mine].map(x=>({...x,collection:'Village'}))},blobs=[{sha:key,type:'image/png',data:png().buffer}];
 const b=await readBackup(writeBackup({data,blobs}));assert.deepEqual([b.data.packs.length,b.data.progress[0].photos[0].text,b.blobs.length],[1,'A shed.',1]);
 {const {likes,simulatedLikes,...before}=data;assert.deepEqual((await readBackup(writeBackup({data:before,blobs}))).data.likes,[]);const at={packId:'garden',threadId:'1',commentId:null};assert.equal((await readBackup(writeBackup({data:{...data,likes:[{id:likeId('x',at),profileId:'x',...at}]},blobs}))).data.likes.length,1);}
 const no=async(d,bl,why)=>assert.rejects(readBackup(writeBackup({data:{...data,...d},blobs:bl})),why);
 await no({},[],/少了圖片/);await no({mediaLinks:[{...data.mediaLinks[0],mediaId:'x'}]},blobs,/照片庫/);await no({personalComments:[{...mine,collection:'Village',body:5}]},blobs,/body/);await no({packs:[{...data.packs[0],source:'{}'}]},blobs,/packs/);await no({},[{...blobs[0],sha:'0'.repeat(64)}],/編號不符/);await no({likes:[{id:'zz',profileId:'x',packId:'garden',threadId:'1',commentId:null}]},blobs,/likes/);await no({simulatedLikes:[{id:spotKey({packId:'garden',threadId:'1'}),packId:'garden',threadId:'1',commentId:null,likeCount:-2,requestId:'r'}]},blobs,/simulatedLikes/);await no({personalComments:{}},blobs,/personalComments/);}

// The private library must stay off every road that leaves this browser.
const PRIVATE=['thread-hearts.js','thread-pack.js','thread-bundle.js','thread-forum.js','thread-vault.js','thread-ui.js','thread-media.js','thread-forum-ui.js','thread-private.js'];
const js=n=>fs.readFileSync(new URL('../js/'+n,import.meta.url),'utf8');
for(const f of ['file-rows.mjs','file-sync.js','file-plan.mjs','google-drive.mjs','sync-merge.mjs','sync-kept.mjs','sync-policy.mjs','live-sync.js','cloud-backup.js','cloud-codec.js','device-backup.js'])assert(!/private_threads|thread-vault|thread-private/.test(js(f)),f+' must not know the private threads');
for(const f of [...PRIVATE])assert(!/innerHTML|insertAdjacentHTML|localStorage|XMLHttpRequest|sendBeacon/.test(js(f)),f+' writes text only and keeps nothing outside IndexedDB');
for(const f of [...PRIVATE])assert(!/fetch\(/.test(js(f)),f+' asks the network for nothing');
// The player is one: a second address for the same file would be a second player that the site cannot stop.
for(const f of ['speech.js','human-audio.js']){const v=n=>js(n).match(new RegExp(f.replace('.','\\.')+'\\?v=[\\w.-]+'))[0];assert.equal(v('thread-private.js'),v('app.js'));}
// Likewise one store and one set of picture addresses.
assert.equal(new Set(PRIVATE.flatMap(f=>js(f).match(/thread-[a-z-]+\.js\?v=[\w.-]+/g)||[]).map(x=>x.split('?')[1])).size,1);
console.log('Thread packs: format, limits, places of mistakes, merging, search, ZIP, forum, AI exchange, backup and privacy checks passed');
