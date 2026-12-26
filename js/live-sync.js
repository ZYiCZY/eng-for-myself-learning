import {domains,validate,decide,hash} from './sync-policy.mjs'
const key='ecu-auto-v1', read=()=>localStorage.getItem(key)
const identity=c=>JSON.stringify([c.cfg.projectId,c.a.currentUser?.uid])
let running=false, timer, message='', retryAt=0
function status(text,action=false){
 message=text
 const label=document.getElementById('ecu-sync-state')
 if(label)label.textContent=text
 let bar=document.getElementById('ecu-sync-notice')
 if(!action){bar?.remove();return}
 if(!bar){
  bar=document.createElement('button')
  bar.id='ecu-sync-notice'
  bar.style.cssText='position:fixed;bottom:12px;left:5%;max-width:90%;background:#193d35;color:white;padding:12px;border-radius:12px;z-index:2147483647'
  document.body.append(bar)
 }
 bar.textContent=text+' · 點此檢查'
 bar.onclick=()=>tick(true)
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
function choose(k,local,remote,date){
 return new Promise(resolve=>{
  const box=document.createElement('dialog')
  box.setAttribute('aria-label','選擇要保留的進度')
  box.style.cssText='box-sizing:border-box;width:min(92vw,430px);max-height:85dvh;overflow:auto;border:1px solid #afa98f;border-radius:18px;background:#fffaf0;color:#193d35;padding:22px'
  function add(tag,text){
   const node=document.createElement(tag)
   node.textContent=text
   box.append(node)
   return node
  }
  add('h2',domains[k])
  add('p','兩邊的進度不同。請選一份保留，另一份會先下載備份。')
  add('p','本機　'+summary(k,local))
  add('p','雲端　'+summary(k,remote)+(date?' · '+date.toLocaleString():''))
  for(const [label,value,disabled] of [['稍後決定','skip',false],['保留本機，更新雲端','push',local===null],['保留雲端，更新本機','pull',remote===null]]){
   const b=add('button',label)
   b.type='button'
   b.disabled=disabled
   b.style.cssText='width:100%;min-height:46px;margin-top:8px;border-radius:12px;border:1px solid #527265;background:'+(value==='skip'?'#fff;color:#193d35':'#193d35;color:white')+';opacity:'+(disabled?'.45':'1')
   b.onclick=()=>box.close(value)
  }
  box.onclose=()=>{box.remove();resolve(box.returnValue||'skip')}
  document.body.append(box)
  box.showModal()
 })
}
function backup(k,value){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([value],{type:'application/json'}))
 link.download=k+'-'+Date.now()+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
async function tick(interactive=false){
 if(running||!read()||(!interactive&&(document.hidden||Date.now()<retryAt)))return
 if(navigator.onLine===false){if(JSON.parse(read()).enabled)status('目前離線，連線後會再核對');return}
 running=true
 try{
  const token=read(), profile=JSON.parse(token)
  if(!profile.enabled)return
  const {connect}=await import('./cloud-backup.js?v=auto2')
  const c=await connect(),epoch=c.epoch
  function check(){
   if(read()!==token||c.epoch!==epoch||!c.a.currentUser||identity(c)!==profile.owner)
    throw Error('同步已暫停，請核對登入帳號')
  }
  check()
  const {fs,db}=c,uid=c.a.currentUser.uid
  const pending=[],changes=[],failed=[]
  for(const k of Object.keys(domains)){
   check()
   try{
   report(k,"核對中…")
   const ref=fs.doc(db,'users',uid,'ecuLive',k)
   const snap=await fs.getDocFromServer(ref)
   check()
   const remote=snap.exists()?validate(k,snap.data().value):null
   const raw=localStorage.getItem(k)
   const local=raw===null?null:validate(k,raw)
   const [lh,rh]=await Promise.all([hash(local),hash(remote)])
   check()
   const stamp=key+':'+k
   const base=JSON.parse(localStorage.getItem(stamp)||'null')
   let op=decide(base,lh,rh)
   if(op==='conflict'){
    report(k,'兩邊進度不同')
    const choice=interactive?await choose(k,local,remote,snap.data()?.updatedAt?.toDate?.()):'skip'
    check()
    if(choice==='skip'){pending.push(domains[k]);continue}
    op=choice
    const old=op==='pull'?local:remote
    if(old!==null){backup(k,old);if(!confirm('請確認已保存舊版，再繼續替換。')){pending.push(domains[k]);continue}}
   }
   if(op==='pull'){
    report(k,'等待套用雲端進度')
    if(!interactive){pending.push(domains[k]);continue}
    changes.push({k,stamp,raw,remote,rh,ref})
    continue
   }
   if(op==='push'){
    await fs.runTransaction(db,async tx=>{
     const latest=await tx.get(ref)
     check()
     if((latest.exists()?latest.data().value:null)!==remote||localStorage.getItem(k)!==raw)
      throw Error('版本已變動，請重新檢查')
     tx.set(ref,{value:local,updatedAt:fs.serverTimestamp()})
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
   if(confirm('套用雲端進度並重新整理？請先保存正在編輯的內容。\n'+changes.map(x=>domains[x.k]).join('、'))){
    check()
    const latest=await Promise.all(changes.map(x=>fs.getDocFromServer(x.ref)))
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
   pending.push(...changes.map(x=>domains[x.k]))
  }
  const notes=[]
  if(failed.length)notes.push('同步失敗 · '+failed.join('、'))
  if(pending.length)notes.push('待選擇 · '+pending.join('、'))
  if(notes.length)status(notes.join('／'),true)
  else{
   const time=new Date().toLocaleString()
   localStorage.setItem(lastKey,time)
   status('全部核對完成 · '+time)
  }
 }catch(e){
  retryAt=Date.now()+120000
  if(!read()||!JSON.parse(read()).enabled){status('已暫停');return}
  status('同步未完成 · '+e.message,true)
 }finally{running=false}
}
export function start(){
 if(timer||window.top!==window)return
 timer=setInterval(()=>tick(),60000)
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
   if(enabled){start();await tick(true)}
  },true))
  if(p?.enabled)root.append(button('立即同步與檢查衝突',()=>tick(true)))
 }
 const root=document.createElement('section')
 body.append(root)
 render()
}
