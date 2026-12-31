// The private side of Threads Library: packs of made-up threads read in from a file, the person's own posts among them, and their photos, all kept only in this browser.
// All text goes in through textContent. Nothing here sends, shares or logs what a pack or a post says.
import {LIMITS,LOCAL,PROGRESS,decode,readFileText,parseJson,summary,compare,quizKey,searchThreads,NOTHING} from './thread-pack.js?v=20261231-steady3';
import {isZip,peek,readBundle,writeBundle,matchImages,MEDIA} from './thread-bundle.js?v=20261231-steady3';
import {loadAll,findPack,savePack,dropPack,filesOf,changeProgress,exportProgress,restoreProgress,collectAll,compareAll,restoreAll,dropReply,readNotices} from './thread-vault.js?v=20261231-steady3';
import {BACKUP,RESPONSE,MAX,weave,order,pickProfile,writeBackup,readBackup} from './thread-forum.js?v=20261231-steady3';
import {tally,total,short,counter} from './thread-hearts.js?v=20261231-steady3';
import {$,add,row,labelled,day,when,size,picture,forgetPictures,checkDecodes,download,fileName} from './thread-ui.js?v=20261231-steady3';
import {picturesAt,gallery,lightbox,photoEditor,drawLibrary,spot} from './thread-media.js?v=20261231-steady3';
import {forum as makeForum,avatar} from './thread-forum-ui.js?v=20261231-steady3';
import {stopSpeaking} from './speech.js?v=20261231-street1';
import {getAccent} from './human-audio.js?v=20261231-street1';

const PAGE=20,NEAR=4;
// Kept while the site is open, so a redraw of the page comes back to the same place with the unsent words still there.
const kept={open:null,find:{query:'',pack:'',category:'',level:'',state:''},drafts:new Map(),online:false,view:'threads',sort:'old',photos:null,answer:null};

const CSS=`[data-private-text] .kn-feed{margin-bottom:16px}[data-private-text] .kn-status{min-height:0}[data-private-text] .kn-status.is-past{visibility:hidden}[data-private-text] .kn-status:not(:empty){position:sticky;top:72px;z-index:6;background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:12px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.16)}.tp-shelf{border-top:1px solid var(--line);padding:12px 0}.tp-shelf strong,.tp-preview strong{overflow-wrap:anywhere}
.tp-tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tp-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:0 12px}.tp-errors{padding-left:20px;overflow-wrap:anywhere;color:var(--bad)}
.tp-card{text-align:left;display:block;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:600;font-size:17px;line-height:1.5;cursor:pointer;overflow-wrap:anywhere;min-height:44px}.tp-card:hover{text-decoration:underline}
.tp-snippet{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tp-text{white-space:pre-wrap;overflow-wrap:anywhere}.tp-thread h2{overflow-wrap:anywhere}.tp-thread>.tp-text{font-size:17px;line-height:1.75}
.tp-comment{border-left:2px solid var(--line-strong);padding:2px 0 2px 14px;margin:14px 0 0;min-width:0}.tp-comment .tp-comment{margin-left:4px}.tp-comment.is-deep{padding-left:0;border-left:0;margin-left:0!important;border-top:1px dashed var(--line-strong);padding-top:10px}
.tp-comment p{margin:4px 0 6px;font-size:16px;line-height:1.65}.tp-comment.is-target{border-left-color:var(--accent);background:var(--accent-soft)}.tp-comment .kn-row{margin:4px 0}
.tp-reply{border-left:3px solid var(--accent);background:var(--accent-soft);padding:10px 14px;margin:10px 0;border-radius:0 10px 10px 0}
.tp-word{border-top:1px solid var(--line);padding:10px 0}.tp-option{display:flex;gap:10px;align-items:flex-start;padding:9px 0;min-height:44px;overflow-wrap:anywhere}.tp-option input{flex:0 0 18px;width:18px;height:18px;margin:3px 0 0}
.tp-option.is-right{color:var(--ok);font-weight:600}.tp-option.is-wrong{color:var(--bad)}.tp-danger{border:1px solid var(--bad);border-radius:12px;padding:12px;margin-top:10px}
[data-private-text] .kn-row>.small.muted,.tp-tags .tag,.tp-comment small .tag{white-space:nowrap}
.tp-pick{position:relative;overflow:hidden;cursor:pointer;display:inline-flex;align-items:center}.tp-pick:focus-within{outline:2px solid var(--brand);outline-offset:2px}.tp-file{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer;font-size:0}
.tp-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:10px 0}.tp-photos.is-one{grid-template-columns:minmax(0,420px)}.tp-photos figure{margin:0;min-width:0}.tp-photos figcaption{font-size:14px;line-height:1.5;margin-top:4px;overflow-wrap:anywhere;display:flex;flex-wrap:wrap;gap:4px 6px}
.tp-photo{display:block;width:100%;padding:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface-alt);cursor:zoom-in;min-height:88px}.tp-photo img{display:block;width:100%;height:150px;object-fit:cover}.tp-photos.is-one .tp-photo img{height:auto;max-height:420px;object-fit:contain}
.tp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:8px 0}.tp-grid .tp-photo{cursor:pointer}.tp-grid .tp-photo img{height:96px}
.tp-edit,.tp-composer,.tp-form{border:1px dashed var(--line-strong);border-radius:12px;padding:10px 12px;margin:10px 0;min-width:0}.tp-composer{border-style:solid;background:var(--surface)}.tp-edit.is-drop,.tp-slot.is-drop,.kn-card.is-drop{outline:2px dashed var(--brand);outline-offset:2px}
.tp-slot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0}.tp-slot>span{flex:1 1 150px;overflow-wrap:anywhere}
.tp-mine{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px;border-top:1px solid var(--line);padding:12px 0}.tp-mine>img{width:110px;height:110px;object-fit:cover;border-radius:10px}
.tp-box{border:0;padding:12px;width:min(960px,100vw);max-width:100vw;max-height:100dvh;margin:auto;background:var(--surface);color:var(--ink);border-radius:14px;overflow:auto;box-sizing:border-box}.tp-box::backdrop{background:rgba(0,0,0,.75)}.tp-stage{touch-action:pan-y pinch-zoom;user-select:none}.tp-stage img{display:block;max-width:100%;max-height:66dvh;margin:8px auto;border-radius:8px;-webkit-user-drag:none}.tp-box .kn-row{align-items:center}
.tp-who{display:flex;gap:10px;align-items:flex-start;min-width:0}.tp-who .kn-avatar,.tp-form .kn-avatar{flex:0 0 40px;width:40px;height:40px;overflow:hidden}.kn-avatar img,.tp-face img{width:100%;height:100%;object-fit:cover;border-radius:inherit}.tp-face{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--accent-soft);overflow:hidden;vertical-align:middle;margin-right:6px;font-size:12px}
.tp-heart.is-on{color:var(--bad);border-color:var(--bad)}.tp-hot{margin-left:6px}.tp-sim{white-space:nowrap;font-weight:600}.tp-both{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.tp-comment.is-mine{border-left-color:var(--accent)}.tp-comment.is-new{background:var(--accent-soft)}.tp-form p,.tp-composer p{overflow-wrap:anywhere}.cs-wrong{color:var(--bad)}
@media(max-width:480px){.tp-mine{grid-template-columns:72px minmax(0,1fr)}.tp-mine>img{width:72px;height:72px}.tp-box{border-radius:0;padding:10px}.tp-comment{padding-left:10px}.tp-comment .tp-comment{margin-left:0}}`;

// ---- Reading aloud. Only voices that live on the device; one that sends the text away has to be asked for.
async function voices(){
 const synth=window.speechSynthesis;let all=synth.getVoices();
 if(!all.length){await new Promise(ok=>{synth.addEventListener('voiceschanged',ok,{once:true});setTimeout(ok,1000);});all=synth.getVoices();}
 return all.filter(v=>/^en/i.test(v.lang));
}
let reading=null;
function hush(){const r=reading;reading=null;r?.off();stopSpeaking();}
async function readAloud(text,b,{rate,say,ask}){
 const mine=reading?.button===b;hush();if(mine)return;
 if(!('speechSynthesis'in window)){say('這個瀏覽器不能朗讀。');return;}
 const was=b.textContent,me={button:b,off:()=>{b.textContent=was;}};reading=me;b.textContent='■ 停止';
 const all=await voices();if(reading!==me)return;
 const pool=kept.online?all:all.filter(v=>v.localService),want=getAccent()==='en-US'?'en-us':'en-gb',voice=pool.find(v=>v.lang.toLowerCase().replace('_','-')===want)||pool[0];
 if(!voice){hush();if(all.length)ask(()=>readAloud(text,b,{rate,say,ask}));else say('這台裝置沒有英文語音，不能朗讀。');return;}
 const parts=text.match(/[^.!?\n]+[.!?]*["”’)]*\s*|\n+/g)?.map(x=>x.trim()).filter(Boolean)||[text];
 const next=()=>{
  if(reading!==me)return;if(!b.isConnected){reading=null;return;}const part=parts.shift();if(!part){reading=null;me.off();return;}
  const u=new SpeechSynthesisUtterance(part);u.voice=voice;u.lang=voice.lang;u.rate=rate();u.onend=next;u.onerror=e=>{if(reading!==me)return;hush();if(!/cancel|interrupt/.test(e.error))say('朗讀沒有成功，請再按一次。');};me.now=u;speechSynthesis.speak(u);
 };
 next();
}

// The word bank follows the account, so only the word and its meaning go in, and a word that is already there keeps its own example.
function keepWord(store,word){
 const key=s=>String(s).trim().toLowerCase();if(store.getNovelWords().some(w=>key(w.word)===key(word.word)))return true;
 const r=store.addNovelWord({...word,categories:['小說單字']});if(!r.ok)throw Error(r.error||'儲存失敗');return false;
}

export const openActivity=()=>{kept.open=null;kept.view='activity';};
export function mountPrivateThreads(root,store,openStudio){
 if(!document.getElementById('threadPrivateStyle')){const s=$('style',CSS);s.id='threadPrivateStyle';document.head.append(s);}
 root.dataset.privateText=''; // js/select-lookup.js: look these words up on this site only
 const status=$('p','','small muted kn-status'),top=$('div'),main=$('div');status.setAttribute('role','status');root.replaceChildren(top,status,main);
 let data={packs:[],broken:[],progressOf:()=>NOTHING,mediaItems:[],mediaLinks:[],forumProfiles:[],personalThreads:[],personalComments:[],forumDrafts:[],importedReplies:[],notifications:[],interactionExports:[],likes:[],simulatedLikes:[]},turn=0;
 let fade=0;const say=(t,extra)=>{clearTimeout(fade);status.classList.remove('is-past');status.textContent=t;if(extra)status.append(' ',extra);if(t)fade=setTimeout(()=>status.classList.add('is-past'),8000);}; // stays in view while scrolling, then goes; its room stays, so nothing moves under a finger
 const btn=(text,fn,cls='')=>{const b=$('button',text,'btn '+cls);b.type='button';b.onclick=async()=>{try{await fn(b);}catch(e){say(e.list?.[0]||e.message||String(e));}};return b;};
 const alive=()=>root.isConnected,CSS_ID=id=>window.CSS.escape(id);
 const rate=()=>Number(store.getProgress().settings?.speechRate)||.92;
 const speaker=(text,name)=>{
  const b=btn('🔊 朗讀',()=>readAloud(text,b,{rate,say,ask:again=>{
   say('這台裝置只有線上語音，朗讀時會把文字送到瀏覽器的語音服務。');clearTimeout(fade);status.append(' ',btn('同意，這次開啟網站都用線上語音',()=>{kept.online=true;say('');return again();},'sm'));
  }}),'sm');b.setAttribute('aria-label','朗讀 '+name);return b;
 };

 async function refresh(){const mine=++turn,d=await loadAll();if(mine!==turn||!alive())return false;data=d;return true;}
 // Own threads read like packs of their own, one for each series; no pack file holds them.
 const own=()=>{const by=new Map();for(const t of [...data.personalThreads].sort((a,b)=>String(b.createdAt).localeCompare(a.createdAt))){if(!by.has(t.collection))by.set(t.collection,{packId:LOCAL,title:'我發起的討論串',collection:t.collection,language:'en',fictional:false,assets:[],files:{},threads:[]});by.get(t.collection).threads.push({id:t.id,title:t.title,category:t.category,level:t.level,author:t.author.displayName,handle:t.author.username,body:t.body,score:null,comments:[],mediaSlots:[],attachments:[],learning:null,deleted:!!t.deleted,row:t});}return [...by.values()];};
 const packs=()=>[...data.packs,...own()],commentsOf=(pack,t)=>weave(pack.packId,t.id,t.comments,data.personalComments,data.importedReplies);
 const find=o=>{for(const pack of packs())if(o&&pack.packId===o.packId){const thread=pack.threads.find(t=>t.id===o.threadId);if(thread)return {pack,thread};}return null;};
 const forum=makeForum({data:()=>data,packs,commentsOf,say,btn,reload:refresh,redraw:()=>show(),openAt:(packId,threadId,id)=>openAt(packId,threadId,id)});
 const show=async()=>{if(!await refresh())return;const o=find(kept.open);if(o)drawThread(o.pack,o.thread);else{kept.open=null;drawList();}};
 async function openAt(packId,threadId,commentId=null){
  await refresh();const o=find({packId,threadId});if(!o)throw Error('這一篇已經不在這台裝置了。');kept.answer=null;openThread(o.pack,o.thread,commentId);
 }

 // ---- Bringing a file in
 function importer(){
  const box=$('section',null,'card kn-card'),input=$('input',null,'field'),out=$('div');let pick=0;
  input.type='file';input.multiple=true;input.accept='.json,.zip,application/json,application/zip,image/jpeg,image/png,image/webp';out.setAttribute('aria-live','polite');out.className='tp-preview';
  const clear=()=>{pick++;out.replaceChildren();input.value='';};
  input.onchange=async()=>{
   const chosen=[...input.files],mine=++pick;if(!chosen.length)return;const photos=chosen.filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp)$/i.test(f.name)),main=chosen.filter(f=>!photos.includes(f)),f=main[0];out.replaceChildren($('p','正在檢查「'+(f||chosen[0]).name+'」…'));say('');
   try{
    if(main.length!==1)throw Error(main.length?'一次請只選一個內容包。':'請選 JSON 或 ZIP 內容包；圖片要和 JSON 一起選。');
    if(f.size>MAX.backup)throw Error('檔案有 '+size(f.size)+'，太大了。');
    const bytes=new Uint8Array(await f.arrayBuffer()),zip=isZip(bytes);let read;
    if(zip&&peek(bytes)===BACKUP){const b=await readBackup(bytes),c=await compareAll(b);await checkDecodes(b.blobs.map(x=>['備份裡的圖片',x]));if(mine===pick&&alive())previewBackup(b,c);return;}
    if(zip)read={kind:'pack',...readBundle(bytes)};
    else{
     if(f.size>LIMITS.bytes)throw Error('檔案有 '+(f.size/1048576).toFixed(1)+' MB，最多 10 MB。');const text=decode(bytes);
     if(text.includes(RESPONSE)&&parseJson(text)?.format===RESPONSE)throw Error('這是 AI 的回覆檔，請到上面的「我的活動」→「匯入 AI 的回覆」。');
     read=readFileText(text);
    }
    const old=read.kind==='pack'?await findPack(read.pack.packId).catch(()=>{throw Error('這台裝置已經有同編號的包，但它讀不出來。請先把它刪除再匯入。');}):null;
    if(read.kind==='pack'&&!read.images){
     const found=new Map();for(const p of photos){if(p.size>MEDIA.image)throw Error(p.name+'：'+size(p.size)+'，每張最多 10 MB。');found.set(p.name,new Uint8Array(await p.arrayBuffer()));}
     try{read.images=matchImages(read.pack,found,{have:compare(read.pack,old).state==='same'?Object.fromEntries(read.pack.assets.map(a=>[a.id,1])):old?.files});}catch(e){if(e.list?.some(x=>x.startsWith('少了')))e.list.push('這一包有圖片：請選 ZIP 檔，或把 JSON 和圖片一起選取。');throw e;}
    }
    if(read.images)await checkDecodes(read.images);
    if(mine!==pick||!alive())return;
    if(read.kind==='progress')previewProgress(read.progress);else previewPack(read.pack,read.source,old,read.images);
   }catch(e){
    if(mine!==pick||!alive())return;input.value='';
    out.replaceChildren($('p','這個檔案不能匯入，沒有存任何東西。','tp-refused'),add($('ul',null,'tp-errors'),...(e.list||[e.message]).map(x=>$('li',x))));
    if(e.total>e.list?.length)out.append($('p','還有 '+(e.total-e.list.length)+' 個問題沒有列出來。','small muted'));
   }
  };
  function previewPack(pack,source,old,images){
   const s=summary(pack),c=compare(pack,old),list=pairs=>pairs.map(([k,n])=>k+'（'+n+'）').join('、');
   out.replaceChildren($('h3','匯入前先看一下'),$('strong',pack.title),
    add($('ul'),$('li','系列：'+pack.collection),$('li',s.threads+' 篇討論串，'+s.comments+' 則留言'),s.pictures>0&&$('li',s.pictures+' 張圖片'),s.slots>0&&$('li',s.slots+' 個可以放照片的空位'),$('li','分類：'+list(s.categories)),$('li','難度：'+list(s.levels)),$('li',pack.fictional?'內容標記為虛構':'內容標記為非虛構'),$('li','第 '+pack.revision+' 版')));
   if(c.state==='same')add(out,$('p','這一包的第 '+pack.revision+' 版已經匯入過，所以略過，沒有重複加入。'+(source===data.packs.find(p=>p.packId===pack.packId)?.source?'':'如果你改過內容，請把檔案裡的 revision 加 1 再匯入。'),'tp-skipped'),btn('知道了',clear));
   else if(c.state==='older')add(out,$('p','這台裝置已經有比較新的第 '+c.from+' 版，所以不匯入這個舊版。','tp-skipped'),btn('知道了',clear));
   else{
    if(c.state==='newer')out.append($('p','會從第 '+c.from+' 版更新：新增 '+c.added+' 篇、保留 '+c.kept+' 篇、拿掉 '+c.gone+' 篇。留下來的討論串，已讀、收藏、筆記、回覆和你加的照片都會保留。'));
    const ok=btn(c.state==='newer'?'確認更新':'確認匯入',async()=>{
     ok.disabled=true;try{await savePack(pack,source,old?.revision||0,images);}catch(e){ok.disabled=false;throw e;}
     navigator.storage?.persist?.().catch(()=>{});clear();kept.find={query:'',pack:'',category:'',level:'',state:''};await show();say((c.state==='newer'?'已更新「':'已匯入「')+pack.title+'」：'+s.threads+' 篇討論串，'+s.comments+' 則留言。');
    },'primary');
    out.append(row(ok,btn('取消',()=>{clear();say('已取消，沒有存任何東西。');})));
   }
  }
  function previewProgress(p){
   const n=p.threads.reduce((x,t)=>x+t.replies.length,0),known=data.packs.find(x=>x.packId===p.packId);
   out.replaceChildren($('h3','這是個人進度備份'),$('p',known?'屬於「'+known.title+'」：'+p.threads.length+' 篇的紀錄，'+n+' 則回覆練習。只會補上沒有的，不會蓋掉現在的筆記。':'它屬於「'+p.packId+'」，但這台裝置還沒有那一包。請先匯入那一包的原檔。'));
   if(!known){out.append(btn('知道了',clear));return;}
   out.append(row(btn('確認還原',async()=>{const r=await restoreProgress(p);clear();await show();say('已還原 '+r.threads+' 篇的紀錄。'+(r.notes?'有 '+r.notes+' 篇的筆記兩邊不同，保留這台裝置上的。':''));},'primary'),btn('取消',()=>{clear();say('已取消，沒有變動。');})));
  }
  function previewBackup(b,c){
   const how=$('select',null,'field');for(const [v,l] of [['keep','保留這台裝置上的'],['file','改用備份裡的']]){const o=$('option',l);o.value=v;how.append(o);}
   out.replaceChildren($('h3','這是完整備份'),add($('ul'),$('li',b.data.packs.length+' 個內容包'+(c.packs?'，'+c.packs+' 個會加入或更新':'，這台裝置都有了')),$('li','我的討論串 '+b.data.personalThreads.length+' 篇、留言 '+b.data.personalComments.length+' 則、愛心 '+b.data.likes.length+' 個、身分 '+b.data.forumProfiles.length+' 個、草稿 '+b.data.forumDrafts.length+' 份'),$('li','照片 '+b.data.mediaItems.length+' 張、AI 回覆 '+b.data.importedReplies.length+' 則'),$('li','新增 '+c.added+' 筆，'+c.same+' 筆一樣會略過'),c.oldPacks>0&&$('li',c.oldPacks+' 個內容包比這台裝置的舊，不會蓋過去')),$('p','已讀、筆記和作答只會補上沒有的，不會蓋掉現在的筆記。','small muted'));
   if(c.differ)out.append($('p','有 '+c.differ+' 筆兩邊都有，但內容不同。'),labelled('內容不同的時候',how));
   const ok=btn('確認還原',async()=>{ok.disabled=true;try{await restoreAll(b,how.value==='file');}catch(e){ok.disabled=false;throw e;}navigator.storage?.persist?.().catch(()=>{});clear();await show();say('已還原備份。');},'primary');out.append(row(ok,btn('取消',()=>{clear();say('已取消，沒有變動。');})));
  }
  const guide=row($('span','還沒有內容包？','small muted'),btn('用 Content Studio 做一份',openStudio,'sm'));
  return add(box,$('h2','私人串文'),$('p','只存在這個瀏覽器，不會同步到帳號，也不會出現在公開區。清除網站資料就會不見，請記得匯出備份；和別人共用瀏覽器時，對方也看得到。','small muted'),labelled('匯入內容包（JSON 或 ZIP）或備份',input),out,guide);
 }

 // ---- Packs on this device
 function shelf(){
  const box=$('details',null,'card kn-card');box.append($('summary','我的內容包（'+(data.packs.length+data.broken.length)+'）· 備份與刪除'));
  box.append(add($('div',null,'tp-shelf'),$('strong','完整備份'),$('p','一個 ZIP 帶走全部：內容包、你的身分、貼文、草稿、AI 回覆、照片、筆記和作答。檔案沒有加密，請自己收好。','small muted'),row(btn('匯出完整備份（ZIP）',async()=>{
   const {data:d,blobs}=await collectAll(),bad=new Set(data.broken.map(p=>p.packId));d.packs=d.packs.filter(p=>!bad.has(p.packId));const zip=writeBackup({data:d,blobs});if(zip.length>MAX.backup)throw Error('備份有 '+size(zip.length)+'，超過 300 MB，還原時會讀不進來。請先刪掉一些照片。');download(zip,'ECU-private-forum-backup-'+day()+'.zip','application/zip');say('已匯出完整備份（'+size(zip.length)+'）。'+(bad.size?'有 '+bad.size+' 個讀不出來的內容包沒有放進去。':''));
  },'sm primary'))));
  const original=async(id,end)=>{const {source,images}=await filesOf(id),pack=data.packs.find(p=>p.packId===id);if(pack?.assets.length)download(writeBundle(source,Object.fromEntries(pack.assets.map(a=>[a.path,images[a.id]]))),fileName(id,end+'.zip'),'application/zip');else download(source,fileName(id,end+'.json'));};
  for(const p of data.packs){
   const s=summary(p),item=$('div',null,'tp-shelf'),ask=$('div');
   const remove=btn('刪除',()=>{
    if(ask.childElementCount){ask.replaceChildren();return;}
    ask.replaceChildren(add($('div',null,'tp-danger'),$('p','要刪除「'+p.title+'」嗎？裡面的 '+s.threads+' 篇討論串，還有你在裡面的留言、筆記、回覆和作答都會一起刪掉，不能復原。想留著請先匯出完整備份。照片庫裡的照片不會刪。'),row(btn('只刪內容包，留下我寫的',async()=>{await dropPack(p.packId,false);if(kept.find.pack===p.packId)kept.find.pack='';await show();say('已刪除「'+p.title+'」，你寫的留在「我的活動」。重新匯入同一包就會接回來。');}),btn('確定刪除',async()=>{await dropPack(p.packId);for(const k of kept.drafts.keys())if(JSON.parse(k)[0]===p.packId)kept.drafts.delete(k);if(kept.find.pack===p.packId)kept.find.pack='';await show();say('已刪除「'+p.title+'」。');},'danger'),btn('取消',()=>ask.replaceChildren()))));
   },'sm');
   add(item,$('strong',p.title),$('p',p.collection+' · 第 '+p.revision+' 版 · '+s.threads+' 篇 · '+s.comments+' 則留言'+(p.fictional?' · 虛構':''),'small muted'),
    row(btn('匯出原包',async()=>{await original(p.packId,'-r'+p.revision);say('已匯出「'+p.title+'」的原檔。');},'sm'),btn('匯出我的進度',async()=>{const g=await exportProgress(p.packId);download(JSON.stringify(g,null,1),fileName(p.packId,'-progress-'+day()+'.json'));say('已匯出 '+g.threads.length+' 篇的個人進度。');},'sm'),remove),ask);box.append(item);
  }
  for(const p of data.broken)box.append(add($('div',null,'tp-shelf'),$('strong',p.packId),$('p','這一包讀不出來了，可以匯出原檔看看，或刪除後重新匯入。','small'),row(btn('匯出原包',()=>original(p.packId,'-unreadable'),'sm'),btn('刪除',async()=>{if(!confirm('要刪除這一包和它的個人進度嗎？不能復原。'))return;await dropPack(p.packId);await show();},'sm'))));
  return box;
 }

 // ---- The list
 function drawList(){
  hush();forgetPictures();const fresh=data.notifications.filter(n=>!n.read).length,tabs=$('div',null,'kn-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','私人論壇');tabs.style.marginBottom='12px';
  for(const [view,text] of [['threads','討論串'],['activity','我的活動'+(fresh?'（'+fresh+'）':'')],['photos','照片庫']]){const b=btn(text,()=>{kept.view=view;drawList();},kept.view===view?'primary':'');b.dataset.privateView=view;b.setAttribute('aria-pressed',String(kept.view===view));tabs.append(b);}
  if(kept.view==='activity'){top.replaceChildren(tabs);main.replaceChildren(...forum.activity());return;}
  if(kept.view==='photos'){top.replaceChildren(tabs);main.replaceChildren(drawLibrary({data,redraw:show,say,btn}));return;}
  const some=data.packs.length||data.broken.length||data.personalThreads.length||data.forumProfiles.length||data.mediaItems.length;
  top.replaceChildren(tabs,importer(),...(some?[shelf()]:[]));
  const start=$('div'),write=btn('✏️ 發起討論串',()=>{const f=kept.find,from=packs().find(p=>p.packId===f.pack)||packs()[0];start.replaceChildren(forum.composer({kind:'thread',packId:LOCAL,threadId:null,collection:from?.collection||'我的論壇',category:f.category},{done:async t=>openAt(LOCAL,t.id),cancel:()=>start.replaceChildren()}));});
  const shelves=packs();
  if(!shelves.length){main.replaceChildren(add($('section',null,'card kn-card'),$('h2','這裡還沒有內容'),$('p','選一個 JSON 或 ZIP 內容包，確認內容後按「確認匯入」，討論串就會出現在這裡。也可以自己發起一篇。'),row(write),start));return;}
  const all=shelves.flatMap(pack=>pack.threads.map(thread=>({pack,thread:{...thread,comments:commentsOf(pack,thread)},progress:data.progressOf(pack.packId,thread.id)}))),f=kept.find;
  const box=$('section',null,'card kn-card kn-feed'),query=$('input',null,'field'),filters=$('div',null,'tp-filters'),count=$('p','','small muted'),list=$('div'),more=btn('再看 '+PAGE+' 篇',()=>grow());let rows=[],shown=0;
  query.type='search';query.value=f.query;query.placeholder='標題、內文、留言或帳號';let timer;query.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{f.query=query.value;fill();},200);};
  const choice=(name,key,options)=>{const s=$('select',null,'field');for(const [v,l] of [['','全部'],...options]){const o=$('option',l);o.value=v;s.append(o);}s.value=f[key];if(s.selectedIndex<0){s.value='';f[key]='';}s.onchange=()=>{f[key]=s.value;fill();};filters.append(labelled(name,s));};
  const values=k=>[...new Set(all.map(x=>x.thread[k]))].sort().map(v=>[v,v]);
  const names=new Map(shelves.map(p=>[p.packId,p.title]));if(names.size>1)choice('內容包','pack',[...names]);
  choice('分類','category',values('category'));choice('難度','level',values('level'));choice('狀態','state',[['unread','未讀'],['read','已讀'],['favorite','收藏']]);
  function grow(){
   for(const {pack,thread:t,progress:g} of rows.slice(shown,shown+PAGE)){
    const post=$('article',null,'kn-post'),body=$('div'),photos=picturesAt(data,pack,spot(pack.packId,t.id),t.attachments).length+t.comments.reduce((n,c)=>n+picturesAt(data,pack,spot(pack.packId,t.id,c.id),c.attachments).length,0),open=$('button',t.title,'tp-card');open.type='button';open.lang=pack.language;open.onclick=()=>openThread(pack,t);
    const snippet=$('p',t.deleted?'（這篇已刪除）':t.body,'tp-snippet');snippet.lang=pack.language;
    add(body,$('small',t.author+' · '+pack.collection),open,snippet,add($('div',null,'tp-tags'),$('span',t.level,'tag'),$('span',t.category,'tag neutral'),$('span',t.comments.length+' 則留言','tag neutral'),photos>0&&$('span','📷 '+photos,'tag neutral'),t.row&&$('span','我發起的','tag'),g.read&&$('span','已讀','tag ok'),g.favorite&&$('span','★ 收藏','tag warn'),g.replies.length>0&&$('span','我回了 '+g.replies.length+' 則','tag warn')));
    list.append(add(post,t.row?avatar(data,t.row.author):$('div',[...t.author][0].toUpperCase(),'kn-avatar'),body));
   }
   shown=Math.min(rows.length,shown+PAGE);more.hidden=shown>=rows.length;
  }
  function fill(){rows=searchThreads(all,f);shown=0;list.replaceChildren();count.textContent=rows.length===all.length?'共 '+all.length+' 篇':'找到 '+rows.length+' 篇，全部 '+all.length+' 篇';if(!rows.length)list.append($('p','沒有符合的討論串，換個條件試試。'));grow();}
  main.replaceChildren(add(box,$('h2','討論串'),row(write),start,labelled('搜尋私人串文',query),filters,count,list,row(more)));fill();
 }
 async function openThread(pack,thread,commentId=null){
  kept.open={packId:pack.packId,threadId:thread.id};kept.answer=null;kept.photos=null;drawThread(pack,pack.threads.find(t=>t.id===thread.id)||thread);
  const spotted=commentId&&main.querySelector('[data-comment="'+CSS_ID(commentId)+'"]');if(spotted){spotted.classList.add('is-new');spotted.scrollIntoView({block:'center'});}else root.scrollIntoView({block:'start'});
  try{if(!data.progressOf(pack.packId,thread.id).read){const g=await changeProgress(pack.packId,thread.id,()=>({read:true}));main.querySelector('.tp-thread')?.dispatchEvent(new CustomEvent('tp-progress',{detail:g}));}}catch(e){say(e.message);}
  const heard=data.notifications.filter(n=>!n.read&&n.packId===pack.packId&&n.threadId===thread.id).map(n=>n.id);if(heard.length)readNotices(heard).catch(()=>{});
 }

 // ---- One thread
 function drawThread(pack,t){
  hush();top.replaceChildren();
  let g=data.progressOf(pack.packId,t.id);const key=JSON.stringify([pack.packId,t.id]),draft=kept.drafts.get(key)||{text:'',note:null};
  const keep=()=>{draft.text||draft.note!==null?kept.drafts.set(key,draft):kept.drafts.delete(key);};
  const save=async change=>{g=await changeProgress(pack.packId,t.id,change);marks();};
  const en=(tag,text,cls)=>{const e=$(tag,text,cls);e.lang=pack.language;return e;};
  const back=()=>btn('← 回私人串文列表',async()=>{kept.open=null;kept.view='threads';await show();root.scrollIntoView({block:'start'});},'sm');
  const listed=commentsOf(pack,t),by=new Map(listed.map(c=>[c.id,c])),kids=new Map(),answers=counter(listed),hearts=tally(data.likes,data.simulatedLikes),heartsOf=c=>hearts(spot(pack.packId,t.id,c?.id||null)),most=Math.max(...listed.filter(c=>!c.deleted).map(c=>total(heartsOf(c))),0);
  const who=()=>pickProfile(data.forumProfiles,pack.collection),simulated=(h,n)=>[h.simulated>0&&add($('span',' ♡ '+short(h.simulated)+' ','tp-sim'),$('span','模擬','tag warn')),n>0&&$('span',' · '+n+' 則回覆')];
  for(const c of order(listed,kept.sort,{hearts:c=>total(heartsOf(c)),replies:c=>answers(c.id)})){if(!kids.has(c.parentId))kids.set(c.parentId,[]);kids.get(c.parentId).push(c);}
  // Pictures: every one of the thread opens in the same box, in reading order.
  const seen=[],described={get:k=>g.photos.find(x=>x.key===k)||{text:'',words:''},set:(k,v)=>save(o=>({photos:[...o.photos.filter(x=>x.key!==k),...(v.text.trim()||v.words.trim()?[{key:k,...v}]:[])]}))};
  const editing=kept.photos===key;
  const pictures=(target,attachments,slots=[])=>{const list=picturesAt(data,pack,target,attachments),from=seen.length;seen.push(...list);return [gallery(list,{lang:pack.language,open:i=>lightbox(seen,from+i,{lang:pack.language,practice:described})}),editing&&photoEditor({data,pack,target,slots,list,redraw:show,say,btn})];};
  // One reply box at a time; what is typed there is kept as a draft.
  let answering=null;
  const answer=(slot,start)=>{answering?.replaceChildren();if(answering===slot){answering=null;return;}answering=slot;slot.replaceChildren(forum.composer(start,{done:async r=>{answering=null;await openAt(pack.packId,t.id,r.id===t.id?null:r.id);},cancel:()=>{slot.replaceChildren();answering=null;}}));slot.querySelector('textarea')?.focus({preventScroll:true});slot.scrollIntoView({block:'nearest'});};
  const target=c=>({kind:'comment',collection:pack.collection,packId:pack.packId,threadId:t.id,parentId:c?.id||null});

  const post=$('section',null,'card kn-card kn-feed tp-thread'),read=btn('',()=>save(o=>({read:!o.read})),'sm'),fav=btn('',()=>save(o=>({favorite:!o.favorite})),'sm');
  const marks=()=>{read.textContent=g.read?'✓ 已讀，改成未讀':'標成已讀';fav.textContent=g.favorite?'★ 已收藏':'☆ 收藏';fav.setAttribute('aria-pressed',String(g.favorite));};marks();
  post.addEventListener('tp-progress',e=>{g=e.detail;marks();});
  add(post,row(back()),en('h2',t.title),add($('small',null,'muted'),t.row&&avatar(data,t.row.author,'tp-face'),$('span',t.author+(t.handle?'（@'+t.handle+'）':'')+' · '+pack.collection+(t.score===null?'':' · ▲ '+t.score)+(t.row?' · '+when(t.row.createdAt)+(t.row.updatedAt>t.row.createdAt?'（改過）':''):'')),...(t.deleted?[]:simulated(heartsOf(null),answers(null)))),add($('div',null,'tp-tags'),$('span',t.level,'tag'),$('span',t.category,'tag neutral'),pack.fictional&&$('span','虛構內容','tag warn'),t.row&&$('span','我發起的','tag')),t.deleted?$('p','這篇已刪除，下面的回覆還留著。','muted'):en('p',t.body,'tp-text'),t.row?.author.signature&&!t.deleted&&$('p','— '+t.row.author.signature,'small muted'),...pictures(spot(pack.packId,t.id),t.attachments,t.mediaSlots));
  const answerPost=$('div'),lovePost=$('div'),lostPhotos=data.mediaLinks.filter(l=>l.packId===pack.packId&&l.threadId===t.id&&l.commentId&&!by.has(l.commentId));
  add(post,row(!t.deleted&&forum.heart(spot(pack.packId,t.id),who,lovePost,'主文'),!t.deleted&&speaker(t.body,'主文'),!t.deleted&&btn('💬 回覆主文',()=>answer(answerPost,target(null)),'sm'),fav,read,btn(editing?'✓ 照片編輯完成':'📷 加照片',()=>{kept.photos=editing?null:key;drawThread(pack,t);},'sm'),t.row&&!t.deleted&&btn('修改',()=>answer(answerPost,{kind:'thread',packId:LOCAL,threadId:null,collection:t.row.collection,editing:t.id,post:t.row}),'sm'),t.row&&!t.deleted&&btn('刪除',async()=>{await forum.remove('thread',t.id);},'sm')),t.row?.originalBody&&add($('details'),$('summary','看修正前的原文'),en('p',t.row.originalBody,'tp-text')),lovePost,answerPost);
  if(editing)post.append($('p','每一則留言下面也可以加照片。做完按「照片編輯完成」。','small muted'));
  if(lostPhotos.length)post.append(add($('details'),$('summary','有 '+lostPhotos.length+' 張照片原本的留言不在了'),gallery(lostPhotos.flatMap(l=>{const m=data.mediaItems.find(x=>x.id===l.mediaId);return m?[{sha:m.sha,alt:l.alt||m.alt,caption:l.caption,mine:true}]:[];}),{lang:pack.language,open:()=>{kept.open=null;kept.view='photos';drawList();}})));

  // Comments: a tree, each branch can be folded. Deep branches stop moving to the right.
  const talk=$('section',null,'card kn-card kn-feed'),folds=[];
  const below=id=>{let n=0;const stack=[...(kids.get(id)||[])];while(stack.length){n++;stack.push(...(kids.get(stack.pop().id)||[]));}return n;};
  function comment(c,depth){
   const box=$('article',null,'tp-comment'+(depth>NEAR?' is-deep':'')+(c.who==='me'?' is-mine':'')),under=$('div'),slot=$('div'),love=$('div'),n=below(c.id),h=heartsOf(c),me=c.who==='me';box.dataset.comment=c.id;
   add(box,add($('small',null,'muted'),me&&avatar(data,c.row.author,'tp-face'),$('span',c.author+(c.parentId&&depth>NEAR?' 回覆 '+by.get(c.parentId).author:'')+(c.score===null?'':' · ▲ '+c.score)+(c.at?' · '+when(c.at):'')+(me&&c.row.updatedAt>c.row.createdAt&&!c.deleted?'（改過）':'')+' '),me&&$('span','我','tag'),c.who==='ai'&&$('span','AI 模擬','tag warn'),...(c.deleted?[]:simulated(h,answers(c.id))),kept.sort==='hot'&&!c.deleted&&most>=10&&total(h)===most&&$('span','🔥 熱門','tag tp-hot')),
    c.lost&&$('p','原本回覆的那一則不在了。','small cs-wrong'),c.deleted?$('p','（已刪除）','muted'):en('p',c.body,'tp-text'),me&&c.row.author.signature&&!c.deleted&&$('p','— '+c.row.author.signature,'small muted'),...(c.deleted?[]:pictures(spot(pack.packId,t.id,c.id),c.attachments)));
   const actions=c.deleted?row():row(forum.heart(spot(pack.packId,t.id,c.id),who,love,c.author+' 的留言'),speaker(c.body,c.author+' 的留言'),btn('回覆',()=>answer(slot,target(c)),'sm'),me&&btn('修改',()=>answer(slot,{...target(null),parentId:c.row.parentId,editing:c.id,post:c.row}),'sm'),me&&btn('刪除',()=>forum.remove('comment',c.id),'sm'),c.who==='ai'&&btn('刪除',async()=>{await dropReply(c.id);await show();say('已刪除這則 AI 回覆。');},'sm'));
   if(me&&c.row.originalBody&&!c.deleted)actions.append(add($('details'),$('summary','看修正前的原文'),en('p',c.row.originalBody,'tp-text')));
   if(n){const fold=btn('',()=>set(under.hidden),'sm'),set=open=>{under.hidden=!open;fold.textContent=open?'收合 '+(answers(c.id)||n)+' 則回覆':'展開 '+(answers(c.id)||n)+' 則回覆';fold.setAttribute('aria-expanded',String(open));};set(true);folds.push(set);actions.append(fold);}
   add(box,actions,love,slot,under);for(const k of kids.get(c.id)||[])under.append(comment(k,depth+1));return box;
  }
  talk.append($('h2','留言（'+listed.length+'）'),...[forum.chooser(pack.collection,()=>drawThread(pack,t))].filter(Boolean));if(listed.length>1){const by=$('select',null,'field');for(const [v,l] of [['old','原本的順序'],['hot','熱門（愛心最多）'],['new','最新'],['score','▲ 分數高的在前']]){const o=$('option',l);o.value=v;by.append(o);}by.value=kept.sort;by.onchange=()=>{kept.sort=by.value;drawThread(pack,t);};talk.append(labelled('排序',by));}
  const tree=(kids.get(null)||[]).map(c=>comment(c,1));
  if(folds.length)talk.append(row(btn('全部展開',()=>folds.forEach(f=>f(true)),'sm'),btn('全部收合',()=>folds.forEach(f=>f(false)),'sm')));
  talk.append(...(tree.length?tree:[$('p','這篇沒有留言。','muted')]));

  // Own replies: apart from the made-up comments, and only on this device.
  const practice=$('section',null,'card kn-card kn-feed'),area=$('textarea',null,'field'),mine=$('div');area.rows=4;area.lang='en';area.maxLength=5000;area.value=draft.text;area.placeholder='用英文寫下你的想法';area.oninput=()=>{draft.text=area.value;keep();};
  function replies(){
   mine.replaceChildren(...(g.replies.length?[$('h3','我的練習（'+g.replies.length+'）')]:[]),...g.replies.map(r=>{
    const box=$('article',null,'tp-reply'),c=by.get(r.parentId);
    add(box,$('small','我 · '+(c?'回覆 '+c.author:r.parentId?'原本那則留言已經不在了':'回覆主文')+(r.at?' · '+new Date(r.at).toLocaleDateString('zh-TW'):''),'muted'),en('p',r.text,'tp-text'),row(btn('修改',()=>{
     const edit=$('textarea',null,'field');edit.rows=4;edit.lang='en';edit.maxLength=5000;edit.value=r.text;edit.setAttribute('aria-label','修改我的練習');box.replaceChildren(edit,row(btn('儲存修改',async()=>{const v=edit.value.trim();if(!v)throw Error('回覆不能是空的。');await save(o=>({replies:o.replies.map(x=>x.id===r.id?{...x,text:v}:x)}));replies();say('已儲存修改。');},'sm primary'),btn('取消',replies,'sm')));edit.focus();
    },'sm'),btn('刪除',async()=>{if(!confirm('要刪除這則回覆練習嗎？'))return;await save(o=>({replies:o.replies.filter(x=>x.id!==r.id)}));replies();},'sm')));return box;
   }));
  }
  add(practice,$('h2','英文回覆練習'),t.learning?.discussionPrompt?.trim()&&en('p',t.learning.discussionPrompt,'tp-text'),$('p','練習只留在這一格，不會出現在上面的討論裡；想加入討論請按「回覆」。','small muted'),labelled('我的練習（只存在這台裝置，不會真的送出）',area),row(btn('儲存練習',async()=>{
   const text=area.value.trim();if(!text)throw Error('請先寫一點內容。');await save(o=>({replies:[...o.replies,{id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),parentId:null,text,at:new Date().toISOString()}]}));area.value=draft.text='';keep();replies();say('已儲存你的練習。');
  },'primary')),mine);replies();

  // Learning: English first; Chinese, synonyms and answers only when asked for.
  const study=[];
  const words=t.learning?.vocabulary||[];
  if(words.length){
   const box=$('section',null,'card kn-card kn-feed'),sets=[],all=btn('全部顯示中文',()=>{const open=sets.some(s=>!s.open());sets.forEach(s=>s.set(open));},'sm');
   add(box,$('h2','單字（'+words.length+'）'),$('p','「加入單字庫」只會存單字和中文意思，不會存劇情；登入帳號時，單字庫會跟著同步。','small muted'),row(all));
   for(const w of words){
    const item=$('div',null,'tp-word'),help=$('div'),b=btn('',()=>set(help.hidden),'sm');add(help,$('p',w.meaningZh,'tp-text'),w.synonym.trim()&&en('p','= '+w.synonym,'tp-text muted'));
    const set=open=>{help.hidden=!open;b.textContent=open?'隱藏中文':'看中文和同義詞';b.setAttribute('aria-expanded',String(open));all.textContent=sets.every(s=>s.open())?'全部隱藏中文':'全部顯示中文';};sets.push({set,open:()=>!help.hidden});set(false);
    box.append(add(item,en('strong',w.term),help,row(b,speaker(w.term,w.term),btn('加入單字庫',x=>{const had=keepWord(store,{word:w.term,zh:w.meaningZh});x.disabled=true;x.textContent=had?'單字庫已經有了':'已加入';say(had?'「'+w.term+'」本來就在單字庫裡，沒有改動。':'已把「'+w.term+'」加入單字庫。');},'sm'))));
   }
   study.push(box);
  }
  const quiz=t.learning?.quiz||[];
  if(quiz.length){
   const box=add($('section',null,'card kn-card kn-feed'),$('h2','閱讀測驗（'+quiz.length+'）'));
   quiz.forEach((q,n)=>{const item=$('div',null,'tp-word'),k=quizKey(q);
    const draw=()=>{
     const old=g.quiz.find(x=>x.key===k),done=old&&old.picked<q.options.length;let picked=done?old.picked:-1;
     const field=$('fieldset');field.style.cssText='border:0;padding:0;margin:0;min-width:0';field.append(add($('legend'),en('strong',(n+1)+'. '+q.question)));
     q.options.forEach((o,i)=>{const l=$('label',null,'tp-option'+(done?i===q.answerIndex?' is-right':i===picked?' is-wrong':'':'')),r=$('input');r.type='radio';r.name='tp-quiz-'+n;r.checked=i===picked;r.disabled=!!done;r.onchange=()=>{picked=i;};field.append(add(l,r,en('span',o),done&&i===q.answerIndex&&$('span','✓ 正確答案')));});
     item.replaceChildren(field);
     if(!done){item.append(row(btn('對答案',async()=>{if(picked<0)throw Error('請先選一個答案。');await save(o=>({quiz:[...o.quiz.filter(x=>x.key!==k),{key:k,picked}]}));say('');draw();},'primary')));return;}
     const why=$('p',q.explanationZh,'tp-text');why.hidden=true;const see=btn('看中文解釋',()=>{why.hidden=!why.hidden;see.textContent=why.hidden?'看中文解釋':'隱藏中文解釋';},'sm');
     add(item,add($('p'),$('strong',picked===q.answerIndex?'答對了。':'這題答錯了。')),why,row(q.explanationZh.trim()&&see,btn('再做一次',async()=>{await save(o=>({quiz:o.quiz.filter(x=>x.key!==k)}));draw();},'sm')));
    };draw();box.append(item);});
   study.push(box);
  }

  const notes=$('section',null,'card kn-card kn-feed'),pad=$('textarea',null,'field');pad.rows=3;pad.maxLength=20000;pad.value=draft.note??g.note;pad.oninput=()=>{draft.note=pad.value;keep();};
  add(notes,$('h2','我的筆記'),labelled('只存在這台裝置',pad),row(btn('儲存筆記',async()=>{await save(()=>({note:pad.value}));draft.note=null;keep();say('已儲存筆記。');},'primary'),back()));
  main.replaceChildren(post,talk,...study,practice,notes);
 }
 // Leaving the page gives the picture addresses back.
 forgetPictures();const left=()=>{if(alive())return;removeEventListener('hashchange',left);forgetPictures();hush();};addEventListener('hashchange',left);
 show().catch(e=>{if(alive())main.replaceChildren(add($('section',null,'card kn-card'),$('h2','現在打不開私人串文'),$('p','這個瀏覽器不讓網站存資料，或資料正被其他分頁使用。'+(e.message||''))));});
}
