// Books, songs, photos and recordings follow the account by themselves, after the study records have been backed up.
// Each is cut into pieces named after their contents, so the same song is only sent once and a broken-off transfer goes on where it stopped.
// A list in the cloud ('ecu_files') says what there is; a piece is always there before the list mentions it.
import {plan,used,total,size,clear,mark,mergeBook,rename,empty} from './file-plan.mjs?v=1'
import {SOURCES,kindOf,keyOf,keys,getRow,putRow,dropRow,takeApart,putTogether,look,hashOf} from './file-rows.mjs?v=1'
import {readNotes,writeNote,saveBase,dropBases} from './sync-kept.mjs?v=2'
import {hash,within} from './sync-policy.mjs?v=6'
import * as drive from './google-drive.mjs?v=1'
const LIST='ecu_files',OFF='ecu-auto-v1:files'
export const LIMIT=600e6 // of the 1 GiB that is free for the whole project: written as text a file grows by a third, and the study records need room too
const CUT=196608,WAIT=60000,BIG=1e6,BATCH=8e6
const main=id=>SOURCES[kindOf(id)]?.main??-1
let going=null,again=null,last=0,sent=new Set()
export const state={text:'',here:{},cloud:{},waiting:0,used:0,gone:[],drive:'',account:null}
const watchers=new Set()
export const watch=fn=>{watchers.add(fn);return()=>watchers.delete(fn)}
const tell=(o={})=>{Object.assign(state,o);for(const f of watchers)f()}
export const enabled=()=>localStorage.getItem(OFF)!=='off'
export const setEnabled=on=>{on?localStorage.removeItem(OFF):localStorage.setItem(OFF,'off');if(!on)tell({text:'已暫停，書和歌曲只留在這台裝置'})}

export function start(ctx,why){
 state.account=ctx
 if(!enabled())return
 if(going){if(why==='hand')again=ctx;return going}
 if(why==='minute'&&Date.now()-last<300000)return
 last=Date.now()
 const go=()=>round(ctx).catch(e=>{
  if(e.late)last=0 // the next minute goes on
  tell({text:e.stop?'':(e.message||'沒有完成')+(e.late?'，會自動接著做':'')})
 })
 return going=(navigator.locks?navigator.locks.request('ecu-files',{ifAvailable:true},l=>l?go():undefined):go()).finally(()=>{going=null;if(again){const c=again;again=null;return start(c,'hand')}})
}

/* ---- pieces in Firestore: text of at most 262144 characters each, in the place the security rules already allow ---- */
const text=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}
async function several(n,jobs,at=4){let i=0;await Promise.all(Array.from({length:Math.min(n,jobs)},async()=>{while(i<n){const k=i++;await at(k)}}))}
const doc=({c},h,i)=>c.fs.doc(c.db,'users',c.a.currentUser.uid,'ecuCloud','latest','chunks','x-'+h+'-'+i)
async function sendPiece(ctx,h,part){
 const b=typeof part==='string'?new TextEncoder().encode(part):new Uint8Array(await part.arrayBuffer())
 await several(Math.ceil(b.length/CUT),4,async i=>{
  const id=h+'-'+i;if(sent.has(id))return
  ctx.check();await within(ctx.c.fs.setDoc(doc(ctx,h,i),{revision:1,data:text(b.subarray(i*CUT,(i+1)*CUT))}),WAIT);sent.add(id)
 })
}
async function fetchPiece(ctx,[h,n,where]){
 let b
 if(where==='d'){
  if(!drive.ready(ctx.owner))throw Object.assign(Error('要先連接 Google 雲端硬碟'),{drive:'again'})
  b=await drive.fetchPiece(h)
 }else{
  b=new Uint8Array(n)
  await several(Math.ceil(n/CUT),6,async i=>{
   ctx.check();const s=await within(ctx.c.fs.getDocFromServer(doc(ctx,h,i)),WAIT)
   if(!s.exists()){b=null;return}
   const t=Uint8Array.from(atob(s.data().data),c=>c.charCodeAt(0));if(b&&i*CUT+t.length<=n)b.set(t,i*CUT)
  })
 }
 if(!b||(await hashOf(new Blob([b])))[0]!==h)throw Object.assign(Error('雲端少了一塊'),{lost:true})
 return new Blob([b])
}
async function dropPiece(ctx,[h,n,where]){
 if(where==='d')return drive.remove(h)
 await several(Math.ceil(n/CUT),6,i=>{sent.delete(h+'-'+i);return within(ctx.c.fs.deleteDoc(doc(ctx,h,i)),WAIT)})
}

/* ---- the list ---- */
async function readList(ctx){
 const was=await ctx.store.read(LIST),cloud=was.value===null?empty():JSON.parse(was.value)
 return {was,cloud}
}
// The list is read again for every change, and only what this device did is altered in it.
async function commit(ctx,change){
 for(let n=0;;n++){
  const {was,cloud}=await readList(ctx),out=change(cloud),value=JSON.stringify(cloud)
  if(value===was.value)return {cloud,out}
  const h=await hash(value);await saveBase(ctx.owner,LIST,h,value).catch(()=>{})
  try{await ctx.store.write(LIST,value,was,ctx.check)}catch(e){if(e.refused&&n<4){ctx.check();continue}throw e}
  dropBases(ctx.owner,LIST,[h]).catch(()=>{})
  return {cloud,out}
 }
}

/* ---- one round ---- */
async function round(ctx){
 const {owner,check}=ctx,notes=await readNotes(),here={},changed={kinds:new Set(),renamed:{}}
 const note=async(id,n)=>{n?notes[id]=n:delete notes[id];await writeNote(id,n)}
 const agree=(id,u)=>note(id,{...notes[id],t:u.t??0,agreed:{...notes[id]?.agreed,[owner]:mark(u)}})
 async function inspect(id,row){
  const {parts,sig}=await look(kindOf(id),row),old=notes[id]
  if(old?.sig!==sig){
   const p=[];for(const x of parts)p.push(await hashOf(x))
   const name=String(SOURCES[kindOf(id)].name?.(row)||'').slice(0,60)
   await note(id,{agreed:old?.agreed,sig,p,t:old?.sig?Date.now():Date.parse(row.lastOpenedAt||row.addedAt||row.created)||0,...(name?{n:name}:{})})
  }
  const {p,t,n}=notes[id];return here[id]={p,t,...(n?{n}:{})}
 }
 const announce=()=>{if(!changed.kinds.size)return;dispatchEvent(new CustomEvent('ecu-files',{detail:{kinds:[...changed.kinds],renamed:changed.renamed}}));changed.kinds=new Set();changed.renamed={}}
 const show=(cloud,o={})=>{
  const count=ids=>{const n={};for(const id of ids)n[kindOf(id)]=(n[kindOf(id)]||0)+1;return n}
  tell({here:count(Object.keys(here)),cloud:count(Object.keys(cloud.units).filter(id=>SOURCES[kindOf(id)])),used:total(used(cloud)),
   gone:Object.entries(cloud.gone).filter(([id,u])=>u.p.length&&SOURCES[kindOf(id)]?.name).map(([id,u])=>({id,...u})).sort((a,b)=>b.t-a.t),...o})
 }
 try{
  for(const kind of Object.keys(SOURCES))for(const k of await keys(kind)){
   check();const row=await getRow(kind,k);if(row!==undefined)await inspect(kind+'/'+k,row)
  }
  let {cloud}=await readList(ctx);check()
  const known=Object.fromEntries(Object.entries(cloud.units).filter(([id])=>SOURCES[kindOf(id)])) // a later version may keep more than this one knows
  const agreed=Object.fromEntries(Object.entries(notes).filter(([,n])=>n.agreed?.[owner]).map(([id,n])=>[id,n.agreed[owner]]))
  const todo=plan(agreed,here,{units:known,gone:cloud.gone},main),rank=id=>Object.keys(SOURCES).indexOf(kindOf(id)),inOrder=l=>l.sort((a,b)=>rank(a)-rank(b))
  for(const [id,u] of Object.entries(here))if(known[id]&&mark(known[id])===mark(u)&&agreed[id]!==mark(u))await agree(id,u)
  for(const id of Object.keys(notes))if(!here[id]&&!known[id])await note(id,null)

  // Deleted there: gone here too. Deleted here: gone there, but its pieces stay 30 days.
  for(const id of todo.remove){
   const row=await getRow(kindOf(id),keyOf(id));if(row===undefined||(await look(kindOf(id),row)).sig!==notes[id].sig)continue
   check();await dropRow(kindOf(id),keyOf(id));await note(id,null);delete here[id];changed.kinds.add(kindOf(id))
  }
  if(todo.forget.length)cloud=(await commit(ctx,c=>{for(const id of todo.forget)if(c.units[id]&&mark(c.units[id])===agreed[id]){c.gone[id]={...c.units[id],t:Date.now()};delete c.units[id]}})).cloud
  for(const id of todo.forget)await note(id,null)
  announce();show(cloud)

  /* ---- coming down ---- */
  const pieces=async(id,near)=>{ // what is already on this device is not fetched again
   const have=new Map();if(near){const row=await getRow(kindOf(near),keyOf(near)),parts=takeApart(kindOf(near),row);for(const [i,x] of notes[near].p.entries())have.set(x[0],new Blob([parts[i]]))}
   const out=[];for(const x of cloud.units[id].p)out.push(have.get(x[0])||await fetchPiece(ctx,x))
   return out
  }
  async function settleDown(id,row,old=id){
   const k=kindOf(id),now=await getRow(k,keyOf(old))
   if((now===undefined?undefined:(await look(k,now)).sig)!==(here[old]?notes[old].sig:undefined))return false // she is using it: the next round
   check();await putRow(k,keyOf(id),row)
   await inspect(id,await getRow(k,keyOf(id)));changed.kinds.add(k)
   return true
  }
  const lost=[];let noRoom=false,blocked='',done=0
  const attempt=async work=>{
   if(noRoom)return
   try{await work()}catch(e){
    if(e.lost)return 'lost'
    if(e.name==='QuotaExceededError'){noRoom=true;return}
    if(e.drive){blocked=e.drive;return}
    throw e
   }
  }
  for(const [mine,id] of todo.twins){
   if(await attempt(async()=>{
    const k=kindOf(id),local=await getRow(k,keyOf(mine)),there=await putTogether(k,await pieces(id,mine)),row=k==='book'?{...mergeBook(local,there),id:there.id}:there
    if(!await settleDown(id,row,mine))return
    await dropRow(k,keyOf(mine));await note(mine,null);delete here[mine]
    if(mark(here[id])===mark(cloud.units[id]))await agree(id,here[id]);else{agreed[id]=mark(cloud.units[id]);todo.up.push(id)}
    changed.renamed[keyOf(mine)]=keyOf(id);renameSaved(keyOf(mine),keyOf(id))
    // What hangs on the old id: pictures, an attached PDF.
    for(const other of Object.keys(here))if(['picture','asset'].includes(kindOf(other))&&other.includes(keyOf(mine))){
     const to=other.split(keyOf(mine)).join(keyOf(id)),ok=kindOf(other)
     if(!cloud.units[to]&&!here[to]){await putRow(ok,keyOf(to),await getRow(ok,keyOf(other)));await inspect(to,await getRow(ok,keyOf(to)));todo.up.push(to)}
     await dropRow(ok,keyOf(other));await note(other,null);delete here[other];todo.up=todo.up.filter(x=>x!==other)
    }
   })==='lost')lost.push(id)
  }
  for(const id of todo.merge){
   if(kindOf(id)!=='book'){(here[id].t>cloud.units[id].t?todo.up:todo.down).push(id);continue}
   if(await attempt(async()=>{
    const mine=await getRow('book',keyOf(id)),there=await putTogether('book',await pieces(id,id))
    if(!await settleDown(id,mergeBook(mine,there)))return
    agreed[id]=mark(cloud.units[id]);todo.up.push(id)
   })==='lost')todo.up.push(id)
  }
  const down=inOrder(todo.down)
  for(const id of down){
   check();if(!enabled())break
   if(cloud.units[id].p.some(x=>x[2]==='d')&&!drive.ready(owner)){blocked=blocked||'again';continue}
   tell({text:'正在下載 '+(++done)+'／'+down.length+(cloud.units[id].n?'　'+cloud.units[id].n:'')})
   if(await attempt(async()=>{
    if(await settleDown(id,await putTogether(kindOf(id),await pieces(id,here[id]?id:null))))await agree(id,cloud.units[id])
   })==='lost')lost.push(id)
   if(done%5===0){announce();show(cloud)}
  }
  announce()
  if(lost.length)cloud=(await commit(ctx,c=>{for(const id of lost)if(c.units[id])c.units[id].lost=1})).cloud

  /* ---- going up ---- */
  const up=inOrder([...new Set(todo.up)]).filter(id=>here[id]),seen=new Map(up.map(id=>[id,cloud.units[id]&&mark(cloud.units[id])]))
  let batch=[],weight=0,over=0;done=0
  const flush=async()=>{
   if(!batch.length)return
   const now=batch;batch=[];weight=0
   const r=await commit(ctx,c=>now.filter(([id,u])=>{
    if((c.units[id]&&mark(c.units[id]))!==seen.get(id))return false // another device changed it meanwhile
    c.units[id]=u;delete c.gone[id];return true
   }))
   cloud=r.cloud;for(const [id,u] of r.out)await agree(id,u)
   show(cloud)
  }
  try{
   for(const id of up){
    check();if(!enabled())break
    const kind=kindOf(id),row=await getRow(kind,keyOf(id));tell({text:'正在上傳 '+(++done)+'／'+up.length+(here[id].n?'　'+here[id].n:'')})
    if(row===undefined)continue
    const {parts,sig}=await look(kind,row);if(sig!==notes[id].sig)continue
    const has=cloud.units[id]?.lost?new Map():used(cloud);for(const [,u] of batch)for(const x of u.p)has.set(x[0],x)
    const p=here[id].p.map(x=>has.get(x[0])||(x[1]>BIG&&drive.ready(owner)?[...x,'d']:x)),fresh=p.filter(x=>!has.has(x[0])),need=fresh.reduce((n,x)=>n+(x[2]==='d'?0:x[1]),0)
    const room=()=>total(used(cloud))+batch.reduce((n,[,u])=>n+size(u),0)+need<=LIMIT
    if(need&&!room()){
     await flush()
     if(Object.values(cloud.gone).some(u=>u.p.length)&&!room())cloud=await sweep(ctx,need)
     if(!room()){over++;continue}
    }
    if(cloud.units[id]?.lost)for(const x of p)for(let i=0;i*CUT<x[1];i++)sent.delete(x[0]+'-'+i)
    try{for(const [i,x] of p.entries())if(!has.has(x[0]))x[2]==='d'?await drive.send(x[0],new Blob([parts[i]])):await sendPiece(ctx,x[0],parts[i])}
    catch(e){if(e.drive){blocked=e.drive;over++;continue}throw e}
    batch.push([id,{...here[id],p}]);weight+=size({p:fresh})
    if(weight>BATCH||batch.length>=20)await flush()
   }
  }finally{await flush()}
  if(Object.values(cloud.gone).some(u=>u.p.length&&Date.now()-u.t>30*86400000))cloud=await sweep(ctx,0)
  const lack=Object.entries(cloud.units).filter(([id])=>SOURCES[kindOf(id)]&&!here[id]).length
  show(cloud,{waiting:over,drive:blocked,text:noRoom?'這台裝置的空間滿了，還有 '+lack+' 個沒下載':over?'還有 '+over+' 個放不下':lack?'還有 '+lack+' 個沒下載':'都同步好了'})
 }finally{announce()}
}
// The list first: a piece it no longer mentions can go.
async function sweep(ctx,need){
 const {cloud,out}=await commit(ctx,c=>{const on=drive.ready(ctx.owner),stay=Object.entries(c.gone).filter(([,u])=>!on&&u.p.some(x=>x[2]==='d'));for(const [id] of stay)delete c.gone[id];const out=clear(c,Date.now(),need,LIMIT);for(const [id,u] of stay)c.gone[id]=u;const still=used(c);return out.filter(x=>!still.has(x[0]))})
 for(const x of out)await dropPiece(ctx,x).catch(()=>{})
 return cloud
}
export async function putBack(id){
 const ctx=state.account
 await commit(ctx,c=>{if(c.gone[id]?.p.length&&!c.units[id]){c.units[id]={...c.gone[id],t:Date.now()};delete c.gone[id]}})
 return start(ctx,'hand')
}
// Playlists, shelves, notes and reading positions name the song or the book by its id.
function renameSaved(from,to){
 for(const k of Object.keys(localStorage)){
  if(!k.startsWith('ecu')||k.startsWith('ecu-auto-v1'))continue
  const raw=localStorage.getItem(k),name=k.split(from).join(to);if(!raw.includes(from)&&name===k)continue
  let next=raw;try{if(raw.includes(from))next=JSON.stringify(rename(JSON.parse(raw),from,to))}catch{continue}
  if(name!==k){if(localStorage.getItem(name)===null)localStorage.setItem(name,next);localStorage.removeItem(k)}else localStorage.setItem(k,next)
  dispatchEvent(new StorageEvent('storage',{key:name,oldValue:name===k?raw:null,newValue:localStorage.getItem(name),storageArea:localStorage}))
 }
}

export function signedOut(){state.account=null;drive.leave();tell({text:'',here:{},cloud:{},waiting:0,used:0,gone:[],drive:''})}

/* ---- on the backup card ---- */
const el=(tag,t)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;return n}
const mb=n=>Math.round(n/1e6)+' MB'
export function panel(button,c,owner){
 const box=el('div');box.className='sync-files'
 const line=el('p'),bar=el('progress'),room=el('small'),switchRow=el('label'),box1=el('input'),big=el('div'),old=el('details'),oldList=el('div')
 line.setAttribute('role','status');bar.max=LIMIT;bar.setAttribute('aria-label','雲端空間')
 box1.type='checkbox';box1.checked=enabled();box1.onchange=()=>{setEnabled(box1.checked);if(box1.checked&&state.account)start(state.account,'hand');draw()}
 switchRow.append(box1,document.createTextNode(' 書、歌曲、照片和錄音也同步（會用到網路流量，上傳時請讓 ECU 開著）'))
 old.append(el('summary','最近刪掉的'),oldList)
 box.append(el('h3','書、歌曲、照片和錄音'),line,bar,room,switchRow,big,old)
 let shown='',goneShown=''
 const connect=button('連接 Google 雲端硬碟',async()=>{
  try{await drive.connect(c,owner);state.drive='';shown='';draw();if(state.account)start(state.account,'hand')}
  catch(e){if(e.drive)state.drive=e.drive;shown='';draw();throw e}
 })
 function draw(){
  const counts=Object.entries(SOURCES).filter(([k])=>state.here[k]||state.cloud[k]).map(([k,s])=>s.label+' '+(state.cloud[k]||0)+'／'+Math.max(state.here[k]||0,state.cloud[k]||0))
  line.textContent=[state.text||(enabled()?'等待同步':'已暫停'),counts.length?'已放上雲端：'+counts.join('、'):''].filter(Boolean).join('。')
  bar.value=state.used;room.textContent='免費空間已用 '+mb(state.used)+'／'+mb(LIMIT)
  const on=drive.wanted(owner),want=(state.waiting>0||on||state.drive)&&!drive.ready(owner),is=JSON.stringify([want,on,state.drive,state.waiting])
  if(is!==shown){
   shown=is;big.replaceChildren()
   if(want&&!drive.google(c))big.append(el('p','要放更多歌，請改用 Google 帳號登入，就能用你自己的 Google 雲端硬碟。'))
   else if(want){
    big.append(el('p',on?'要傳新的歌時，按一下接回你的 Google 雲端硬碟。Google 每次只給一小時。':'放不下的歌可以放進你自己的 Google 雲端硬碟。ECU 只看得到自己放進去的檔案。'))
    if(state.drive==='setup'){const p=el('p','第一次要先打開一個免費的開關：'),a=el('a','到 Google 按「啟用」');a.href=drive.SETUP(c.cfg.projectId);a.target='_blank';a.rel='noopener';p.append(a,'，等一兩分鐘，再按下面的按鈕。');big.append(p)}
    if(state.drive==='full')big.append(el('p','你的 Google 雲端硬碟滿了。'))
    big.append(connect)
   }
  }
  const g=JSON.stringify(state.gone.map(x=>x.id));old.hidden=!state.gone.length
  if(g!==goneShown){
   goneShown=g;oldList.replaceChildren(el('p','在任何一台刪掉的，30 天內都可以放回來。空間不夠時會先清掉最舊的。'))
   for(const x of state.gone.slice(0,200)){const row=el('div');row.className='sync-kept';row.append(el('p',(SOURCES[kindOf(x.id)].label)+' · '+(x.n||'未命名')),button('放回來',()=>putBack(x.id)));oldList.append(row)}
  }
 }
 draw();const stop=watch(()=>{if(box.isConnected||!box.dataset.seen){if(box.isConnected)box.dataset.seen='1';draw()}else stop()})
 return box
}
