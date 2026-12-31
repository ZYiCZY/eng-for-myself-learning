// The exchange format of Threads Library content packs, `ecu.thread-pack` versions 1 and 2 (2 adds pictures). Written down in docs/THREAD_PACK_FORMAT.md.
// Pure checking, no storage and no page: a pack is accepted whole or not at all, and every complaint says where it is.
export const FORMAT='ecu.thread-pack',PROGRESS='ecu.thread-progress',VERSION=1,VERSIONS=[1,2];
// Threads the person writes on this device share the stores with the packs; no file may take this name.
export const LOCAL='ecu.local';
export const LEVELS=['A1','A2','B1','B2','C1','C2'];
export const LIMITS={bytes:10*1024*1024,threads:500,comments:1000,depth:20,id:200,assets:500,attached:30};
export const TYPES={'image/jpeg':['jpg','jpeg'],'image/png':['png'],'image/webp':['webp']};
export const SAFE_PATH=/^assets\/[A-Za-z0-9](?:[A-Za-z0-9 _-]|\.(?!\.)){0,118}\.(jpg|jpeg|png|webp)$/;
const SHOWN=12;
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const given=(o,k)=>has(o,k)&&o[k]!==null;
export class PackError extends Error{constructor(list,total=list.length){super(list[0]);this.name='PackError';this.list=list;this.total=total;}}

// Where JSON stops being JSON. Browsers word this differently and Safari gives no place at all.
export function badSpot(s){
 let i=0;const stop=what=>{throw {at:i,what};};
 const ws=()=>{while(s[i]===' '||s[i]==='\n'||s[i]==='\r'||s[i]==='\t')i++;};
 const string=()=>{
  if(s[i]!=='"')stop('這裡應該是半形雙引號 "');const from=i++;
  for(;;i++){
   if(i>=s.length){i=from;stop('這段文字少了結尾的引號');}
   const c=s[i];if(c==='"'){i++;return;}
   if(c<' ')stop('文字裡有直接換行或控制字元，換行要寫成 \\n');
   if(c==='\\'){if('"\\/bfnrt'.includes(s[i+1]||' '))i++;else if(s[i+1]==='u'&&/^[0-9a-f]{4}$/i.test(s.slice(i+2,i+6)))i+=5;else stop('反斜線 \\ 後面的寫法不對');}
  }
 };
 const plain=/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;
 const value=()=>{
  ws();const c=s[i];
  if(c==='{'||c==='['){
   const end=c==='{'?'}':']';i++;ws();if(s[i]===end){i++;return;}
   for(;;){
    ws();if(s[i]===end)stop('最後一項後面多了一個逗號');
    if(end==='}'){string();ws();if(s[i]!==':')stop('這裡少了冒號 :');i++;}
    value();ws();if(s[i]===','){i++;continue;}if(s[i]===end){i++;return;}
    stop(i>=s.length?'檔案在這裡就斷了，可能沒有複製完整':'這裡應該是逗號或 '+end);
   }
  }
  if(c==='"')return string();
  plain.lastIndex=i;if(!plain.test(s))stop(i>=s.length?'檔案在這裡就斷了，可能沒有複製完整':'看不懂這裡的內容');i=plain.lastIndex;
 };
 try{value();ws();if(i<s.length)stop('JSON 結束後還有多餘的文字');return null;}
 catch(e){if(!isObj(e)||!has(e,'at'))return null;const before=s.slice(0,e.at),line=before.split('\n').length;return {line,column:e.at-before.lastIndexOf('\n'),what:e.what};}
}
export function parseJson(text){
 try{return JSON.parse(text);}
 catch{const b=badSpot(text);throw new PackError([b?'不是正確的 JSON：第 '+b.line+' 行第 '+b.column+' 個字，'+b.what+'。':'不是正確的 JSON。']);}
}

function reader(){
 const list=[];let total=0;
 const bad=(at,what)=>{total++;if(list.length<SHOWN)list.push(at+'：'+what);};
 const text=(o,k,at,{optional=false,blank=false}={})=>{
  const p=at?at+'.'+k:k;
  if(!given(o,k)){if(!optional)bad(p,has(o,k)?'不能是 null，要填文字':'缺少這個欄位');return '';}
  if(typeof o[k]!=='string'){bad(p,'要是文字');return '';}
  if(!blank&&!o[k].trim()){bad(p,'不能是空白');return '';}
  return o[k];
 };
 const id=(o,k,at)=>{
  const v=text(o,k,at),p=at?at+'.'+k:k;if(!v)return '';
  if(v!==v.trim()||/[\u0000-\u001f\u007f]/.test(v)){bad(p,'ID 前後不能有空白，也不能有換行');return '';}
  if(v.length>LIMITS.id){bad(p,'ID 最多 '+LIMITS.id+' 個字');return '';}
  return v;
 };
 const array=(o,k,at,{optional=false,max=Infinity}={})=>{
  const p=at?at+'.'+k:k;
  if(!given(o,k)){if(!optional)bad(p,'缺少這個欄位，要是陣列 []');return [];}
  if(!Array.isArray(o[k])){bad(p,'要是陣列 []');return [];}
  if(o[k].length>max){bad(p,'有 '+o[k].length+' 項，最多 '+max+' 項');return [];}
  return o[k];
 };
 const score=(o,at)=>{if(!given(o,'score'))return null;if(typeof o.score!=='number'||!Number.isFinite(o.score)){bad(at+'.score','要是數字');return null;}return o.score;};
 const revision=o=>{if(!Number.isSafeInteger(o.revision)||o.revision<1){bad('revision','要是 1 以上的整數');return 0;}return o.revision;};
 const done=()=>{if(total)throw new PackError(list,total);};
 return {bad,text,id,array,score,revision,done};
}

// Pictures of a version 2 pack. `media` knows the declared files; without it (version 1) the fields are not part of the format.
function readAssets(raw,r){
 const by=new Map(),paths=new Set();
 for(const [i,a] of r.array(raw,'assets','',{optional:true,max:LIMITS.assets}).entries()){
  const p='assets['+i+']';if(!isObj(a)){r.bad(p,'要是物件 {}');continue;}
  const id=r.id(a,'id',p),path=r.text(a,'path',p),mimeType=r.text(a,'mimeType',p);
  if(id&&by.has(id))r.bad(p+'.id','「'+id+'」重複');
  if(path&&!SAFE_PATH.test(path))r.bad(p+'.path','要像 "assets/photo-01.webp"：只能用英文、數字、空格、- 和 _，結尾是 jpg、jpeg、png 或 webp，不能是網址或其他資料夾');
  else if(path&&paths.has(path.toLowerCase()))r.bad(p+'.path','「'+path+'」重複');
  paths.add(path.toLowerCase());
  if(mimeType&&!has(TYPES,mimeType))r.bad(p+'.mimeType','要是 image/jpeg、image/png 或 image/webp');
  else if(mimeType&&path&&SAFE_PATH.test(path)&&!TYPES[mimeType].includes(path.split('.').pop()))r.bad(p+'.mimeType','和檔名的結尾對不起來');
  if(given(a,'aiGenerated')&&typeof a.aiGenerated!=='boolean')r.bad(p+'.aiGenerated','要是 true 或 false');
  if(id)by.set(id,{id,path,mimeType,aiGenerated:a.aiGenerated===true});
 }
 return by;
}
function readAttachments(o,at,r,media,slots){
 return r.array(o,'attachments',at,{optional:true,max:LIMITS.attached}).flatMap((a,i)=>{
  const p=at+'.attachments['+i+']';if(!isObj(a)){r.bad(p,'要是物件 {}');return [];}
  const assetId=r.id(a,'assetId',p),slotId=given(a,'slotId')?r.id(a,'slotId',p):null;
  if(assetId&&!media.has(assetId))r.bad(p+'.assetId','assets 裡沒有「'+assetId+'」');
  if(slotId&&!slots.has(slotId))r.bad(p+'.slotId','這一篇的 mediaSlots 裡沒有「'+slotId+'」');
  return [{assetId,slotId,caption:r.text(a,'caption',p,{optional:true,blank:true}),alt:r.text(a,'alt',p,{optional:true,blank:true})}];
 });
}
function readSlots(o,at,r){
 const ids=new Set();
 return r.array(o,'mediaSlots',at,{optional:true,max:LIMITS.attached}).flatMap((x,i)=>{
  const p=at+'.mediaSlots['+i+']';if(!isObj(x)){r.bad(p,'要是物件 {}');return [];}
  const id=r.id(x,'id',p);if(id&&ids.has(id))r.bad(p+'.id','「'+id+'」重複');ids.add(id);
  if(given(x,'status')&&!['empty','filled'].includes(x.status))r.bad(p+'.status','要是 "empty" 或 "filled"');
  return [{id,label:r.text(x,'label',p)}];
 });
}
function readComments(raw,at,r,media,slots){
 const comments=[],place=new Map();
 for(const [i,c] of raw.entries()){
  const p=at+'['+i+']';if(!isObj(c)){r.bad(p,'要是物件 {}');continue;}
  const id=r.id(c,'id',p);if(id){if(place.has(id))r.bad(p+'.id','「'+id+'」和 comments['+place.get(id)+'] 重複');else place.set(id,i);}
  let parentId=null;
  if(!has(c,'parentId'))r.bad(p+'.parentId','缺少這個欄位；第一層留言請填 null');
  else if(c.parentId!==null)parentId=r.id(c,'parentId',p)||null;
  comments.push({id,parentId,author:r.text(c,'author',p),body:r.text(c,'body',p),score:r.score(c,p),attachments:media?readAttachments(c,p,r,media,slots):[],p});
 }
 // Parents may come later in the file, so the chains are followed only when all are known.
 const by=new Map(comments.map(c=>[c.id,c])),depth=new Map();
 for(const c of comments){
  if(c.parentId!==null&&!by.has(c.parentId)){r.bad(c.p+'.parentId','找不到「'+c.parentId+'」這則留言，要是同一篇裡的留言 ID');depth.set(c.id,1);}
 }
 for(const start of comments){
  const path=[],on=new Set();let c=start,base=0;
  for(;;){
   if(depth.has(c.id)){base=depth.get(c.id);break;}
   if(on.has(c.id)){r.bad(c.p+'.parentId','回覆關係繞成一圈（'+path.slice(path.indexOf(c)).map(x=>x.id).join(' → ')+' → '+c.id+'）');for(const x of path)depth.set(x.id,1);path.length=0;break;}
   on.add(c.id);path.push(c);if(c.parentId===null)break;c=by.get(c.parentId);
  }
  for(const x of path.reverse()){depth.set(x.id,++base);if(base===LIMITS.depth+1)r.bad(x.p,'回覆疊到第 '+base+' 層，最多 '+LIMITS.depth+' 層');}
 }
 return comments.map(({p,...c})=>c);
}
function readLearning(raw,at,r){
 if(!isObj(raw)){r.bad(at,'要是物件 {}');return null;}
 const vocabulary=r.array(raw,'vocabulary',at,{optional:true}).flatMap((v,i)=>{
  const p=at+'.vocabulary['+i+']';if(!isObj(v)){r.bad(p,'要是物件 {}');return [];}
  return [{term:r.text(v,'term',p),meaningZh:r.text(v,'meaningZh',p),synonym:r.text(v,'synonym',p,{optional:true,blank:true})}];
 });
 const quiz=r.array(raw,'quiz',at,{optional:true}).flatMap((q,i)=>{
  const p=at+'.quiz['+i+']';if(!isObj(q)){r.bad(p,'要是物件 {}');return [];}
  const options=r.array(q,'options',p);
  if(Array.isArray(q.options)&&options.length<2)r.bad(p+'.options','至少要兩個選項');
  options.forEach((o,n)=>{if(typeof o!=='string'||!o.trim())r.bad(p+'.options['+n+']','要是文字，不能空白');});
  if(!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=Math.max(1,options.length))r.bad(p+'.answerIndex','要是 0 到 '+Math.max(0,options.length-1)+' 的整數（從 0 開始算）');
  return [{question:r.text(q,'question',p),options,answerIndex:q.answerIndex,explanationZh:r.text(q,'explanationZh',p,{optional:true,blank:true})}];
 });
 return {vocabulary,discussionPrompt:r.text(raw,'discussionPrompt',at,{optional:true,blank:true}),quiz};
}
function wrongKind(raw){
 if(!isObj(raw))return '最外層要是一個物件 {}';
 if(raw.format!==FORMAT)return 'format：要是 "'+FORMAT+'"'+(typeof raw.format==='string'?'，這個檔案寫的是 "'+raw.format.slice(0,60)+'"':'');
 if(!VERSIONS.includes(raw.schemaVersion))return 'schemaVersion：目前只支援 '+VERSIONS.join(' 和 ')+'，這個檔案是 '+(JSON.stringify(raw.schemaVersion)??'沒有填').slice(0,40);
 return '';
}
// Returns only the fields the format knows; everything else in the file stays in the stored original.
export function readPack(raw){
 const wrong=wrongKind(raw);if(wrong)throw new PackError([wrong]);
 const r=reader();
 const pack={packId:r.id(raw,'packId',''),revision:r.revision(raw),title:r.text(raw,'title',''),language:r.text(raw,'language',''),fictional:raw.fictional,collection:r.text(raw,'collection','')},media=raw.schemaVersion>1?readAssets(raw,r):null;
 if(pack.packId===LOCAL)r.bad('packId','這個名字保留給網站自己用，請換一個');
 pack.assets=media?[...media.values()]:[];
 if(pack.language&&!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(pack.language))r.bad('language','要是語言代碼，例如 en、en-GB');
 if(raw.visibility!=='private')r.bad('visibility','要是 "private"');
 if(typeof raw.fictional!=='boolean')r.bad('fictional','要是 true 或 false（不要加引號）');
 const seen=new Map(),list=r.array(raw,'threads','',{max:LIMITS.threads});
 if(Array.isArray(raw.threads)&&!raw.threads.length)r.bad('threads','至少要有一篇');
 pack.threads=list.flatMap((t,i)=>{
  const p='threads['+i+']';if(!isObj(t)){r.bad(p,'要是物件 {}');return [];}
  const id=r.id(t,'id',p);if(id){if(seen.has(id))r.bad(p+'.id','「'+id+'」和 threads['+seen.get(id)+'] 重複');else seen.set(id,i);}
  const level=r.text(t,'level',p);if(level&&!LEVELS.includes(level))r.bad(p+'.level','要是 '+LEVELS.join('、')+' 其中一個');
  const mediaSlots=media?readSlots(t,p,r):[],slots=new Set(mediaSlots.map(x=>x.id));
  return [{id,title:r.text(t,'title',p),category:r.text(t,'category',p),level,author:r.text(t,'author',p),body:r.text(t,'body',p),score:r.score(t,p),mediaSlots,attachments:media?readAttachments(t,p,r,media,slots):[],
   comments:readComments(r.array(t,'comments',p,{max:LIMITS.comments}),p+'.comments',r,media,slots),learning:given(t,'learning')?readLearning(t.learning,p+'.learning',r):null}];
 });
 r.done();return pack;
}
// The other file this library writes: read marks, favourites, notes, replies and quiz picks of one pack.
export function readProgress(raw){
 if(!isObj(raw)||raw.format!==PROGRESS)throw new PackError(['format：要是 "'+PROGRESS+'"']);
 if(raw.schemaVersion!==VERSION)throw new PackError(['schemaVersion：目前只支援 '+VERSION]);
 const r=reader(),packId=r.id(raw,'packId',''),revision=r.revision(raw),seen=new Set();
 const threads=r.array(raw,'threads','',{max:100000}).flatMap((t,i)=>{
  const p='threads['+i+']';if(!isObj(t)){r.bad(p,'要是物件 {}');return [];}
  const threadId=r.id(t,'threadId',p);if(threadId){if(seen.has(threadId))r.bad(p+'.threadId','重複');seen.add(threadId);}
  for(const k of ['read','favorite'])if(given(t,k)&&typeof t[k]!=='boolean')r.bad(p+'.'+k,'要是 true 或 false');
  const ids=new Set();
  const replies=r.array(t,'replies',p,{optional:true}).flatMap((x,n)=>{const q=p+'.replies['+n+']';if(!isObj(x)){r.bad(q,'要是物件 {}');return [];}const id=r.id(x,'id',q);if(ids.has(id))r.bad(q+'.id','重複');ids.add(id);return [{id,parentId:given(x,'parentId')?r.id(x,'parentId',q):null,text:r.text(x,'text',q),at:r.text(x,'at',q,{optional:true})}];});
  const quiz=r.array(t,'quiz',p,{optional:true}).flatMap((x,n)=>{const q=p+'.quiz['+n+']';if(!isObj(x)||typeof x.key!=='string'||!Number.isInteger(x.picked)||x.picked<0){r.bad(q,'作答紀錄的格式不對');return [];}return [{key:x.key,picked:x.picked}];});
  const photos=r.array(t,'photos',p,{optional:true}).flatMap((x,n)=>{const q=p+'.photos['+n+']';if(!isObj(x)){r.bad(q,'要是物件 {}');return [];}return [{key:r.text(x,'key',q),text:r.text(x,'text',q,{optional:true,blank:true}),words:r.text(x,'words',q,{optional:true,blank:true})}];});
  return [{threadId,read:t.read===true,favorite:t.favorite===true,note:r.text(t,'note',p,{optional:true,blank:true}),replies,quiz,photos}];
 });
 r.done();return {packId,revision,threads};
}
export function decode(bytes){
 if(bytes.byteLength>LIMITS.bytes)throw new PackError(['檔案有 '+(bytes.byteLength/1048576).toFixed(1)+' MB，最多 10 MB。']);
 let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw new PackError(['檔案不是 UTF-8 編碼，請另存成 UTF-8 的 JSON。']);}
 if(!text.trim())throw new PackError(['檔案是空的。']);
 return text;
}
export function readFileText(text){
 const raw=parseJson(text);
 return isObj(raw)&&raw.format===PROGRESS?{kind:'progress',progress:readProgress(raw)}:{kind:'pack',pack:readPack(raw),source:text};
}
export function summary(pack){
 const count=k=>{const m=new Map();for(const t of pack.threads)m.set(t[k],(m.get(t[k])||0)+1);return [...m];};
 return {threads:pack.threads.length,comments:pack.threads.reduce((n,t)=>n+t.comments.length,0),pictures:(pack.assets||[]).length,slots:pack.threads.reduce((n,t)=>n+(t.mediaSlots||[]).length,0),categories:count('category'),levels:count('level').sort((a,b)=>LEVELS.indexOf(a[0])-LEVELS.indexOf(b[0]))};
}
// What an import would do: 'new', 'same' (skipped), 'older' (refused) or 'newer' (asked first).
export function compare(pack,old){
 if(!old)return {state:'new'};
 if(pack.revision===old.revision)return {state:'same'};
 if(pack.revision<old.revision)return {state:'older',from:old.revision};
 const now=new Set(pack.threads.map(t=>t.id)),before=new Set(old.threads.map(t=>t.id));
 return {state:'newer',from:old.revision,added:[...now].filter(x=>!before.has(x)).length,kept:[...now].filter(x=>before.has(x)).length,gone:[...before].filter(x=>!now.has(x)).length};
}
export const quizKey=q=>JSON.stringify([q.question,q.options]);
export const NOTHING={read:false,favorite:false,note:'',replies:[],quiz:[],photos:[]};
// A restored file only adds: what is already written on this device stays.
export function mergeProgress(mine,file){
 const a={...NOTHING,...mine},ids=new Set(a.replies.map(x=>x.id)),keys=new Set(a.quiz.map(x=>x.key)),seen=new Set(a.photos.map(x=>x.key));
 return {...a,read:a.read||file.read,favorite:a.favorite||file.favorite,note:a.note.trim()?a.note:file.note,replies:[...a.replies,...file.replies.filter(x=>!ids.has(x.id))],quiz:[...a.quiz,...file.quiz.filter(x=>!keys.has(x.key))],photos:[...a.photos,...(file.photos||[]).filter(x=>!seen.has(x.key))]};
}
export function searchThreads(rows,{query='',pack='',category='',level='',state=''}={}){
 const words=query.toLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(({pack:p,thread:t,progress:g})=>(!pack||p.packId===pack)&&(!category||t.category===category)&&(!level||t.level===level)&&(!state||(state==='favorite'?g.favorite:state==='read'?g.read:!g.read))&&
  (!words.length||(hay=>words.every(w=>hay.includes(w)))([t.title,t.author,t.category,p.collection,t.body,...t.comments.flatMap(c=>[c.author,c.body]),...(t.learning?.vocabulary||[]).map(v=>v.term)].join('\n').toLowerCase())));
}
