// "My music": bring in songs, sort them into her own categories and playlists. The same panel opens from ♫ on every page, in the island's record shop and on its phone.
// It keeps nothing itself; the player's one library does, so every place shows the same songs. `player` is that player, `play` lets a host do something first.
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const btn=(text,fn,cls='')=>{const b=el('button','btn sm ml-btn'+(cls?' '+cls:''),text);b.type='button';b.onclick=fn;return b;};
const mb=n=>(n/1048576).toFixed(n<10485760?1:0)+' MB';
const NEW='new';
const kept={}; // the view and the search of each part; stays where she left it while the page is open
export function mountMusicLibrary(root,{player,play=(id,v)=>player.library.play(id,v),part=''}){
 // part: 'songs' for the site's own songs, 'mine' for what she brought in, her categories and playlists; without it, everything in one place.
 const home={songs:'site',mine:'local'}[part]||'',at0=kept[part]||(kept[part]={view:home,find:''});let {view,find}=at0;
 const lib=player.library;root.classList.add('ml');
 if(!lib){root.append(el('p','ml-note','音樂功能剛更新，請重新整理這一頁再試。'));return {update(){}};}
 let more='',form=null,sure='',picked=null; // picked: the songs ticked so far, while she is choosing several
 const file=el('input');file.type='file';file.multiple=true;file.accept='audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac';file.hidden=true;file.setAttribute('aria-label','選擇要匯入的音樂檔');
 const status=el('p','ml-note'),bar=el('div','ml-row'),chips=el('div','ml-chips'),lists=el('div','ml-chips'),tools=el('div','ml-row'),box=el('div','ml-form'),list=el('ul','ml-list'),q=el('input','ml-field');
 status.setAttribute('role','status');chips.setAttribute('aria-label','分類');lists.setAttribute('aria-label','播放清單');for(const g of [chips,lists])g.setAttribute('role','group');
 q.type='search';q.placeholder='找歌名、歌手或專輯';q.setAttribute('aria-label','搜尋我的音樂');q.value=find;q.oninput=()=>{find=at0.find=q.value;sure='';rows();if(picked)drawTools();};
 const add=btn('＋ 匯入音樂',()=>file.click(),'primary');if(part!=='songs')bar.append(add);bar.append(q);
 const hits=()=>{const words=find.trim().toLowerCase().split(/\s+/).filter(Boolean);return lib.songs(view).filter(t=>{const s=[t.title,t.composer,t.performer,t.album,t.mood].filter(Boolean).join(' ').toLowerCase();return words.every(w=>s.includes(w));});};
 const say=t=>{status.textContent=t;};
 file.onchange=async()=>{const files=[...file.files];file.value='';if(!files.length)return;add.disabled=true;say('正在匯入 '+files.length+' 個檔案……');
  // Being asked to keep the files makes the browser less likely to clear them when space runs low.
  try{navigator.storage?.persist?.().catch(()=>{});}catch{/* not offered here */}
  const n=await lib.importFiles(files,i=>say('正在匯入第 '+(i+1)+' 個，共 '+files.length+' 個……')),out=[];add.disabled=false;
  if(n.ok)out.push('匯入了 '+n.ok+' 首');if(n.temp)out.push(n.temp+' 首存不進瀏覽器，關掉網頁就會不見');if(n.same)out.push(n.same+' 首已經有了');if(n.big)out.push(n.big+' 首超過 100 MB');if(n.kind)out.push(n.kind+' 個不是能播的音樂檔');if(n.full)out.push(n.full+' 首放不下，最多 '+lib.limit+' 首');
  const [kind,id]=view.split(':'); // songs brought in while a category or playlist is open go into it
  if(kind==='group')n.ids.forEach(x=>lib.setGroup(x,id));else if(kind==='list')n.ids.forEach(x=>lib.toggleInList(id,x));else if(n.ids.length)view=at0.view='local';
  find=at0.find=q.value='';draw();say(out.join('；')+'。');};
 const go=v=>{view=at0.view=v;more='';form=null;sure='';picked=null;say('');draw();};
 /* A one-line form in place of a browser prompt. */
 const ask=(label,value,ok)=>{form={label,value,ok};draw();box.querySelector('input').focus();};
 const drawForm=()=>{box.hidden=!form;box.textContent='';if(!form)return;const f=el('form','ml-row'),i=el('input','ml-field'),yes=btn('好',null,'primary');i.maxLength=40;i.value=form.value;i.placeholder=form.label;i.setAttribute('aria-label',form.label);yes.type='submit';
  f.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!v){say('請先輸入名稱。');i.focus();return;}const done=form.ok;form=null;done(v);draw();};f.append(i,yes,btn('取消',()=>{form=null;draw();}));box.append(f);};
 const newGroup=then=>ask('新分類的名稱，例如 讀書用','',v=>{const id=lib.addGroup(v);if(!id)return say('分類最多 30 個。');then(id);});
 const newList=then=>ask('新播放清單的名稱','',v=>{const id=lib.addList(v);if(!id)return say('播放清單最多 20 個。');then(id);});
 const chip=(box,text,v)=>{const b=btn(text,()=>go(v),'ml-chip');b.setAttribute('aria-pressed',view===v);box.append(b);};
 // Deleting asks once more on the same button.
 const twice=(key,text,again,fn)=>btn(sure===key?again:text,()=>{if(sure!==key){sure=key;draw();return;}sure='';fn();},sure===key?'ml-sure':'');
 function draw(){
  const [kind,id]=view.split(':'),groups=lib.groups(),all=lib.lists();if(kind==='group'&&!groups.some(g=>g.id===id)||kind==='list'&&!all.some(l=>l.id===id)){view=at0.view=home;return draw();}
  const at=chips.scrollLeft;chips.replaceChildren(el('span','ml-cap','分類'));for(const [t,v] of part==='songs'?[['全部','site'],['ECU 原創','ours'],['古典名曲','classic'],['♥ 收藏','fav']]:part==='mine'?[['我匯入的','local']]:[['全部',''],['我匯入的','local'],['♥ 收藏','fav']])chip(chips,t,v);if(part!=='songs'){for(const g of groups)chip(chips,g.name,'group:'+g.id);chips.append(btn('＋ 新分類',()=>newGroup(x=>go('group:'+x))));}chips.scrollLeft=at;
  lists.replaceChildren(el('span','ml-cap','播放清單'));for(const l of all)chip(lists,l.name+'（'+lib.songs('list:'+l.id).length+'）','list:'+l.id);lists.append(btn('＋ 新清單',()=>newList(x=>go('list:'+x))));
  lists.hidden=part==='songs';drawForm();drawTools();rows();}
 function drawTools(){
  const [kind,id]=view.split(':'),groups=lib.groups(),all=lib.lists(),songs=lib.songs(view);tools.textContent='';tools.classList.toggle('picking',!!picked);if(picked){choosing();tools.hidden=false;return;}
  if(view&&songs.length)tools.append(btn('▶ 播放這 '+songs.length+' 首',()=>{play(songs[0].id,view);marks();},'primary'));
  if(kind==='group'){const g=groups.find(x=>x.id===id);tools.append(btn('改名',()=>ask('分類名稱',g.name,v=>lib.renameGroup(id,v))),twice('g'+id,'刪除分類','再按一次刪除（歌會留著）',()=>{lib.removeGroup(id);go(home);}));}
  if(kind==='list'){const l=all.find(x=>x.id===id);tools.append(btn('改名',()=>ask('播放清單名稱',l.name,v=>lib.renameList(id,v))));if(all.length>1)tools.append(twice('l'+id,'刪除清單','再按一次刪除（歌會留著）',()=>{lib.removeList(id);go(home);}));}
  // In a playlist "delete" could be read as "take off the list", so several songs are deleted from the other views only.
  if(kind!=='list'&&lib.removeMany&&songs.some(t=>t.file))tools.append(btn('選取多首',()=>{picked=new Set();more='';sure='';say('');draw();}));
  tools.hidden=!tools.childElementCount;}
 /* Several songs at once: tick them, or all that are showing, then delete them together. */
 function choosing(){
  const mine=hits().filter(t=>t.file),chosen=lib.songs('local').filter(t=>picked.has(t.id)),every=mine.length>0&&mine.every(t=>picked.has(t.id)),n=chosen.length,count=el('span','ml-cap',n?'選了 '+n+' 首':'點歌名來選。站上內建的歌不能刪。');count.setAttribute('role','status');
  const all=btn(every?'取消全選':'全選這 '+mine.length+' 首',()=>{for(const t of mine)every?picked.delete(t.id):picked.add(t.id);sure='';rows();drawTools();});all.disabled=!mine.length;
  const del=btn(sure==='many'?'再按一次，刪除 '+n+' 首（'+mb(chosen.reduce((s,t)=>s+t.file.size,0))+'）':'刪除 '+n+' 首',async()=>{
   if(sure!=='many'){sure='many';drawTools();return;}
   sure='';del.disabled=true;const done=await lib.removeMany([...chosen.map(t=>t.id)]);if(done)picked=null;draw();say(done?'刪除了 '+n+' 首。':'刪除失敗，一首都沒有刪，請再試一次。');},sure==='many'?'ml-sure':'');del.disabled=!n;
  tools.append(count,all,del,btn('完成',()=>{picked=null;sure='';draw();}));}
 function rows(){
  const [kind,id]=view.split(':'),songs=lib.songs(view),hit=hits();
  list.replaceChildren(...hit.map(t=>row(t,kind,id,songs)));
  if(!hit.length)list.append(el('li','ml-note',find.trim()?'找不到，換個字試試。':kind==='local'?'還沒有自己的音樂。按「＋ 匯入音樂」選檔案，可以一次選很多首。':kind==='fav'?'按歌旁邊的 ♡ 就會收在這裡。':'這裡還沒有歌。到「'+(part?'歌曲':'全部')+'」或「我匯入的」按歌旁邊的 ⋯，就能放進來。'));
  marks();}
 function row(t,kind,id,songs){
  const li=el('li','ml-song'),b=el('button','ml-play'),name=el('b','',t.title),sub=el('span','',[t.file&&t.composer==='私人音樂'?'':t.composer,t.album,t.file?'我匯入的':t.mood].filter(Boolean).join('・')),fav=lib.isFavorite(t.id),h=btn(fav?'♥':'♡',()=>lib.favorite(t.id),'ml-icon'),m=btn('⋯',()=>{more=more===t.id?'':t.id;sure='';rows();list.querySelector('.ml-more')?.parentNode.scrollIntoView({block:'start'});},'ml-icon');
  li.dataset.id=t.id;b.type='button';b.append(name,sub);
  if(picked){const on=()=>{const p=picked.has(t.id);li.classList.toggle('picked',p);b.setAttribute('aria-pressed',p);};li.classList.add('pick');b.disabled=!t.file;b.onclick=()=>{picked.has(t.id)?picked.delete(t.id):picked.add(t.id);sure='';on();drawTools();};if(t.file)on();li.append(b);return li;}
  b.onclick=()=>{const s=player.musicState();if(s.playing&&s.track.id===t.id)player.pauseMusic();else play(t.id,view);marks();};
  h.setAttribute('aria-label','收藏 '+t.title);h.setAttribute('aria-pressed',fav);m.setAttribute('aria-label','整理 '+t.title);m.setAttribute('aria-expanded',more===t.id);li.append(b,h,m);if(more===t.id)li.append(sort(t,kind,id,songs));return li;}
 /* What can be done with one song. */
 function sort(t,kind,id,songs){
  const box=el('div','ml-more'),g=el('select','ml-field'),pick=el('label','ml-label','分類');for(const [v,n] of [['','沒有分類'],...lib.groups().map(x=>[x.id,x.name]),[NEW,'＋ 新分類……']]){const o=el('option','',n);o.value=v;g.append(o);}g.value=lib.groupOf(t.id);
  g.onchange=()=>{if(g.value===NEW)newGroup(x=>{lib.setGroup(t.id,x);});else if(!lib.setGroup(t.id,g.value))say('瀏覽器空間不足，分類沒有存到。');};pick.append(g);box.append(pick);
  const inn=el('div','ml-row');inn.append(el('span','ml-cap','放進播放清單'));for(const l of lib.lists()){const on=l.ids.includes(t.id),b=btn((on?'✓ ':'＋ ')+l.name,()=>{if(!lib.toggleInList(l.id,t.id))say('瀏覽器空間不足，清單沒有存到。');});b.setAttribute('aria-pressed',on);inn.append(b);}inn.append(btn('＋ 新清單',()=>newList(x=>{lib.toggleInList(x,t.id);})));box.append(inn);
  if(kind==='list'){const i=songs.indexOf(t),r=el('div','ml-row'),up=btn('↑ 往前',()=>lib.moveInList(id,t.id,-1)),down=btn('↓ 往後',()=>lib.moveInList(id,t.id,1));up.disabled=!i;down.disabled=i===songs.length-1;r.append(up,down);box.append(r);}
  if(t.file){const f=el('form','ml-edit'),inputs=[['title','歌名'],['composer','歌手'],['album','專輯']].map(([k,n])=>{const l=el('label','ml-label',n),i=el('input','ml-field');i.maxLength=120;i.value=k==='composer'&&t[k]==='私人音樂'?'':t[k]||'';l.append(i);f.append(l);return i;}),ok=btn('儲存',null,'primary'),r=el('div','ml-row');ok.type='submit';
   f.onsubmit=async e=>{e.preventDefault();say(await lib.edit(t.id,{title:inputs[0].value,composer:inputs[1].value,album:inputs[2].value})?'改好了。':'沒有存到，請再試一次。');};
   r.append(ok,twice('s'+t.id,'刪除這首','再按一次刪除（'+mb(t.file.size)+'）',async()=>{say(await lib.remove(t.id)?'刪除了《'+t.title+'》。':'刪除失敗，請再試一次。');}));f.append(r);box.append(f);}
  return box;}
 function marks(){const s=player.musicState();list.querySelectorAll('.ml-song').forEach(li=>{const on=li.dataset.id===s.track.id;li.classList.toggle('on',on);li.classList.toggle('playing',on&&s.playing);li.firstChild.setAttribute('aria-current',on);});}
 root.append(bar,file,status,box,chips,lists,tools,list);if(part!=='songs')root.append(el('p','ml-note','匯入的檔案存在這台裝置。登入「帳號備份」後會放進你自己的帳號，不會公開。最多 '+lib.limit+' 首，每首 100 MB 以內。清除網站資料會一起刪掉，請留著原檔。'));
 lib.watch(root,draw);draw();lib.ready().then(ok=>{if(!ok)say('讀不到之前匯入的音樂。現在匯入的歌只能播到關掉網頁為止。');if(root.isConnected)draw();});
 return {update:marks};
}
