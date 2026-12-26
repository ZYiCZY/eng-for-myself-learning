import {domains,validate,decide,hash,within} from './sync-policy.mjs?v=4'
const key='ecu-auto-v1', read=()=>localStorage.getItem(key)
const identity=c=>JSON.stringify([c.cfg.projectId,c.a.currentUser?.uid])
const WAIT=12000 // a phone that slept can leave a dead connection open, and Firestore then waits on it for ever
let current=null, queued=null, interactiveRun=false, timer, message='', retryAt=0, dismissed=''
// Above the tab bar, wherever this page has it, and never on top of it.
function place(){
 const bar=document.getElementById('ecu-sync-notice')
 if(!bar)return
 const tabs=document.querySelector('.mobile-tabbar')?.getBoundingClientRect()
 bar.style.bottom=tabs?.height&&tabs.top<innerHeight?innerHeight-tabs.top+10+'px':'calc(12px + env(safe-area-inset-bottom,0px))'
}
function status(text,short=''){
 message=text
 const label=document.getElementById('ecu-sync-state')
 if(label)label.textContent=text
 let bar=document.getElementById('ecu-sync-notice')
 if(!short||short===dismissed){bar?.remove();return}
 if(!bar){
  bar=document.createElement('div')
  bar.id='ecu-sync-notice'
  bar.style.cssText='position:fixed;left:12px;max-width:calc(100% - 100px);display:flex;background:#193d35;border-radius:12px;box-shadow:0 2px 10px #0003;z-index:40'
  const open=document.createElement('button'),close=document.createElement('button')
  for(const b of [open,close]){
   b.type='button'
   b.style.cssText='min-width:44px;min-height:44px;border:0;background:none;color:white;font-size:14px;padding:0 12px'
  }
  open.onclick=()=>tick(true)
  close.textContent='✕'
  close.setAttribute('aria-label','先收起同步提示')
  close.onclick=()=>{dismissed=bar.dataset.text;bar.remove()}
  bar.append(open,close)
  document.body.append(bar)
 }
 bar.dataset.text=short
 bar.firstChild.textContent=short
 place()
}
const lastKey=key+':checked'
const reports=new Map()
function report(k,note){
 reports.set(k,note)
 const row=document.getElementById('sync-'+k)
 if(row)row.textContent=note
}
function summary(k,value){
 if(value===null)return '沒有這份資料'
 const v=JSON.parse(value)
 let detail=''
 if(k==='ecu_town_v1')detail='訊息 '+Object.values(v.inbox||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0)+' 則 · 餘額 '+v.money+' · '
 if(k==='ecu_progress_v2')detail='單字 '+Object.keys(v.wordStates).length+' 個 · 作答 '+v.attempts.length+' 次 · '
 return detail+Math.ceil(new TextEncoder().encode(value).length/1000)+' KB'
}
function ask(title,lines,options){
 return new Promise(resolve=>{
  const box=document.createElement('dialog')
  box.setAttribute('aria-label',title)
  box.style.cssText='box-sizing:border-box;width:min(92vw,430px);max-height:85dvh;overflow:auto;border:1px solid #afa98f;border-radius:18px;background:#fffaf0;color:#193d35;padding:22px'
  function add(tag,text){
   const node=document.createElement(tag)
   node.textContent=text
   box.append(node)
   return node
  }
  add('h2',title)
  for(const line of lines)add('p',line)
  const buttons=[]
  for(const {label,value,disabled=false,act} of options){
   const b=add('button',label),quiet=value==='skip'
   buttons.push(b)
   b.type='button'
   b.disabled=disabled
   b.style.cssText='width:100%;min-height:46px;margin-top:8px;border-radius:12px;border:1px solid #527265;background:'+(quiet?'#fff;color:#193d35':'#193d35;color:white')+';opacity:'+(disabled?'.45':'1')
   b.onclick=()=>act?act(buttons):box.close(value)
  }
  box.onclose=()=>{box.remove();resolve(box.returnValue||'skip')}
  document.body.append(box)
  box.showModal()
 })
}
function choose(k,op,local,remote,date){
 return ask(domains[k],[
  op==='pull'?'雲端的進度比較新，這台裝置還沒套用。請選一份保留。':'兩邊的進度不同。請選一份保留。',
  '沒選到的那份，下一步會先讓你下載備份。',
  '本機　'+summary(k,local),
  '雲端　'+summary(k,remote)+(date?' · '+date.toLocaleString():'')
 ],[
  {label:'稍後決定',value:'skip'},
  {label:'保留本機，更新雲端',value:'push',disabled:local===null},
  {label:'保留雲端，更新本機',value:'pull',disabled:remote===null}
 ])
}
// The download starts from the person's own tap: iOS may drop one that a script starts, or that a confirm box covers.
function keepOld(k,op,old){
 return ask('先保存舊版',[
  domains[k]+'：接下來會用'+(op==='pull'?'雲端換掉本機，並重新整理頁面':'本機換掉雲端')+'。',
  '請先下載被換掉的那一份，確認存好再繼續。'
 ],[
  {label:'取消，兩份都不動',value:'skip'},
  {label:'下載舊版備份',value:'save',act:async buttons=>{
   if(!await backup(k,old))return
   buttons[2].disabled=false
   buttons[2].style.opacity='1'
  }},
  {label:'已存好，繼續替換',value:'go',disabled:true}
 ])
}
// Says whether the file was handed over. Opened from the Home Screen there is no download list, so the share sheet takes it.
async function backup(k,value){
 const name=k+'-'+Date.now()+'.json',file=new File([value],name,{type:'application/json'})
 if((navigator.standalone||matchMedia('(display-mode:standalone)').matches)&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError')return false}
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 return true
}
// One check at a time. A tap during a background check is not lost: a check that can ask questions follows it.
function tick(interactive=false){
 if(current){
  if(!interactive||interactiveRun)return current
  status('正在核對…','正在核對…')
  return queued??=current.then(()=>{queued=null;return tick(true)})
 }
 interactiveRun=interactive
 return current=run(interactive).finally(()=>{current=null})
}
// Every save is read at once, so one slow answer does not hold up the rest. A dead connection is reopened and asked once more.
async function readAll({fs,db},refs){
 const get=k=>within(fs.getDocFromServer(refs[k]),WAIT).then(snap=>({snap}),error=>({error}))
 const got={},ask=async keys=>{await Promise.all(keys.map(async k=>{got[k]=await get(k)}))}
 await ask(Object.keys(refs))
 const late=Object.keys(refs).filter(k=>got[k].error?.late)
 if(late.length){await reopen({fs,db});await ask(late)}
 return got
}
async function reopen({fs,db}){
 try{await within(fs.disableNetwork(db).then(()=>fs.enableNetwork(db)),5000)}catch{}
}
async function run(interactive){
 if(!read()||(!interactive&&(document.hidden||Date.now()<retryAt)))return
 if(navigator.onLine===false){if(JSON.parse(read()).enabled)status('目前離線，連線後會再核對');return}
 try{
  const token=read(), profile=JSON.parse(token)
  if(!profile.enabled)return
  if(interactive)status('正在核對…',document.getElementById('ecu-sync-notice')?'正在核對…':'')
  const {connect}=await within(import('./cloud-backup.js?v=auto3'),WAIT)
  const c=await within(connect(),WAIT),epoch=c.epoch
  function check(){
   if(read()!==token||c.epoch!==epoch||!c.a.currentUser||identity(c)!==profile.owner)
    throw Error('同步已暫停，請核對登入帳號')
  }
  check()
  const {fs,db}=c,uid=c.a.currentUser.uid
  const pending=[],changes=[],failed=[]
  const refs={}
  for(const k of Object.keys(domains)){
   refs[k]=fs.doc(db,'users',uid,'ecuLive',k)
   if(interactive||!reports.has(k))report(k,'核對中…') // the check each minute keeps the last answer on show
  }
  const got=await readAll(c,refs)
  const queue=Object.keys(domains),asking=new Set() // questions come last, so no other save waits on an answer
  for(const k of queue){
   check()
   try{
   const ref=refs[k],{snap,error}=got[k]
   if(error)throw error
   const remote=snap.exists()?validate(k,snap.data().value):null
   const raw=localStorage.getItem(k)
   const local=raw===null?null:validate(k,raw)
   const [lh,rh]=await Promise.all([hash(local),hash(remote)])
   check()
   const stamp=key+':'+k
   const base=JSON.parse(localStorage.getItem(stamp)||'null')
   let op=decide(base,lh,rh)
   if(op==='conflict'||op==='pull'){
    report(k,op==='pull'?'雲端有較新的進度，等你選擇':'兩邊進度不同，等你選擇')
    if(interactive&&!asking.has(k)){asking.add(k);queue.push(k);continue}
    const choice=interactive?await choose(k,op,local,remote,snap.data()?.updatedAt?.toDate?.()):'skip'
    check()
    if(choice==='skip'){pending.push(domains[k]);continue}
    op=choice
    const old=op==='pull'?local:remote
    if(old!==null&&await keepOld(k,op,old)!=='go'){pending.push(domains[k]);continue}
    check()
   }
   if(op==='pull'){
    changes.push({k,stamp,raw,remote,rh,ref})
    continue
   }
   if(op==='push'){
    let given=false // once we stop waiting, a late answer must not write
    await within(fs.runTransaction(db,async tx=>{
     const latest=await tx.get(ref)
     if(given)throw Error('已停止等待')
     check()
     if((latest.exists()?latest.data().value:null)!==remote||localStorage.getItem(k)!==raw)
      throw Error('版本已變動，請重新檢查')
     tx.set(ref,{value:local,updatedAt:fs.serverTimestamp()})
    }),WAIT).catch(async e=>{
     given=true
     if(e.late)await reopen(c)
     throw e
    })
   }
   check()
   if(localStorage.getItem(k)!==raw)throw Error('內容剛更新，稍後重試')
   if(base?.hash!==lh)localStorage.setItem(stamp,JSON.stringify({hash:lh}))
   report(k,local===null?'尚無紀錄':'已同步 · '+summary(k,local))
   }catch(e){
    check()
    report(k,e.message||'讀取失敗')
    failed.push(domains[k])
   }
  }
  check()
  if(changes.length){
   const latest=await Promise.all(changes.map(x=>within(fs.getDocFromServer(x.ref),WAIT)))
   check()
   if(latest.some((s,i)=>s.data()?.value!==changes[i].remote))throw Error('雲端剛更新，請重新核對')
   if(changes.some(x=>localStorage.getItem(x.k)!==x.raw))throw Error('本機正在更新，請稍後再試')
   try{
    for(const x of changes)localStorage.setItem(x.k,x.remote)
   }catch(e){
    for(const x of changes)x.raw===null?localStorage.removeItem(x.k):localStorage.setItem(x.k,x.raw)
    throw e
   }
   for(const x of changes)localStorage.setItem(x.stamp,JSON.stringify({hash:x.rh}))
   location.reload()
   return
  }
  retryAt=0
  const notes=[]
  if(failed.length)notes.push('同步失敗 · '+failed.join('、'))
  if(pending.length)notes.push('待選擇 · '+pending.join('、'))
  if(notes.length)status(notes.join('／'),pending.length?pending.length+' 項進度待選擇 · 查看':'同步沒完成 · 重試')
  else{
   const time=new Date().toLocaleString()
   localStorage.setItem(lastKey,time)
   status('全部核對完成 · '+time)
  }
 }catch(e){
  retryAt=Date.now()+120000
  if(!read()||!JSON.parse(read()).enabled){status('已暫停');return}
  status('同步未完成 · '+e.message,'同步沒完成 · 重試')
 }
}
export function start(){
 if(timer||window.top!==window)return
 timer=setInterval(()=>tick(),60000)
 addEventListener('resize',place)
 addEventListener('hashchange',()=>requestAnimationFrame(place))
 new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']})
 addEventListener('online',()=>tick())
 addEventListener('pageshow',()=>tick())
 addEventListener('offline',()=>{if(JSON.parse(read()||'null')?.enabled)status('目前離線，連線後會再核對')})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
 if(read())setTimeout(()=>tick(),1000)
}
export function controls(body,c,button){
 const owner=identity(c)
 const render=()=>{
  const p=JSON.parse(read()||'null')
  root.replaceChildren()
  if(p&&p.owner!==owner){
   root.textContent='這個瀏覽器已綁定其他帳號。請改用另一個瀏覽器設定檔，避免混用資料。'
   return
  }
  const state=document.createElement('p')
  state.id='ecu-sync-state'
  state.setAttribute('role','status')
  const last=localStorage.getItem(lastKey)
  state.textContent=p?.enabled?message||(last?'上次全部核對完成 · '+last:'等待同步'):'尚未開啟自動同步'
  const list=document.createElement('dl')
  list.style.cssText='display:grid;grid-template-columns:1fr 1.2fr;gap:10px;font-size:14px;overflow-wrap:anywhere'
  for(const [k,label] of Object.entries(domains)){
   const term=document.createElement('dt'),desc=document.createElement('dd')
   term.textContent=label
   desc.id='sync-'+k
   desc.style.margin='0'
   desc.textContent=p?.enabled?reports.get(k)||'等待核對':'未啟用'
   list.append(term,desc)
  }
  root.append(list)
  root.append(state,button(p?.enabled?'暫停同步':'開啟自動同步',async()=>{
   if(identity(c)!==owner||!c.a.currentUser)throw Error('請重新登入')
   const enabled=!p?.enabled
   if(enabled&&!confirm('將此瀏覽器綁定至 '+(c.a.currentUser.email||c.a.currentUser.uid)+'，自動上傳本機英語島（含訊息）、學習進度、RPG 和任務。請只在自己的裝置上開啟。雲端更新需確認後套用。'))return
   localStorage.setItem(key,JSON.stringify({owner,enabled}))
   status(enabled?'正在核對…':'已暫停')
   render()
   if(enabled){start();tick(true)} // not awaited, so the other buttons here stay live
  },true))
  if(p?.enabled)root.append(button('立即同步與檢查衝突',()=>{tick(true)}))
 }
 const root=document.createElement('section')
 body.append(root)
 render()
}
