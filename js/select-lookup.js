// Long-press (or drag) over English text on any page: a small bar shows the meaning straight away.
// The novel reader already has its own bar, so there the meaning is written into that one.
const clean=s=>String(s||'').replace(/\s+/g,' ').replace(/’/g,"'").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g,'');
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=text;return n;};
const btn=(text,fn,cls='btn sm')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
const MAX_WORDS=6;
let bar=null,timer=0,request=0,shown='';

export function selectedEnglish(){
 const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return null;
 const node=sel.getRangeAt(0).startContainer,at=node.nodeType===1?node:node.parentElement;
 if(!at||at.closest('input,textarea,select,[contenteditable="true"],dialog,.lookup-bar,.reader-selection'))return null;
 const text=clean(sel);if(!/[A-Za-z]/.test(text))return null;
 const local=!!at.closest('[data-private-text]'); // private threads: neither the sentence nor the words leave this site
 return {text,at,local,context:local?'':(at.closest('p,li,td,blockquote,h1,h2,h3')?.textContent||text).replace(/\s+/g,' ').trim().slice(0,600)};
}
// The bar must not cover the word it explains.
function uncover(box){
 const sel=getSelection();if(!box?.isConnected||!sel.rangeCount||sel.isCollapsed||document.querySelector('.paper-paginated'))return;
 const over=sel.getRangeAt(0).getBoundingClientRect().bottom+16-box.getBoundingClientRect().top;
 if(over>0&&over<innerHeight)scrollBy({top:over,behavior:'instant'});
}
function close(){request++;shown='';bar?.remove();bar=null;}

async function fill(out,{text,context,local},{lookup,onMore,onSettings,onKeep}){
 const id=++request,here=()=>id===request&&out.isConnected;
 out.replaceChildren();
 if(text.split(' ').length>MAX_WORDS){out.append(el('p','small muted','選太長了。縮短到一個單字或片語，就會出現中文意思。'));return;}
 out.append(el('p','small muted','查詢中…'));
 let r=null,failed=false;try{r=await lookup(text,local);}catch{failed=true;}
 if(!here())return;
 const row=el('div','row');
 if(r?.zh||r?.en){
  const lines=(r.zh||r.en).split('\n').map(s=>s.trim()).filter(Boolean);
  if(r.matchedAs)out.replaceChildren(el('p','small muted','原形：'+r.matchedAs));else out.replaceChildren();
  if(r.phonetic)out.append(el('p','small muted','/'+r.phonetic.replace(/^\/|\/$/g,'')+'/'));
  const p=el('p','lookup-zh',lines.slice(0,4).join('\n'));if(!r.zh)p.lang='en';out.append(p);
  if(local){if(onKeep&&r.zh)row.append(btn('加入單字庫（會跟帳號同步）',e=>{const b=e.currentTarget;b.disabled=true;b.textContent=onKeep(r)?'已加入':'沒有存進去';},'btn sm primary'));}
  else if(onMore)row.append(btn('完整解釋／加入單字',()=>{close();onMore(text,context);},'btn sm primary'));
 }else if(failed||r?.unreachable){
  out.replaceChildren(el('p','','現在連不上字典，這台裝置也沒有這個字的離線資料。連上網路就能查；想在沒網路時也能查，請先下載離線字典。'));
  row.append(btn('再試一次',()=>fill(out,{text,context,local},{lookup,onMore,onSettings,onKeep}),'btn sm primary'));
  if(onSettings)row.append(btn('離線字典',()=>{close();onSettings();}));
 }else{
  out.replaceChildren(el('p','','字典裡沒有「'+text+'」。'));
  const a=el('a','btn sm',local?'到劍橋字典查 ↗（會送出這幾個字）':'到劍橋字典查 ↗');a.target='_blank';a.rel='noopener noreferrer';a.href='https://dictionary.cambridge.org/search/direct/?datasetsearch=english-chinese-traditional&q='+encodeURIComponent(text);row.append(a);
 }
 if(row.childElementCount)out.append(row);
}

export function mountSelectLookup(options){
 const check=()=>{
  const picked=selectedEnglish();if(!picked)return;
  if(picked.at.closest('.paper-leisure'))return; // 純閱讀 turns the study tools off
  const own=picked.at.closest('#novelReaderText')&&document.getElementById('readerSelectionMeaning');
  if(own){
   close();if(own.dataset.word===picked.text&&own.childElementCount)return;
   own.dataset.word=picked.text;void fill(own,picked,{lookup:options.lookup,onSettings:options.onSettings}).then(()=>uncover(own.closest('.reader-selection')));return;
  }
  if(bar&&shown===picked.text)return;
  close();shown=picked.text;
  bar=el('section','lookup-bar');bar.setAttribute('aria-label','選取查字');
  const top=el('div','lookup-top'),word=el('strong','',picked.text.length>80?picked.text.slice(0,80)+'…':picked.text),x=btn('×',close),out=el('div','lookup-out');
  word.lang='en';x.setAttribute('aria-label','關閉');out.setAttribute('role','status');
  top.append(word,x);bar.append(top,out);document.body.append(bar);const mine=bar;void fill(out,picked,options).then(()=>uncover(mine));
 };
 document.addEventListener('selectionchange',()=>{clearTimeout(timer);timer=setTimeout(check,350);});
 // The bar outlives the selection, because a tap on it clears the selection on a phone.
 document.addEventListener('click',e=>{if(bar&&!bar.contains(e.target)&&!selectedEnglish())close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 addEventListener('hashchange',close);addEventListener('popstate',close);
}
