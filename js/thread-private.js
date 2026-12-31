// The private side of Threads Library: packs of made-up threads read in from a JSON file and kept only in this browser.
// All text goes in through textContent. Nothing here sends, shares or logs what a pack says.
import {LIMITS,decode,readFileText,summary,compare,quizKey,searchThreads,NOTHING} from './thread-pack.js?v=20261231-private1';
import {loadAll,findPack,savePack,dropPack,sourceOf,changeProgress,exportProgress,restoreProgress} from './thread-vault.js?v=20261231-private1';
import {stopSpeaking} from './speech.js?v=20261231-supper3';
import {getAccent} from './human-audio.js?v=20261231-supper3';

const $=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const add=(p,...n)=>{p.append(...n.filter(Boolean));return p;};
const row=(...n)=>add($('div',null,'kn-row'),...n);
const labelled=(text,el)=>add($('label',null,'kn-label'),$('span',text),el);
const day=()=>new Date().toLocaleDateString('sv');
const PAGE=20,NEAR=4;
// Kept while the site is open, so a redraw of the page comes back to the same place with the unsent words still there.
const kept={open:null,find:{query:'',pack:'',category:'',level:'',state:''},drafts:new Map(),online:false};

const CSS=`[data-private-text] .kn-feed{margin-bottom:16px}[data-private-text] .kn-status{min-height:0}[data-private-text] .kn-status:not(:empty){position:sticky;top:72px;z-index:6;background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:12px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.16)}.tp-shelf{border-top:1px solid var(--line);padding:12px 0}.tp-shelf strong,.tp-preview strong{overflow-wrap:anywhere}
.tp-tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tp-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:0 12px}.tp-errors{padding-left:20px;overflow-wrap:anywhere;color:var(--bad)}
.tp-card{text-align:left;display:block;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:600;font-size:17px;line-height:1.5;cursor:pointer;overflow-wrap:anywhere;min-height:44px}.tp-card:hover{text-decoration:underline}
.tp-snippet{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tp-text{white-space:pre-wrap;overflow-wrap:anywhere}.tp-thread h2{overflow-wrap:anywhere}.tp-thread>.tp-text{font-size:17px;line-height:1.75}
.tp-comment{border-left:2px solid var(--line-strong);padding:2px 0 2px 14px;margin:14px 0 0;min-width:0}.tp-comment .tp-comment{margin-left:4px}.tp-comment.is-deep{padding-left:0;border-left:0;margin-left:0!important;border-top:1px dashed var(--line-strong);padding-top:10px}
.tp-comment p{margin:4px 0 6px;font-size:16px;line-height:1.65}.tp-comment.is-target{border-left-color:var(--accent);background:var(--accent-soft)}.tp-comment .kn-row{margin:4px 0}
.tp-reply{border-left:3px solid var(--accent);background:var(--accent-soft);padding:10px 14px;margin:10px 0;border-radius:0 10px 10px 0}
.tp-word{border-top:1px solid var(--line);padding:10px 0}.tp-option{display:flex;gap:10px;align-items:flex-start;padding:9px 0;min-height:44px;overflow-wrap:anywhere}.tp-option input{flex:0 0 18px;width:18px;height:18px;margin:3px 0 0}
.tp-option.is-right{color:var(--ok);font-weight:600}.tp-option.is-wrong{color:var(--bad)}.tp-danger{border:1px solid var(--bad);border-radius:12px;padding:12px;margin-top:10px}
@media(max-width:480px){.tp-comment{padding-left:10px}.tp-comment .tp-comment{margin-left:0}}`;

function download(text,name){const u=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=$('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
const fileName=(id,end)=>(id.replace(/[^\p{L}\p{N}._-]+/gu,'-').slice(0,80)||'thread-pack')+end+'.json';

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

export function mountPrivateThreads(root,store){
 if(!document.getElementById('threadPrivateStyle')){const s=$('style',CSS);s.id='threadPrivateStyle';document.head.append(s);}
 root.dataset.privateText=''; // js/select-lookup.js: look these words up on this site only
 const status=$('p','','small muted kn-status'),top=$('div'),main=$('div');status.setAttribute('role','status');root.replaceChildren(top,status,main);
 let data={packs:[],broken:[],progressOf:()=>NOTHING},turn=0;
 let fade=0;const say=t=>{clearTimeout(fade);status.textContent=t;if(t)fade=setTimeout(()=>{status.textContent='';},8000);}; // stays in view while scrolling, then goes
 const btn=(text,fn,cls='')=>{const b=$('button',text,'btn '+cls);b.type='button';b.onclick=async()=>{try{await fn(b);}catch(e){say(e.message||String(e));}};return b;};
 const alive=()=>root.isConnected;
 const rate=()=>Number(store.getProgress().settings?.speechRate)||.92;
 const speaker=(text,name)=>{
  const b=btn('🔊 朗讀',()=>readAloud(text,b,{rate,say,ask:again=>{
   say('這台裝置只有線上語音，朗讀時會把文字送到瀏覽器的語音服務。');clearTimeout(fade);status.append(' ',btn('同意，這次開啟網站都用線上語音',()=>{kept.online=true;say('');return again();},'sm'));
  }}),'sm');b.setAttribute('aria-label','朗讀 '+name);return b;
 };

 async function refresh(){const mine=++turn,d=await loadAll();if(mine!==turn||!alive())return false;data=d;return true;}
 const show=async()=>{if(!await refresh())return;const o=kept.open,pack=o&&data.packs.find(p=>p.packId===o.packId),thread=pack?.threads.find(t=>t.id===o.threadId);if(thread)drawThread(pack,thread);else{kept.open=null;drawList();}};

 // ---- Bringing a file in
 function importer(){
  const box=$('section',null,'card kn-card'),input=$('input',null,'field'),out=$('div');let pick=0;
  input.type='file';input.accept='.json,application/json';out.setAttribute('aria-live','polite');out.className='tp-preview';
  const clear=()=>{pick++;out.replaceChildren();input.value='';};
  input.onchange=async()=>{
   const f=input.files[0],mine=++pick;if(!f)return;out.replaceChildren($('p','正在檢查「'+f.name+'」…'));say('');
   try{
    if(f.size>LIMITS.bytes)throw Error('檔案有 '+(f.size/1048576).toFixed(1)+' MB，最多 10 MB。');
    const read=readFileText(decode(await f.arrayBuffer())),old=read.kind==='pack'?await findPack(read.pack.packId).catch(()=>{throw Error('這台裝置已經有同編號的包，但它讀不出來。請先把它刪除再匯入。');}):null;
    if(mine!==pick||!alive())return;
    if(read.kind==='progress')previewProgress(read.progress);else previewPack(read.pack,read.source,old);
   }catch(e){
    if(mine!==pick||!alive())return;input.value='';
    out.replaceChildren($('p','這個檔案不能匯入，沒有存任何東西。','tp-refused'),add($('ul',null,'tp-errors'),...(e.list||[e.message]).map(x=>$('li',x))));
    if(e.total>e.list?.length)out.append($('p','還有 '+(e.total-e.list.length)+' 個問題沒有列出來。','small muted'));
   }
  };
  function previewPack(pack,source,old){
   const s=summary(pack),c=compare(pack,old),list=pairs=>pairs.map(([k,n])=>k+'（'+n+'）').join('、');
   out.replaceChildren($('h3','匯入前先看一下'),$('strong',pack.title),
    add($('ul'),$('li','系列：'+pack.collection),$('li',s.threads+' 篇討論串，'+s.comments+' 則留言'),$('li','分類：'+list(s.categories)),$('li','難度：'+list(s.levels)),$('li',pack.fictional?'內容標記為虛構':'內容標記為非虛構'),$('li','第 '+pack.revision+' 版')));
   if(c.state==='same')add(out,$('p','這一包的第 '+pack.revision+' 版已經匯入過，所以略過，沒有重複加入。'+(source===data.packs.find(p=>p.packId===pack.packId)?.source?'':'如果你改過內容，請把檔案裡的 revision 加 1 再匯入。'),'tp-skipped'),btn('知道了',clear));
   else if(c.state==='older')add(out,$('p','這台裝置已經有比較新的第 '+c.from+' 版，所以不匯入這個舊版。','tp-skipped'),btn('知道了',clear));
   else{
    if(c.state==='newer')out.append($('p','會從第 '+c.from+' 版更新：新增 '+c.added+' 篇、保留 '+c.kept+' 篇、拿掉 '+c.gone+' 篇。留下來的討論串，已讀、收藏、筆記和回覆都會保留。'));
    const ok=btn(c.state==='newer'?'確認更新':'確認匯入',async()=>{
     ok.disabled=true;try{await savePack(pack,source,old?.revision||0);}catch(e){ok.disabled=false;throw e;}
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
  const guide=$('details');add(guide,$('summary','請 AI 幫忙做內容包'),$('p','把格式說明貼給任何 AI，再告訴它你想要的劇情和難度，存成 .json 檔就能匯入。','small'),btn('複製格式說明',async()=>{
   let text;try{const r=await fetch('./docs/THREAD_PACK_FORMAT.md');if(!r.ok)throw Error();text=await r.text();}catch{throw Error('現在拿不到格式說明，請連上網路再試。');}
   try{await navigator.clipboard.writeText(text);say('已複製格式說明，貼給 AI 就可以。');}catch{download(text,'THREAD_PACK_FORMAT.json'.replace('.json','.md'));say('這個瀏覽器不能直接複製，已改成下載。');}
  },'sm'));
  return add(box,$('h2','私人串文'),$('p','只存在這個瀏覽器，不會同步到帳號，也不會出現在公開區。清除網站資料就會不見，請記得匯出備份；和別人共用瀏覽器時，對方也看得到。','small muted'),labelled('匯入內容包（JSON，最大 10 MB）',input),out,guide);
 }

 // ---- Packs on this device
 function shelf(){
  const box=$('details',null,'card kn-card');box.append($('summary','我的內容包（'+(data.packs.length+data.broken.length)+'）· 備份與刪除'));
  for(const p of data.packs){
   const s=summary(p),item=$('div',null,'tp-shelf'),ask=$('div');
   const remove=btn('刪除',()=>{
    if(ask.childElementCount){ask.replaceChildren();return;}
    ask.replaceChildren(add($('div',null,'tp-danger'),$('p','要刪除「'+p.title+'」嗎？裡面的 '+s.threads+' 篇討論串，還有你的筆記、回覆和作答都會一起刪掉，不能復原。想留著請先匯出兩個檔案。'),row(btn('確定刪除',async()=>{await dropPack(p.packId);for(const k of kept.drafts.keys())if(JSON.parse(k)[0]===p.packId)kept.drafts.delete(k);if(kept.find.pack===p.packId)kept.find.pack='';await show();say('已刪除「'+p.title+'」。');},'danger'),btn('取消',()=>ask.replaceChildren()))));
   },'sm');
   add(item,$('strong',p.title),$('p',p.collection+' · 第 '+p.revision+' 版 · '+s.threads+' 篇 · '+s.comments+' 則留言'+(p.fictional?' · 虛構':''),'small muted'),
    row(btn('匯出原包',async()=>{download(await sourceOf(p.packId),fileName(p.packId,'-r'+p.revision));say('已匯出「'+p.title+'」的原檔。');},'sm'),btn('匯出我的進度',async()=>{const g=await exportProgress(p.packId);download(JSON.stringify(g,null,1),fileName(p.packId,'-progress-'+day()));say('已匯出 '+g.threads.length+' 篇的個人進度。');},'sm'),remove),ask);box.append(item);
  }
  for(const p of data.broken)box.append(add($('div',null,'tp-shelf'),$('strong',p.packId),$('p','這一包讀不出來了，可以匯出原檔看看，或刪除後重新匯入。','small'),row(btn('匯出原包',async()=>download(await sourceOf(p.packId),fileName(p.packId,'-unreadable')),'sm'),btn('刪除',async()=>{if(!confirm('要刪除這一包和它的個人進度嗎？不能復原。'))return;await dropPack(p.packId);await show();},'sm'))));
  return box;
 }

 // ---- The list
 function drawList(){
  hush();top.replaceChildren(importer(),...(data.packs.length||data.broken.length?[shelf()]:[]));
  if(!data.packs.length){main.replaceChildren(add($('section',null,'card kn-card'),$('h2','這裡還沒有內容'),$('p','選一個 JSON 內容包，確認內容後按「確認匯入」，討論串就會出現在這裡。')));return;}
  const all=data.packs.flatMap(pack=>pack.threads.map(thread=>({pack,thread,progress:data.progressOf(pack.packId,thread.id)}))),f=kept.find;
  const box=$('section',null,'card kn-card kn-feed'),query=$('input',null,'field'),filters=$('div',null,'tp-filters'),count=$('p','','small muted'),list=$('div'),more=btn('再看 '+PAGE+' 篇',()=>grow());let rows=[],shown=0;
  query.type='search';query.value=f.query;query.placeholder='標題、內文、留言或帳號';let timer;query.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{f.query=query.value;fill();},200);};
  const choice=(name,key,options)=>{const s=$('select',null,'field');for(const [v,l] of [['','全部'],...options]){const o=$('option',l);o.value=v;s.append(o);}s.value=f[key];if(s.selectedIndex<0){s.value='';f[key]='';}s.onchange=()=>{f[key]=s.value;fill();};filters.append(labelled(name,s));};
  const values=k=>[...new Set(all.map(x=>x.thread[k]))].sort().map(v=>[v,v]);
  if(data.packs.length>1)choice('內容包','pack',data.packs.map(p=>[p.packId,p.title]));
  choice('分類','category',values('category'));choice('難度','level',values('level'));choice('狀態','state',[['unread','未讀'],['read','已讀'],['favorite','收藏']]);
  function grow(){
   for(const {pack,thread:t,progress:g} of rows.slice(shown,shown+PAGE)){
    const post=$('article',null,'kn-post'),body=$('div'),open=$('button',t.title,'tp-card');open.type='button';open.lang=pack.language;open.onclick=()=>openThread(pack,t);
    const snippet=$('p',t.body,'tp-snippet');snippet.lang=pack.language;
    add(body,$('small',t.author+' · '+pack.collection),open,snippet,add($('div',null,'tp-tags'),$('span',t.level,'tag'),$('span',t.category,'tag neutral'),$('span',t.comments.length+' 則留言','tag neutral'),g.read&&$('span','已讀','tag ok'),g.favorite&&$('span','★ 收藏','tag warn'),g.replies.length>0&&$('span','我回了 '+g.replies.length+' 則','tag warn')));
    list.append(add(post,$('div',[...t.author][0].toUpperCase(),'kn-avatar'),body));
   }
   shown=Math.min(rows.length,shown+PAGE);more.hidden=shown>=rows.length;
  }
  function fill(){rows=searchThreads(all,f);shown=0;list.replaceChildren();count.textContent=rows.length===all.length?'共 '+all.length+' 篇':'找到 '+rows.length+' 篇，全部 '+all.length+' 篇';if(!rows.length)list.append($('p','沒有符合的討論串，換個條件試試。'));grow();}
  main.replaceChildren(add(box,$('h2','討論串'),labelled('搜尋私人串文',query),filters,count,list,row(more)));fill();
 }
 async function openThread(pack,thread){
  kept.open={packId:pack.packId,threadId:thread.id};drawThread(pack,thread);root.scrollIntoView({block:'start'});
  try{if(!data.progressOf(pack.packId,thread.id).read){const g=await changeProgress(pack.packId,thread.id,()=>({read:true}));main.querySelector('.tp-thread')?.dispatchEvent(new CustomEvent('tp-progress',{detail:g}));}}catch(e){say(e.message);}
 }

 // ---- One thread
 function drawThread(pack,t){
  hush();top.replaceChildren();say('');
  let g=data.progressOf(pack.packId,t.id);const key=JSON.stringify([pack.packId,t.id]),draft=kept.drafts.get(key)||{text:'',parentId:null,note:null};
  const keep=()=>{draft.text||draft.note!==null?kept.drafts.set(key,draft):kept.drafts.delete(key);};
  const save=async change=>{g=await changeProgress(pack.packId,t.id,change);marks();};
  const en=(tag,text,cls)=>{const e=$(tag,text,cls);e.lang=pack.language;return e;};
  const back=()=>btn('← 回私人串文列表',async()=>{kept.open=null;await show();root.scrollIntoView({block:'start'});},'sm');
  const by=new Map(t.comments.map(c=>[c.id,c])),nodes=new Map(),kids=new Map();for(const c of t.comments){if(!kids.has(c.parentId))kids.set(c.parentId,[]);kids.get(c.parentId).push(c);}

  const post=$('section',null,'card kn-card kn-feed tp-thread'),read=btn('',()=>save(o=>({read:!o.read})),'sm'),fav=btn('',()=>save(o=>({favorite:!o.favorite})),'sm');
  const marks=()=>{read.textContent=g.read?'✓ 已讀，改成未讀':'標成已讀';fav.textContent=g.favorite?'★ 已收藏':'☆ 收藏';fav.setAttribute('aria-pressed',String(g.favorite));};marks();
  post.addEventListener('tp-progress',e=>{g=e.detail;marks();});
  add(post,row(back()),en('h2',t.title),$('small',t.author+' · '+pack.collection+(t.score===null?'':' · ▲ '+t.score),'muted'),add($('div',null,'tp-tags'),$('span',t.level,'tag'),$('span',t.category,'tag neutral'),pack.fictional&&$('span','虛構內容','tag warn')),en('p',t.body,'tp-text'),row(speaker(t.body,'主文'),fav,read));

  // Comments: a tree, each branch can be folded. Deep branches stop moving to the right.
  const talk=$('section',null,'card kn-card kn-feed'),folds=[];
  const below=id=>{let n=0;const stack=[...(kids.get(id)||[])];while(stack.length){n++;stack.push(...(kids.get(stack.pop().id)||[]));}return n;};
  function comment(c,depth){
   const box=$('article',null,'tp-comment'+(depth>NEAR?' is-deep':'')),under=$('div'),n=below(c.id);nodes.set(c.id,box);
   box.append($('small',c.author+(c.parentId&&depth>NEAR?' 回覆 '+by.get(c.parentId).author:'')+(c.score===null?'':' · ▲ '+c.score),'muted'),en('p',c.body,'tp-text'));
   const actions=row(speaker(c.body,c.author+' 的留言'),btn('練習回覆',()=>{draft.parentId=c.id;target();area.focus();practice.scrollIntoView({block:'center'});},'sm'));
   if(n){const fold=btn('',()=>set(under.hidden),'sm'),set=open=>{under.hidden=!open;fold.textContent=open?'收合 '+n+' 則回覆':'展開 '+n+' 則回覆';fold.setAttribute('aria-expanded',String(open));};set(true);folds.push(set);actions.append(fold);}
   add(box,actions,under);for(const k of kids.get(c.id)||[])under.append(comment(k,depth+1));return box;
  }
  talk.append($('h2','留言（'+t.comments.length+'）'));
  const tree=(kids.get(null)||[]).map(c=>comment(c,1));
  if(folds.length)talk.append(row(btn('全部展開',()=>folds.forEach(f=>f(true)),'sm'),btn('全部收合',()=>folds.forEach(f=>f(false)),'sm')));
  talk.append(...(tree.length?tree:[$('p','這篇沒有留言。','muted')]));

  // Own replies: apart from the made-up comments, and only on this device.
  const practice=$('section',null,'card kn-card kn-feed'),area=$('textarea',null,'field'),aim=$('p','','small'),mine=$('div');area.rows=4;area.lang='en';area.maxLength=5000;area.value=draft.text;area.placeholder='用英文寫下你的回覆';area.oninput=()=>{draft.text=area.value;keep();};
  function target(){nodes.forEach((n,id)=>n.classList.toggle('is-target',id===draft.parentId));const c=by.get(draft.parentId);if(!c)draft.parentId=null;aim.replaceChildren(c?'回覆 '+c.author+'：「'+c.body.slice(0,80)+(c.body.length>80?'…':'')+'」 ':'回覆主文');if(c)aim.append(btn('改成回覆主文',()=>{draft.parentId=null;target();},'sm'));}
  function replies(){
   mine.replaceChildren(...(g.replies.length?[$('h3','我的回覆（'+g.replies.length+'）')]:[]),...g.replies.map(r=>{
    const box=$('article',null,'tp-reply'),c=by.get(r.parentId);
    add(box,$('small','我 · '+(c?'回覆 '+c.author:r.parentId?'原本那則留言已經不在了':'回覆主文')+(r.at?' · '+new Date(r.at).toLocaleDateString('zh-TW'):''),'muted'),en('p',r.text,'tp-text'),row(btn('修改',()=>{
     const edit=$('textarea',null,'field');edit.rows=4;edit.lang='en';edit.maxLength=5000;edit.value=r.text;edit.setAttribute('aria-label','修改我的回覆');box.replaceChildren(edit,row(btn('儲存修改',async()=>{const v=edit.value.trim();if(!v)throw Error('回覆不能是空的。');await save(o=>({replies:o.replies.map(x=>x.id===r.id?{...x,text:v}:x)}));replies();say('已儲存修改。');},'sm primary'),btn('取消',replies,'sm')));edit.focus();
    },'sm'),btn('刪除',async()=>{if(!confirm('要刪除這則回覆練習嗎？'))return;await save(o=>({replies:o.replies.filter(x=>x.id!==r.id)}));replies();},'sm')));return box;
   }));
  }
  add(practice,$('h2','英文回覆練習'),t.learning?.discussionPrompt?.trim()&&en('p',t.learning.discussionPrompt,'tp-text'),aim,labelled('我的回覆（只存在這台裝置，不會真的送出）',area),row(btn('儲存回覆',async()=>{
   const text=area.value.trim();if(!text)throw Error('請先寫一點內容。');await save(o=>({replies:[...o.replies,{id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),parentId:draft.parentId,text,at:new Date().toISOString()}]}));area.value=draft.text='';draft.parentId=null;keep();target();replies();say('已儲存你的回覆。');
  },'primary')),mine);target();replies();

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
 show().catch(e=>{if(alive())main.replaceChildren(add($('section',null,'card kn-card'),$('h2','現在打不開私人串文'),$('p','這個瀏覽器不讓網站存資料，或資料正被其他分頁使用。'+(e.message||''))));});
}
