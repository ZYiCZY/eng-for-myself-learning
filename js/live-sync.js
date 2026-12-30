// Backs up by itself while signed in. Two devices that both moved on are put together (sync-merge.mjs); nobody is asked to choose.
// Before a copy is replaced it is kept on this device (sync-kept.mjs), and can be brought back from the card.
import {domains,validate,decide,hash,within} from './sync-policy.mjs?v=6'
import {merge,started,savedAt,MORE,isMore} from './sync-merge.mjs?v=2'
import {saveBase,readBase,dropBases,keep,kept} from './sync-kept.mjs?v=2'
import * as files from './file-sync.js?v=1'
const key='ecu-auto-v1', read=()=>localStorage.getItem(key)
const identity=c=>JSON.stringify([c.cfg.projectId,c.a.currentUser?.uid])
const WAIT=12000 // a phone that slept can leave a dead connection open, and Firestore then waits on it for ever
const TOWN='ecu_town_v1', BUNDLE='ecu_more', PART=200000, PLAYER='ecu_music_v1'
const CUT={ecu_more:'live-',ecu_curriculum_v2:'course-',ecu_files:'files-'} // too big for one document each
const lastKey=key+':checked'
let current=null, queued=null, manual=false, timer, message='', retryAt=0, dismissed=false, misses=0
const reports=new Map()

/* ---- what is on this device ---- */
function readLocal(k){
 if(k!==BUNDLE)return localStorage.getItem(k)
 const out={}
 for(const m of Object.keys(localStorage).filter(isMore).sort()){
  const raw=m===PLAYER?hearts():localStorage.getItem(m)
  if(raw!==null)try{JSON.parse(raw);out[m]=raw}catch{/* not readable: left alone */}
 }
 return Object.keys(out).length?JSON.stringify(out):null
}
// Of the player only the hearts travel. Which song is on, and how loud, belongs to each device.
function hearts(){
 try{const f=JSON.parse(localStorage.getItem(PLAYER)).favorites;return Array.isArray(f)&&f.length?JSON.stringify({favorites:f}):null}catch{return null}
}
function writeLocal(k,value){
 const next=k===BUNDLE?JSON.parse(value):{[k]:value},done=[]
 try{
  for(let [m,raw] of Object.entries(next)){
   if(k===BUNDLE&&!isMore(m))continue
   const old=localStorage.getItem(m)
   if(m===PLAYER){if(raw===hearts())continue;raw=JSON.stringify({...JSON.parse(old||'{}'),...JSON.parse(raw)})}
   if(old===raw)continue
   localStorage.setItem(m,raw);done.push([m,old])
  }
 }catch(e){
  for(const [m,old] of done)old===null?localStorage.removeItem(m):localStorage.setItem(m,old)
  throw Error('這台裝置的空間滿了，這一項沒有動')
 }
 // Other tabs and the island's frame hear of it from the browser. This page has to be told.
 for(const [m,old] of done)dispatchEvent(new StorageEvent('storage',{key:m,oldValue:old,newValue:localStorage.getItem(m),storageArea:localStorage}))
}
// When this device last changed each save, as far as it was seen. Only used to choose between two values that both changed.
const quick=s=>{let h=5381;for(let i=0;i<s.length;i++)h=h*33^s.charCodeAt(i);return (h>>>0)+':'+s.length}
function mark(){
 for(const k of Object.keys(domains)){
  const raw=readLocal(k)
  if(raw===null)continue
  const name=key+':seen:'+k,was=JSON.parse(localStorage.getItem(name)||'null'),q=quick(raw)
  if(was?.q!==q)localStorage.setItem(name,JSON.stringify({q,at:was?Date.now():0}))
 }
}
const changedAt=(k,raw)=>JSON.parse(localStorage.getItem(key+':seen:'+k)||'null')?.at||savedAt(k,raw)
// The island is being played on this page: what another device did waits for a pause instead of loading it anew mid-sentence.
const playing=()=>location.pathname.includes('/town/')||document.body.classList.contains('town-home')

/* ---- what is in the cloud. The bundle is cut into parts, in the place the hand-made snapshot already uses. ---- */
function cloud({fs,db,a},owner){
 const uid=a.currentUser.uid,one=k=>fs.doc(db,'users',uid,'ecuLive',k),at=(k,i)=>fs.doc(db,'users',uid,'ecuCloud','latest','chunks',CUT[k]+i)
 const get=ref=>within(fs.getDocFromServer(ref),WAIT),head=s=>s.exists()?JSON.parse(s.data().data):null
 return {
  async read(k){
   const part=i=>at(k,i)
   if(!CUT[k]){
    const s=await get(one(k))
    return s.exists()?{value:s.data().value,at:s.data().updatedAt?.toMillis?.()||0}:{value:null,at:0}
   }
   const top=await get(part('head')),h=head(top)
   if(!h)return {value:null,at:0,revision:0}
   // Most rounds nothing has changed, and there is no need to fetch it all again.
   const now=readLocal(k),known=await hash(now)===h.hash?now:await readBase(owner,k,h.hash).catch(()=>null)
   if(known!==null)return {value:known,at:h.at,revision:top.data().revision}
   const parts=await Promise.all(Array.from({length:h.count},(_,i)=>get(part(i))))
   if(parts.some(s=>!s.exists()||s.data().revision!==top.data().revision))throw Error('另一台裝置正在備份，稍後再試')
   return {value:parts.map(s=>s.data().data).join(''),at:h.at,revision:top.data().revision}
  },
  // Only if the cloud still holds what was read.
  async write(k,value,was,check){
   const part=i=>at(k,i)
   const mark=await hash(value)
   let late=false // once we stop waiting, a late answer must not write
   const go=tx=>CUT[k]?bundle(tx):single(tx)
   async function single(tx){
    const s=await tx.get(one(k))
    ok();if((s.exists()?s.data().value:null)!==was.value)throw refused()
    tx.set(one(k),{value,updatedAt:fs.serverTimestamp()})
   }
   async function bundle(tx){
    const s=await tx.get(part('head'))
    ok();if((s.exists()?s.data().revision:0)!==was.revision)throw refused()
    const revision=was.revision+1,old=head(s)?.count||0,cut=[]
    for(let i=0,to;i<value.length;i=to){
     to=Math.min(value.length,i+PART)
     if(to<value.length&&/[\uD800-\uDBFF]/.test(value[to-1]))to-- // an emoji is two halves: never cut between them
     cut.push(value.slice(i,to))
    }
    cut.forEach((data,i)=>tx.set(part(i),{revision,data}))
    for(let i=cut.length;i<old;i++)tx.delete(part(i))
    tx.set(part('head'),{revision,data:JSON.stringify({count:cut.length,at:Date.now(),hash:mark})})
   }
   const ok=()=>{if(late)throw Error('已停止等待');try{check()}catch(e){e.refused=true;throw e}}
   try{await within(fs.runTransaction(db,go),WAIT)}catch(e){late=true;throw e}
  }
 }
}
// Turned down before anything was written, as opposed to an answer that got lost.
const refused=()=>Object.assign(Error('另一台裝置剛備份過，稍後再試'),{refused:true})
async function reopen({fs,db}){
 try{await within(fs.disableNetwork(db).then(()=>fs.enableNetwork(db)),5000)}catch{}
}

/* ---- one save ---- */
async function settle(k,{was,store,check,owner,quiet}){
 const stamp=key+':'+k,put=v=>localStorage.setItem(stamp,JSON.stringify(v))
 const remote=was.value===null?null:validate(k,was.value)
 const raw=readLocal(k)
 let local=raw===null?null:validate(k,raw)
 const rh=await hash(remote)
 let lh=await hash(local)
 check()
 const mem=JSON.parse(localStorage.getItem(stamp)||'null')||{}
 // A backup whose answer never came may still have arrived.
 const base=mem.sent&&mem.sent===rh?rh:mem.hash??null,unsure=!!mem.sent&&mem.sent!==rh&&mem.sent!==base
 let op=decide(base,lh,rh),joinedHere=false
 if(op==='pull'&&unsure&&local!==null)op='merge'
 if(op==='pull'||op==='merge'){
  if(quiet&&k===TOWN&&playing()){report(k,'另一台有新進度，離開小島後會合進來');return}
  let next=remote
  if(op==='merge'){
   const from=unsure||base===null?null:base===lh?local:await readBase(owner,k,base).catch(()=>null)
   next=validate(k,merge(k,from,local,remote,started(k,local)&&changedAt(k,local)>was.at))
   await keep(k,remote,'合併前，雲端的那份')
  }
  if(local!==null)await keep(k,local,op==='merge'?'合併前，這台裝置的那份':'換成雲端較新的進度前')
  await saveBase(owner,k,rh,remote).catch(()=>{})
  check()
  if(readLocal(k)!==raw)throw Error('你正在用這一項，稍後再備份')
  if(next!==local)writeLocal(k,next)
  put({hash:rh});joined=joinedHere=true
  local=readLocal(k);lh=await hash(local)
 }
 if(lh!==rh){
  if(remote!==null)await keep(k,remote,'備份前，雲端原本的那份',true).catch(()=>{})
  await saveBase(owner,k,lh,local).catch(()=>{})
  check()
  const agreed=joinedHere||base===rh?rh:mem.hash??null,rest=unsure&&!joinedHere?{sent:mem.sent}:{}
  put({hash:agreed,sent:lh})
  try{await store.write(k,local,was,check)}catch(e){if(e.refused)put({hash:agreed,...rest});throw e}
 }
 put({hash:lh})
 dropBases(owner,k,[lh]).catch(()=>{})
 report(k,local===null?'還沒有紀錄':'已備份 · '+summary(k,local))
}
let joined=false

/* ---- one round ---- */
// One at a time. A tap during a background round is not lost: another follows it.
function tick(why=''){
 const byHand=why==='hand'
 if(current){
  if(!byHand||manual)return current
  status('正在備份…')
  return queued??=current.then(()=>{queued=null;return tick('hand')})
 }
 manual=byHand
 const go=()=>run(why)
 return current=(navigator.locks?navigator.locks.request('ecu-sync',{ifAvailable:true},lock=>lock?go():undefined):go()).finally(()=>{current=null})
}
async function run(why){
 const byHand=why==='hand'
 if(!read())return
 const token=read(),profile=JSON.parse(token)
 if(!profile.enabled)return
 try{mark()}catch{}
 if(!byHand&&why!=='leave'&&(document.hidden||Date.now()<retryAt))return
 if(navigator.onLine===false){status('目前離線，連上網路後會自動備份');return}
 try{
  if(byHand||!localStorage.getItem(lastKey))status('正在備份…')
  const {connect}=await within(import('./cloud-backup.js?v=auto5'),WAIT)
  const c=await within(connect(),WAIT),epoch=c.epoch
  const check=()=>{
   if(read()!==token||c.epoch!==epoch||!c.a.currentUser||identity(c)!==profile.owner)throw Error('登入已變更，備份先停下來')
  }
  check()
  const store=cloud(c,profile.owner),keys=Object.keys(domains),got={},failed=[]
  const ask=list=>Promise.all(list.map(async k=>{got[k]=await store.read(k).then(was=>({was}),error=>({error}))}))
  // Everything is asked for at once, so one slow answer does not hold up the rest. A dead connection is reopened and asked once more.
  await ask(keys)
  const late=keys.filter(k=>got[k].error?.late)
  if(late.length){await reopen(c);await ask(late)}
  joined=false
  for(const k of keys){
   check()
   try{
    if(got[k].error)throw got[k].error
    await settle(k,{was:got[k].was,store,check,owner:profile.owner,quiet:why==='minute'})
   }catch(e){
    check()
    if(e.late)await reopen(c)
    report(k,e.code==='permission-denied'?'雲端不讓這一項存進去':e.message||'讀取失敗')
    failed.push(domains[k])
   }
  }
  check()
  retryAt=0
  if(why!=='leave'&&failed.length<keys.length)files.start({c,store,check,owner:profile.owner},why)
  if(failed.length){miss(failed.length===keys.length?'備份沒成功，稍後會自動再試':'有 '+failed.length+' 項沒備份到：'+failed.join('、')+'。稍後會自動再試',byHand);return}
  misses=0
  localStorage.setItem(lastKey,Date.now())
  status(when()+(joined?'。另一台裝置的進度也合進來了':''))
 }catch(e){
  retryAt=Date.now()+120000
  if(!read()||!JSON.parse(read()).enabled){status('已登出，沒有在備份');return}
  miss('備份沒成功：'+e.message,byHand)
 }
}
// A single miss mends itself a minute later. Only one that goes on is worth a word on other pages.
function miss(text,byHand){misses++;status(text,byHand||misses>2)}
export function when(at=localStorage.getItem(lastKey)){
 const d=new Date(/^\d+$/.test(at||'')?Number(at):at||NaN)
 if(Number.isNaN(+d))return '還沒備份過'
 const day=d.toDateString()===new Date().toDateString()?'':d.toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'})+' '
 return '已備份，'+day+d.toLocaleTimeString('zh-TW',{hour:'numeric',minute:'2-digit'})
}
export function start(){
 if(timer||window.top!==window)return
 timer=setInterval(()=>tick('minute'),60000)
 addEventListener('resize',place)
 addEventListener('hashchange',()=>requestAnimationFrame(place))
 new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']})
 addEventListener('online',()=>tick())
 addEventListener('pageshow',()=>tick())
 addEventListener('offline',()=>{if(JSON.parse(read()||'null')?.enabled)status('目前離線，連上網路後會自動備份')})
 document.addEventListener('visibilitychange',()=>tick(document.hidden?'leave':''))
 if(read())setTimeout(()=>tick(),1000)
}

/* ---- what can be seen ---- */
function report(k,note){
 reports.set(k,note)
 const row=document.getElementById('sync-'+k)
 if(row)row.textContent=note
}
function summary(k,value){
 const v=JSON.parse(value),size=Math.ceil(new TextEncoder().encode(value).length/1000)+' KB'
 if(k===TOWN)return '訊息 '+Object.values(v.inbox||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0)+' 則 · £'+v.money.toLocaleString('en-GB')
 if(k==='ecu_progress_v2')return '單字 '+Object.keys(v.wordStates).length+' 個 · 作答 '+v.attempts.length+' 次'
 return size
}
// Above the tab bar, wherever this page has it, and never on top of it.
function place(){
 const bar=document.getElementById('ecu-sync-notice')
 if(!bar)return
 const tabs=document.querySelector('.mobile-tabbar')?.getBoundingClientRect()
 bar.style.bottom=tabs?.height&&tabs.top<innerHeight?innerHeight-tabs.top+10+'px':'calc(12px + env(safe-area-inset-bottom,0px))'
}
function status(text,trouble=false){
 message=text
 const label=document.getElementById('ecu-sync-state')
 if(label)label.textContent=text
 let bar=document.getElementById('ecu-sync-notice')
 if(!trouble)dismissed=text.startsWith('正在')?dismissed:false
 if(!trouble||dismissed||label){bar?.remove();return}
 if(bar)return
 bar=document.createElement('div')
 bar.id='ecu-sync-notice'
 bar.style.cssText='position:fixed;left:12px;max-width:calc(100% - 100px);display:flex;background:#193d35;border-radius:12px;box-shadow:0 2px 10px #0003;z-index:40'
 const open=document.createElement('button'),close=document.createElement('button')
 for(const b of [open,close]){
  b.type='button'
  b.style.cssText='min-width:44px;min-height:44px;border:0;background:none;color:white;font-size:14px;padding:0 12px'
 }
 open.textContent='備份沒成功 · 重試'
 open.onclick=()=>tick('hand')
 close.textContent='✕'
 close.setAttribute('aria-label','先收起備份提示')
 close.onclick=()=>{dismissed=true;bar.remove()}
 bar.append(open,close)
 document.body.append(bar)
 place()
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n}
// The person has just signed in, under words that say what that does.
export function enable(c){
 const owner=identity(c),p=JSON.parse(read()||'null')
 if(p&&p.owner!==owner)return false
 localStorage.setItem(key,JSON.stringify({owner,enabled:true}))
 status('正在備份…');start();tick('hand')
 return true
}
export function disable(){
 const p=JSON.parse(read()||'null')
 if(p)localStorage.setItem(key,JSON.stringify({...p,enabled:false}))
 files.signedOut()
 status('已登出，沒有在備份')
}
export function controls(body,c,button,signOut){
 const p=JSON.parse(read()||'null'),mine=!p||p.owner===identity(c),on=mine&&p?.enabled
 const who=el('p','已登入 ');who.append(el('strong',c.a.currentUser.email||'你的帳號'))
 who.append(mine?'。用的時候每分鐘自動備份，離開時也會備份。換手機登入同一個帳號就會回來。':'。但這個瀏覽器先前是用另一個帳號備份的，為了不把兩個人的紀錄混在一起，先不備份。請登出，換回原本的帳號。')
 const row=el('div');row.className='sync-row'
 if(on)row.append(button('立即同步',()=>{tick('hand')},true))
 else if(mine)row.append(button('開始自動備份',()=>{enable(c);controlsAgain()},true))
 row.append(button('登出',signOut))
 const state=el('p',on?(message||when()):mine?'還沒開始備份':'');state.id='ecu-sync-state';state.setAttribute('role','status')
 body.append(who,row,state)
 const controlsAgain=()=>{body.replaceChildren();controls(body,c,button,signOut)}
 if(!on)return
 const more=el('details'),list=el('dl');list.className='sync-list'
 for(const [k,label] of Object.entries(domains)){
  const desc=el('dd',reports.get(k)||'等待備份');desc.id='sync-'+k
  list.append(el('dt',label),desc)
 }
 more.append(el('summary','備份了哪些'),list,el('p','兩台裝置都有新進度時會自動合在一起。書、歌曲、照片和錄音看下面那一格。'))
 const old=el('details'),box=el('div');old.append(el('summary','之前的版本'),box)
 old.ontoggle=()=>{if(old.open)earlier(box,button)}
 body.append(files.panel(button,c,p.owner),more,old)
}
async function earlier(box,button){
 box.replaceChildren(el('p','合併或換掉之前，舊的那份會留在這台裝置，每一項最多 12 份。'))
 const rows=await kept().catch(()=>null)
 if(!rows?.length){box.append(el('p',rows?'目前沒有。':'這個瀏覽器讀不到之前的版本。'));return}
 for(const r of rows){
  const item=el('div');item.className='sync-kept'
  item.append(el('p',(domains[r.k]||r.k)+' · '+new Date(r.at).toLocaleString('zh-TW',{dateStyle:'short',timeStyle:'short'})),el('small',r.why+' · '+summary(r.k,r.value)))
  const row=el('div');row.className='sync-row'
  row.append(button('下載',()=>backup(r.k,r.value)),button('換回這一份',async()=>{
   if(!confirm('把「'+(domains[r.k]||r.k)+'」換回這一份？現在的進度會先留在「之前的版本」。'))return
   if(current)await current
   const now=readLocal(r.k)
   if(now!==null)await keep(r.k,now,'換回舊版前')
   if(readLocal(r.k)!==now)throw Error('這一項剛剛有變動，請再試一次')
   writeLocal(r.k,validate(r.k,r.value))
   tick('hand')
   await earlier(box,button)
   box.prepend(el('p','已換回。'))
  }))
  item.append(row);box.append(item)
 }
}
// Opened from the Home Screen there is no download list, so the share sheet takes the file.
async function backup(k,value){
 const name=k+'-'+Date.now()+'.json',file=new File([value],name,{type:'application/json'})
 if((navigator.standalone||matchMedia('(display-mode:standalone)').matches)&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
