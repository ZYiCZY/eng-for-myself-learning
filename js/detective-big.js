// Big cases: an investigation with no fixed path. The player chooses where to search, whom to question,
// which sentence to challenge and with what, and has to put the answer together alone.
// A case is data. `got` is the list of everything learned so far:
//   clock        an item of evidence        t:pike.cocoa  a question already asked
//   b:pike.cocoa a lie already broken        d:when        a deduction made       e:call  news that has arrived
// `need` on a place, question, deduction or event lists what must be in `got` before it appears.
// Progress lives beside the older records in ecu_studio_v1; nothing written by earlier versions is removed.
import {SALTMARSH} from './detective-big-saltmarsh.js?v=20261227-big1';
import {NIGHTLINE} from './detective-big-nightline.js?v=20261227-big1';
import {LANTERN} from './detective-big-lantern.js?v=20261227-big1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
export const BIG_CASES=[SALTMARSH,NIGHTLINE,LANTERN];
export const bigKey=id=>'detective:big-'+id;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ZH='ecu_detective_zh';
const session={get:k=>{try{return sessionStorage.getItem(k)||'';}catch{return '';}},set:(k,v)=>{try{sessionStorage.setItem(k,v);}catch{}}};
export const bigImage=c=>'./assets/mystery/scenes/'+c.img+'.webp';

// ---- The rules, with no screen: the tests play whole cases through these. ----
const has=(got,need=[])=>need.every(x=>got.includes(x));
export const plain=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
export const placeOpen=(c,got,id)=>has(got,c.places[id][3]);
export const unfound=(c,got,id)=>c.places[id][4].filter(s=>!got.includes(s[0]));
export const topicsOf=(c,got,who)=>(c.talk[who]||[]).filter(t=>has(got,t.need));
export const boardOf=(c,got)=>c.board.filter(b=>has(got,b.need));
export const finalOpen=(c,got)=>has(got,c.final.need);
export const evidenceOf=(c,got)=>got.filter(x=>Object.hasOwn(c.ev,x));
// Adds what was learned, then any news that it sets off. Returns the new list; news still to be read is news not in `seen`.
export function learn(c,got,...ids){
 const out=[...got],add=x=>{if(!out.includes(x))out.push(x);};ids.forEach(add);
 for(let more=true;more;){more=false;for(const e of c.events)if(!out.includes('e:'+e.id)&&has(out,e.need)){add('e:'+e.id);(e.gives||[]).forEach(add);more=true;}}
 return out;
}
// right: the lie is broken; early: a good idea, but something has to be worked out first; false: it does not fit.
export function challenge(t,got,ev){
 if(!t.lie||!t.lie.ev.includes(ev))return false;
 return has(got,t.lie.need)?'right':'early';
}
// Each group in `proof` must be covered, and nothing beside the point may be added.
export const proofFits=(b,chosen)=>chosen.length===b.proof.length&&b.proof.every(g=>chosen.some(x=>g.includes(x)))&&chosen.every(x=>b.proof.some(g=>g.includes(x)));
export function finalScore(c,answers){return c.final.qs.filter(q=>q.ev?q.ev.includes(answers[q.id]):answers[q.id]===q.answer).length;}
export const starsForBig=n=>n<=5?3:n<=15?2:1;
export function bigProgress(c,log=studioLog()){
 const s=log[bigKey(c.id)]||{},list=x=>Array.isArray(x)?x.filter(v=>typeof v==='string'):[];
 return {got:list(s.bGot),seen:list(s.bSeen),slips:Math.max(0,Number(s.bSlips)||0),hints:Math.max(0,Number(s.bHints)||0),hard:!!s.bHard,done:!!s.bDone,solved:!!s.solved,stars:Math.max(0,Math.min(3,Number(s.gStars)||0)),ace:!!s.bAce,note:typeof s.note==='string'?s.note:''};
}
export function bigPercent(c,got){
 const all=Object.values(c.places).reduce((n,p)=>n+p[4].length,0)+c.board.length+Object.values(c.talk).flat().filter(t=>t.lie).length;
 return Math.round(100*got.filter(x=>x.startsWith('d:')||x.startsWith('b:')||Object.values(c.places).some(p=>p[4].some(s=>s[0]===x))).length/all);
}
// The next useful thing to do, for the lead line and for hints.
export function nextLead(c,got){
 const name=id=>c.places[id][1];
 for(const id in c.places)if(placeOpen(c,got,id)&&unfound(c,got,id).length)return {kind:'place',id,key:'p:'+id,free:'還有地方沒搜完。',steps:['「'+name(id)+'」還有 '+unfound(c,got,id).length+' 樣東西沒找到。','圖上會發亮，回去看看。']};
 for(const who in c.talk){const t=topicsOf(c,got,who).find(t=>!got.includes('t:'+who+'.'+t.id));if(t)return {kind:'ask',id:who,key:'q:'+who+'.'+t.id,free:'還有問題沒問。',steps:['去問問 '+c.people[who][0]+'。','問：「'+t.q[1]+'」']};}
 for(const who in c.talk)for(const t of topicsOf(c,got,who))if(t.lie&&!got.includes('b:'+who+'.'+t.id)&&has(got,t.lie.need)){
  const ev=t.lie.ev.find(x=>got.includes(x));
  if(ev)return {kind:'lie',id:who,key:'l:'+who+'.'+t.id,free:'有人說的話和證物對不上。',steps:['有問題的是 '+c.people[who][0]+' 說的話。',t.lie.hint,'挑出這句：「'+t.a[1]+'」再拿出「'+c.ev[ev][1]+'」。']};
 }
 for(const b of boardOf(c,got))if(!got.includes('d:'+b.id)){
  const ready=!b.proof||b.proof.every(g=>g.some(x=>got.includes(x)));if(!ready)continue;
  const answer=b.type==='word'?'答案是 '+b.answers[0].toUpperCase()+'。':b.type==='grid'?b.rows.map(r=>r[0]+'：'+b.cols[r[1]][1]).join('；')+'。':'結論是「'+b.options[b.answer][1]+'」證物是'+b.proof.map(g=>'「'+c.ev[g.find(x=>got.includes(x))][1]+'」').join('和')+'。';
  return {kind:'board',id:b.id,key:'d:'+b.id,free:'推理板上有還沒解開的問題。',steps:['先想這一題：「'+b.q[1]+'」',b.hint,answer]};
 }
 return finalOpen(c,got)?{kind:'final',key:'final',free:'線索都齊了，可以指認了。',steps:['到「指認」把五個問題答完。','再讀一次大家改口後的證詞，還有最後收到的訊息。誰的說法從頭到尾都沒有人能證明？']}:null;
}

// ---- The screen ----
const TABS=[['map','🗺','現場'],['talk','💬','問話'],['file','📁','證物'],['board','🧠','推理'],['final','👉','指認']];
const live=new Map();
export function mountBigCase(root,c,{exit,next,addWord,notify=()=>{},speak,stop=()=>{},exportNotes}={}){
 const key=bigKey(c.id),accent=c.region==='us'?'en-US':'en-GB',zhOn=()=>session.get(ZH)==='1';
 let spoke=false;
 const s=()=>bigProgress(c);
 const save=p=>{if(saveStudio(key,{kind:'detective-case',...p}))return true;notify('進度存不進這台裝置，請檢查儲存空間');return false;};
 const fresh=()=>({tab:'map',place:'',who:'',q:'',line:'',pick:[],opt:-1,marks:{},grid:{},say:'',good:false,last:'',pulse:'',openEv:'',word:'',shut:'',level:{}});
 const now=()=>{if(!live.has(key))live.set(key,fresh());return live.get(key);};
 const quiet=()=>{if(spoke){spoke=false;stop();}};
 const both=(p,tag='p',cls='')=>'<'+tag+' class="dt-en '+cls+'" lang="en">'+esc(p[0])+'</'+tag+'>'+(zhOn()&&p[1]?'<'+tag+' class="dt-zh">'+esc(p[1])+'</'+tag+'>':'');
 const line=p=>'<span class="dt-en" lang="en">'+esc(p[0])+'</span>'+(zhOn()&&p[1]?'<span class="dt-zh">'+esc(p[1])+'</span>':'');
 const act=(k,label,cls='btn',extra='')=>'<button type="button" class="'+cls+'" data-bg="'+k+'" '+extra+'>'+label+'</button>';
 const sayBtn=text=>speak?act('say','🔊','dt-say','data-text="'+esc(text)+'" aria-label="朗讀這段英文"'):'';
 const face=(who,cls='')=>{const n=c.people[who][2];return '<span class="dt-face bg-face '+cls+'" aria-hidden="true" style="background-position:'+(n%5)*25+'% '+Math.floor(n/5)*50+'%"></span>';};
 const card=(id,cls='')=>{const e=c.ev[id];return '<article class="dt-card '+cls+'">'+both([e[0],e[1]],'strong')+both([e[2],e[3]])+(e[4]==='silent'?'':sayBtn(e[2]))+'</article>';};
 const statements=(who,got)=>topicsOf(c,got,who).filter(t=>got.includes('t:'+who+'.'+t.id));
 const msg=l=>'<p class="dt-say-line '+(l.say?(l.good?'is-good':'is-bad'):'')+'" role="status">'+(l.say?(l.good?'✓ ':'')+esc(l.say):'')+'</p>';
 // Choosing items from the case file, for a challenge, a deduction or the last report.
 const picker=(p,chosen,k,extra='')=>'<div class="bg-picker" role="group" aria-label="選證物">'+evidenceOf(c,p.got).map(id=>'<div class="bg-pick'+(chosen.includes(id)?' is-on':'')+'">'+act(k,line([c.ev[id][0],c.ev[id][1]]),'bg-pick-main','data-id="'+id+'" '+extra+' aria-pressed="'+chosen.includes(id)+'"')+act('peek','讀','bg-peek','data-id="'+id+'" aria-expanded="'+(now().openEv===id)+'" aria-label="讀這樣證物：'+esc(c.ev[id][1])+'"')+(now().openEv===id?'<div class="bg-peeked">'+both([c.ev[id][2],c.ev[id][3]])+'</div>':'')+'</div>').join('')+'</div>';

 const draw={
  map(p,l){
   if(l.place)return place(p,l);
   return '<h2>要去哪裡查？</h2><div class="bg-places">'+Object.entries(c.places).map(([id,x])=>{
    if(!placeOpen(c,p.got,id))return '<div class="bg-place is-shut"><span aria-hidden="true">🔒</span><strong>？？？</strong><small>還不知道的地方</small></div>';
    const left=unfound(c,p.got,id).length,all=x[4].length;
    return act('place','<img src="./assets/mystery/scenes/'+x[2]+'.webp" alt="" loading="lazy"><strong lang="en">'+esc(x[0])+'</strong><small>'+esc(x[1])+(p.hard?'':left===all?' · 還沒去過':left?' · 還有 '+left+' 樣沒找到':' · 搜完了 ✓')+'</small>','bg-place','data-id="'+id+'"');
   }).join('')+'</div>';
  },
  talk(p,l){
   if(l.who)return person(p,l);
   return '<h2>要問誰？</h2><div class="bg-people">'+Object.keys(c.talk).map(who=>{
    const left=topicsOf(c,p.got,who).filter(t=>!p.got.includes('t:'+who+'.'+t.id)).length;
    return act('who',face(who)+'<span><strong lang="en">'+esc(c.people[who][0])+'</strong><small>'+esc(c.people[who][1])+(p.hard?'':left?' · '+left+' 個問題可以問':'')+'</small></span>','bg-person','data-id="'+who+'"');
   }).join('')+'</div>';
  },
  file(p){
   const list=evidenceOf(c,p.got);
   return '<h2>證物袋 · '+list.length+'</h2>'+(list.length?'<div class="bg-file">'+list.slice().reverse().map(id=>card(id)).join('')+'</div>':'<p class="muted">還是空的。先去現場找東西吧。</p>');
  },
  board(p,l){
   if(l.q){const b=c.board.find(x=>x.id===l.q);if(b)return problem(p,l,b);}
   const list=boardOf(c,p.got),open=list.filter(b=>!p.got.includes('d:'+b.id)),done=list.filter(b=>p.got.includes('d:'+b.id));
   return '<h2>推理板</h2>'+(open.length?'<div class="dt-options">'+open.map(b=>act('q',line(b.q),'dt-option bg-q','data-id="'+b.id+'"')).join('')+'</div>':'<p class="muted">'+(done.length?'目前沒有新的問題。多找一點線索，這裡就會出現下一題。':'找到的東西能互相連起來時，問題就會出現在這裡。')+'</p>')+
    done.slice().reverse().map(b=>'<article class="dt-card bg-done">'+both(b.q)+both([b.why[0],b.why[1]],'strong')+'</article>').join('');
  },
  final(p,l){
   if(!finalOpen(c,p.got))return '<h2>指認</h2><p class="muted">證據還不夠，現在指認只會抓錯人。</p>'+(p.hard?'':'<p class="muted">推理板已解開 '+c.board.filter(b=>p.got.includes('d:'+b.id)).length+'／'+c.board.length+' 題。</p>');
   const n=c.final.qs.length;
   return '<h2>結案報告</h2><p class="dt-do">五題全部填完再交。答錯不會告訴你錯在哪一題，只會告訴你對了幾題。</p>'+c.final.qs.map((q,i)=>'<section class="bg-last"><p class="dt-q">'+(i+1)+'／'+n+'　<span class="dt-en" lang="en">'+esc(q.q[0])+'</span></p>'+(zhOn()?'<p class="dt-zh">'+esc(q.q[1])+'</p>':'')+
    (q.people?'<div class="bg-suspects">'+Object.keys(c.people).map(who=>act('ans',face(who)+'<strong lang="en">'+esc(c.people[who][0])+'</strong>','dt-suspect'+(l.marks[q.id]===who?' is-on':''),'data-q="'+q.id+'" data-v="'+who+'" aria-pressed="'+(l.marks[q.id]===who)+'"')).join('')+'</div>':
     q.ev?(l.marks[q.id]&&l.shut!==q.id?'<div class="bg-chosen">'+line([c.ev[l.marks[q.id]][0],c.ev[l.marks[q.id]][1]])+act('unshut','換一樣','btn sm','data-q="'+q.id+'"')+'</div>':picker(p,[l.marks[q.id]],'ans','data-q="'+q.id+'"')):
     '<div class="dt-options">'+q.options.map((o,j)=>act('ans',line(o),'dt-option'+(l.marks[q.id]===j?' is-on':''),'data-q="'+q.id+'" data-v="'+j+'" aria-pressed="'+(l.marks[q.id]===j)+'"')).join('')+'</div>')+'</section>').join('')+
    msg(l)+'<div class="dt-foot">'+act('close','交出報告','btn primary dt-next',c.final.qs.every(q=>l.marks[q.id]!=null)?'':'disabled')+'</div>';
  }
 };
 function place(p,l){
  const x=c.places[l.place],spots=x[4],left=unfound(c,p.got,l.place).length;
  return act('back','← 其他地點')+'<h2 lang="en">'+esc(x[0])+' <small>'+esc(x[1])+'</small></h2><p class="dt-do">'+(p.hard?'點圖上可疑的地方。':left?'點圖上可疑的地方。這裡還有 '+left+' 樣線索。':'這裡都找過了。')+'</p>'+
   '<div class="dt-scene"><img src="./assets/mystery/scenes/'+x[2]+'.webp" alt="'+esc(x[1])+'" data-bg="nothing">'+spots.map(([id,sx,sy,w,h],i)=>{const got=p.got.includes(id);return act('spot',got?'✓':'','dt-spot'+(got?' is-found':'')+(l.pulse===l.place&&!got?' is-hint':''),'data-id="'+id+'" style="left:'+(sx+w/2)+'%;top:'+(sy+h/2)+'%;width:max('+w+'%,44px);height:max('+h+'%,44px)" aria-label="'+(got?esc(c.ev[id][1]):'可疑的地方 '+(i+1))+'"');}).join('')+'</div>'+
   msg(l)+(l.last&&spots.some(q=>q[0]===l.last)?card(l.last,'dt-pop'):'');
 }
 function person(p,l){
  const who=l.who,said=statements(who,p.got),ask=topicsOf(c,p.got,who).filter(t=>!p.got.includes('t:'+who+'.'+t.id));
  const order=p.got.filter(x=>x.startsWith('t:'+who+'.')).map(x=>said.find(t=>'t:'+who+'.'+t.id===x)).filter(Boolean);
  return act('back','← 問別人')+'<div class="dt-who">'+face(who,'is-big')+'<div><strong lang="en">'+esc(c.people[who][0])+'</strong><small>'+esc(c.people[who][1])+'</small></div></div>'+
   (order.length?'<div class="dt-chat">'+order.map(t=>{
     const broken=p.got.includes('b:'+who+'.'+t.id),on=l.line===t.id;
     return '<div class="dt-me">'+line(t.q)+'</div><div class="dt-them'+(broken?' is-broken':'')+(on?' is-on':'')+'" data-line="'+t.id+'">'+line(t.a)+'<div class="bg-tools">'+sayBtn(t.a[0])+(broken?'<b>⚡ 已拆穿</b>':act('doubt',on?'算了':'⚡ 這句不對','btn sm','data-id="'+t.id+'" aria-expanded="'+on+'"'))+'</div></div>'+
      (broken?'<div class="dt-them">'+line(t.lie.say)+'<div class="bg-tools">'+sayBtn(t.lie.say[0])+'</div></div>':'')+
      (on?'<div class="bg-clash"><p><strong>哪一樣東西能證明這句話是假的？</strong></p>'+picker(p,[],'clash')+'</div>':'');}).join('')+'</div>':'')+
   msg(l)+(ask.length?'<h3>還可以問</h3><div class="dt-options">'+ask.map(t=>act('ask',line(t.q),'dt-option','data-id="'+t.id+'"')).join('')+'</div>':'<p class="small muted">目前沒有別的問題了。覺得哪句話有問題，就按「⚡ 這句不對」拿出證物。</p>');
 }
 function problem(p,l,b){
  const done=p.got.includes('d:'+b.id),top=act('back','← 推理板')+both(b.q,'h2','bg-title');
  if(done)return top+'<article class="dt-card dt-pop">'+both(b.why,'strong')+'</article>'+(b.gives||[]).map(id=>card(id,'dt-pop')).join('')+'<div class="dt-foot">'+act('back','繼續查 →','btn primary dt-next')+'</div>';
  if(b.type==='word')return top+(b.show?card(b.show):'')+'<form class="bg-word" data-bg-form><label>'+(b.digits?'輸入數字':'用英文輸入答案')+'<input class="field" data-bg-word autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" '+(b.digits?'inputmode="numeric" ':'')+'maxlength="'+(b.size||40)+'" value="'+esc(l.word)+'"></label><button type="submit" class="btn primary">就是這個</button></form>'+msg(l);
  if(b.type==='grid')return top+'<div class="bg-grid">'+b.rows.map((r,i)=>'<div role="group" aria-label="'+esc(r[0])+'"><strong lang="en">'+esc(r[0])+'</strong><div class="dt-choices">'+b.cols.map((o,j)=>act('grid',line(o),'dt-chip'+(l.grid[i]===j?' is-on':''),'data-i="'+i+'" data-j="'+j+'" aria-pressed="'+(l.grid[i]===j)+'"')).join('')+'</div></div>').join('')+'</div>'+msg(l)+'<div class="dt-foot">'+act('gridgo','對答案','btn primary',b.rows.every((_,i)=>l.grid[i]!=null)?'':'disabled')+'</div>';
  return top+'<h3>1. 你的結論</h3><div class="dt-options">'+b.options.map((o,j)=>act('opt',line(o),'dt-option'+(l.opt===j?' is-on':''),'data-i="'+j+'" aria-pressed="'+(l.opt===j)+'"')).join('')+'</div><h3>2. 拿出 '+b.proof.length+' 樣證物（已選 '+l.pick.length+'）</h3>'+picker(p,l.pick,'proof')+msg(l)+'<div class="dt-foot">'+act('solve','這樣推理','btn primary dt-next',l.opt>=0&&l.pick.length===b.proof.length?'':'disabled')+'</div>';
 }
 function intro(p){
  return '<div class="dt-intro"><img class="dt-cover" src="'+bigImage(c)+'" alt=""><div><small>'+(c.region==='us'?'AMERICAN MYSTERY · 美式':'BRITISH MYSTERY · 英式')+' · '+c.level+' · 大案，約 '+c.minutes+' 分鐘，可以分幾次玩</small><h2 lang="en">'+esc(c.title)+'</h2><p>'+esc(c.zh)+'</p>'+c.intro.map(x=>both(x)+sayBtn(x[0])).join('')+'</div></div>'+
   '<section class="bg-how"><h3>怎麼查</h3><ol><li><b>🗺 現場</b>：自己選地方，點圖找線索。</li><li><b>💬 問話</b>：聽他們怎麼說。有人說謊，就按「⚡ 這句不對」，拿證物戳破。</li><li><b>🧠 推理</b>：線索夠了會出現問題，自己選結論、附證物。</li><li><b>👉 指認</b>：最後交報告。答錯只會告訴你對了幾題。</li></ol><p class="small muted">進度會自動存。卡住時按「💡 卡住了」，提示會從小到大給。</p></section>'+
   '<div class="bg-modes">'+act('start','<strong>一般偵探</strong><small>會告訴你哪裡還沒查完，可以用提示</small>','bg-mode','data-hard=""')+act('start','<strong>神探模式</strong><small>沒有提示，也不告訴你漏了什麼</small>','bg-mode','data-hard="1"')+'</div>'+(p.solved?'<p class="small muted">你破過這件案子了，重新開始不會刪掉最佳紀錄。</p>':'');
 }
 function news(e){
  return '<div class="bg-news"><small>新的進展</small>'+both(e.title,'h2')+e.text.map(x=>both(x)+sayBtn(x[0])).join('')+(e.gives||[]).map(id=>card(id)).join('')+'<div class="dt-foot">'+act('read','繼續查 →','btn primary dt-next','data-id="'+e.id+'"')+'</div></div>';
 }
 function ending(p){
  const stars=starsForBig(p.slips+p.hints);
  return '<div class="dt-end"><div class="dt-stars" role="img" aria-label="'+stars+' 顆星，滿分 3 顆">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></div><h2>'+(p.hard?'神探，破案了！':'破案了！')+'</h2><p class="small muted">推錯 '+p.slips+' 次、用了 '+p.hints+' 次提示。最佳紀錄 '+p.stars+' 顆星'+(p.ace?'，神探模式已破':'')+'。</p>'+
   '<h3>真相</h3>'+c.end.map(x=>'<article class="dt-card">'+both(x)+sayBtn(x[0])+'</article>').join('')+'<h3>這件案子的單字</h3><ul class="dt-words">'+c.words.map((w,i)=>'<li><div><strong lang="en">'+esc(w[0])+'</strong> <small>'+esc(w[1])+'</small><p>'+esc(w[3])+(w[2]?' · <span lang="en">'+esc(w[2])+'</span>':'')+'</p></div>'+(addWord?act('add','加入單字','btn sm','data-i="'+i+'"'):'')+'</li>').join('')+'</ul>'+
   '<label class="dt-journal">我的調查筆記<textarea class="field" rows="3" data-bg-note placeholder="Who did it? How do you know?">'+esc(p.note)+'</textarea></label><div class="dt-foot">'+(next?act('nextcase','下一件大案 →','btn primary'):'')+act('restart','再玩一次')+(exportNotes?act('export','匯出筆記'):'')+act('exit','回案件列表')+'</div></div>';
 }
 const pending=p=>c.events.find(e=>p.got.includes('e:'+e.id)&&!p.seen.includes(e.id));
 function render(top=false){
  const p=s(),l=now(),f=document.activeElement,again=root.contains(f)&&f.dataset?.bg?{...f.dataset}:null,e=pending(p);
  root.dataset.playing='1';root.classList.add('dt','bg');
  const bar='<div class="dt-top">'+act('exit','← 案件列表')+'<strong lang="en">'+esc(c.title)+'</strong>'+act('zh',zhOn()?'中文：開':'中文：關','btn'+(zhOn()?' selected':''),'aria-pressed="'+zhOn()+'"')+'</div>';
  let body;
  if(!p.got.length)body=intro(p);else if(p.done)body=ending(p);else if(e)body=news(e);else{
   const lead=nextLead(c,p.got),open=boardOf(c,p.got).filter(b=>!p.got.includes('d:'+b.id)).length;
   const badge={file:evidenceOf(c,p.got).length,board:open,final:finalOpen(c,p.got)?'!':''};
   body='<nav class="bg-tabs" aria-label="辦案工具">'+TABS.map(([id,icon,name])=>act('tab','<span aria-hidden="true">'+icon+'</span><small>'+name+'</small>'+(badge[id]?'<i>'+badge[id]+'</i>':''),'bg-tab'+(l.tab===id?' is-on':''),'data-id="'+id+'"'+(l.tab===id?' aria-current="page"':''))).join('')+'</nav>'+
    (p.hard?'':'<div class="bg-lead"><p>'+esc(l.tip||(lead?lead.free:'再到處看看，也再讀一次證物。'))+'</p>'+(lead?act('hint','💡 卡住了','btn sm'):'')+'</div>')+'<section class="dt-main">'+draw[l.tab](p,l)+'</section>';
  }
  root.innerHTML=bar+body;
  root.style.setProperty('--bg-top',(document.querySelector('.mobile-bar')?.offsetHeight||0)+'px'); // the tools stay just under the site's own bar
  if(again){const same=[...root.querySelectorAll('[data-bg]')].find(b=>!b.disabled&&Object.keys(again).every(k=>b.dataset[k]===again[k])&&Object.keys(b.dataset).length===Object.keys(again).length);(same||(l.good?root.querySelector('.dt-next'):null))?.focus({preventScroll:true});}
  if(top)root.scrollIntoView({block:'start'});
 }
 const show=sel=>root.querySelector(sel)?.scrollIntoView({block:'nearest'});
 const tell=(text,good=false)=>{const l=now();l.say=text;l.good=good;};
 const slip=text=>{tell(text);save({bSlips:s().slips+1});};
 const gain=(...ids)=>{const l=now();l.tip='';return save({bGot:learn(c,s().got,...ids)});};
 const clear=()=>{const l=now();Object.assign(l,{say:'',good:false,line:'',pick:[],opt:-1,grid:{},openEv:'',word:'',last:''});};
 async function say(text){
  if(!speak)return;spoke=true;
  try{const r=await speak(text,{accent,forceAccent:true});if(r&&r.ok===false)notify(r.error||'這台裝置現在無法朗讀，可以改看文字');}
  catch{notify('這台裝置現在無法朗讀，可以改看文字');}
 }
 function word(text){
  const l=now(),b=c.board.find(x=>x.id===l.q);if(!b||b.type!=='word'||s().got.includes('d:'+b.id))return;l.word=text;
  if(!plain(text)){tell('先輸入答案。');render();return;}
  if(b.answers.includes(plain(text))){if(gain('d:'+b.id,...(b.gives||[])))tell('',true);render(true);}else{slip('不是這個。再讀一次線索。');render();show('.dt-say-line');}
 }
 root.onsubmit=ev=>{if(!ev.target.matches?.('[data-bg-form]'))return;ev.preventDefault();word(root.querySelector('[data-bg-word]').value);};
 root.onclick=ev=>{
  const b=ev.target.closest('[data-bg]');if(!b||!root.contains(b)||b.disabled)return;
  const k=b.dataset.bg,id=b.dataset.id,p=s(),l=now();
  const typed=root.querySelector('[data-bg-word]');if(typed)l.word=typed.value;
  if(k==='exit'){quiet();leave();exit();return;}
  if(k==='zh'){session.set(ZH,zhOn()?'':'1');render();return;}
  if(k==='say'){void say(b.dataset.text);return;}
  if(k==='start'){live.set(key,fresh());if(save({bGot:learn(c,[],...c.start),bSeen:[],bSlips:0,bHints:0,bHard:!!b.dataset.hard,bDone:false})){quiet();render(true);}return;}
  if(k==='restart'){if(save({bGot:[],bSeen:[],bDone:false})){live.set(key,fresh());quiet();render(true);}return;}
  if(k==='nextcase'){quiet();leave();next();return;}
  if(k==='export'){exportNotes(root.querySelector('[data-bg-note]').value);return;}
  if(k==='add'){const w=c.words[Number(b.dataset.i)],r=addWord({word:w[0],pos:w[1],en:w[2],zh:w[3],example:w[4],bookTitle:c.title});if(r?.ok){b.textContent='已加入';b.disabled=true;}else notify(r?.error||'加不進去，請再試一次');return;}
  if(k==='read'){quiet();if(save({bSeen:[...p.seen,id]})){clear();render(true);}return;}
  if(k==='tab'){quiet();clear();Object.assign(l,{tab:id,place:'',who:'',q:''});render(true);return;}
  if(k==='back'){quiet();clear();Object.assign(l,{place:'',who:'',q:''});render(true);return;}
  if(k==='place'){clear();l.place=id;render(true);return;}
  if(k==='who'){clear();l.who=id;render(true);return;}
  if(k==='q'){clear();l.q=id;render(true);return;}
  if(k==='peek'){l.openEv=l.openEv===id?'':id;render();return;}
  if(k==='hint'){
   const lead=nextLead(c,p.got);if(!lead)return;const n=Math.min(l.level[lead.key]||0,lead.steps.length-1);
   if(!(l.level[lead.key]>=lead.steps.length))save({bHints:p.hints+1});
   l.tip=lead.steps[n];l.level[lead.key]=(l.level[lead.key]||0)+1;if(lead.kind==='place'&&n===1)l.pulse=lead.id;render();return;
  }
  if(k==='nothing'){l.last='';tell('這裡沒什麼特別的。');render();return;}
  if(k==='spot'){l.last=id;tell('');if(!p.got.includes(id)&&!gain(id))return;render();show('.dt-pop');return;}
  if(k==='ask'){const t=c.talk[l.who].find(x=>x.id===id);tell('');l.line='';gain('t:'+l.who+'.'+id,...(t.gives||[]));if(t.gives?.length)tell('這段話記進證物袋了。',true);render();root.querySelector('[data-line="'+id+'"]')?.scrollIntoView({block:'nearest'});return;}
  if(k==='doubt'){l.line=l.line===id?'':id;l.openEv='';tell('');render();show('.bg-clash');return;}
  if(k==='clash'){
   const t=c.talk[l.who].find(x=>x.id===l.line),r=challenge(t,p.got,id);
   if(r==='right'){l.line='';gain('b:'+l.who+'.'+t.id,...(t.lie.gives||[]));tell(t.lie.gives?.length?'拆穿了！改口後的說法記進證物袋了。':'拆穿了！',true);render();root.querySelector('[data-line="'+t.id+'"]')?.scrollIntoView({block:'start'});}
   else if(r==='early'){tell('這裡確實怪怪的，但你還說不出為什麼。先到推理板把事情想清楚。');render();show('.dt-say-line');}
   else{slip('“'+['That proves nothing.','And what does that have to do with it?','I don’t understand the question.'][p.slips%3]+'” 這樣東西和這句話不衝突。');render();show('.dt-say-line');}
   return;
  }
  if(k==='opt'){l.opt=Number(b.dataset.i);tell('');render();return;}
  if(k==='proof'){const q=c.board.find(x=>x.id===l.q);if(l.pick.includes(id))l.pick=l.pick.filter(x=>x!==id);else{l.pick.push(id);if(l.pick.length>q.proof.length)l.pick.shift();}tell('');render();return;}
  if(k==='solve'){
   const q=c.board.find(x=>x.id===l.q),right=l.opt===q.answer,fits=proofFits(q,l.pick);
   if(right&&fits){gain('d:'+q.id,...(q.gives||[]));tell('',true);render(true);}
   else{slip(p.hard?'說不通，再想想。':right?'結論有道理，但這些證物撐不起來。':fits?'證物找對了，但結論不是這樣。':'結論和證物都還說不通。');render();show('.dt-say-line');}
   return;
  }
  if(k==='grid'){l.grid[b.dataset.i]=Number(b.dataset.j);tell('');render();return;}
  if(k==='gridgo'){
   const q=c.board.find(x=>x.id===l.q),n=q.rows.filter((r,i)=>l.grid[i]===r[1]).length;
   if(n===q.rows.length){gain('d:'+q.id,...(q.gives||[]));tell('',true);render(true);}else{slip(p.hard?'還有人放錯位置。':'對了 '+n+'／'+q.rows.length+'，再調整看看。');render();show('.dt-say-line');}
   return;
  }
  if(k==='ans'){const q=c.final.qs.find(x=>x.id===b.dataset.q);l.marks[q.id]=q.ev?id:q.people?b.dataset.v:Number(b.dataset.v);l.shut='';l.openEv='';tell('');render();return;}
  if(k==='unshut'){l.shut=b.dataset.q;render();return;}
  if(k==='close'){
   const n=finalScore(c,l.marks),all=c.final.qs.length;
   if(n===all){const stars=starsForBig(p.slips+p.hints);quiet();if(save({bDone:true,solved:true,gStars:Math.max(p.stars,stars),bAce:p.ace||p.hard})){live.delete(key);render(true);}}
   else{const who=l.marks.who;slip('五題對了 '+n+' 題。'+(c.final.wrong[who]||'人是對的，但報告還有漏洞。'));render();show('.dt-say-line');}
  }
 };
 root.onchange=ev=>{if(ev.target.matches?.('[data-bg-note]')&&save({note:ev.target.value}))notify('筆記已儲存');};
 function leave(){root.onclick=null;root.onchange=null;root.onsubmit=null;delete root.dataset.playing;root.classList.remove('dt','bg');root.style.removeProperty('--bg-top');}
 render();
}
// Every English line that has a play button, with the voice that should read it.
export function bigLines(c){
 const teller=c.region==='us'?['en-US-ChristopherNeural','-4%','+0Hz']:['en-GB-RyanNeural','-4%','+0Hz'],out=[],put=(t,v)=>{if(!out.some(x=>x[0]===t))out.push([t,v]);};
 const voice=who=>c.people[who].slice(3);
 for(const x of [...c.intro,...c.end,...c.events.flatMap(e=>e.text)])put(x[0],teller);
 for(const who in c.talk)for(const t of c.talk[who]){put(t.a[0],voice(who));if(t.lie)put(t.lie.say[0],voice(who));}
 for(const e of Object.values(c.ev))if(e[4]!=='silent')put(e[2],teller);
 return out;
}
