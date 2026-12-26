import {controls} from './live-sync.js?v=4';
import {within} from './sync-policy.mjs?v=4';
import {FIREBASE_CONFIG} from './firebase-config.js?v=ecu1';
import {encodeSnapshot,decodeSnapshot,validateConfig,MAX_CHUNKS,cloudScope,assertCloudScope} from './cloud-codec.js?v=2';
const KEY='ecu_firebase_web_config_v1';
let connection=null,connecting=null;
const SDK='https://www.gstatic.com/firebasejs/11.10.0/';
function loadConfig(){try{const v=localStorage.getItem(KEY);return v?validateConfig(v):FIREBASE_CONFIG?validateConfig(FIREBASE_CONFIG):null;}catch{return null;}}
export async function connect(){
 if(connection)return connection;if(connecting)return connecting;
 const cfg=loadConfig();if(!cfg)throw Error('尚未設定 Firebase 專案。');
 connecting=(async()=>{const [app,auth,fs]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);const instance=app.getApps().find(a=>a.name==='ecu-cloud')||app.initializeApp(cfg,'ecu-cloud');const a=auth.getAuth(instance),db=fs.getFirestore(instance);await a.authStateReady();const session={a,db,auth,fs,cfg,epoch:0,uid:a.currentUser?.uid||null};auth.onAuthStateChanged(a,user=>{const uid=user?.uid||null;if(uid!==session.uid){session.uid=uid;session.epoch++;}});return connection=session;})();
 try{return await connecting;}finally{connecting=null;}
}
const scope=c=>cloudScope(c.cfg.projectId,c.a.currentUser?.uid,c.epoch);
const guard=(c,expected)=>assertCloudScope(expected,scope(c));
function refs(c,expected){guard(c,expected);const uid=c.a.currentUser?.uid;const base=['users',uid,'ecuCloud','latest'];return {uid,meta:c.fs.doc(c.db,...base),part:i=>c.fs.doc(c.db,...base,'chunks',String(i))};}
function metadata(s){if(!s.exists())return null;const m=s.data();if(!Number.isInteger(m.revision)||m.revision<1||!Number.isInteger(m.count)||m.count<1||m.count>MAX_CHUNKS||!Number.isInteger(m.bytes))throw Error('雲端版本資料不完整。');return m;}
const fetchDoc=(c,ref)=>within(c.fs.getDocFromServer(ref),20000); // these buttons share one busy flag, so none may wait for ever
async function inspect(c,expected){const result=metadata(await fetchDoc(c,refs(c,expected).meta));guard(c,expected);return result;}
async function upload(c,snapshot,expected,account){
 const {chunks,bytes}=encodeSnapshot(snapshot),r=refs(c,account),revision=(expected?.revision||0)+1;
 await c.fs.runTransaction(c.db,async tx=>{
  guard(c,account);const old=metadata(await tx.get(r.meta));guard(c,account);if((old?.revision||0)!==(expected?.revision||0))throw Error('另一台裝置已更新雲端版本。請重新檢查並下載備份後再操作。');
  for(const [i,data] of chunks.entries())tx.set(r.part(i),{revision,data});
  for(let i=chunks.length;i<(old?.count||0);i++)tx.delete(r.part(i));
  tx.set(r.meta,{revision,count:chunks.length,bytes,updatedAt:c.fs.serverTimestamp(),schema:1});
 });
 guard(c,account);return revision;
}
async function download(c,account){
 const r=refs(c,account),before=metadata(await fetchDoc(c,r.meta));if(!before)throw Error('雲端沒有備份。');
 const parts=await Promise.all(Array.from({length:before.count},(_,i)=>fetchDoc(c,r.part(i))));
 const after=metadata(await fetchDoc(c,r.meta));guard(c,account);
 if(after?.revision!==before.revision||parts.some(s=>!s.exists()||s.data().revision!==before.revision))throw Error('下載期間雲端版本改變，請重新下載。');
 return {snapshot:decodeSnapshot(parts.map(s=>s.data().data),before.bytes),revision:before.revision};
}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
export function mountCloudBackup(root,{makeBackup,validateBackup,downloadFile,previewMerge}){
 if(!root)return;
 let busy=false,remote=null,checked=false,downloaded=null,includeBooks=false,verifiedScope=null;
 const resetRemote=()=>{remote=null;checked=false;downloaded=null;verifiedScope=null;};
 const status=el('p','','small muted');status.setAttribute('role','status');
 const body=el('div');root.replaceChildren(el('div','OPTIONAL CLOUD · Firebase','eyebrow'),el('h2','帳號與雲端存檔'),el('p','不登入也可照常學習。登入後可開啟進度同步，手動快照另外保留。私人書籍、影音原檔不自動同步。'),body,status);
 const say=t=>{status.textContent=t;};
 const b=(text,fn,primary=false)=>{const n=el('button',text,'btn'+(primary?' primary':''));n.type='button';n.onclick=async()=>{if(busy)return;busy=true;n.disabled=true;try{await fn();}catch(e){if(connection&&verifiedScope!==scope(connection)){resetRemote();render();}say(e.message||String(e));}finally{busy=false;n.disabled=false;}};return n};
 function render(){
 body.replaceChildren();
 const cfg=loadConfig(),c=connection,user=c?.a.currentUser;
 const account=c?scope(c):null;if(verifiedScope!==account)resetRemote();
 if(!cfg){const details=el('details'),summary=el('summary','設定自己的 Firebase 專案'),field=el('textarea',null,'field');field.rows=6;field.placeholder='{"apiKey":"…","projectId":"…","appId":"…","authDomain":"…"}';details.append(summary,el('p','使用 Firebase Console 的 Web App 公開設定 JSON，不可貼上管理員私鑰。需先啟用 Google 或 Email/Password、Firestore 及專屬安全規則。'),field,b('儲存專案設定',()=>{localStorage.setItem(KEY,JSON.stringify(validateConfig(field.value)));say('專案設定已保存，本次尚未連線。');render();}));body.append(details);return;}
 body.append(el('p','專案：'+cfg.projectId));
 if(!c){body.append(b('連接 Firebase',async()=>{await connect();say('已連接 Firebase；尚未上傳學習資料。');render();},true),...(localStorage.getItem(KEY)?[b('清除本機專案設定',()=>{localStorage.removeItem(KEY);render();})]:[]));return;}
 if(!user){
 const email=el('input',null,'field'),password=el('input',null,'field');email.type='email';email.placeholder='Email';email.autocomplete='username';email.setAttribute('aria-label','電子郵件');password.type='password';password.placeholder='密碼';password.autocomplete='current-password';password.setAttribute('aria-label','密碼');
 const run=async create=>{if(!email.value.trim()||!password.value)throw Error('請輸入電子郵件及密碼。');await (create?c.auth.createUserWithEmailAndPassword:c.auth.signInWithEmailAndPassword)(c.a,email.value.trim(),password.value);password.value='';say('已登入；請先核對雲端與本機版本。');render();};
 body.append(b('使用 Google 登入',async()=>{await c.auth.signInWithPopup(c.a,new c.auth.GoogleAuthProvider());render();},true),email,password,b('登入',()=>run(false),true),b('建立帳號',()=>run(true)),b('寄送重設密碼郵件',async()=>{if(!email.value.trim())throw Error('請輸入電子郵件。');await c.auth.sendPasswordResetEmail(c.a,email.value.trim());say('已提出密碼重設請求。');}));return;
 }
 controls(body,c,b);
 body.append(el('p','已登入：'+(user.email||user.uid)),b('登出（保留本機資料）',async()=>{const pref=JSON.parse(localStorage.getItem('ecu-auto-v1')||'null');if(pref)localStorage.setItem('ecu-auto-v1',JSON.stringify({...pref,enabled:false}));await c.auth.signOut(c.a);resetRemote();say('已登出，這台裝置的學習資料仍保留。');render();}));
 const info=el('p',checked?(remote?'雲端版本 '+remote.revision+' · '+Math.round(remote.bytes/1024)+' KiB':'雲端尚無備份'):'尚未核對雲端版本','small muted');body.append(info,b('檢查雲端版本',async()=>{remote=await inspect(c,account);verifiedScope=account;checked=true;downloaded=null;say('已核對雲端版本。');render();}));
 const label=el('label'),books=el('input');books.type='checkbox';books.checked=includeBooks;books.onchange=()=>includeBooks=books.checked;label.append(books,document.createTextNode(' 同時包含匯入書籍的文字'));body.append(label,el('p','快照包含既有裝置備份中的教材、學習紀錄、RPG、日常、錯題與私人工作室筆記。預設不含書籍正文；原始 PDF、錄音、錄影與其他二進位檔案不在範圍。共用裝置上請勿將別人的本機資料上傳至你的帳號。','small muted'));
 body.append(b('上傳本機快照',async()=>{
  guard(c,account);if(!checked||verifiedScope!==account)throw Error('請先檢查目前帳號的雲端版本。');
  if(remote&&downloaded!==remote.revision)throw Error('已有雲端版本；請先下載並保留該版本，避免覆蓋其他裝置資料。');
  if(!confirm('將本機學習紀錄與私人筆記上傳至目前登入的 Firebase 專案。'+(remote?'這會取代雲端最新快照，不是自動合併。':'建立第一個雲端快照。')+' 確定？'))return;
  const snap=await makeBackup(includeBooks);guard(c,account);validateBackup(snap);const rev=await upload(c,snap,remote,account);remote=await inspect(c,account);verifiedScope=account;checked=true;downloaded=null;say('雲端快照 '+rev+' 已提交。');render();
 },true),b('下載雲端 JSON 備份',async()=>{const d=await download(c,account);guard(c,account);downloadFile(validateBackup(d.snapshot),'ecu-cloud-backup-v'+d.revision+'.json');downloaded=d.revision;say('已發起下載。請確認檔案已保存；下載不修改本機資料。');}),b('預覽合併到此裝置',async()=>{const d=await download(c,account);guard(c,account);await previewMerge(validateBackup(d.snapshot),()=>guard(c,account));}));
 }
 render();
 if(!connection&&loadConfig()&&localStorage.getItem('ecu-auto-v1')){
  connect().then(()=>{if(root.isConnected&&body.isConnected&&!busy)render()}).catch(()=>say('目前無法連線，請稍後再試。'))
 }
}
