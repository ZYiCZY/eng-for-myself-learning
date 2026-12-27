// The guided detective game: one small task per screen, always with a hint and a way forward.
// Progress lives beside the older records in ecu_studio_v1; nothing written by earlier versions is removed.
import {DETECTIVE_CASES} from './detective-cases.js?v=20261225-desk1';
import {BIG_CASES,bigKey,bigImage,bigProgress,bigPercent,mountBigCase} from './detective-big.js?v=20261227-big1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const STEP={
 search:['🔍','找線索','在圖裡找出下面這幾樣東西，點它。'],
 talk:['💬','問證人','點問題來問，三個都問完再回答一題。'],
 order:['🕰','排時間','哪一件事最早發生？從最早的開始，一件一件點。'],
 lie:['🤥','抓謊話','這幾句話裡有一句是假的。對照線索本，點出那句謊話。'],
 listen:['🎧','聽證詞','按播放聽一段話，再回答問題。可以重聽，也可以放慢。'],
 match:['🧩','配對',''],
 code:['🔐','解密碼','讀英文提示，按出四個數字。'],
 accuse:['👉','指認','選出你認為的那個人，再拿出證據。'],
 report:['📝','寫報告','從下面選字，把結案報告填完。'],
 files:['🗂','看紀錄','把每一份紀錄都點開來讀。'],
 pair:['🔗','找證據','選出最能說明真相的兩份紀錄。'],
 pick:['⚖️','下結論','哪一個說法最有證據支持？']
};
const LETTERS='ABCD';
const OPEN='ecu_detective_open',ZH='ecu_detective_zh';
const session={get:k=>{try{return sessionStorage.getItem(k)||'';}catch{return '';}},set:(k,v)=>{try{sessionStorage.setItem(k,v);}catch{}}};
export const openCase=()=>session.get(OPEN);
export const setOpenCase=id=>session.set(OPEN,id||'');
export const deskKey=id=>'detective:'+id;
// Stable shuffle: the same case always shows the same order, and never the solved one.
export function shuffled(n,seed=1){
 const a=[...Array(n).keys()].sort((x,y)=>((x*7+seed*5+3)%11)-((y*7+seed*5+3)%11)||x-y);
 return n>1&&a.every((v,i)=>v===i)?[...a.slice(1),a[0]]:a;
}
export const starsFor=slips=>slips<=1?3:slips<=4?2:1;
export function caseProgress(key,total,log=studioLog()){
 const s=log[key]||{},step=Number.isInteger(s.gStep)?Math.max(-1,Math.min(total,s.gStep)):-1;
 return {...s,gStep:step,gFound:Array.isArray(s.gFound)?s.gFound.filter(x=>typeof x==='string'):[],gSlips:Math.max(0,Number(s.gSlips)||0),gHints:Math.max(0,Number(s.gHints)||0),gStars:Math.max(0,Math.min(3,Number(s.gStars)||0)),solved:!!s.solved};
}
// One of the twelve short original cases, told through the same steps.
export function fromOriginal(row,extra,i,region){
 const split=t=>{const at=t.indexOf(' — ');return at<0?['',t]:[t.slice(0,at),t.slice(at+3)];};
 const records=row[3].map((t,j)=>({time:split(t)[0],en:split(t)[1],zh:extra.records[j]}));
 return {id:'original-'+i,region,title:row[0],zh:row[1],cover:i,intro:[row[2],extra.intro],records,steps:[
  {type:'files'},
  {type:'lie',whoName:extra.who,record:extra.clue,wrong:extra.wrong,lines:extra.lines,why:extra.lieWhy},
  {type:'order',items:records.map(r=>[r.en,r.zh])},
  {type:'pair',support:row[6]},
  {type:'pick',q:['Which explanation is best supported?','哪個解釋最有證據支持？'],options:row[4].map((o,j)=>[o,extra.options[j]]),answer:row[5],why:extra.why}],
  end:[row[7],extra.why],words:row[8].split(';').map(w=>w.split(' · ').map(x=>x.trim())).map(([w,zh])=>[w,'','',zh,''])};
}
const face=(cell,cls='')=>'<span class="dt-face '+cls+'" aria-hidden="true" style="background-position:'+(cell%5)*25+'% '+Math.floor(cell/5)*50+'%"></span>';
const scene=c=>'./assets/mystery/scenes/'+c.img+'.webp';

const live=new Map();
const fresh=()=>({done:false,say:'',good:false,tries:0,asked:[],opened:[],order:[],marks:[],gone:[],code:'',q:0,last:'',pulse:-1,text:false,proof:false,shown:false});

export function mountGuidedCase(root,c,{key,exit,next,addWord,notify=()=>{},speak,stop=()=>{},paint,exportNotes}={}){
 const total=c.steps.length;
 let spoke=false;
 const zhOn=()=>session.get(ZH)==='1';
 const state=()=>caseProgress(key,total);
 const save=patch=>{if(saveStudio(key,{kind:'detective-case',...patch}))return true;notify('進度存不進這台裝置，請檢查儲存空間');return false;};
 const now=()=>{if(!live.has(key))live.set(key,fresh());return live.get(key);};
 const quiet=()=>{if(spoke){spoke=false;stop();}};
 const accent=c.region==='us'?'en-US':'en-GB';
 const t=(pair,tag='p',cls='')=>'<'+tag+' class="dt-en '+cls+'" lang="en">'+esc(pair[0])+'</'+tag+'>'+(zhOn()&&pair[1]?'<'+tag+' class="dt-zh">'+esc(pair[1])+'</'+tag+'>':'');
 const inline=pair=>'<span class="dt-en" lang="en">'+esc(pair[0])+'</span>'+(zhOn()&&pair[1]?'<span class="dt-zh">'+esc(pair[1])+'</span>':'');
 const act=(k,label,cls='btn',extra='')=>'<button type="button" class="'+cls+'" data-dt="'+k+'" '+extra+'>'+label+'</button>';
 const listenBtn=text=>speak?act('say','🔊','dt-say','data-text="'+esc(text)+'" aria-label="朗讀這句英文"'):'';
 const clueText=k=>{const x=c.clues[k];return {name:[x[0],x[1]],body:[x[2],x[3]]};};
 const recordText=j=>({name:['Record '+LETTERS[j]+(c.records[j].time?' · '+c.records[j].time:''),''],body:[c.records[j].en,c.records[j].zh]});

 // Everything the player has learned so far, so nobody has to remember it.
 function notebook(s,l){
  const out=[];
  c.steps.forEach((st,i)=>{
   const past=i<s.gStep,here=i===s.gStep;
   if(!past&&!here)return;
   if(st.type==='search')for(const [k] of st.find)if(past||s.gFound.includes(k))out.push(clueText(k));
   if(st.type==='files')c.records.forEach((r,j)=>{if(past||l.opened.includes(j))out.push(recordText(j));});
   if(st.type==='talk')st.qa.forEach((q,j)=>{if(past||l.asked.includes(j))out.push({name:[st.whoName||c.people[st.who][0],''],body:[q[2],q[3]]});});
   if(past&&st.type==='listen')out.push({name:[c.people[st.who][0]+' · message','留言'],body:[st.text,st.zh]});
   if(past&&st.type==='code')out.push({name:['the safe','保險箱'],body:st.reveal});
   if(past&&st.type==='match')st.left.forEach((x,j)=>out.push({name:[st.hints?x[0]:st.right[st.answer[j]],''],body:st.hints?[st.right[st.answer[j]],'']:x}));
  });
  return out;
 }
 const option=(list,answer,l,k)=>'<div class="dt-options">'+list.map((o,i)=>act(k,inline(o),'dt-option'+(l.gone.includes(i)?' is-wrong':'')+(l.done&&i===answer?' is-right':''),'data-i="'+i+'"'+(l.gone.includes(i)||l.done?' disabled':''))).join('')+'</div>';

 const draw={
  search(st,l,s){
   const left=st.find.filter(([k])=>!s.gFound.includes(k)),last=l.last&&clueText(l.last);
   return '<div class="dt-scene"><img src="'+scene(c)+'" alt="案發現場" data-dt="nothing">'+st.find.map(([k,x,y,w,h],i)=>{
     const got=s.gFound.includes(k);
     return act('spot',got?'✓':'','dt-spot'+(got?' is-found':'')+(l.pulse===i&&!got?' is-hint':''),'data-i="'+i+'" style="left:'+(x+w/2)+'%;top:'+(y+h/2)+'%;width:max('+w+'%,44px);height:max('+h+'%,44px)" aria-label="'+(got?esc(c.clues[k][1]):'可疑的地方 '+(i+1))+'"');}).join('')+'</div>'+
    '<ul class="dt-find" aria-label="要找的東西">'+st.find.map(([k])=>'<li class="'+(s.gFound.includes(k)?'is-found':'')+'">'+(s.gFound.includes(k)?'✓ ':'')+inline([c.clues[k][0],c.clues[k][1]])+'</li>').join('')+'</ul>'+
    (last?'<article class="dt-card dt-pop">'+t(last.name,'strong')+t(last.body)+listenBtn(last.body[0])+'</article>':'')+(left.length&&last?'<p class="small muted">還有 '+left.length+' 樣。</p>':'');
  },
  files(st,l){
   return '<div class="dt-files">'+shuffled(c.records.length,c.cover+2).map(j=>l.opened.includes(j)?'<article class="dt-card dt-pop">'+t(recordText(j).name,'strong')+t(recordText(j).body)+listenBtn(c.records[j].en)+'</article>':act('file','<span aria-hidden="true">🗂</span> 紀錄 '+LETTERS[j]+'<small>點開來讀</small>','dt-file','data-i="'+j+'"')).join('')+'</div>';
  },
  talk(st,l){
   const all=l.asked.length===st.qa.length,p=st.who!=null?c.people[st.who]:null;
   return '<div class="dt-who">'+(p?face(p[2]):'<span class="dt-face dt-noface" aria-hidden="true">🎩</span>')+'<div><strong lang="en">'+esc(p?p[0]:st.whoName)+'</strong><small>'+esc(p?p[1]:st.whoZh)+'</small></div></div><div class="dt-chat" aria-live="polite">'+
    l.asked.map(j=>'<div class="dt-me">'+inline([st.qa[j][0],st.qa[j][1]])+'</div><div class="dt-them">'+inline([st.qa[j][2],st.qa[j][3]])+listenBtn(st.qa[j][2])+'</div>').join('')+'</div>'+
    (all?'<div class="dt-ask">'+t(st.check.q,'p','dt-q')+option(st.check.options,st.check.answer,l,'check')+'</div>':
     '<div class="dt-options">'+st.qa.map((q,j)=>l.asked.includes(j)?'':act('ask',inline([q[0],q[1]]),'dt-option','data-i="'+j+'"')).join('')+'</div>');
  },
  order(st,l){
   return '<ol class="dt-order">'+l.order.map(j=>'<li>'+inline(st.items[j])+'</li>').join('')+'</ol>'+(l.done?'':'<div class="dt-options">'+shuffled(st.items.length,(c.cover||c.title.length)+4).filter(j=>!l.order.includes(j)).map(j=>act('order',inline(st.items[j]),'dt-option'+(l.pulse===j?' is-hint':'')+(l.last===j?' is-shake':''),'data-i="'+j+'"')).join('')+'</div>');
  },
  lie(st,l){
   const p=st.who!=null?c.people[st.who]:null,clue=st.clue?clueText(st.clue):recordText(st.record);
   return '<div class="dt-who">'+(p?face(p[2]):'<span class="dt-face dt-noface" aria-hidden="true">🗣</span>')+'<div><strong lang="en">'+esc(p?p[0]:st.whoName)+'</strong><small>'+(p?esc(p[1]):'相關的人')+'說：</small></div></div>'+
    option(st.lines,st.wrong,l,'lie').replace('dt-options','dt-options dt-quotes')+(l.shown||l.done?'<article class="dt-card">'+t(clue.name,'strong')+t(clue.body)+'</article>':'');
  },
  listen(st,l){
   const p=c.people[st.who],q=st.qs[l.q];
   return '<div class="dt-who">'+face(p[2])+'<div><strong lang="en">'+esc(p[0])+'</strong><small>'+esc(p[1])+'的留言（AI 語音）</small></div></div><div class="dt-play">'+act('play','▶ 播放','btn primary')+act('slow','🐢 慢一點')+act('text',l.text||l.done?'收起文字':'聽不到？看文字','btn','aria-pressed="'+!!(l.text||l.done)+'"')+'</div>'+
    (l.text||l.done?'<article class="dt-card">'+t([st.text,st.zh])+'</article>':'')+'<div class="dt-ask"><p class="small muted">第 '+(l.q+1)+' 題，共 '+st.qs.length+' 題</p>'+t(q.q,'p','dt-q')+option(q.options,q.answer,l,'heard')+'</div>';
  },
  match(st,l){
   return (st.hints?st.hints.map(h=>'<article class="dt-card">'+t(h)+'</article>').join(''):'')+'<div class="dt-match">'+st.left.map((x,i)=>'<div role="group" aria-label="'+esc(x[0])+'"><div>'+inline(x)+'</div><div class="dt-choices">'+st.right.map((r,j)=>act('match','<span lang="en">'+esc(r)+'</span>','dt-chip'+(l.marks[i]===j?' is-on':''),'data-i="'+i+'" data-j="'+j+'" aria-pressed="'+(l.marks[i]===j)+'"'+(l.done?' disabled':''))).join('')+'</div></div>').join('')+'</div>';
  },
  code(st,l){
   const shown=l.done?st.answer:l.code;
   return t(st.ask)+'<ol class="dt-lines">'+st.lines.map(x=>'<li>'+inline(x)+'</li>').join('')+'</ol><div class="dt-safe"><div class="dt-digits" aria-live="polite" aria-label="目前輸入 '+(shown||'空白')+'">'+[0,1,2,3].map(i=>'<span>'+(shown[i]||'·')+'</span>').join('')+'</div>'+(l.done?'<article class="dt-card dt-pop">'+t(st.reveal)+'</article>':'<div class="dt-keys">'+['1','2','3','4','5','6','7','8','9','⌫','0'].map(k=>act('key',k,'dt-key','data-key="'+k+'"'+(k==='⌫'?' aria-label="刪除"':''))).join('')+'</div>')+'</div>';
  },
  accuse(st,l){
   if(!l.proof)return t(st.ask,'p','dt-q')+'<div class="dt-suspects">'+c.people.map((p,i)=>act('accuse',face(p[2],'is-big')+'<strong lang="en">'+esc(p[0])+'</strong><small>'+esc(p[1])+'</small>','dt-suspect'+(l.gone.includes(i)?' is-wrong':''),'data-i="'+i+'"'+(l.gone.includes(i)?' disabled':''))).join('')+'</div>';
   const p=c.people[st.culprit];
   return '<div class="dt-who">'+face(p[2],'is-big')+'<div><strong lang="en">'+esc(p[0])+'</strong><small>就是這個人。現在拿出證據。</small></div></div>'+t(st.proofAsk,'p','dt-q')+option(st.proofs.map(k=>[c.clues[k][0]+' — '+c.clues[k][2],c.clues[k][1]+'：'+c.clues[k][3]]),st.proofs.indexOf(st.proof),l,'proof');
  },
  report(st,l){
   const bank=reportBank(st);
   const body=esc(st.text).replace(/\{(\d)\}/g,(m,n)=>{const w=l.marks[n];return act('blank',w!=null?esc(bank[w]):'____','dt-blank'+(w!=null?' is-on':''),'data-i="'+n+'"'+(l.done||w==null?' disabled':'')+' aria-label="第 '+(Number(n)+1)+' 格'+(w!=null?'：'+esc(bank[w]):'，空白')+'"');});
   return '<div class="dt-report" lang="en">'+body+'</div>'+(zhOn()?'<p class="dt-zh">'+esc(st.zh)+'</p>':'')+(l.done?'':'<div class="dt-choices">'+bank.map((w,i)=>act('word','<span lang="en">'+esc(w)+'</span>','dt-chip','data-i="'+i+'"'+(l.marks.includes(i)?' disabled':''))).join('')+'</div>');
  },
  pair(st,l){
   return '<div class="dt-files">'+c.records.map((r,j)=>act('pair',t(recordText(j).name,'strong')+inline(recordText(j).body),'dt-option'+(l.marks.includes(j)?' is-on':'')+(l.done&&st.support.includes(j)?' is-right':'')+(l.pulse===j?' is-hint':''),'data-i="'+j+'" aria-pressed="'+l.marks.includes(j)+'"'+(l.done?' disabled':''))).join('')+'</div>';
  },
  pick(st,l){return t(st.q,'p','dt-q')+option(st.options,st.answer,l,'pick');}
 };
 function reportBank(st){const all=[...st.answers,...st.extra];return shuffled(all.length,st.text.length).map(i=>all[i]);}

 function render(top=false){
  const s=state(),l=now(),focus=document.activeElement?.closest?.('[data-dt]'),again=root.contains(focus)?[focus.dataset.dt,focus.dataset.i,focus.dataset.j,focus.dataset.key,focus.dataset.text]:null;
  root.dataset.playing='1';root.classList.add('dt');
  const bar='<div class="dt-top">'+act('exit','← 案件列表')+'<strong lang="en">'+esc(c.title)+'</strong>'+act('zh',zhOn()?'中文：開':'中文：關','btn'+(zhOn()?' selected':''),'aria-pressed="'+zhOn()+'"')+'</div>';
  let body;
  if(s.gStep<0)body=intro();else if(s.gStep>=total)body=ending(s);else{
   const st=c.steps[s.gStep],[icon,name,how]=STEP[st.type],notes=notebook(s,l);
   const path='<ol class="dt-path" aria-label="辦案進度">'+c.steps.map((x,i)=>'<li class="'+(i<s.gStep?'is-done':i===s.gStep?'is-now':'')+'"'+(i===s.gStep?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<s.gStep?'✓':STEP[x.type][0])+'</span><small>'+STEP[x.type][1]+'</small></li>').join('')+'</ol>';
   const foot='<div class="dt-foot">'+(l.done?act('next',s.gStep===total-1?'結案 →':'下一步 →','btn primary dt-next'):st.type==='files'?'':act('hint','💡 給我提示')+(l.tries>=3?act('giveup','直接看答案'):''))+'</div>';
   body=path+'<div class="dt-body"><section class="dt-main"><h2>'+icon+' '+name+'</h2><p class="dt-do">'+esc(st.prompt||how)+'</p>'+draw[st.type](st,l,s)+'<p class="dt-say-line '+(l.say?(l.good?'is-good':'is-bad'):'')+'" role="status">'+(l.say?(l.good?'✓ ':'')+esc(l.say):'')+'</p>'+foot+'</section>'+
    '<details class="dt-notes" '+((l.notes??matchMedia('(min-width:1000px)').matches)?'open':'')+'><summary>📓 線索本 · '+notes.length+'</summary>'+(notes.length?notes.map(n=>'<article>'+t(n.name,'strong')+t(n.body)+'</article>').join(''):'<p class="small muted">找到的線索會自動記在這裡，不用背。</p>')+'</details></div>';
  }
  root.innerHTML=bar+body;
  const notes=root.querySelector('.dt-notes');if(notes)notes.ontoggle=()=>{now().notes=notes.open;};
  const cover=root.querySelector('[data-dt-cover]');if(cover&&paint)paint(cover,c.cover);
  if(again){const same=[...root.querySelectorAll('[data-dt]')].find(b=>!b.disabled&&[b.dataset.dt,b.dataset.i,b.dataset.j,b.dataset.key,b.dataset.text].every((v,i)=>v===again[i]));(same||root.querySelector('.dt-next'))?.focus({preventScroll:true});}
  if(top)root.scrollIntoView({block:'start'});
 }
 const picture=()=>c.img?'<img class="dt-cover" src="'+scene(c)+'" alt="">':'<div class="dt-cover mystery-case-icon" data-dt-cover></div>';
 function intro(){
  return '<div class="dt-intro">'+picture()+'<div><small>'+(c.region==='us'?'AMERICAN MYSTERY · 美式':'BRITISH MYSTERY · 英式')+(c.level?' · '+c.level+' · 約 '+c.minutes+' 分鐘':'')+'</small><h2 lang="en">'+esc(c.title)+'</h2><p>'+esc(c.zh)+'</p>'+t(c.intro)+listenBtn(c.intro[0])+
   (c.people?'<div class="dt-cast">'+c.people.map(p=>'<div>'+face(p[2])+'<strong lang="en">'+esc(p[0])+'</strong><small>'+esc(p[1])+'</small></div>').join('')+'</div>':'')+
   '<p class="small muted">一共 '+total+' 關：'+c.steps.map(x=>STEP[x.type][0]+' '+STEP[x.type][1]).join('、')+'。看不懂可以打開右上角的「中文」，卡住可以按提示。</p>'+act('start','開始辦案 →','btn primary dt-next')+'</div></div>';
 }
 function ending(s){
  const stars=starsFor(s.gSlips+s.gHints);
  return '<div class="dt-end"><div class="dt-stars" role="img" aria-label="'+stars+' 顆星，滿分 3 顆">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></div><h2>破案了！</h2><p class="small muted">這次答錯 '+s.gSlips+' 次、用了 '+s.gHints+' 次提示。最佳紀錄 '+s.gStars+' 顆星。</p>'+
   '<article class="dt-card">'+t(c.end)+listenBtn(c.end[0])+'</article><h3>這件案子的單字</h3><ul class="dt-words">'+c.words.map((w,i)=>'<li><div><strong lang="en">'+esc(w[0])+'</strong> <small>'+esc(w[1])+'</small><p>'+esc(w[3])+(w[2]?' · <span lang="en">'+esc(w[2])+'</span>':'')+'</p></div>'+(addWord?act('add','加入單字','btn sm','data-i="'+i+'"'):'')+'</li>').join('')+'</ul>'+
   '<label class="dt-journal">我的調查筆記<textarea class="field" rows="3" data-dt-note placeholder="Who did it? How do you know?">'+esc(s.note||'')+'</textarea></label>'+
   '<div class="dt-foot">'+(next?act('nextcase','下一個案件 →','btn primary'):'')+act('again','再玩一次')+(exportNotes?act('export','匯出筆記'):'')+act('exit','回案件列表')+'</div></div>';
 }

 const finish=why=>{const l=now();l.done=true;l.good=true;l.say=why||'做得好！';};
 const slip=why=>{const l=now();l.good=false;l.say=why;l.tries++;save({gSlips:state().gSlips+1});};
 function choose(i,answer,why,nope){const l=now();if(l.done||l.gone.includes(i))return;if(i===answer)finish(why);else{l.gone.push(i);slip(nope);}}
 function solve(st){ // fills in the answer for someone who asked to see it
  const l=now();
  if(st.type==='search')save({gFound:[...new Set([...state().gFound,...st.find.map(f=>f[0])])]});
  if(st.type==='order')l.order=st.items.map((_,i)=>i);
  if(st.type==='match')l.marks=[...st.answer];
  if(st.type==='pair')l.marks=[...st.support];
  if(st.type==='accuse')l.proof=true;
  if(st.type==='talk')l.asked=st.qa.map((_,i)=>i);
  if(st.type==='listen')l.q=st.qs.length-1;
  if(st.type==='report'){const bank=reportBank(st);l.marks=st.answers.map(w=>bank.indexOf(w));}
  finish(st.why||st.check?.why||(st.type==='listen'?st.qs.at(-1).why:'')||'這就是答案。看懂了再往下走。');
 }
 function dropOne(count,answer){const l=now(),i=[...Array(count).keys()].find(j=>j!==answer&&!l.gone.includes(j));if(i==null||count-l.gone.length<=2&&l.gone.length)return false;l.gone.push(i);return true;}
 function hint(st){
  const l=now();let used=true;l.good=false;
  if(st.type==='search'){l.pulse=st.find.findIndex(([k])=>!state().gFound.includes(k));l.say='看圖上發亮的地方。';}
  else if(st.type==='talk'){if(l.asked.length<st.qa.length){used=false;l.say='先把三個問題都問完。';}else if(dropOne(st.check.options.length,st.check.answer))l.say='刪掉一個不對的答案了。';else{used=false;l.say='再讀一次對話，答案在裡面。';}}
  else if(st.type==='order'){l.pulse=l.order.length;l.last='';l.say='下一個是發亮的那件事。';}
  else if(st.type==='lie'){used=!l.shown;l.shown=true;l.say='拿下面這個線索，和每一句話比比看。';}
  else if(st.type==='listen'){used=!l.text;l.text=true;l.say='文字打開了，邊聽邊找答案。';}
  else if(st.type==='match'){const i=st.answer.findIndex((a,j)=>l.marks[j]!==a);if(i>=0)l.marks[i]=st.answer[i];l.say='幫你選好一個了。';if(st.answer.every((a,j)=>l.marks[j]===a))finish(st.why);}
  else if(st.type==='code')l.say=st.hint;
  else if(st.type==='accuse'){const n=l.proof?st.proofs.length:c.people.length,a=l.proof?st.proofs.indexOf(st.proof):st.culprit,before=l.gone.length;if(dropOne(n,a))l.say=l.proof?'刪掉一個不對的證據了。':st.no[l.gone[before]];else{used=false;l.say='剩下兩個選項了，翻翻線索本。';}}
  else if(st.type==='report'){const bank=reportBank(st),i=st.answers.findIndex((w,j)=>bank[l.marks[j]]!==w);const w=bank.indexOf(st.answers[i]);l.marks=l.marks.map(x=>x===w?null:x);l.marks[i]=w;l.say='幫你填好一格了。';reportCheck(st);}
  else if(st.type==='pair'){l.pulse=st.support.find(j=>!l.marks.includes(j))??-1;l.say='發亮的那份是其中之一。';}
  else if(st.type==='pick'){if(dropOne(st.options.length,st.answer))l.say='刪掉一個不對的答案了。';else{used=false;l.say='剩下兩個選項了，哪一個有兩份紀錄支持？';}}
  if(used)save({gHints:state().gHints+1});
 }
 function reportCheck(st){
  const l=now(),bank=reportBank(st);if(st.answers.some((_,i)=>l.marks[i]==null))return;
  const bad=st.answers.filter((w,i)=>bank[l.marks[i]]!==w).length;
  if(!bad)finish('報告寫得很清楚！');else{l.marks=st.answers.map((w,i)=>bank[l.marks[i]]===w?l.marks[i]:null);slip('有 '+bad+' 格不對，已經幫你清掉了。再試一次。');}
 }
 async function say(text,rate=1,hidden=false){
  if(!speak)return;spoke=true;
  try{const r=await speak(text,{accent,forceAccent:true,rate,hidden});if(r&&r.ok===false)notify(r.error||'這台裝置現在無法朗讀，可以改看文字');}
  catch{notify('這台裝置現在無法朗讀，可以改看文字');}
 }

 root.onclick=ev=>{
  const b=ev.target.closest('[data-dt]');if(!b||!root.contains(b)||b.disabled)return;
  const k=b.dataset.dt,i=Number(b.dataset.i),s=state(),l=now(),st=c.steps[s.gStep];
  if(k==='exit'){quiet();leave();exit();return;}
  if(k==='zh'){session.set(ZH,zhOn()?'':'1');render();return;}
  if(k==='say'){void say(b.dataset.text);return;}
  if(k==='start'||k==='again'){if(!save({gStep:0,gFound:[],gSlips:0,gHints:0}))return;quiet();live.set(key,fresh());render(true);return;}
  if(k==='nextcase'){quiet();leave();next();return;}
  if(k==='export'){exportNotes(root.querySelector('[data-dt-note]').value);return;}
  if(k==='add'){const w=c.words[i],r=addWord({word:w[0],pos:w[1],en:w[2],zh:w[3],example:w[4],bookTitle:c.title});if(r?.ok){b.textContent='已加入';b.disabled=true;}else notify(r?.error||'加不進去，請再試一次');return;}
  if(!st)return;
  if(k==='next'){
   if(!l.done)return;const step=s.gStep+1,over=step===total,stars=starsFor(s.gSlips+s.gHints);
   if(!save({gStep:step,...(over?{solved:true,gStars:Math.max(s.gStars,stars)}:{})}))return;
   quiet();live.set(key,fresh());render(true);return;
  }
  if(k==='hint'){hint(st);render();if(l.done)show('.dt-foot');else if(st.type!=='search')show('.dt-say-line');return;}
  if(k==='giveup'){save({gHints:s.gHints+1});solve(st);render();show('.dt-foot');return;}
  if(k==='play'){void say(st.text,1,true);return;}
  if(k==='slow'){void say(st.text,.75,true);return;}
  if(k==='text'){l.text=!l.text;render();return;}
  if(l.done)return;
  if(k==='nothing'){l.good=false;l.say='這裡沒什麼特別的，換個地方看看。';}
  if(k==='spot'){
   const id=st.find[i][0];l.last=id;l.pulse=-1;l.say='';
   if(!s.gFound.includes(id)&&!save({gFound:[...s.gFound,id]}))return;
   if(st.find.every(([x])=>state().gFound.includes(x)))finish('全部找到了！讀完線索再往下走。');
  }
  if(k==='file'){l.opened.push(i);if(l.opened.length===c.records.length)finish('都讀過了。這些紀錄隨時可以在線索本裡看。');}
  if(k==='ask'){l.asked.push(i);l.say='';}
  if(k==='check')choose(i,st.check.answer,st.check.why,'不太對。再讀一次上面的對話。');
  if(k==='order'){l.pulse=-1;if(i===l.order.length){l.order.push(i);l.last='';l.say='';if(l.order.length===st.items.length)finish('順序完全正確！');}else{l.last=i;slip('在這之前，還有別的事先發生。');}}
  if(k==='lie')choose(i,st.wrong,'抓到了！'+st.why,'這句沒有問題，和線索不衝突。再找找看。');
  if(k==='heard'){
   const q=st.qs[l.q];
   if(i!==q.answer)choose(i,q.answer,'','不太對，再聽一次看看。');
   else if(l.q<st.qs.length-1){l.q++;l.gone=[];l.good=true;l.say=q.why;}else finish(q.why);
  }
  if(k==='match'){
   l.marks[i]=Number(b.dataset.j);l.say='';
   if(st.left.every((_,j)=>l.marks[j]!=null)){const bad=st.answer.filter((a,j)=>l.marks[j]!==a).length;if(!bad)finish(st.why);else{if(!st.hints)l.marks=st.answer.map((a,j)=>l.marks[j]===a?a:null);slip(st.hints?'這樣和其中一句話對不上，再換換看。':'有 '+bad+' 個不對，已經幫你清掉了。');}}
  }
  if(k==='key'){
   const key=b.dataset.key;l.code=key==='⌫'?l.code.slice(0,-1):(l.code+key).slice(0,4);l.say='';
   if(l.code.length===4){if(l.code===st.answer)finish('密碼正確！');else{l.code='';slip('保險箱沒有動靜。再讀一次提示。');}}
  }
  if(k==='accuse'){if(i===st.culprit){l.proof=true;l.gone=[];l.good=true;l.say='沒錯！還差最後一步。';}else{l.gone.push(i);slip(st.no[i]);}}
  if(k==='proof')choose(i,st.proofs.indexOf(st.proof),st.why,'這個線索是真的，但是不能回答這個問題。');
  if(k==='word'){const n=st.answers.findIndex((_,j)=>l.marks[j]==null);if(n>=0)l.marks[n]=i;l.say='';reportCheck(st);}
  if(k==='blank')l.marks[i]=null;
  if(k==='pair'){
   l.pulse=-1;l.marks=l.marks.includes(i)?l.marks.filter(x=>x!==i):[...l.marks,i];l.say='';
   if(l.marks.length===2){if(st.support.every(j=>l.marks.includes(j)))finish('沒錯，這兩份紀錄互相支持。');else{l.marks=[];slip('這兩份還不夠。想想看：哪兩份最直接說明發生了什麼？');}}
  }
  if(k==='pick')choose(i,st.answer,st.why,'證據不夠支持這個說法。');
  render();if(l.done)show('.dt-foot');else if(l.say&&st.type!=='search')show('.dt-say-line');
 };
 root.onchange=ev=>{if(ev.target.matches?.('[data-dt-note]')&&save({note:ev.target.value}))notify('筆記已儲存');};
 const show=sel=>root.querySelector(sel)?.scrollIntoView({block:'nearest'}); // the reply must not hide under the phone's bottom bar
 function leave(){root.onclick=null;root.onchange=null;delete root.dataset.playing;root.classList.remove('dt');}
 render();
}

// The front desk: a beginner's case first, then every guided case.
export function mountDetectiveDesk(root,opts={}){
 const list=DETECTIVE_CASES,progress=c=>caseProgress(deskKey(c.id),c.steps.length);
 function play(c){
  setOpenCase(deskKey(c.id));
  const rest=[...list.slice(list.indexOf(c)+1),...list.slice(0,list.indexOf(c))].find(x=>!progress(x).solved);
  mountGuidedCase(root,c,{...opts,key:deskKey(c.id),exit:()=>{setOpenCase('');lobby();root.scrollIntoView({block:'start'});},next:rest?()=>{play(rest);root.scrollIntoView({block:'start'});}:null});
 }
 function playBig(c){
  setOpenCase(bigKey(c.id));
  const rest=BIG_CASES.find(x=>x!==c&&!bigProgress(x).solved);
  mountBigCase(root,c,{...opts,exit:()=>{setOpenCase('');lobby();root.scrollIntoView({block:'start'});},next:rest?()=>{playBig(rest);root.scrollIntoView({block:'start'});}:null});
 }
 function lobby(){
  const solved=list.filter(c=>progress(c).solved).length,active=list.find(c=>{const p=progress(c);return !p.solved&&p.gStep>=0;}),first=active||list.find(c=>!progress(c).solved);
  const big=BIG_CASES.map(x=>({c:x,p:bigProgress(x)})),bigNow=big.find(x=>x.p.got.length&&!x.p.done)||(first?null:big.find(x=>!x.p.solved));
  const lead=!first?'案件都破了！可以重玩拿三顆星，或試試神探模式。':active?'上次的案子還沒破，接著查吧。':solved?'下一件案子在等你。':'第一次來？先玩這件 3 分鐘的新手案，邊玩邊學，不用先讀說明。';
  root.innerHTML='<section class="card dt-desk">'+(bigNow?'<div class="dt-lead"><img src="'+bigImage(bigNow.c)+'" alt=""><div><small>'+(bigNow.p.got.length?'大案還沒破，接著查吧。':'小案件難不倒你了，來辦大案。')+'</small><h2 lang="en">'+esc(bigNow.c.title)+'</h2><p>'+esc(bigNow.c.zh)+'</p><button type="button" class="btn primary dt-next" data-big="'+bigNow.c.id+'">'+(bigNow.p.got.length?'繼續辦案 →':'接下這件大案 →')+'</button></div></div>':first?'<div class="dt-lead"><img src="'+scene(first)+'" alt=""><div><small>'+esc(lead)+'</small><h2 lang="en">'+esc(first.title)+'</h2><p>'+esc(first.zh)+'</p><button type="button" class="btn primary dt-next" data-desk="'+first.id+'">'+(active?'繼續辦案 →':'開始辦案 →')+'</button></div></div>':'<p>'+lead+'</p>')+
   '<ol class="dt-how" aria-label="怎麼玩"><li><span aria-hidden="true">🔍</span><strong>找線索</strong><small>點圖、聽留言、問證人</small></li><li><span aria-hidden="true">🤥</span><strong>抓謊話</strong><small>誰說的話和線索對不上？</small></li><li><span aria-hidden="true">👉</span><strong>指認</strong><small>選出那個人，拿出證據</small></li></ol></section>'+
   '<section class="card"><h2>大案</h2><p class="small muted">一件約四十分鐘，可以分幾次玩。沒有固定路線：自己選地方搜查、拿證物拆穿謊話，最後交出完整的推理。</p><div class="dt-grid">'+big.map(({c,p})=>'<button type="button" class="dt-tile bg-tile" data-big="'+c.id+'"><img src="'+bigImage(c)+'" alt="" loading="lazy"><span><small>'+(c.region==='us'?'美式':'英式')+' · '+c.level+' · 約 '+c.minutes+' 分鐘</small><strong lang="en">'+esc(c.title)+'</strong><span>'+esc(c.zh)+'</span><p>'+esc(c.hook)+'</p><small>'+(p.got.length&&!p.done?'進行中 · 查了 '+bigPercent(c,p.got)+'%':p.solved?'<b class="dt-star">'+'★'.repeat(p.stars)+'</b> 已破案'+(p.ace?' · 神探':''):Object.keys(c.people).length+' 個人 · '+Object.keys(c.places).length+' 個地點')+'</small></span></button>').join('')+'</div></section>'+
   '<section class="card"><h2>小案件</h2><p class="small muted">每一關只做一件事。看不懂可以開中文，卡住有提示。已破 '+solved+'／'+list.length+' 件。</p><div class="dt-grid">'+list.map(c=>{const p=progress(c);return '<button type="button" class="dt-tile" data-desk="'+c.id+'"><img src="'+scene(c)+'" alt="" loading="lazy"><span><small>'+(c.region==='us'?'美式':'英式')+' · '+c.level+' · '+c.minutes+' 分鐘'+(c.starter?' · 新手案':'')+'</small><strong lang="en">'+esc(c.title)+'</strong><span>'+esc(c.zh)+'</span><small>'+(p.solved?'<b class="dt-star">'+'★'.repeat(p.gStars)+'</b> 已破案':p.gStep>=0?'進行中 · 第 '+(p.gStep+1)+'／'+c.steps.length+' 關':[...new Set(c.steps.map(x=>STEP[x.type][0]))].join(' '))+'</small></span></button>';}).join('')+'</div></section>';
  root.onclick=ev=>{const g=ev.target.closest('[data-big]');if(g){playBig(BIG_CASES.find(c=>c.id===g.dataset.big));root.scrollIntoView({block:'start'});return;}const b=ev.target.closest('[data-desk]');if(b){play(list.find(c=>c.id===b.dataset.desk));root.scrollIntoView({block:'start'});}};
 }
 const open=list.find(c=>deskKey(c.id)===openCase()),openBig=BIG_CASES.find(c=>bigKey(c.id)===openCase());
 if(openBig)playBig(openBig);else if(open)play(open);else lobby();
}
