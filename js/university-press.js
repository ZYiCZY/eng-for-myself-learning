// ECU University Press: catalogue, contents and chapter pages for the original textbooks in books/press/.
// The address (#/university/<book>/<chapter>) decides what is shown, so Back and reload keep the reader's place.
import {parseVolume,volumePages} from './press-format.js?v=20261223-press1';
import {examCard,mountExam,subjectFor} from './exam-line.js?v=20261224-exam2';
import {figureSvg} from './press-figures.js?v=20261224-press7';
export const VOLUMES=[
 {slug:'how-memory-works',level:'B1',subject:'心理學',colour:'#5b4a7d',title:'How Memory Works',subtitle:'Psychology for Better Learning',zh:'記憶怎麼運作，怎麼讀才記得久'},
 {slug:'information-systems-in-practice',level:'B2',subject:'資訊管理',colour:'#1f5b73',title:'Information Systems in Practice',subtitle:'People, Processes, Data and Technology',zh:'跟著一間虛構書店學流程、SQL、資安與評估'},
 {slug:'designing-research',level:'C1',subject:'研究方法',colour:'#7a4b2a',title:'Designing Research You Can Defend',subtitle:'From a First Question to a Final Defence',zh:'題目、測量、抽樣到口試答辯'},
 {slug:'reading-the-scene',level:'B1',subject:'鑑識科學',colour:'#36573f',title:'Reading the Scene',subtitle:'Forensic Science for Mystery Readers',zh:'古琴在暴風夜失蹤，用指紋、DNA 和玻璃破案'},
 {slug:'the-unreliable-witness',level:'B2',subject:'犯罪心理',colour:'#6b2f45',title:'The Unreliable Witness',subtitle:'Psychology for Detectives',zh:'十二個人都在場，為什麼沒人看見？'},
 {slug:'secrets-in-plain-sight',level:'B2',subject:'密碼學',colour:'#2d3e63',title:'Secrets in Plain Sight',subtitle:'Codes and Ciphers for Mystery Readers',zh:'燈塔、密信和被改過的日誌，程式可以自己跑'},
 {slug:'inside-computer-networks',level:'B1',subject:'計算機網路',colour:'#1d6a5f',title:'Inside Computer Networks',subtitle:'How a Message Finds Its Way',zh:'海邊旅館每晚兩點十三分斷網，從封包查到憑證'},
 {slug:'understanding-operating-systems',level:'B2',subject:'作業系統',colour:'#8a4a1f',title:'Understanding Operating Systems',subtitle:'The Manager Nobody Sees',zh:'博物館售票機每天同一分鐘卡死，還弄丟一筆捐款'},
 {slug:'the-art-of-data-structures',level:'B2',subject:'資料結構',colour:'#7b2d3a',title:'The Art of Data Structures',subtitle:'A Place for Everything',zh:'紅色行李箱被冒領，用雜湊表、樹和圖找出內應'},
 {slug:'following-the-money',level:'B2',subject:'會計與舞弊偵查',colour:'#3d5a2a',title:'Following the Money',subtitle:'Accounting for Detectives',zh:'帳面賺八萬卻發不出薪水，跟著鑑識會計師數箱子'},
 {slug:'why-we-buy',level:'B1',subject:'行銷與行為經濟',colour:'#a03c5a',title:'Why We Buy',subtitle:'Marketing and the Mind of the Customer',zh:'茶葉網店訂閱暴增七倍，老顧客卻都跑了'},
 {slug:'the-clockmakers-computer',level:'B1',subject:'計算機概論',colour:'#4a5a23',title:'The Clockmaker’s Computer',subtitle:'How Computers Work, from Switches to Learning Machines',zh:'鐘錶匠留下八個上鎖的抽屜，從二進位一路解到機器學習'},
 {slug:'the-night-train-database',level:'B2',subject:'資料庫',colour:'#27476e',title:'The Night Train Database',subtitle:'How to Store the Truth Once',zh:'同一個臥鋪賣給兩個人，廚房卻多送了十一份早餐'},
 {slug:'the-shortest-way-home',level:'B2',subject:'演算法',colour:'#8b3f1d',title:'The Shortest Way Home',subtitle:'Algorithms for People Who Want to Know Why',zh:'古書每週送修都輕了十一公克，用二分搜尋一路追到圖論'},
 {slug:'what-the-numbers-admit',level:'B2',subject:'統計學',colour:'#5c2f6b',title:'What the Numbers Admit',subtitle:'Statistics for People Who Have to Decide',zh:'小鎮摸彩老是大號碼中獎，是運氣還是有人早就知道'}
];
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const books=new Map();
async function load(slug){
 if(!books.has(slug)){
  const pending=fetch('./books/press/'+slug+'.txt?v=20261224-press7').then(r=>{if(!r.ok)throw Error('下載失敗（'+r.status+'）');return r.text();}).then(parseVolume);
  books.set(slug,pending);pending.then(b=>books.set(slug,b),()=>books.delete(slug));
 }
 return books.get(slug);
}
const key=(slug,ch)=>'press:'+slug+':'+ch;
const link=(slug,ch)=>'#/university'+(slug?'/'+slug:'')+(ch?'/'+ch:'');
export function chapterState(log,slug,ch){
 const s=log[key(slug,ch)]||{};
 return {answers:s.answers&&typeof s.answers==='object'?s.answers:{},writing:typeof s.writing==='string'?s.writing:'',done:!!s.done};
}
export function volumeProgress(log,slug){
 const entries=Object.entries(log).filter(([k])=>k.startsWith('press:'+slug+':')).map(([k,s])=>({ch:Number(k.split(':')[2]),done:!!s?.done,at:s?.updatedAt||''})).filter(x=>x.ch>0);
 return {done:entries.filter(x=>x.done).length,last:entries.sort((a,b)=>b.at.localeCompare(a.at))[0]?.ch||0};
}
const cover=v=>'<span class="up-cover" style="--press:'+v.colour+'" aria-hidden="true"><b>'+v.level+'</b><strong>'+e(v.title)+'</strong><small>ECU University Press</small></span>';
const words=text=>text.split(/([A-Za-z][A-Za-z'’-]*)/).map((part,i)=>i%2?'<span data-press-word="'+e(part.replace(/’/g,"'").replace(/['-]+$/,''))+'">'+e(part)+'</span>':e(part).replace(/\[(\d+)\]/g,'<a class="up-cite" href="#up-ref-$1" data-press-ref="$1" aria-label="參考文獻 $1">[$1]</a>')).join('');
const spoken=text=>text.replace(/\s*\[\d+\]/g,'');
const listen=(text,kind='text')=>'<button type="button" class="up-listen" data-press-listen="'+kind+'" data-speak="'+e(spoken(text))+'" aria-label="'+(kind==='text'?'朗讀這一段':'朗讀 '+e(text))+'">▶</button>';
const paragraph=text=>'<p>'+words(text)+' '+listen(text)+'</p>';
export function volumeCards(log={}){
 return VOLUMES.map(v=>{
  const p=volumeProgress(log,v.slug);
  return '<a class="card up-volume" href="'+link(v.slug)+'" data-press-volume="'+v.slug+'" style="--press:'+v.colour+'">'+cover(v)+'<span class="up-about"><small>'+v.level+' · '+v.subject+' · 8 章</small><strong>'+e(v.title)+'</strong><span>'+e(v.zh)+'</span>'+(p.last?'<small class="up-count">已完成 '+p.done+'／8 章</small>':'')+'</span></a>';
 }).join('');
}
function catalogue(log){
 return '<section class="card up-head"><div class="eyebrow">ECU UNIVERSITY PRESS</div><h1>自編專業教材</h1><p>全英文正文，加上圖解、案例、詞彙和練習。點任何英文字可以查，段落後的 ▶ 可以聽。</p></section>'+examCard(log)+'<div class="up-shelf">'+volumeCards(log)+'</div><section class="card"><h2>計算機科學短讀</h2><p>網路、作業系統與資料結構的完整版在上面；原本的精簡版仍可在圖書館 3F 閱讀。</p><button type="button" class="btn" data-entry="reading">前往圖書館</button></section>';
}
function contents(v,book,log){
 const exam=subjectFor(v.slug),p=volumeProgress(log,v.slug),next=p.last&&!chapterState(log,v.slug,p.last).done?p.last:Array.from({length:book.chapters.length},(_,i)=>i+1).find(i=>!chapterState(log,v.slug,i).done)||1;
 return '<a class="btn" href="'+link()+'">← 全部教材</a><section class="card up-title" style="--press:'+v.colour+'">'+cover(v)+'<div><div class="eyebrow">'+v.level+' · '+v.subject+'</div><h1>'+e(book.title)+'</h1><p class="up-sub">'+e(book.subtitle)+'</p><p>'+e(book.intro)+'</p><p class="small muted">'+book.chapters.length+' 章，約 '+volumePages(book)+' 頁（以每頁 300 個英文字估算）</p><div class="row"><a class="btn primary" href="'+link(v.slug,next)+'">'+(p.last?'繼續第 '+next+' 章':'開始閱讀')+'</a><button type="button" class="btn" data-open-press="'+v.slug+'">加入書架</button>'+(exam?'<a class="btn" href="#/university/exam/'+exam.id+'">中文重點與練習</a>':'')+'</div></div></section><section class="card"><h2>Contents</h2><ol class="up-contents">'+book.chapters.map((c,i)=>'<li><a href="'+link(v.slug,i+1)+'"><b>'+(i+1)+'</b><span>'+e(c.title)+'</span>'+(chapterState(log,v.slug,i+1).done?'<small>已完成</small>':'')+'</a></li>').join('')+'</ol></section>'+references(book.refs)+'<p class="small muted">本書由 ECU 以 AI 協助編寫，尚未經學科專家審訂。書中人物、公司與案例為虛構，研究結果請以所列文獻原文為準。</p>';
}
const references=refs=>'<details class="card up-refs"><summary>References · 參考文獻（'+refs.length+'）</summary><ol>'+refs.map(r=>'<li id="up-ref-'+r.n+'" value="'+r.n+'" tabindex="-1">'+e(r.text)+(r.url?' <a href="'+e(r.url)+'" target="_blank" rel="noopener noreferrer">開啟來源 ↗</a>':'')+'</li>').join('')+'</ol></details>';
function quizItem(q,i,pick){
 const done=Number.isInteger(pick);
 return '<fieldset class="up-question" data-press-question="'+i+'"><legend>'+(i+1)+'. '+e(q.prompt)+'</legend>'+q.options.map((o,n)=>'<button type="button" class="up-option'+(done&&n===q.answer?' is-right':done&&n===pick?' is-wrong':'')+'" data-press-pick="'+n+'"'+(done?' disabled':'')+'>'+e(o)+(done&&n===q.answer?' <b>✓ 正解</b>':done&&n===pick?' <b>你的答案</b>':'')+'</button>').join('')+(done?'<p class="up-why" role="status">'+(pick===q.answer?'答對了。':'再看一次。')+e(q.why)+'</p>':'')+'</fieldset>';
}
function chapterHtml(v,book,ch,log){
 const c=book.chapters[ch-1],s=chapterState(log,v.slug,ch);let figure=0,table=0;
 const block=(b,at)=>{switch(b.type){
  case 'section':return '<h2>'+e(b.title)+'</h2>';
  case 'p':return paragraph(b.text);
  case 'figure':return '<figure class="up-fig">'+figureSvg(b.id,b.caption)+'<figcaption><b>Figure '+ch+'.'+(++figure)+'</b> '+e(b.caption)+'</figcaption></figure>';
  case 'table':return '<figure class="up-tablewrap"><figcaption><b>Table '+ch+'.'+(++table)+'</b> '+e(b.caption)+'</figcaption><table class="up-table"><thead><tr>'+b.head.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map((x,i)=>'<td data-label="'+e(b.head[i])+'">'+words(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></figure>';
  case 'code':return b.lang==='output'?'<div class="up-code is-output"><small>Output</small><pre tabindex="0">'+e(b.text)+'</pre></div>':'<div class="up-code"><small>'+e(b.lang==='python'?'Python':b.lang)+'<button type="button" data-press-copy="'+at+'">複製</button></small><pre tabindex="0"><code>'+e(b.text)+'</code></pre></div>';
  case 'key':return '<aside class="up-key"><b>Key idea</b>'+b.lines.map(paragraph).join('')+'</aside>';
  case 'case':return '<section class="up-case"><small>Case · 虛構案例</small><h3>'+e(b.title)+'</h3>'+b.lines.map(paragraph).join('')+'</section>';
  case 'words':return '<section class="up-part"><h2>Vocabulary</h2><ul class="up-words">'+b.items.map((w,i)=>'<li><div><strong>'+e(w.word)+'</strong> <small>'+e(w.pos)+'</small> '+listen(w.word,'word')+'<button type="button" class="btn sm" data-press-save="'+i+'" aria-label="把 '+e(w.word)+' 加入單字庫">加入單字庫</button></div><p>'+e(w.zh)+'</p><p>'+e(w.en)+'</p><p class="up-coll">'+e(w.coll)+'</p></li>').join('')+'</ul></section>';
  case 'quiz':return '<section class="up-part"><h2>Check your understanding</h2><div data-press-quiz>'+b.items.map((q,i)=>quizItem(q,i,s.answers[i])).join('')+'</div><button type="button" class="btn sm" data-press-retry>重新作答</button></section>';
  case 'write':return '<section class="up-part"><h2>Write</h2><p>'+words(b.prompt)+'</p><textarea class="field" data-press-writing aria-label="你的英文回答" placeholder="Write 2 to 4 sentences." maxlength="6000">'+e(s.writing)+'</textarea><p class="small muted" data-press-saved role="status">'+(s.writing?'已存在這台裝置':'會自動存在這台裝置')+'</p><details class="up-model"><summary>看參考寫法</summary>'+paragraph(b.model)+'</details></section>';
  default:return '';
 }};
 const nav='<nav class="up-nav" aria-label="章節">'+(ch>1?'<a class="btn" href="'+link(v.slug,ch-1)+'">← 上一章</a>':'<span></span>')+(ch<book.chapters.length?'<a class="btn" href="'+link(v.slug,ch+1)+'">下一章 →</a>':'<a class="btn" href="'+link(v.slug)+'">回目錄</a>')+'</nav>';
 return '<a class="btn" href="'+link(v.slug)+'">← 目錄</a><article class="card up-chapter" lang="en" data-press-title="'+e(book.title)+'" style="--press:'+v.colour+'"><header><small>'+e(book.title)+' · Chapter '+ch+'</small><h1>'+e(c.title)+'</h1><div class="up-goals"><b>In this chapter you will</b><ul>'+c.goals.map(g=>'<li>'+e(g)+'</li>').join('')+'</ul></div></header>'+c.blocks.map(block).join('')+'<div class="up-finish"><button type="button" class="btn primary" data-press-done aria-pressed="'+s.done+'">'+(s.done?'已完成（點一下取消）':'完成本章')+'</button></div>'+nav+'</article>'+references(book.refs);
}
// The sentence of this chapter that uses the word, so the saved card has a real context.
export function exampleFor(chapter,word){
 const stem=word.toLowerCase().replace(/(e|y)$/,''),find=/[^.!?]*[.!?]+["”’]?/g;
 for(const b of chapter.blocks)for(const t of b.type==='p'?[b.text]:b.lines||[])for(const s of spoken(t).match(find)||[])if(s.toLowerCase().split(/[^a-z-]+/).some(w=>w.startsWith(stem)))return s.trim();
 return '';
}
export function mountUniversity(root,{log,save,addWord,notify,stopAudio}){
 let parts;try{parts=decodeURIComponent(location.hash).slice(2).split('/');}catch{parts=[];}
 if(parts[1]==='exam'){mountExam(root,parts.slice(2),{log,save,notify,volumes:VOLUMES});return;}
 const v=VOLUMES.find(x=>x.slug===parts[1]),wanted=Number(parts[2])||0;
 if(!v){root.innerHTML=catalogue(log());return;}
 const show=book=>{
  if(!root.isConnected)return;
  const ch=Number.isInteger(wanted)&&wanted>=1&&wanted<=book.chapters.length?wanted:0;
  root.innerHTML=ch?chapterHtml(v,book,ch,log()):contents(v,book,log());
  bind(root,v,book,ch,{log,save,addWord,notify,stopAudio});
 };
 const ready=books.get(v.slug);
 if(ready&&!(ready instanceof Promise)){show(ready);return;}
 root.innerHTML='<section class="card"><p role="status">教材載入中…</p></section>';
 load(v.slug).then(show).catch(err=>{
  console.warn('Textbook unavailable',err);if(!root.isConnected)return;
  root.innerHTML='<section class="card"><p role="status">教材沒有載入成功，學習紀錄沒有變動。</p><div class="row"><button type="button" class="btn primary">再試一次</button><a class="btn" href="'+link()+'">全部教材</a></div></section>';
  root.querySelector('button').onclick=()=>mountUniversity(root,{log,save,addWord,notify,stopAudio});
 });
}
function bind(root,v,book,ch,{log,save,addWord,notify,stopAudio}){
 const refs=root.querySelector('.up-refs');
 const chapter=book.chapters[ch-1],quiz=chapter?.blocks.find(b=>b.type==='quiz')?.items||[],vocabulary=chapter?.blocks.find(b=>b.type==='words')?.items||[];
 const store=data=>{const ok=save(key(v.slug,ch),{kind:'press',...data});if(!ok)notify('沒有存成功，請確認瀏覽器的儲存空間');return ok;};
 // Opening a chapter is what makes it the place to resume.
 if(ch)save(key(v.slug,ch),{kind:'press'});
 const paint=(i,pick)=>{const old=root.querySelector('[data-press-question="'+i+'"]');old.outerHTML=quizItem(quiz[i],i,pick);};
 // Only the browser voice reads whole paragraphs, so its own state says when one has ended.
 let timer=0;
 const quiet=()=>{clearInterval(timer);root.querySelectorAll('.up-listen.is-playing').forEach(b=>{b.classList.remove('is-playing');b.textContent='▶';});};
 const playing=b=>{quiet();b.classList.add('is-playing');b.textContent='■';const since=Date.now();timer=setInterval(()=>{if(!b.isConnected||Date.now()-since>2500&&!window.speechSynthesis?.speaking)quiet();},500);};
 root.onclick=async event=>{
  const t=event.target,b=t.closest('button,a'),d=b?.dataset||{};
  if(d.pressRef){event.preventDefault();refs.open=true;const item=root.querySelector('#up-ref-'+d.pressRef);item.scrollIntoView({block:'center'});item.focus({preventScroll:true});return;}
  if(d.pressListen!==undefined&&b.classList.contains('is-playing')){event.stopPropagation();quiet();stopAudio();return;}
  if(d.pressListen==='text')playing(b);
  if(d.pressPick!==undefined){
   const i=Number(b.closest('[data-press-question]').dataset.pressQuestion),pick=Number(d.pressPick),answers=chapterState(log(),v.slug,ch).answers;
   if(!Number.isInteger(answers[i])&&store({answers:{...answers,[i]:pick}}))paint(i,pick);
   return;
  }
  if(d.pressRetry!==undefined){if(store({answers:{}}))quiz.forEach((q,i)=>paint(i));return;}
  if(d.pressSave!==undefined){
   const w=vocabulary[Number(d.pressSave)],r=addWord({...w,example:exampleFor(chapter,w.word),bookTitle:book.title});
   if(r.ok){b.textContent='已加入';b.disabled=true;}else notify(r.error);
   return;
  }
  if(d.pressCopy!==undefined){try{await navigator.clipboard.writeText(chapter.blocks[Number(d.pressCopy)].text);notify('已複製程式碼');}catch{notify('瀏覽器不允許複製，請長按選取');}return;}
  if(d.pressDone!==undefined){const done=!chapterState(log(),v.slug,ch).done;if(store({done})){b.setAttribute('aria-pressed',String(done));b.textContent=done?'已完成（點一下取消）':'完成本章';}}
 };
 const writing=root.querySelector('[data-press-writing]');
 if(writing)writing.oninput=()=>{root.querySelector('[data-press-saved]').textContent=store({writing:writing.value})?'已存在這台裝置':'沒有存成功';};
}
