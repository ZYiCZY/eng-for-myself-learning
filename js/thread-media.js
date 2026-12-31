// Pictures in the private threads: under a post or a comment, opened large, and the photo library they are kept in.
// A picture the pack came with and one the person added are told apart. Nothing here says what a picture shows or proves.
import {$,add,row,labelled,picture,urlOf,photoPicker,dropZone,preparePhotos,size} from './thread-ui.js?v=20261231-steady3';
import {addMedia,attach,changeLink,dropLink,moveLink,changeItem,dropItem} from './thread-vault.js?v=20261231-steady3';
export const spot=(packId,threadId,commentId=null)=>({packId,threadId,commentId});
const at=(l,t)=>l.packId===t.packId&&l.threadId===t.threadId&&(l.commentId||null)===(t.commentId||null);
// Everything to show in one place: the pack's own pictures first, then the person's, in the person's order.
export function picturesAt(data,pack,target,attachments=[]){
 const own=data.mediaLinks.filter(l=>at(l,target)).flatMap(l=>{const m=data.mediaItems.find(x=>x.id===l.mediaId);return m?[{key:'link:'+l.id,sha:m.sha,caption:l.caption,alt:l.alt||m.alt,noteZh:l.noteZh,ai:m.aiGenerated,slotId:l.slotId,link:l,item:m,mine:true}]:[];});
 const theirs=attachments.flatMap((a,i)=>{const f=pack?.assets?.find(x=>x.id===a.assetId),key=pack?.files?.[a.assetId];return key?[{key:'asset:'+(target.commentId||'')+':'+a.assetId+':'+i,sha:key,caption:a.caption,alt:a.alt,noteZh:'',ai:f?.aiGenerated,slotId:a.slotId}]:[];});
 return [...theirs,...own];
}
export function gallery(list,{lang='en',open}){
 if(!list.length)return null;const box=$('div',null,'tp-photos'+(list.length===1?' is-one':''));
 list.forEach((p,i)=>{const f=$('figure'),b=$('button',null,'tp-photo');b.type='button';b.setAttribute('aria-label','放大圖片 '+(i+1)+(p.alt?'：'+p.alt:''));b.append(picture(p.sha,p.alt,p.item));b.onclick=()=>open(i);
  const c=$('figcaption');if(p.caption.trim()){const s=$('span',p.caption);s.lang=lang;c.append(s);}add(c,p.mine&&$('span','我加的','tag'),p.ai&&$('span','AI 生成','tag warn'));add(f,b,c.childElementCount&&c);box.append(f);});
 return box;
}
// Opened large: arrow keys, swipe, Escape. The Chinese note waits to be asked for, like everywhere else here.
export function lightbox(list,start,{lang='en',practice,say}){
 const d=$('dialog',null,'tp-box'),stage=$('div',null,'tp-stage'),info=$('div',null,'tp-info'),count=$('span','','small');let i=start,x=null;d.setAttribute('aria-label','圖片');
 const b=(t,fn,name)=>{const e=$('button',t,'btn sm');e.type='button';if(name)e.setAttribute('aria-label',name);e.onclick=async()=>{try{await fn();}catch(err){note.textContent=err.message;}};return e;},note=$('p','','small');note.setAttribute('role','status');
 const prev=b('‹ 上一張',()=>go(-1)),next=b('下一張 ›',()=>go(1)),bar=row(prev,count,next,b('✕ 關閉',()=>d.close()));
 function go(n){const j=i+n;if(j<0||j>=list.length)return;i=j;draw();}
 function draw(){
  const p=list[i],img=$('img');img.alt=p.alt||'';urlOf(p.sha).then(u=>{img.src=u;},()=>{note.textContent='這張圖片讀不出來。';});stage.replaceChildren(img);note.textContent='';
  count.textContent=(i+1)+' / '+list.length;prev.disabled=!i;next.disabled=i===list.length-1;bar.hidden=false;prev.hidden=next.hidden=count.hidden=list.length<2;
  const en=(t,c)=>{const e=$('p',t,c);e.lang=lang;return e;};info.replaceChildren();
  add(info,p.caption.trim()&&en(p.caption,'tp-text'),p.alt.trim()&&add($('details'),$('summary','圖片說明'),en(p.alt,'tp-text')),p.noteZh.trim()&&add($('details'),$('summary','我的中文筆記'),$('p',p.noteZh,'tp-text')),row(p.mine&&$('span','我加的','tag'),p.ai&&$('span','AI 生成','tag warn')));
  if(practice){
   const old=practice.get(p.key),text=$('textarea',null,'field'),words=$('textarea',null,'field');text.rows=3;text.lang='en';text.maxLength=5000;text.value=old.text;text.placeholder='In this photo, …';words.rows=2;words.maxLength=2000;words.value=old.words;
   info.append(add($('details'),$('summary','用英文描述這張圖'+(old.text?'（寫過了）':'')),$('p','寫你看到的：誰、在哪裡、在做什麼、感覺如何。看不出來的事可以用 might、seem。','small muted'),labelled('我的描述',text),labelled('單字筆記（可不填）',words),row(b('儲存描述',async()=>{await practice.set(p.key,{text:text.value,words:words.value});note.textContent='已儲存，只存在這台裝置。';}))));
  }
 }
 d.onkeydown=e=>{if(/TEXTAREA|INPUT/.test(e.target.tagName))return;if(e.key==='ArrowLeft')go(-1);else if(e.key==='ArrowRight')go(1);};
 stage.addEventListener('pointerdown',e=>{x=e.clientX;});stage.addEventListener('pointerup',e=>{if(x===null)return;const n=e.clientX-x;x=null;if(Math.abs(n)>45)go(n<0?1:-1);});stage.addEventListener('pointercancel',()=>{x=null;});
 d.onclick=e=>{if(e.target===d)d.close();};d.onclose=()=>d.remove();add(d,bar,stage,info,note);document.body.append(d);d.dataset.privateText='';draw();d.showModal();return d;
}

// ---- Changing what is attached to one place.
// `redraw` puts the page back with what is stored now.
export function photoEditor({data,pack,target,slots=[],list,redraw,say,btn}){
 const box=$('div',null,'tp-edit'),shelf=$('div');
 const put=slotId=>async files=>{try{say('正在處理照片…');const ready=await preparePhotos(files);await addMedia(ready,{target:{...target,slotId},collection:pack?.collection||''});await redraw();say('已加上 '+ready.length+' 張照片，只存在這台裝置。');}catch(e){say(e.list?.[0]||e.message);}};
 const filled=new Set(list.map(p=>p.slotId).filter(Boolean));
 for(const s of slots.filter(s=>!filled.has(s.id))){const z=$('div',null,'tp-slot');add(z,$('span',s.label),photoPicker('放照片',put(s.id)),btn('從照片庫選',()=>fromLibrary(s.id),'sm'));dropZone(z,put(s.id));box.append(z);}
 function fromLibrary(slotId){
  if(shelf.childElementCount&&shelf.dataset.slot===String(slotId)){shelf.replaceChildren();return;}shelf.dataset.slot=String(slotId);
  shelf.replaceChildren(libraryGrid(data,{pick:async m=>{await attach([m.id],{...target,slotId});await redraw();say('已加上這張照片。');}}));shelf.scrollIntoView({block:'nearest'});
 }
 box.append(row(photoPicker('📷 加照片',put(null)),btn('從照片庫選',()=>fromLibrary(null),'sm')),shelf);dropZone(box,put(null));
 const mine=list.filter(p=>p.mine);
 mine.forEach((p,i)=>{
  const item=$('div',null,'tp-mine'),field=(name,key,tag='input')=>{const e=$(tag,null,'field');e.value=p.link[key];e.maxLength=1000;if(tag==='textarea')e.rows=2;else e.type='text';if(key!=='noteZh')e.lang='en';e.dataset.key=key;return labelled(name,e);};
  const fields=add($('div'),field('英文圖說 Caption','caption'),field('圖片說明 Alt（給聽畫面的人）','alt'),field('中文學習筆記（可不填）','noteZh','textarea'));
  add(item,picture(p.sha,p.alt),add($('div'),fields,row(btn('儲存',async()=>{await changeLink(p.link.id,Object.fromEntries([...fields.querySelectorAll('[data-key]')].map(e=>[e.dataset.key,e.value.trim()])));await redraw();say('已儲存圖片的文字。');},'sm primary'),i>0&&btn('往前',async()=>{await moveLink(p.link.id,-1);await redraw();},'sm'),i<mine.length-1&&btn('往後',async()=>{await moveLink(p.link.id,1);await redraw();},'sm'),btn('拿掉',async()=>{await dropLink(p.link.id);await redraw();say('已從這裡拿掉，照片還在照片庫。');},'sm'))));box.append(item);
 });
 return box;
}

// ---- The library.
export const findPhotos=(items,{query='',collection=''}={})=>{const words=query.toLowerCase().split(/\s+/).filter(Boolean);return items.filter(m=>(!collection||m.collection===collection)&&(!words.length||(h=>words.every(w=>h.includes(w)))([m.name,m.alt,m.collection,m.event,...m.tags].join('\n').toLowerCase()))).sort((a,b)=>String(b.addedAt).localeCompare(a.addedAt));};
function libraryGrid(data,{pick,edit}){
 const box=$('div'),q=$('input',null,'field'),c=$('select',null,'field'),grid=$('div',null,'tp-grid'),count=$('p','','small muted'),more=$('button','再看一些','btn sm');let shown=0,rows=[];
 q.type='search';q.placeholder='標籤、系列、時期或說明';for(const v of ['',...new Set(data.mediaItems.map(m=>m.collection).filter(Boolean))]){const o=$('option',v||'全部系列');o.value=v;c.append(o);}
 more.type='button';const grow=()=>{for(const m of rows.slice(shown,shown+24)){const b=$('button',null,'tp-photo');b.type='button';b.setAttribute('aria-label',(pick?'選這張：':'編輯：')+(m.alt||m.name));b.append(picture(m.sha,m.alt));b.onclick=()=>(pick||edit)(m,b);grid.append(b);}shown+=24;more.hidden=shown>=rows.length;};more.onclick=grow;
 const fill=()=>{rows=findPhotos(data.mediaItems,{query:q.value,collection:c.value});shown=0;grid.replaceChildren();count.textContent=data.mediaItems.length?'找到 '+rows.length+' 張':'照片庫還沒有照片。';grow();};q.oninput=c.onchange=fill;fill();
 return add(box,labelled('搜尋照片',q),labelled('系列',c),count,grid,more);
}
export function drawLibrary({data,redraw,say,btn}){
 const box=$('section',null,'card kn-card'),form=$('div'),use=$('p','','small muted'),total=data.mediaItems.reduce((n,m)=>n+m.size,0);
 use.textContent='照片庫 '+data.mediaItems.length+' 張，共 '+(total?size(total):'0 KB')+'。';navigator.storage?.estimate?.().then(e=>{if(e.usage!=null)use.textContent+=' 整個網站在這個瀏覽器用了 '+size(e.usage)+(e.quota?'，上限約 '+size(e.quota):'')+'。';}).catch(()=>{});
 const put=async files=>{try{say('正在處理照片…');const ready=await preparePhotos(files);await addMedia(ready);await redraw();say('已放進照片庫 '+ready.length+' 張。');}catch(e){say(e.list?.[0]||e.message);}};
 function edit(m){
  const f=(name,v,tag='input')=>{const e=$(tag,null,'field');e.value=v;e.maxLength=1000;return [e,labelled(name,e)];},[tags,a]=f('標籤（用逗號分開）',m.tags.join('、')),[col,b]=f('系列',m.collection),[ev,c]=f('時期或事件',m.event),[alt,d]=f('英文圖片說明',m.alt),ai=$('input');alt.lang='en';ai.type='checkbox';ai.checked=m.aiGenerated;
  const links=data.mediaLinks.filter(l=>l.mediaId===m.id),ask=$('div');
  form.replaceChildren(add($('div',null,'tp-mine'),picture(m.sha,m.alt),add($('div'),$('strong',m.name),$('p',m.width+' × '+m.height+' · '+size(m.size)+' · 用在 '+links.length+' 個地方','small muted'),a,b,c,d,add($('label',null,'tp-option'),ai,$('span','這是 AI 生成的圖')),row(btn('儲存',async()=>{await changeItem(m.id,{tags:[...new Set(tags.value.split(/[,，、]/).map(t=>t.trim()).filter(Boolean))].slice(0,30),collection:col.value.trim(),event:ev.value.trim(),alt:alt.value.trim(),aiGenerated:ai.checked});await redraw();say('已儲存照片資料。');},'sm primary'),btn('從照片庫刪除',()=>{ask.replaceChildren(add($('div',null,'tp-danger'),$('p',links.length?'它用在 '+links.length+' 個地方，會一起拿掉，不能復原。':'刪除後不能復原。'),row(btn('確定刪除照片',async()=>{await dropItem(m.id);await redraw();say('已刪除照片。');},'danger'),btn('取消',()=>ask.replaceChildren()))));},'sm'),btn('關閉',()=>form.replaceChildren(),'sm')),ask)));form.scrollIntoView({block:'nearest'});
 }
 dropZone(box,put);
 return add(box,$('h2','我的照片庫'),$('p','照片只存在這個瀏覽器，不會上傳，但沒有加密：和你共用這台裝置的人也看得到，清除網站資料就會不見。太大的照片會縮小；手機照片（JPEG）裡的拍攝地點不會留下。','small muted'),use,row(photoPicker('加照片到照片庫',put,'primary')),form,libraryGrid(data,{edit}));
}
