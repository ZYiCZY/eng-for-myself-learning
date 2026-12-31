// The forum side of the private threads: identities, writing and answering, drafts, "my activity", and the two-way exchange with an outside AI.
// No AI is called from here. A reply that came back from one is always marked as simulated.
import {$,add,row,labelled,picture,photoPicker,preparePhotos,when,cut,copy,download,fileName,day} from './thread-ui.js?v=20261231-steady3';
import {LEVELS,LOCAL} from './thread-pack.js?v=20261231-steady3';
import {newId,saveProfile,dropProfile,savePost,removePost,undoRemove,saveDraft,dropDraft,saveRequest,acceptReplies,readNotices,addMedia,toggleLike} from './thread-vault.js?v=20261231-steady3';
import {tally,short,likeId} from './thread-hearts.js?v=20261231-steady3';
import {MAX,checkProfile,authorOf,pickProfile,requestItem,makeRequest,replyPrompt,readResponse,readReplyText,reviewPrompt} from './thread-forum.js?v=20261231-steady3';

const input=(value='',max=200)=>{const e=$('input',null,'field');e.type='text';e.value=value;e.maxLength=max;return e;};
const area=(value='',rows=3,max=MAX.body)=>{const e=$('textarea',null,'field');e.value=value;e.rows=rows;e.maxLength=max;return e;};
export function avatar(data,author,cls='kn-avatar'){
 const m=author.avatarMediaId&&data.mediaItems.find(x=>x.id===author.avatarMediaId),box=$('div',null,cls);
 if(m)box.append(picture(m.sha,''));else box.textContent=([...(author.displayName||author.username)][0]||'?').toUpperCase();box.setAttribute('aria-hidden','true');return box;
}
// `ui` = {data(), redraw(), say(text,button?), btn, openAt(packId,threadId,commentId)}
export function forum(ui){
 const {say,btn}=ui,data=()=>ui.data();
 const names=()=>data().forumProfiles.map(p=>p.username);

 // ---- Identities
 function profileForm(p,done,cancel){
  const box=$('div',null,'tp-form'),user=input(p?.username,32),name=input(p?.displayName,60),bio=area(p?.bio,2,500),sign=input(p?.signature,200),face=$('div',null,'kn-row');let photo=p?.avatarMediaId||null;
  user.autocapitalize='none';user.autocomplete='off';user.spellcheck=false;user.lang='en';
  const show=()=>face.replaceChildren(avatar(data(),{username:user.value||'?',displayName:name.value||user.value||'?',avatarMediaId:photo}),photoPicker('選頭像',async f=>{try{const ids=await addMedia(await preparePhotos(f.slice(0,1)));photo=ids[0];await ui.reload();show();}catch(e){say(e.list?.[0]||e.message);}}),...(photo?[btn('拿掉頭像',()=>{photo=null;show();},'sm')]:[]));show();
  return add(box,labelled('帳號名稱（英文、數字、底線，3 到 32 個字）',user),labelled('顯示名稱（可用中文，不填就用帳號名稱）',name),labelled('自我介紹（可不填）',bio),labelled('簽名（可不填，會放在貼文最後）',sign),face,
   row(btn(p?'儲存身分':'建立身分',async()=>{const v=checkProfile({username:user.value,displayName:name.value,bio:bio.value,signature:sign.value},data().forumProfiles.filter(x=>x.id!==p?.id));const next={archived:false,defaultFor:[],createdAt:new Date().toISOString(),...p,...v,avatarMediaId:photo,id:p?.id||newId('me')};await saveProfile(next);await ui.reload();done(next);},'primary'),cancel&&btn('取消',cancel)));
 }
 function identities(){
  const box=$('section',null,'card kn-card'),form=$('div'),list=$('div'),d=data();
  const open=p=>{form.replaceChildren(profileForm(p,async()=>{await ui.redraw();say('已儲存身分。');},()=>form.replaceChildren()));form.scrollIntoView({block:'nearest'});};
  for(const p of [...d.forumProfiles].sort((a,b)=>a.archived-b.archived||String(a.createdAt).localeCompare(b.createdAt))){
   const n=[...d.personalThreads,...d.personalComments].filter(x=>x.author.profileId===p.id&&!x.deleted).length,ask=$('div');
   list.append(add($('div',null,'tp-shelf'),add($('div',null,'tp-who'),avatar(d,p),add($('div'),$('strong',p.displayName),$('p','@'+p.username+' · '+n+' 則'+(p.archived?' · 已封存':'')+(p.defaultFor?.length?' · 常用在 '+p.defaultFor.join('、'):''),'small muted'),p.bio&&$('p',p.bio,'small'))),
    row(btn('編輯',()=>open(p),'sm'),btn(p.archived?'重新使用':'封存',async()=>{await saveProfile({...p,archived:!p.archived,defaultFor:p.archived?p.defaultFor:[]});await ui.redraw();say(p.archived?'可以再用這個身分發文了。':'已封存，發文時不會出現；舊貼文不變。');},'sm'),btn('刪除',()=>ask.replaceChildren(add($('div',null,'tp-danger'),$('p','刪除「'+p.displayName+'」這個身分？它寫過的 '+n+' 則會留著，仍然顯示當時的名字；它按過的愛心會拿掉。'),row(btn('確定刪除身分',async()=>{await dropProfile(p.id);await ui.redraw();say('已刪除身分，貼文都還在。');},'danger'),btn('取消',()=>ask.replaceChildren())))),'sm')),ask));
  }
  return add(box,$('h2','我的論壇身分'),$('p','只用在這個瀏覽器的私人論壇，和 ECU 登入帳號無關。','small muted'),list,row(btn('＋ 新增身分',()=>open(null),d.forumProfiles.length?'sm':'primary')),form);
 }

 // ---- Writing. What is typed becomes a draft by itself, so a reload or a wrong tap loses nothing.
 const spotKey=x=>JSON.stringify([x.kind,x.packId,x.threadId,x.parentId??null,x.editing??null]);
 function composer(start,{done,cancel}){
  const box=$('div',null,'tp-composer'),{post,...rest}=start,old=data().forumDrafts.find(d=>d.id===start.id||!start.id&&start.kind==='comment'&&spotKey(d)===spotKey(start)||!start.id&&start.editing&&d.editing===start.editing);
  const d={title:'',category:'',level:'B1',body:'',originalBody:'',mediaIds:[],profileId:null,editing:null,parentId:null,...rest,...(post?{title:post.title||'',category:post.category||'',level:post.level||'B1',body:post.body,originalBody:post.originalBody||'',editing:post.id}:{}),...old};d.id||=newId('draft');
  const isThread=d.kind==='thread',body=area(d.body,isThread?7:4),state=$('span','','small muted'),view=$('div'),photos=$('div',null,'tp-grid'),help=$('div');let saved=!!old,over=false,timer=0;body.lang='en';body.placeholder=isThread?'What is on your mind?':'Write your reply in English';
  const store=async()=>{clearTimeout(timer);timer=0;if(over)return;if(!d.body.trim()&&!d.title.trim()&&!d.mediaIds.length){if(saved){saved=false;await dropDraft(d.id);data().forumDrafts=data().forumDrafts.filter(x=>x.id!==d.id);}state.textContent='';return;}await saveDraft(d);saved=true;data().forumDrafts=[...data().forumDrafts.filter(x=>x.id!==d.id),{...d,updatedAt:new Date().toISOString()}];if(!over)state.textContent='草稿已自動儲存';};
  const later=()=>{clearTimeout(timer);state.textContent='';timer=setTimeout(()=>store().catch(e=>say('草稿沒有存進去：'+e.message)),600);};
  body.oninput=()=>{d.body=body.value;later();};
  const fields=$('div');
  if(isThread){
   const title=input(d.title,MAX.title),series=input(d.collection,100),kind=input(d.category,60),level=$('select',null,'field');title.lang='en';for(const l of LEVELS){const o=$('option',l);o.value=l;level.append(o);}level.value=d.level;
   const list=(e,id,values)=>{const l=$('datalist');l.id=id;for(const v of new Set(values)){const o=$('option');o.value=v;l.append(o);}e.setAttribute('list',id);return l;};
   title.oninput=()=>{d.title=title.value;later();};series.oninput=()=>{d.collection=series.value;later();};kind.oninput=()=>{d.category=kind.value;later();};level.onchange=()=>{d.level=level.value;later();};
   const all=ui.packs();add(fields,labelled('標題',title),add($('div',null,'tp-filters'),labelled('系列',series),labelled('分類',kind),labelled('難度',level)),list(series,'tp-series',all.map(p=>p.collection)),list(kind,'tp-kinds',all.flatMap(p=>p.threads.map(t=>t.category))));
  }
  // Who is speaking. An edit keeps the author it had.
  const who=$('div'),live=()=>data().forumProfiles.filter(p=>!p.archived);
  function speaker(){
   if(d.editing){who.replaceChildren();return;}
   if(!live().length){who.replaceChildren($('p','先取一個論壇身分，才能發文。'),profileForm(null,p=>{d.profileId=p.id;speaker();}));return;}
   const s=$('select',null,'field'),chosen=live().find(p=>p.id===d.profileId)||pickProfile(live(),d.collection);d.profileId=chosen.id;for(const p of live()){const o=$('option',p.displayName+'（@'+p.username+'）');o.value=p.id;s.append(o);}s.value=chosen.id;s.onchange=()=>{d.profileId=s.value;later();};who.replaceChildren(labelled('用哪個身分',s));
  }speaker();
  const drawPhotos=()=>photos.replaceChildren(...d.mediaIds.flatMap(id=>{const m=data().mediaItems.find(x=>x.id===id);return m?[add($('div'),add($('div',null,'tp-photo'),picture(m.sha,m.alt)),btn('拿掉',()=>{d.mediaIds=d.mediaIds.filter(x=>x!==id);drawPhotos();later();},'sm'))]:[];}));drawPhotos();
  const addPhotos=async files=>{try{say('正在處理照片…');const ids=await addMedia(await preparePhotos(files),{collection:d.collection||''});await ui.reload();d.mediaIds=[...new Set([...d.mediaIds,...ids])];drawPhotos();await store();say('照片已加到草稿。');}catch(e){say(e.list?.[0]||e.message);}};
  const preview=btn('預覽',()=>{if(view.childElementCount){view.replaceChildren();preview.textContent='預覽';return;}preview.textContent='關閉預覽';const p=data().forumProfiles.find(x=>x.id===d.profileId),text=$('p',d.body||'（還沒有內容）','tp-text');text.lang='en';view.replaceChildren(add($('div',null,'tp-reply'),$('small',(d.editing?'修改後':p?.displayName||'')+' · 預覽，還沒發表','muted'),isThread&&$('h3',d.title||'（還沒有標題）'),text,p?.signature&&!d.editing&&$('p','— '+p.signature,'small muted')));});
  // English review: the text goes out and comes back by hand, both versions are shown, and nothing is swapped without a tap.
  const review=btn('檢查英文',()=>{
   if(help.childElementCount){help.replaceChildren();return;}const fixed=area('',4),both=$('div');fixed.lang='en';
   const compare=()=>both.replaceChildren(...(fixed.value.trim()?[add($('div',null,'tp-both'),add($('div'),$('strong','我寫的'),$('p',d.body,'tp-text')),add($('div'),$('strong','修正後'),$('p',fixed.value,'tp-text'))),row(btn('改用修正後的版本',()=>{const before=d.body;if(!d.originalBody)d.originalBody=before;body.value=d.body=fixed.value.trim();later();both.replaceChildren(row($('span','已換成修正後的版本，原文會一起留著。','small'),btn('換回我寫的',()=>{body.value=d.body=before;d.originalBody='';later();both.replaceChildren();},'sm')));},'sm primary'))]:[]));fixed.oninput=compare;
   help.replaceChildren(add($('div',null,'tp-form'),$('p','網站不會自動呼叫 AI。複製提示貼給你平常用的 AI，再把修正後的英文貼回來比較；你貼出去的內容會由那家 AI 處理。','small'),row(btn('複製檢查提示',async()=>{if(!d.body.trim())throw Error('請先寫一點內容。');await copy(reviewPrompt(d.body.trim()));say('已複製，貼到你的 AI 就可以了。');},'sm primary')),labelled('貼回修正後的英文',fixed),both));
  },'sm');
  const send=btn(d.editing?'儲存修改':isThread?'發表討論串':'發表回覆',async()=>{
   const text=d.body.trim();if(!text)throw Error('請先寫一點內容。');if(isThread&&(!d.title.trim()||!d.collection?.trim()||!d.category.trim()))throw Error('標題、系列和分類都要填。');
   const now=new Date().toISOString(),more=isThread?{title:d.title.trim(),collection:d.collection.trim(),category:d.category.trim(),level:d.level}:{};let next;
   if(d.editing){const was=(isThread?data().personalThreads:data().personalComments).find(x=>x.id===d.editing);if(!was)throw Error('這一則已經不在了，草稿還留著。');next={...was,...more,body:text,originalBody:d.originalBody,updatedAt:now};}
   else{const p=live().find(x=>x.id===d.profileId);if(!p)throw Error('請先選一個身分。');next={id:newId(),collection:d.collection,...(isThread?{}:{packId:d.packId,threadId:d.threadId,parentId:d.parentId}),...more,body:text,originalBody:d.originalBody,author:authorOf(p),createdAt:now,updatedAt:now,deleted:false};if(!p.defaultFor?.includes(next.collection))await saveProfile({...p,defaultFor:[...(p.defaultFor||[]),next.collection]});}
   send.disabled=true;clearTimeout(timer);over=true;try{await savePost(d.kind,next,{mediaIds:d.mediaIds,draftId:d.id});}catch(e){send.disabled=false;over=false;throw e;}
   await done(next);say(d.editing?'已儲存修改。':isThread?'已發表，只有你看得到。':'已回覆，只有你看得到。');
  },'primary');
  return add(box,fields,who,labelled('內容（只存在這台裝置，不會真的送出）',body),photos,row(send,photoPicker('📷 加照片',addPhotos),preview,review,btn('先收起來',async()=>{await store();cancel();say(saved?'草稿留在「我的活動」。':'');},'sm'),saved&&btn('丟掉草稿',async()=>{clearTimeout(timer);over=true;await dropDraft(d.id);await ui.reload();cancel();say('已丟掉草稿。');},'sm')),state,help,view);
 }
 // The heart beside a post. It belongs to the identity chosen on the page; the simulated total stands apart and says so.
 function heart(target,who,slot,name){
  const b=btn('',async()=>{
   let p=who();if(!p){if(slot.childElementCount){slot.replaceChildren();return;}slot.replaceChildren($('p','先取一個論壇身分，才能按愛心。'),profileForm(null,async made=>{await toggleLike(made.id,target);await ui.redraw();},()=>slot.replaceChildren()));return;}
   const id=likeId(p.id,target),put=(on,row)=>{const d=data();d.likes=d.likes.filter(l=>l.id!==id);if(on)d.likes.push(row);draw();},had=data().likes.find(l=>l.id===id);
   // Shown at once, so a redraw in the same moment shows it too; put back when it could not be kept.
   b.disabled=true;put(!had,{id,profileId:p.id,...target});try{const r=await toggleLike(p.id,target);put(r.on,r.row);}catch(e){put(!!had,had);throw e;}finally{b.disabled=false;}
  },'sm tp-heart');
  const draw=()=>{const h=tally(data().likes)(target),p=who(),on=!!p&&h.own.has(p.id),n=h.own.size;b.textContent=(on?'♥':'♡')+(n?' '+n:'');b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'取消愛心：':'按愛心：')+name+(n?'，我的身分按了 '+n+' 個':''));};draw();return b;
 }
 function chooser(collection,redraw){
  const list=data().forumProfiles.filter(p=>!p.archived);if(list.length<2)return null;const s=$('select',null,'field');for(const p of list){const o=$('option',p.displayName+'（@'+p.username+'）');o.value=p.id;s.append(o);}s.value=pickProfile(list,collection).id;
  s.onchange=async()=>{try{const p=list.find(x=>x.id===s.value);await saveProfile({...p,defaultFor:[...new Set([...(p.defaultFor||[]),collection])]});await ui.reload();redraw();}catch(e){say(e.message);}};return labelled('現在的身分（按愛心和回覆用）',s);
 }
 async function remove(kind,id){
  const back=await removePost(kind,id);await ui.redraw();
  say(back.tombstone?'已刪除內容；因為下面有回覆，位置會留著。':'已刪除。',btn('復原',async()=>{await undoRemove(back);await ui.redraw();say('已復原。');},'sm'));
 }

 // ---- My activity
 const place=x=>{const p=ui.packs().find(p=>p.packId===x.packId&&(x.packId!==LOCAL||p.threads.some(t=>t.id===x.threadId))),t=p?.threads.find(t=>t.id===x.threadId);return t?{pack:p,thread:t}:null;};
 const goto=(x,id)=>btn('去看看',()=>ui.openAt(x.packId,x.threadId,id),'sm');
 const picked=new Set();
 function activity(){
  const d=data(),hearts=tally([],d.simulatedLikes),out=d.forumProfiles.length?[]:[identities()],notes=[...d.notifications].sort((a,b)=>String(b.at).localeCompare(a.at));
  if(notes.length){
   const box=$('section',null,'card kn-card'),fresh=notes.filter(n=>!n.read);box.append($('h2','通知（'+fresh.length+' 則未讀）'));
   for(const n of notes.slice(0,30)){const r=d.importedReplies.find(x=>x.id===n.replyId);if(!r)continue;const at=place(r);box.append(add($('div',null,'tp-shelf'),add($('p'),!n.read&&$('span','新','tag warn'),$('span',' '+r.author+'（AI 模擬）回覆了你'),$('span',' · '+when(n.at),'small muted')),$('p',cut(r.body,120),'tp-text small'),at?row(btn('去看看',async()=>{await readNotices([n.id]);await ui.openAt(r.packId,r.threadId,r.id);},'sm')):$('p','原本的討論串不在這台裝置了。','small cs-wrong')));}
   if(fresh.length)box.append(row(btn('全部標成已讀',async()=>{await readNotices();await ui.redraw();},'sm')));out.push(box);
  }
  if(d.forumDrafts.length){
   const box=add($('section',null,'card kn-card'),$('h2','草稿（'+d.forumDrafts.length+'）'));
   for(const x of [...d.forumDrafts].sort((a,b)=>String(b.updatedAt).localeCompare(a.updatedAt))){const slot=$('div'),at=x.kind==='thread'||place(x);
    box.append(add($('div',null,'tp-shelf'),$('strong',x.kind==='thread'?x.title||'還沒有標題的討論串':'回覆'+(at?.thread?'「'+cut(at.thread.title,50)+'」':'')),$('p',cut(x.body||'（還沒有內容）',120),'small tp-text'),!at&&$('p','原本的討論串不在這台裝置了，內容可以先複製出來。','small cs-wrong'),
     row(at&&btn('繼續寫',()=>slot.replaceChildren(composer(x,{done:async r=>{x.kind==='thread'?await ui.openAt(LOCAL,x.editing||r.id):await ui.openAt(x.packId,x.threadId,r.id);},cancel:()=>ui.redraw()})),'sm primary'),btn('複製文字',async()=>{await copy(x.body);say('已複製。');},'sm'),btn('刪除草稿',async()=>{await dropDraft(x.id);await ui.redraw();say('已刪除草稿。');},'sm')),slot));}
   out.push(box);
  }
  // Own posts, newest first; ticking some of them is how they go to an outside AI.
  const own=[...d.personalThreads.filter(t=>!t.deleted).map(t=>({kind:'thread',row:t,packId:LOCAL,threadId:t.id,id:t.id})),...d.personalComments.filter(c=>!c.deleted).map(c=>({kind:'comment',row:c,packId:c.packId,threadId:c.threadId,id:c.id}))].sort((a,b)=>String(b.row.createdAt).localeCompare(a.row.createdAt));
  for(const id of [...picked])if(!own.some(o=>o.id===id))picked.delete(id);
  const mine=add($('section',null,'card kn-card'),$('h2','我發過的（'+own.length+'）')),desk=$('div');
  if(!own.length)mine.append($('p','還沒有貼文。打開任何一篇按「回覆」，或在討論串列表按「發起討論串」。','muted'));
  else{
   mine.append($('p','勾選幾則，可以帶去給你平常用的 AI，請裡面的角色回覆你，再匯入回來。','small muted'));let shown=0;const list=$('div'),more=btn('再看一些',()=>grow(),'sm');
   function grow(){for(const o of own.slice(shown,shown+30)){const at=place(o),tick=$('input');tick.type='checkbox';tick.checked=picked.has(o.id);tick.disabled=!at;tick.onchange=()=>{tick.checked?picked.add(o.id):picked.delete(o.id);go.textContent='帶去給 AI 回覆（'+picked.size+'）';};
     const sim=hearts({packId:o.packId,threadId:o.threadId,commentId:o.kind==='comment'?o.id:null}).simulated;
     const answers=[...d.importedReplies,...d.personalComments].filter(r=>o.kind==='thread'?r.packId===LOCAL&&r.threadId===o.id:r.parentId===o.id).length;
     list.append(add($('div',null,'tp-shelf'),add($('label',null,'tp-option'),tick,add($('span'),$('strong',o.kind==='thread'?o.row.title:'回覆'+(at?'「'+cut(at.thread.title,50)+'」':'')),$('br'),$('span',cut(o.row.body,120)))),$('p','@'+o.row.author.username+' · '+when(o.row.createdAt)+' · '+answers+' 則回覆'+(sim?' · ♡ '+short(sim)+'（模擬）':''),'small muted'),at?row(goto(o,o.kind==='comment'?o.id:null)):add($('div'),$('p','原本的討論串不在這台裝置了。重新匯入那一包，它就會回到原位。','small cs-wrong'),row(btn('複製文字',async()=>{await copy(o.row.body);say('已複製。');},'sm'),btn('刪除',()=>remove(o.kind,o.id),'sm')))));}
    shown+=30;more.hidden=shown>=own.length;}
   const go=btn('帶去給 AI 回覆（'+picked.size+'）',()=>{desk.replaceChildren(exporter(own.filter(o=>picked.has(o.id))));desk.scrollIntoView({block:'nearest'});},'primary');grow();mine.append(list,row(more,go),desk);
  }
  out.push(mine,importer(),...(d.forumProfiles.length?[identities()]:[]));return out;
 }

 // ---- Out: only the chosen posts, and every line of what goes with them can be changed or left out first.
 function exporter(list){
  if(!list.length)throw Error('請先勾選至少一則。');const series=new Set(list.map(o=>place(o).pack.collection));if(series.size>1)throw Error('一次只能帶同一個系列的，請分開匯出：'+[...series].join('、'));
  const box=$('div',null,'tp-form'),authors=new Set(),items=list.map(o=>{
   const {pack,thread}=place(o),all=ui.commentsOf(pack,thread),by=new Map(all.map(c=>[c.id,c])),me=o.kind==='comment'?by.get(o.id):null,chain=[];
   for(let c=by.get(me?.parentId);c&&chain.length<5;c=by.get(c.parentId))if(!c.deleted)chain.unshift(c);
   const mine=new Set(names().map(x=>x.toLowerCase()));for(const a of [pack.packId===LOCAL?null:thread.author,...all.filter(c=>c.who!=='me').map(c=>c.author)])if(a&&!mine.has(a.toLowerCase()))authors.add(a);
   return requestItem({pack,thread,comment:me,chain});
  });
  add(box,$('h3','帶出去之前先看一下'),$('p','只會放進下面這些文字，不含照片、自我介紹和筆記。每一格都可以改掉或清空；貼給外部 AI 後，內容會由那家公司處理。','small'));
  for(const x of items){
   const part=add($('div',null,'tp-word'),$('strong','@'+x.author)),field=(name,o,k,rows)=>{const e=area(o[k],rows);e.lang='en';e.oninput=()=>{o[k]=e.value;};return labelled(name,e);};
   part.append(field('我寫的',x,'body',3),field('討論串標題',x.context,'threadTitle',1));if(x.targetType==='comment')part.append(field('主文（清空就不帶）',x.context,'threadBody',3));
   for(const c of [...x.context.comments]){const e=field(c.author+' 的留言（前文）',c,'body',2);part.append(e,btn('不帶這一則',b=>{x.context.comments=x.context.comments.filter(y=>y!==c);e.remove();b.remove();},'sm'));}box.append(part);
  }
  const cast=input([...authors].slice(0,30).join(', '),2000),result=$('div');cast.lang='en';
  return add(box,labelled('可以出場的角色（用逗號分開）',cast),row(btn('做成提示',async()=>{
   for(const x of items){if(!x.body.trim())throw Error('「我寫的」不能是空的。');x.context.comments=x.context.comments.filter(c=>c.body.trim());}
   const mine=new Set(names().map(x=>x.toLowerCase())),r=makeRequest(newId('req'),[...series][0],items,cast.value.split(/[,，、]/).map(a=>a.trim()).filter(a=>a&&!mine.has(a.toLowerCase())));await saveRequest({...r,createdAt:new Date().toISOString()});await ui.reload();result.replaceChildren(handout(r));result.scrollIntoView({block:'nearest'});say('做好了，請複製提示貼給你的 AI。');
  },'primary')),result);
 }
 const clean=({createdAt,...r})=>r;
 const handout=r=>add($('div',null,'tp-reply'),$('p','把提示貼給 AI，它會回一份 JSON；再到下面的「匯入 AI 的回覆」貼上或選檔案。','small'),row(btn('複製提示',async()=>{await copy(replyPrompt(clean(r)));say('已複製提示。');},'sm primary'),btn('下載提示（.md）',()=>download(replyPrompt(clean(r)),fileName(r.requestId,'.md'),'text/markdown'),'sm'),btn('只下載 JSON',()=>download(JSON.stringify(clean(r),null,1),fileName(r.requestId,'.json')),'sm')));

 // ---- Back in: checked against what went out, shown, and only then kept.
 function importer(){
  const box=$('section',null,'card kn-card'),text=area('',4,2e6),pick=$('input',null,'field'),out=$('div'),d=data();out.setAttribute('aria-live','polite');pick.type='file';pick.accept='.json,application/json';text.placeholder='{"format":"ecu.interaction-response", …';text.spellcheck=false;
  const check=raw=>{
   try{
    const now=data(),r=readResponse(readReplyText(raw),{requests:now.interactionExports,replies:now.importedReplies,usernames:names(),simulated:now.simulatedLikes,exists:x=>{const at=place(x);return !!at&&(x.targetCommentId===null?!at.thread.deleted:ui.commentsOf(at.pack,at.thread).some(c=>c.id===x.targetCommentId&&!c.deleted));}});
    out.replaceChildren($('h3','匯入前先看一下'),$('p',r.fresh.length+' 則新回覆'+(r.had?'，'+r.had+' 則以前匯入過，會略過':'')+'。'));
    for(const x of r.fresh)out.append(add($('div',null,'tp-reply'),add($('small'),$('strong',x.author),$('span','AI 模擬','tag warn')),$('p',x.body,'tp-text')));
    const l=r.likes;if(l.fresh.length)out.append(add($('div',null,'tp-reply'),$('strong','模擬愛心'),...l.fresh.map(x=>$('p','「'+cut(x.item.targetType==='thread'?x.item.context.threadTitle:x.item.body,60)+'」：♡ '+short(x.row.likeCount)+(x.from?'（原本 '+short(x.from)+'，會換成新的總數）':'')))));
    if(l.same)out.append($('p',l.same+' 則的模擬愛心和現在一樣，不會再加。','small muted'));if(l.older)out.append($('p',l.older+' 則已經有更新的模擬愛心，不會改。','small muted'));if(l.gone)out.append($('p',l.gone+' 則的留言已經刪除或不在這台裝置，愛心不會寫入。','cs-wrong'));
    if(r.gone.length)out.append($('p','有 '+r.gone.length+' 則要回覆的那一則已經刪除或不在這台裝置，所以不會匯入：'+r.gone.map(x=>x.author).join('、'),'cs-wrong'));
    const ok=$('input');ok.type='checkbox';if(r.newAuthors.length)out.append(add($('label',null,'tp-option'),ok,$('span','允許這些原本沒有的角色出場：'+r.newAuthors.join('、'))));
    const some=r.fresh.length||l.fresh.length;out.append(row(some&&btn(r.fresh.length?'確認匯入回覆':'確認匯入愛心',async()=>{if(r.newAuthors.length&&!ok.checked)throw Error('請先勾選允許新角色，或請 AI 改用原本的角色。');const at=new Date().toISOString(),n=await acceptReplies(r.fresh.map(x=>({...x,importedAt:at})),l.fresh.map(x=>({...x.row,at})));await ui.redraw();say('已匯入 '+n+' 則回覆'+(l.fresh.length?'和 '+l.fresh.length+' 則的模擬愛心':'')+'，都標示為模擬。');},'primary'),btn(some?'取消':'知道了',()=>{out.replaceChildren();text.value='';pick.value='';})));
   }catch(e){out.replaceChildren($('p','這份回覆不能匯入，沒有存任何東西。','tp-refused'),add($('ul',null,'tp-errors'),...(e.list||[e.message]).map(x=>$('li',x))));}
  };
  pick.onchange=async()=>{const f=pick.files[0];if(!f)return;if(f.size>2e6){say('檔案超過 2 MB，不像是回覆檔。');return;}check(await f.text());};
  add(box,$('h2','匯入 AI 的回覆'),labelled('貼上 AI 給的 JSON',text),row(btn('檢查內容',()=>{if(!text.value.trim())throw Error('請先貼上 AI 給的 JSON。');check(text.value);},'primary')),labelled('或選一個 .json 檔',pick),out);
  const past=[...d.interactionExports].sort((a,b)=>String(b.createdAt).localeCompare(a.createdAt)).slice(0,5);if(past.length){const f=add($('details'),$('summary','最近帶出去的'));for(const r of past)f.append(add($('div',null,'tp-shelf'),$('p',r.collection+' · '+r.items.length+' 則 · '+when(r.createdAt),'small'),handout(r)));box.append(f);}
  return box;
 }
 return {composer,remove,activity,heart,chooser};
}
