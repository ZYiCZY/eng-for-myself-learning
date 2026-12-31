// The rules of the private forum, without storage or page: who may be called what, how own posts sit among the pack's comments, and the two files that go to an outside AI and come back.
import {PackError,LOCAL,readPack,readProgress,parseJson,decode,PROGRESS} from './thread-pack.js?v=20261231-hearts1';
import {spotKey,likeId} from './thread-hearts.js?v=20261231-hearts1';
import {writeZip,openZip,manifestOf,checkImage,sha,extension,MEDIA} from './thread-bundle.js?v=20261231-hearts1';
export const REQUEST='ecu.interaction-request',RESPONSE='ecu.interaction-response',BACKUP='ecu.private-backup';
export const MAX={body:10000,replies:200,author:60,title:200,backup:300*1024*1024};
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);

export function checkProfile({username='',displayName='',bio='',signature=''},others=[]){
 const u=username.trim();
 if(!/^[A-Za-z0-9_]{3,32}$/.test(u))throw Error('帳號名稱要 3 到 32 個字，只能用英文、數字和底線 _。');
 if(others.some(x=>x.username.toLowerCase()===u.toLowerCase()))throw Error('「'+u+'」你已經用過了，請換一個帳號名稱。');
 if([...displayName].length>60)throw Error('顯示名稱最多 60 個字。');if(bio.length>500)throw Error('自我介紹最多 500 個字。');if(signature.length>200)throw Error('簽名最多 200 個字。');
 return {username:u,displayName:displayName.trim()||u,bio:bio.trim(),signature:signature.trim()};
}
// The post keeps who wrote it as they were then; changing or deleting the identity does not rewrite old posts.
export const authorOf=p=>({profileId:p.id,username:p.username,displayName:p.displayName,avatarMediaId:p.avatarMediaId||null,signature:p.signature||''});
export const pickProfile=(profiles,collection)=>{const live=profiles.filter(p=>!p.archived);return live.find(p=>p.defaultFor?.includes(collection))||live[0]||null;};

// Pack comments, own comments and AI replies as one list. The pack itself is never written into.
export function weave(pack,threadId,comments,own,ai){
 const here=x=>x.packId===pack&&x.threadId===threadId;
 const list=[...comments.map((c,i)=>({...c,who:'pack',at:'',i})),
  ...own.filter(here).map(c=>({id:c.id,parentId:c.parentId,author:c.author.displayName,handle:c.author.username,body:c.body,score:null,attachments:[],who:'me',at:c.createdAt,row:c,deleted:!!c.deleted})),
  ...ai.filter(here).map(c=>({id:c.id,parentId:c.parentId,author:c.author,body:c.body,score:c.score,attachments:[],who:'ai',at:c.importedAt,row:c}))];
 const ids=new Set(list.map(c=>c.id));for(const c of list)if(c.parentId!==null&&!ids.has(c.parentId)){c.lost=true;c.parentId=null;}
 return list;
}
// `hot` compares neighbours only: the page sorts each level by itself, so answers stay under what they answer.
export function order(list,by,{hearts=()=>0,replies=()=>0}={}){
 const old=(a,b)=>(a.at||'').localeCompare(b.at||'')||(a.i??0)-(b.i??0);
 return [...list].sort(by==='new'?(a,b)=>(b.at||'').localeCompare(a.at||'')||(a.i??0)-(b.i??0):by==='hot'?(a,b)=>hearts(b)-hearts(a)||replies(b)-replies(a)||old(a,b):by==='score'?(a,b)=>(b.score??-Infinity)-(a.score??-Infinity)||old(a,b):old);
}

// ---- To an outside AI and back. Nothing is sent from here: the person copies the text themselves.
// One item per chosen post, with only as much of the thread as it needs; the page lets every line be edited or left out before it is made.
export function requestItem({pack,thread,comment=null,chain=[]}){
 return {packId:pack.packId,threadId:thread.id,targetCommentId:comment?comment.id:null,targetType:comment?'comment':'thread',author:comment?comment.handle:thread.handle,body:comment?comment.body:thread.body,
  context:{threadTitle:thread.title,threadBody:comment?thread.body:'',comments:chain.map(c=>({id:c.id,author:c.handle||c.author,body:c.body}))}};
}
export function makeRequest(requestId,collection,items,allowedAuthors){
 if(!items.length)throw Error('請先選至少一則。');
 return {format:REQUEST,schemaVersion:1,requestId,collection,allowedAuthors:[...new Set(allowedAuthors)],items};
}
export function replyPrompt(request){
 return `You are writing replies for a private, simulated English-learning forum. The people in it are fictional or simulated.

Read the interaction request at the end and write natural, in-character replies to each item.

Rules
- Reply to each item's "body". Use "context" only to understand the conversation.
- Write 0 to 3 replies per item, each with a different angle: a question, a doubt, a friendly disagreement, extra detail.
- Use the names in "allowedAuthors" as authors. A new name is allowed only when it is clearly needed; the user will be asked to approve it.
- Never write as the user: do not use any "author" name found in "items" as the author of a reply.
- Keep uncertainty as it is. Do not turn a rumour into a fact, and do not invent real sources, links, quotes or events.
- "reactions" says how many simulated hearts each of the user's own chosen posts got. One entry per item: "targetCommentId" is that item's "targetCommentId" (null when "targetType" is "thread"), never one of your new replies. "likeCount" is the total for that post, a whole number from 0 up.
- Make the counts believable and uneven. Most posts get only a few hearts, some get none, and now and then one is unusually popular. Do not make every post go viral. A post may also get hearts and no reply.
- Write in natural English at about the level of the posts. Plain text only, no HTML and no Markdown.

Output
Return one JSON object only, with no text before or after it:
{"format":"${RESPONSE}","schemaVersion":1,"requestId":"${request?.requestId||'copy it from the request'}","replies":[{"id":"r1","packId":"copy from the item","threadId":"copy from the item","parentId":"copy targetCommentId from the item","author":"name","body":"reply text","score":0}],"reactions":[{"packId":"copy from the item","threadId":"copy from the item","targetCommentId":"copy targetCommentId from the item","likeCount":7}]}
- "id" must be different for every reply.
- "parentId" is the item's "targetCommentId" (null when "targetType" is "thread"), or the "id" of another reply in this same file.
- Inside strings, write line breaks as \\n and escape double quotes.

Interaction request
${request?JSON.stringify(request,null,1):'(paste the exported ecu.interaction-request JSON here)'}`;
}
export const replyId=(requestId,id)=>'ai-'+requestId+'/'+id;
// Whole or not at all. `state` is what this device holds: {request, targets(item)->bool, replies, usernames}.
export function readResponse(raw,{requests,exists,replies,usernames,simulated=[]}){
 if(!isObj(raw)||raw.format!==RESPONSE)throw new PackError(['format：要是 "'+RESPONSE+'"'+(raw?.format===REQUEST?'，這是你匯出的請求檔，要匯入的是 AI 回給你的那一份':'')]);
 if(raw.schemaVersion!==1)throw new PackError(['schemaVersion：目前只支援 1']);
 const request=requests.find(r=>r.requestId===raw.requestId);if(!request)throw new PackError(['requestId：這台裝置沒有匯出過「'+String(raw.requestId).slice(0,60)+'」']);
 if(raw.collection!==undefined&&raw.collection!==request.collection)throw new PackError(['collection：和匯出時的「'+request.collection+'」不同']);
 if(raw.reactions!=null&&!Array.isArray(raw.reactions))throw new PackError(['reactions：要是陣列 []']);
 const hearts=raw.reactions||[];if(raw.replies==null&&hearts.length)raw={...raw,replies:[]};
 if(!Array.isArray(raw.replies)||!raw.replies.length&&!hearts.length)throw new PackError(['replies：至少要有一則回覆']);
 if(raw.replies.length>MAX.replies)throw new PackError(['replies：有 '+raw.replies.length+' 則，最多 '+MAX.replies+' 則']);
 const bad=[],by=new Map(),mine=new Set(usernames.map(x=>x.toLowerCase()));
 raw.replies.forEach((r,i)=>{
  const p='replies['+i+']',no=(k,t)=>bad.push(p+(k?'.'+k:'')+'：'+t);if(!isObj(r)){no('','要是物件 {}');return;}
  for(const [k,max] of [['id',200],['packId',200],['threadId',200],['author',MAX.author],['body',MAX.body]])if(typeof r[k]!=='string'||!r[k].trim())no(k,'要是文字，不能空白');else if(r[k].length>max)no(k,'最多 '+max+' 個字');
  if(r.parentId!==null&&typeof r.parentId!=='string')no('parentId','要是 ID 或 null');if(r.score!=null&&!Number.isFinite(r.score))no('score','要是數字');
  if(typeof r.id==='string'){if(by.has(r.id))no('id','「'+r.id+'」重複');else by.set(r.id,r);}
  if(typeof r.author==='string'&&mine.has(r.author.trim().toLowerCase()))no('author','「'+r.author+'」是你自己的帳號，AI 不能冒用');
 });
 const picked=(r,x)=>r.packId===x.packId&&r.threadId===x.threadId&&r.targetCommentId===x.targetCommentId,told=new Set();
 hearts.forEach((r,i)=>{
  const p='reactions['+i+']';if(!isObj(r)){bad.push(p+'：要是物件 {}');return;}
  if(!Number.isSafeInteger(r.likeCount)||r.likeCount<0)bad.push(p+'.likeCount：要是 0 以上的整數');
  if(!request.items.some(x=>picked(r,x)))bad.push(p+'.targetCommentId：「'+String(r.targetCommentId).slice(0,80)+'」不是這次帶出去的那一則');
  const k=JSON.stringify([r.packId,r.threadId,r.targetCommentId]);if(told.has(k))bad.push(p+'：同一則寫了兩次');told.add(k);
 });
 const same=(r,x)=>r.packId===x.packId&&r.threadId===x.threadId,itemOf=r=>request.items.find(x=>same(r,x)&&x.targetCommentId===r.parentId),root=new Map();
 if(!bad.length)raw.replies.forEach((r,i)=>{
  const p='replies['+i+']',seen=new Set();let x=r;
  while(!itemOf(x)){
   if(seen.has(x.id)){bad.push(p+'.parentId：回覆關係繞成一圈');return;}seen.add(x.id);
   const up=by.get(x.parentId);if(!up||!same(up,x)){bad.push(p+'.parentId：「'+x.parentId+'」不是你匯出的留言，也不是這個檔案裡同一篇的回覆');return;}x=up;
  }
  if(seen.size>18)bad.push(p+'：回覆疊太多層');root.set(r,itemOf(x));
 });
 const known=new Map(replies.map(r=>[r.id,r])),fresh=[],gone=[];let had=0;
 if(!bad.length)raw.replies.forEach((r,i)=>{
  const id=replyId(request.requestId,r.id),old=known.get(id),row={id,requestId:request.requestId,collection:request.collection,packId:r.packId,threadId:r.threadId,parentId:by.has(r.parentId)&&!itemOf(r)?replyId(request.requestId,r.parentId):r.parentId,author:r.author.trim(),body:r.body,score:r.score??null};
  if(old){if(['packId','threadId','parentId','author','body'].some(k=>old[k]!==row[k]))bad.push('replies['+i+'].id：「'+r.id+'」以前匯入過，內容卻不一樣');else had++;return;}
  (exists(root.get(r))?fresh:gone).push(row);
 });
 if(bad.length)throw new PackError(bad.slice(0,12),bad.length);
 const allowed=new Set((request.allowedAuthors||[]).map(x=>x.toLowerCase()));
 // A total replaces the one before it. An answer to an older request does not undo a newer one.
 const likes={fresh:[],same:0,older:0,gone:0};
 for(const r of hearts){
  const item=request.items.find(x=>picked(r,x)),spot={packId:r.packId,threadId:r.threadId,commentId:r.targetCommentId},id=spotKey(spot),old=simulated.find(x=>x.id===id);
  if(!exists(item))likes.gone++;else if(old&&old.requestId!==request.requestId&&String(old.requestedAt)>String(request.createdAt||''))likes.older++;else if(old?.likeCount===r.likeCount)likes.same++;
  else likes.fresh.push({item,from:old?.likeCount||0,row:{id,...spot,likeCount:r.likeCount,requestId:request.requestId,requestedAt:request.createdAt||''}});
 }
 return {request,fresh,gone,had,likes,newAuthors:[...new Set(fresh.map(r=>r.author))].filter(a=>!allowed.has(a.toLowerCase()))};
}
export const readReplyText=text=>{const t=text.trim(),m=t.match(/^```(?:json)?\s*\n([\s\S]*?)\n?```$/);return parseJson(m?m[1]:t);}; // chat apps like to wrap JSON in a fence

export const reviewPrompt=text=>`I am learning English. Please review the forum post below.

1. Give a corrected version that keeps my meaning, my opinion and my tone. Do not add new ideas or facts.
2. Then list the changes in a short table: my words, your words, and the reason in Traditional Chinese.
3. If something is already correct but not natural, say so and mark it as optional.
4. Put the corrected version first, on its own, so I can copy it.

My post:
"""
${text}
"""`;

// ---- The backup of the whole private library.
const S='string',N='number',B='boolean',nul='null',arr='array',obj='object';
const SHAPES={
 mediaItems:{id:[S],sha:[S],name:[S],type:[S],size:[N],width:[N],height:[N],alt:[S],tags:[arr],collection:[S],event:[S],aiGenerated:[B],addedAt:[S]},
 mediaLinks:{id:[S],packId:[S],threadId:[S],commentId:[S,nul],slotId:[S,nul],mediaId:[S],caption:[S],alt:[S],noteZh:[S],order:[N]},
 forumProfiles:{id:[S],username:[S],displayName:[S],bio:[S],signature:[S],avatarMediaId:[S,nul],createdAt:[S],archived:[B],defaultFor:[arr]},
 personalThreads:{id:[S],collection:[S],title:[S],category:[S],level:[S],body:[S],author:[obj],createdAt:[S]},
 personalComments:{id:[S],collection:[S],packId:[S],threadId:[S],parentId:[S,nul],body:[S],author:[obj],createdAt:[S]},
 forumDrafts:{id:[S],kind:[S],body:[S],mediaIds:[arr]},
 interactionExports:{requestId:[S],collection:[S],items:[arr],allowedAuthors:[arr]},
 importedReplies:{id:[S],requestId:[S],packId:[S],threadId:[S],parentId:[S,nul],author:[S],body:[S],importedAt:[S]},
 notifications:{id:[S],replyId:[S],packId:[S],threadId:[S],read:[B]},
 likes:{id:[S],profileId:[S],packId:[S],threadId:[S],commentId:[S,nul]},
 simulatedLikes:{id:[S],packId:[S],threadId:[S],commentId:[S,nul],likeCount:[N],requestId:[S]}
};
const kindOf=x=>x===null?nul:Array.isArray(x)?arr:typeof x;
const NAME=/^media\/([0-9a-f]{64})\.(jpg|png|webp)$/;
export function writeBackup({data,blobs}){
 const files={'manifest.json':JSON.stringify({format:BACKUP,schemaVersion:1,dataFile:'data.json',exportedAt:new Date().toISOString()},null,1),'data.json':JSON.stringify(data)};
 for(const b of blobs)files['media/'+b.sha+'.'+extension(b.type)]=new Uint8Array(b.data);
 return writeZip(files);
}
export const openBackup=bytes=>openZip(bytes,{zip:MAX.backup,open:MAX.backup,allow:n=>n==='manifest.json'||n==='data.json'||NAME.test(n)});
export async function readBackup(bytes){
 const files=openBackup(bytes);
 const m=manifestOf(files);if(m.format!==BACKUP||m.schemaVersion!==1||m.dataFile!=='data.json'||!files['data.json'])throw new PackError(['這不是 ECU 私人論壇的完整備份。']);
 let data;try{data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(files['data.json']));}catch{throw new PackError(['備份裡的 data.json 讀不出來，檔案可能壞了。']);}
 const bad=[],no=t=>{bad.push(t);};if(!isObj(data))throw new PackError(['data.json 的內容不對。']);
 for(const n of ['likes','simulatedLikes'])data[n]??=[]; // backups made before there were hearts
 for(const n of ['packs','progress',...Object.keys(SHAPES)])if(!Array.isArray(data[n]))no(n+'：要是陣列 []');
 if(bad.length)throw new PackError(bad);
 const blobs=[],have=new Set();
 for(const [name,bytes] of Object.entries(files)){const x=NAME.exec(name);if(!x){if(!['manifest.json','data.json'].includes(name))no('多出來的檔案：'+name);continue;}
  try{const info=checkImage(bytes,name);if(await sha(bytes)!==x[1])no(name+'：內容和編號不符，檔案可能壞了');have.add(x[1]);blobs.push({sha:x[1],bytes,...info});}catch(e){no(e.message);}}
 const once=(n,k,i,seen)=>{if(seen.has(k))no(n+'['+i+']：編號重複');seen.add(k);};
 const packs=new Set();data.packs=data.packs.map((p,i)=>{
  try{const read=readPack(parseJson(p.source));if(read.packId!==p.packId||read.revision!==p.revision)no('packs['+i+']：編號或版本不符');once('packs',p.packId,i,packs);const files={};for(const a of read.assets){const k=p.files?.[a.id];if(!have.has(k))no('packs['+i+']：少了圖片 '+a.path);files[a.id]=k;}return {packId:p.packId,revision:p.revision,source:p.source,files,importedAt:String(p.importedAt||''),updatedAt:String(p.updatedAt||'')};}
  catch(e){no('packs['+i+']：'+(e.message||'讀不出來'));return p;}});
 const seen=new Set();data.progress=data.progress.flatMap((p,i)=>{
  try{const packId=p.packId;once('progress',JSON.stringify([packId,p.threadId]),i,seen);if(typeof packId!=='string'||!packId)throw Error('少了 packId');return [{packId,...readProgress({format:PROGRESS,schemaVersion:1,packId,revision:1,threads:[p]}).threads[0]}];}catch(e){no('progress['+i+']：'+e.message);return [];}});
 for(const [n,shape] of Object.entries(SHAPES)){const ids=new Set();data[n].forEach((r,i)=>{
  if(!isObj(r)){no(n+'['+i+']：要是物件 {}');return;}
  for(const [k,kinds] of Object.entries(shape))if(!kinds.includes(kindOf(r[k])))no(n+'['+i+'].'+k+'：格式不對');
  once(n,r.id??r.requestId,i,ids);
  if(r.author&&isObj(r.author)&&['username','displayName'].some(k=>typeof r.author[k]!=='string'))no(n+'['+i+'].author：格式不對');
 });}
 data.likes.forEach((l,i)=>{if(isObj(l)&&l.id!==likeId(l.profileId,l))no('likes['+i+']：編號不符');});data.simulatedLikes.forEach((l,i)=>{if(isObj(l)&&(l.id!==spotKey(l)||!Number.isSafeInteger(l.likeCount)||l.likeCount<0))no('simulatedLikes['+i+']：編號或數量不對');});
 const items=new Set(data.mediaItems.map(m=>m?.id));
 data.mediaItems.forEach((m,i)=>{if(!have.has(m?.sha))no('mediaItems['+i+']：備份裡沒有這張圖片');});data.mediaLinks.forEach((l,i)=>{if(!items.has(l?.mediaId))no('mediaLinks['+i+']：照片庫裡沒有這張圖片');});
 data.forumProfiles.forEach((p,i)=>{try{checkProfile(p);}catch(e){no('forumProfiles['+i+']：'+e.message);}});
 if(bad.length)throw new PackError(bad.slice(0,12),bad.length);
 return {data:Object.fromEntries(['packs','progress',...Object.keys(SHAPES)].map(n=>[n,data[n]])),blobs};
}
export {decode,MEDIA};
