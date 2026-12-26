// 離線下載: installing ECU as an app, choosing the packs to keep on this device, and carrying a browser's records into the app.
import {onChange,siteIndex,overview,refreshIndex,download,stop,remove,autoUpdate,room,register,inUse,installed,isApple,supported,mb,Refused,SMALL} from './offline-packs.js';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn,main)=>{const b=el('button',text,'btn'+(main?' primary':''));b.type='button';b.onclick=fn;return b;};
const day=s=>{const d=new Date(s);return Number.isNaN(+d)?'':d.toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'});};
let box=null,says='',prompt=null,list=null,all=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;draw();});
addEventListener('appinstalled',()=>{prompt=null;draw();});

/* ---- the notice at the top: offline, back online, a new version ---- */
let bar=null,hide=0;
function notice(text,stay,act){
 clearTimeout(hide);bar?.remove();bar=el('div',null,'offline-note');bar.setAttribute('role','status');bar.append(el('span',text));
 if(act)bar.append(button(act[0],act[1],true));
 if(stay){const x=button('✕',()=>{bar?.remove();bar=null;});x.setAttribute('aria-label','關閉提示');bar.append(x);}else hide=setTimeout(()=>{bar?.remove();bar=null;},5000);
 document.body.append(bar);
}
const offline=()=>navigator.onLine===false;
function mark(){document.documentElement.classList.toggle('is-offline',offline());const b=document.getElementById('storageBadge');if(b)b.textContent=offline()?'離線中 · 本機儲存':'本機儲存正常';}
addEventListener('offline',()=>{mark();notice('目前離線。進度會先存在這台裝置。');draw();});
addEventListener('online',()=>{mark();notice('已恢復連線。');check();draw();});

/* ---- new versions: pages are always read from the site when there is a network, so only a page left open can be old ---- */
let code='',looked=0;
// The connection can go at any point of this; the next look carries on.
const check=()=>look().catch(e=>console.warn('ECU offline check',e));
async function look(){
 if(offline())return;looked=Date.now();const i=await refreshIndex();if(!i)return;
 if(!code)code=i.code;else if(code!==i.code)notice('ECU 有新版本。',true,['重新整理',()=>location.reload()]);
 if(!await inUse())return;
 const waiting=await autoUpdate();if(waiting.length)draw();
 // The installed app is there to work without a network, so its core comes by itself; the other packs wait to be chosen.
 if(installed()){const core=(await overview()).packs.find(p=>p.id==='core');if(core&&['none','part'].includes(core.state)&&!core.job)get(['core'],true);}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-looked>15*60000)check();});

/* ---- downloading ---- */
let awake=null;
async function get(ids,quiet){
 all=ids.length>1;says='';
 if(quiet)notice('正在準備離線用的核心包（約 '+mb(siteIndex()?.packs[0]?.bytes||0)+'），可以照常使用。');
 try{awake||=await navigator.wakeLock?.request('screen').catch(()=>null);
  for(const id of ids){if(!all&&ids.length>1)break;await download(id);}
  says=quiet?'':'下載完成，沒有網路也能用。';if(quiet)notice('核心包已下載，沒有網路也能打開 ECU 和小島。');
 }catch(e){says=e instanceof Refused?e.message:'下載沒有完成：'+(e?.message||e);if(quiet)notice(says,true,['看離線下載',open]);}
 finally{all=false;awake?.release?.().catch(()=>{});awake=null;draw();}
}
function halt(id){all=false;stop(id);}

/* ---- the panel ---- */
const WORD={none:'未下載',part:'下載到一半',old:'有更新',ready:'可離線使用',working:'下載中'};
const share=j=>j.total?j.done/j.total:0;
function count(r,j){r.querySelector('progress').value=share(j);const t=j.queued?'排隊中':j.note||mb(j.done)+' / '+mb(j.total)+'（'+Math.floor(share(j)*100)+'%）· 剩 '+j.left.toLocaleString()+' 個檔案',n=r.querySelector('.offline-count');if(n.textContent!==t)n.textContent=t;}
/* Only what changed is drawn again: a button replaced under a finger loses its tap in Safari. */
const drawn=new Map();
function fresh(node,key,make){if(drawn.get(node)===key)return;drawn.set(node,key);node.replaceChildren(...make());}
function row(p,core){
 const r=el('li',null,'offline-pack is-'+p.state);r.dataset.pack=p.id;
 const head=el('div',null,'offline-pack-head');head.append(el('span',p.icon,'offline-pack-icon'),el('strong',p.name),el('span',WORD[p.state],'offline-tag'));head.firstChild.setAttribute('aria-hidden','true');
 r.append(head,el('p',p.note));
 const facts=[mb(p.bytes)];if(p.info?.complete)facts.push('下載於 '+day(p.info.got));facts.push('內容更新 '+day(p.updated));r.append(el('p',facts.join(' · '),'offline-facts'));
 const acts=el('div',null,'offline-acts');
 if(p.job){
  const g=el('progress');g.max=1;g.setAttribute('aria-label',p.name+' 下載進度');r.append(g,el('p','','offline-facts offline-count'));count(r,p.job);
  acts.append(button('暫停',()=>halt(p.id)));
 }else{
  const label={none:'下載',part:'繼續',old:'更新'}[p.state];
  if(label){const b=button(label,()=>get(p.id==='core'||core?[p.id]:['core',p.id]),true);b.disabled=offline();acts.append(b);}
  if(p.info)acts.append(button('刪除',async()=>{if(!confirm('刪除「'+p.name+'」？只會刪掉下載的檔案，學習紀錄、書和音樂都不會動。'+(p.id==='core'?'\n刪掉核心包後，沒有網路就打不開 ECU。':'')))return;await remove(p.id);says='已刪除「'+p.name+'」。';draw();}));
 }
 if(acts.childNodes.length)r.append(acts);return r;
}
function installCard(){
 const s=el('section',null,'offline-card offline-install');
 if(installed()){s.append(el('h3','已經用 App 開啟'),el('p','下載的內容和進度都存在這個 App 裡。'));return s;}
 s.append(el('h3','把 ECU 放到主畫面'));
 if(prompt){s.append(el('p','安裝後有自己的圖示，全螢幕開啟。'),button('安裝 ECU',async()=>{const p=prompt;prompt=null;await p.prompt();draw();},true));return s;}
 if(isApple()){const o=el('ol');for(const t of ['用 Safari 打開這個網站，按「分享」。','選「加入主畫面」。看到「以網頁 App 開啟」時，讓它保持開啟。','從主畫面的 ECU 圖示打開，再回到這裡下載。'])o.append(el('li',t));
  s.append(o,el('p','iPhone 的 App 和 Safari 各存各的：在 Safari 下載的包、進度、書和音樂，不會自己出現在 App 裡。請先在這裡做一個搬家檔，再到 App 裡放進去。','offline-warn'));return s;}
 s.append(el('p','用 Chrome 或 Edge 開啟時，在瀏覽器選單選「安裝」或「加到主畫面」。不安裝也可以下載，離線時開同一個網址就好。'));return s;
}
function moveCard(){
 const s=el('section',null,'offline-card'),said=el('p','','offline-facts');said.setAttribute('role','status');
 s.append(el('h3','搬進度、書和音樂'),el('p','搬家檔裡有這個瀏覽器的學習紀錄、小島存檔、匯入的書、音樂和相片。檔案只存在你的裝置，裡面有私人內容，請不要傳給別人。'));
 const make=button('① 做一個搬家檔',async()=>{make.disabled=true;said.textContent='正在整理…';try{const {makeMove}=await import('./move-file.js'),f=await makeMove();
  const save=button('儲存 '+mb(f.size),async()=>{
   if(installed()&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});}catch(e){if(e.name!=='AbortError')said.textContent='沒有存成功：'+e.message;}return;}
   const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);},true);
  said.textContent='搬家檔做好了。';said.append(' ',save);
 }catch(e){said.textContent='沒有做成：'+e.message;}make.disabled=false;});
 const pick=el('input');pick.type='file';pick.hidden=true;pick.dataset.move='in';
 const put=button('② 放進搬家檔',()=>pick.click());
 pick.onchange=async()=>{const f=pick.files[0];pick.value='';if(!f)return;put.disabled=true;said.textContent='正在讀取…';
  try{const m=await import('./move-file.js'),r=await m.readMove(f),c=m.countMove(r),fresh=m.untouched();
   const what='搬家檔（'+new Date(c.made).toLocaleString('zh-TW')+'）：單字 '+c.words+' 個、作答 '+c.tries+' 次、書 '+c.books+' 本、音樂 '+c.songs+' 首、相片 '+c.photos+' 張'+(c.island?'、小島存檔':'')+'。';
   if(!confirm(what+'\n\n'+(fresh?'這裡還沒有學習紀錄，會放進全部內容，然後重新整理。':'這裡已經有學習紀錄。只會補上缺少的書、音樂和資料，兩邊都有的保留這裡的。要合併單字和作答，請用「設定」的「還原與合併」。'))){said.textContent='沒有變動。';return;}
   said.textContent='正在放進來，請不要關掉…';
   const town=document.getElementById('townHost');town?.replaceChildren();await new Promise(ok=>setTimeout(ok,200)); // the island must not save over what comes in
   const o=await m.applyMove(r);sessionStorage.setItem('ecu_moved_in','放進 '+o.added+' 筆書、音樂和相片，'+o.saves+' 項紀錄。'+(o.had+o.kept?'原本就有的 '+(o.had+o.kept)+' 項沒有動。':''));location.reload();
  }catch(e){said.textContent='沒有放進來：'+e.message;}finally{put.disabled=false;}};
 const acts=el('div',null,'offline-acts');acts.append(make,put,pick);s.append(acts,said);return s;
}
let cards=null;
export async function draw(){
 if(!box?.open)return;const o=await overview(),space=await room(),sum=(f,k=p=>p.bytes)=>o.packs.filter(f).reduce((n,p)=>n+k(p),0);
 const got=sum(p=>p.info?.complete),want=o.packs.filter(p=>['none','part','old'].includes(p.state)),left=sum(p=>want.includes(p)),working=o.packs.some(p=>p.job),short=space&&want.length&&space.free<left;
 fresh(box.querySelector('.offline-top'),JSON.stringify([offline(),o.packs.length,o.note,got,left,working,!!short,says,space&&Math.round(space.free/2e8)]),()=>{
  const top=[el('p',offline()?'目前離線。已下載的內容可以照常使用。':'出門前先下載，沒有網路也能走小島、聊天、讀書和練題目。')];
  if(!supported())top.push(el('p','這個瀏覽器不能離線使用。請關掉私密瀏覽，或換成 Safari、Chrome。','offline-warn'));
  if(o.packs.length){
   top.push(el('p','已下載 '+mb(got)+(space?' · 瀏覽器估計還能放 '+mb(space.free):''),'offline-facts'));
   if(short)top.push(el('p','剩下的全部下載約要 '+mb(left)+'，空間可能不夠。可以只挑需要的包。','offline-warn'));
   const b=working?button('全部暫停',()=>{all=false;for(const id of drawn.keys())if(typeof id==='string')stop(id);}):button('一鍵下載全部（最多 '+mb(left)+'）',()=>get(want.map(p=>p.id)),true);
   b.dataset.offlineAll='';b.disabled=!working&&(offline()||!want.length);if(want.length||working)top.push(b);
  }else top.push(el('p',o.note||'正在讀取清單…','offline-facts'));
  if(says){const s=el('p',says,'offline-says');s.setAttribute('role','status');top.push(s);}
  return top;
 });
 const core=!!o.packs.find(p=>p.id==='core')?.info?.complete;
 for(const p of o.packs){
  const key=JSON.stringify([p.state,p.version,p.info?.got,core,offline(),!!p.job?.queued]);let r=list.querySelector('[data-pack="'+p.id+'"]');
  if(!r||drawn.get(p.id)!==key){const n=row(p,core);r?r.replaceWith(n):list.append(n);r=n;drawn.set(p.id,key);}
  else if(p.job)count(r,p.job);
 }
 const kind=installed()+''+!!prompt;if(cards!==kind){cards=kind;box.querySelector('.offline-install')?.replaceWith(installCard());}
}
export function open(){
 if(!box){
  box=el('dialog',null,'offline-center');box.setAttribute('aria-labelledby','offlineTitle');
  const head=el('header'),h=el('h2','離線下載');h.id='offlineTitle';head.append(h,button('關閉',()=>box.close()));
  list=el('ul',null,'offline-list');
  const not=el('section',null,'offline-card');not.append(el('h3','一定要有網路的'),el('p','YouTube、Apple Music、真實電臺、Podcast、最新新聞、電影院的影片，還有 Google 登入與雲端同步。連上網路後，有開啟同步的話會自動核對；兩邊進度不同時會問你要留哪一份，不會自己蓋掉。'));
  const keep=el('section',null,'offline-card');keep.append(el('h3','下載時請留意'),el('p','下載中請讓 ECU 開著、螢幕亮著，iPhone 鎖定後會暫停，回來按「繼續」就好。手機空間不足時，系統可能清掉下載的內容和進度，所以旅行前後都建議做一次備份。'));
  box.append(head,el('div',null,'offline-top'),el('section',null,'offline-install'),list,moveCard(),not,keep);
  box.addEventListener('click',e=>{if(e.target===box)box.close();});document.body.append(box);onChange(draw);
 }
 if(!box.open)box.showModal();draw();if(!offline())refreshIndex();
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-offline-open]')){window.ecuSetDrawer?.(false);open();}});
if(window.top===window){
 mark();const moved=sessionStorage.getItem('ecu_moved_in');if(moved){sessionStorage.removeItem('ecu_moved_in');notice('搬家完成：'+moved,true);}
 if(offline())notice('目前離線。進度會先存在這台裝置。');
 (async()=>{
  if(await inUse()){await register();if(offline())code=(await overview()).packs.find(p=>p.id==='core')?.info?.code||'';}
  // Let the page itself load first.
  setTimeout(check,4000);
 })().catch(e=>console.warn('ECU offline',e));
}
