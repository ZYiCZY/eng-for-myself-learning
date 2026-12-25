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
function backup(k,value){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([value],{type:'application/json'}))
 link.download=k+'-'+Date.now()+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
async function tick(interactive=false){
 if(running||!read()||(!interactive&&(document.hidden||Date.now()<retryAt)))return
 running=true
 try{
  const token=read(), profile=JSON.parse(token)
  if(!profile.enabled)return
  const {connect}=await import('./cloud-backup.js?v=auto1')
  const c=await connect(),epoch=c.epoch
  function check(){
   if(read()!==token||c.epoch!==epoch||!c.a.currentUser||identity(c)!==profile.owner)
    throw Error('同步已暫停，請核對登入帳號')
  }
  check()
  const {fs,db}=c,uid=c.a.currentUser.uid
  const pending=[],changes=[]
  for(const k of Object.keys(domains)){
   check()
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
    if(!interactive){pending.push(domains[k]);continue}
    const choice=prompt(domains[k]+' 有兩份不同的進度。輸入 1 保留雲端，2 保留本機。取消會跳過。替換前會先下載舊資料。')
    if(choice==='1'&&remote!==null)op='pull'
    else if(choice==='2'&&local!==null)op='push'
    else{pending.push(domains[k]);continue}
    const old=op==='pull'?local:remote
    if(old!==null){backup(k,old);if(!confirm('請確認已保存舊版，再繼續替換。')){pending.push(domains[k]);continue}}
   }
   if(op==='pull'){
    if(!interactive){pending.push(domains[k]);continue}
    changes.push({k,stamp,raw,remote,rh})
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
   localStorage.setItem(stamp,JSON.stringify({hash:lh}))
  }
  check()
  if(changes.length){
   if(confirm('套用雲端進度並重新整理？請先保存正在編輯的內容。\n'+changes.map(x=>domains[x.k]).join('、'))){
    check()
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
  status(pending.length?'有雲端更新或衝突待確認：'+pending.join('、'):'已核對同步 · '+new Date().toLocaleTimeString(),!!pending.length)
 }catch(e){
  retryAt=Date.now()+120000
  status('同步未完成 · '+e.message,true)
 }finally{running=false}
}
export function start(){
 if(timer||window.top!==window)return
 timer=setInterval(()=>tick(),60000)
 addEventListener('online',()=>tick())
 addEventListener('pageshow',()=>tick())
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
  state.textContent=p?.enabled?message||'等待同步':'尚未開啟自動同步'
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
