// The big files (songs, recordings, PDFs) in the person's own Google Drive, for when the free cloud space is too small.
// The permission asked for, drive.file, only reaches files this site made. Google gives it for about an hour, and only after a tap.
const KEY='ecu-drive-token',WANTED='ecu-auto-v1:drive',FOLDER='ECU 英語學習備份（請勿刪除）'
const API='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files'
export const SETUP=project=>'https://console.cloud.google.com/apis/library/drive.googleapis.com?project='+encodeURIComponent(project)
let folder='',names=null
const pass=()=>{try{const t=JSON.parse(sessionStorage.getItem(KEY));return t&&t.until>Date.now()?t:null}catch{return null}}
export const wanted=owner=>localStorage.getItem(WANTED)===owner
export const ready=owner=>wanted(owner)&&pass()?.owner===owner
export function leave(){sessionStorage.removeItem(KEY);folder='';names=null}
export const google=c=>!!c.a.currentUser?.providerData?.some(p=>p.providerId==='google.com')
async function call(url,opt={},ms=60000){
 const t=pass();if(!t)throw Object.assign(Error('Google 雲端硬碟要再按一次連接'),{drive:'again'})
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),ms)
 let r
 try{r=await fetch(url,{...opt,signal:stop.signal,headers:{...opt.headers,Authorization:'Bearer '+t.token}})}
 catch{throw Object.assign(Error('連不上 Google 雲端硬碟，稍後會再試'),{late:true})}
 finally{clearTimeout(timer)}
 if(r.ok)return r
 const why=await r.text().catch(()=>'')
 if(r.status===401){leave();throw Object.assign(Error('Google 雲端硬碟要再按一次連接'),{drive:'again'})}
 if(/accessNotConfigured|SERVICE_DISABLED/.test(why))throw Object.assign(Error('這個專案還沒開啟 Google Drive API'),{drive:'setup'})
 if(/storageQuotaExceeded/.test(why))throw Object.assign(Error('你的 Google 雲端硬碟滿了'),{drive:'full'})
 if(/insufficient|PERMISSION_DENIED/i.test(why))throw Object.assign(Error('連接時要勾選雲端硬碟的權限'),{drive:'again'})
 throw Object.assign(Error('Google 雲端硬碟沒有收下（'+r.status+'）'),{drive:'error',status:r.status})
}
// Straight from a tap: the browser only opens Google's window then.
export async function connect(c,owner){
 const p=new c.auth.GoogleAuthProvider();p.addScope('https://www.googleapis.com/auth/drive.file')
 const token=c.auth.GoogleAuthProvider.credentialFromResult(await c.auth.reauthenticateWithPopup(c.a.currentUser,p))?.accessToken
 if(!token)throw Error('Google 沒有給雲端硬碟的權限，請再試一次')
 sessionStorage.setItem(KEY,JSON.stringify({token,owner,until:Date.now()+55*60000}))
 folder='';names=null
 try{await list()}catch(e){if(e.drive)leave();throw e}
 localStorage.setItem(WANTED,owner)
}
async function list(){
 if(names)return names
 const q=s=>encodeURIComponent(s),found=new Map(),dir=await (await call(API+'?q='+q("mimeType='application/vnd.google-apps.folder' and trashed=false and name='"+FOLDER+"'")+'&fields=files(id)&orderBy=createdTime')).json()
 folder=dir.files[0]?.id||(await (await call(API+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder'})})).json()).id
 let page=''
 do{
  const r=await (await call(API+'?q='+q("trashed=false and mimeType!='application/vnd.google-apps.folder'")+'&pageSize=1000&fields=nextPageToken,files(id,name)'+(page&&'&pageToken='+q(page)))).json()
  for(const f of r.files)found.set(f.name,f.id)
  page=r.nextPageToken||''
 }while(page)
 return names=found
}
export async function send(hash,blob){
 const have=await list();if(have.has(hash))return
 const r=await call(UP+'?uploadType=resumable&fields=id',{method:'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Length':String(blob.size)},body:JSON.stringify({name:hash,parents:[folder]})}),to=r.headers.get('Location')
 if(!to)throw Error('Google 雲端硬碟沒有給上傳位址')
 have.set(hash,(await (await call(to,{method:'PUT',body:blob},600000)).json()).id)
}
export async function fetchPiece(hash){
 const id=(await list()).get(hash)
 if(!id)return null
 try{return new Uint8Array(await (await call(API+'/'+id+'?alt=media',{},600000)).arrayBuffer())}catch(e){if(e.status===404)return null;throw e}
}
export async function remove(hash){
 const have=await list(),id=have.get(hash);if(!id)return
 await call(API+'/'+id,{method:'DELETE'}).catch(e=>{if(e.status!==404)throw e});have.delete(hash)
}
