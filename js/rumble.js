// The Guild Rumble on the page. Rules: rumble-rules.js. Questions: word-plan.js. The result goes to the same calendar as the daily words.
import {HEROES,LEVELS,MODES,ARENAS,LIMIT,newMatch,foeOf,answer,useSuper,useGadget,tick,chargeOf,score,reward,newDeck,nextWord,missWord} from './rumble-rules.js?v=20261229-words1';
import {askWord,typed,checkTyped,kindFor,shuffle} from './word-plan.js?v=20261229-words1';
import {wordHtml,factHtml,waitText,withNext,toTop} from './word-practice.js?v=20261229-words1';
import {isStarted} from './store.js?v=20261229-words1';
import {esc} from './challenge.js?v=20261228-stars1';
import {NAMES} from './dungeon-data.js?v=20261228-stars1';
import {battleScene} from './battle-scene.js?v=20261228-stars1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261229-words1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
export const RECORD='guild:rumble-record',PREFS='guild:rumble-prefs';
const record=()=>{const r=studioLog()[RECORD]||{};return {games:Number(r.games)||0,wins:Number(r.wins)||0,best:r.best&&typeof r.best==='object'?r.best:{},won:Array.isArray(r.won)?r.won:[]};};
const clock=t=>Math.floor(t/60)+':'+String(Math.ceil(t%60)===60?59:Math.ceil(t%60)).padStart(2,'0');
// One match at a time, kept here so that a redraw of the page, or a look at another page, only pauses it.
let set=null,b=null,deck=null,q=null,ui={},result=null,log=[],timer=0,last=0,paused=false,end=null,note='';
const halt=()=>{clearInterval(timer);timer=0;};
export function mountRumble(root,{store,notify=()=>{},speak,stop=()=>{},books=()=>new Map()}={}){
 const saved=studioLog()[PREFS]||{};
 if(!set)set={hero:HEROES[saved.hero]?saved.hero:'Chloe',level:LEVELS[saved.level]?saved.level:0,mode:MODES[saved.mode]?saved.mode:'boss'};
 halt();
 const vocab=()=>store.getMasterVocabulary(),wordOf=k=>vocab().find(w=>w.key===k);
 const act=(k,html,cls='btn',more='')=>'<button type="button" class="'+cls+'" data-r="'+k+'" '+more+'>'+html+'</button>';
 const say=t=>Promise.resolve(speak?.(t)).then(r=>{if(r?.ok===false)notify(r.error||'現在播不出聲音，可以按「看文字」');}).catch(()=>notify('現在播不出聲音，可以按「看文字」'));
 function lobby(){
  const d=newDeck(vocab(),isStarted),r=record(),h=HEROES[set.hero];
  return '<section class="gd-gate rb-gate" style="--gd-art:url(./assets/guild/coast.webp)"><small>THE GUILD RUMBLE</small><h1>公會亂鬥</h1><p>三分鐘一場。題目就是你該複習的字，打完，複習日期也更新好了。</p><p>打過 '+r.games+' 場 · 贏 '+r.wins+' 場</p></section>'+
  '<section class="card rb-pick"><p class="rb-due">'+(d.due?'<b>'+d.due+'</b> 個字今天到期，會先出這些。':d.on?'今天沒有到期的字。會拿學過的字加練，複習日期不變。':'你還沒開始學單字，這場先用教材裡的字暖身，不算進複習。建議先去練「今天的單字」。')+'</p>'+
  '<h2>選玩法</h2><div class="rb-modes">'+Object.entries(MODES).map(([k,m])=>'<button type="button" class="rb-mode" data-r="mode" data-k="'+k+'" aria-pressed="'+(set.mode===k)+'"><strong>'+m.icon+' '+m.zh+'</strong><small>'+m.text+'</small>'+(r.best[k]?'<small>最高 '+r.best[k]+' 分</small>':'')+'</button>').join('')+'</div>'+
  '<h2>選角色</h2><div class="rb-heroes">'+Object.entries(HEROES).map(([n,x])=>'<button type="button" class="rb-hero" data-r="hero" data-k="'+n+'" aria-pressed="'+(set.hero===n)+'"><img src="./assets/sprites/'+n.toLowerCase()+'.webp" alt="" width="160" height="220"><strong>'+n+'</strong><small>'+x.role+'</small></button>').join('')+'</div>'+
  '<div class="rb-kit"><p><b>大招：'+h.sup[0]+'</b>　'+h.sup[1]+'</p><p><b>道具：'+h.gad[0]+'</b>　'+h.gad[1]+'（一場兩次）</p><p><b>天賦：'+h.pas[0]+'</b>　'+h.pas[1]+'</p></div>'+
  '<h2>敵人強度</h2><div class="rb-levels">'+LEVELS.map((l,i)=>act('level',l.zh,'btn'+(set.level===i?' primary':''),'data-k="'+i+'" aria-pressed="'+(set.level===i)+'"')).join('')+'</div>'+act('start','開打 →','btn primary gd-go')+'</section>'+
  '<section class="card"><h2>怎麼玩</h2><ul class="gd-how"><li>敵人頭上的條滿了就會打你，答對可以打斷。</li><li>連對越多，傷害越高。自己寫出來的題目打得最痛。</li><li>看解析的時候不扣時間。</li><li>答錯的字等一下會回來，打回去傷害多五成。</li></ul></section>';
 }
 const foeName=()=>NAMES[foeOf(b).id];
 const status=()=>b.mode==='star'?'⭐ 你 '+Math.floor(b.me)+' · 對手 '+Math.floor(b.you)+(b.owner?' · '+(b.owner==='me'?'守住':'快搶回來')+' '+Math.ceil(15-b.hold)+' 秒':''):b.mode==='duel'?'你 '+b.wins+' 勝 · 對手 '+b.losses+' 勝':b.mode==='last'?'還剩 '+b.left+' 人':'第 '+(b.foe+1)+'／'+b.foes.length+' 隻';
 const hud=()=>'<div class="rb-hud"><b class="rb-time" role="timer">'+clock(b.t)+'</b><span class="gd-bar is-hp"><i style="width:'+(b.mode==='star'?100:100*b.hp/b.max)+'%"></i><b>'+(b.mode==='star'?'星星 '+Math.floor(b.me):b.hp+' / '+b.max)+'</b></span><span class="rb-state">'+status()+'</span></div>';
 function scene(beat){
  const f=foeOf(b),star=b.mode==='star';
  return battleScene({art:ARENAS[b.arena].id,foe:f.id,name:foeName(),hp:star?Math.floor(b.you):f.hp,max:star?10:f.max,party:[set.hero].filter(n=>n!=='Chloe'),beat,combo:b.combo,block:b.shield+(b.guard?1:0)});
 }
 function controls(){
  const h=HEROES[set.hero],full=b.charge>=chargeOf(b);
  return '<div class="rb-tools">'+act('super','<b>'+h.sup[0]+'</b><small>'+(full?'可以放了！':'大招 '+b.charge+'／'+chargeOf(b))+'</small>','rb-tool'+(full?' is-ready':''),full?'':'disabled')+act('gadget','<b>'+h.gad[0]+'</b><small>道具 剩 '+b.gadgets+'</small>','rb-tool',b.gadgets?'':'disabled')+act('hint','<b>提示</b><small>剩 '+b.hints+'</small>','rb-tool',b.hints&&!ui.hint&&!ui.gone?'':'disabled')+'</div>';
 }
 function quizHtml(){return wordHtml(q,{...ui,done:!!result,pick:result?.pick??-1,text:result?result.text||'':ui.text||''});}
 function fight(beat){
  const w=wordOf(q.key);
  root.innerHTML='<div class="rb">'+hud()+'<div class="rb-stage">'+scene(beat)+'<div class="rb-gauge" title="敵人蓄力"><i style="width:'+Math.min(100,100*b.gauge)+'%"></i></div></div>'+
  '<p class="rb-note" role="status">'+esc(note)+'</p><section class="card gd-panel">'+
  (paused?'<h2>暫停中</h2>'+act('resume','繼續打','btn primary gd-go')+act('quit','不打了，回公會')
  :(q.back?'<span class="tag warn">剛剛錯過的字，打回去！</span>':'')+quizHtml()+(result?'<div class="gd-result '+(result.ok?'is-good':'is-bad')+'"><strong>'+(result.ok?'答對了！':'答錯了')+'</strong><p>'+(result.wait||'')+'</p></div>'+withNext(result.ok,factHtml(w,q.scene),act('next',b.over?'看結果 →':'下一題 →','btn primary gd-go')):controls()+'<div class="wp-foot">'+act('dunno','想不起來')+act('pause','暫停')+'</div>'))+'</section></div>';
  if(!result&&!paused){for(const i of ui.gone||[])root.querySelector('[data-w="pick"][data-i="'+i+'"]')?.setAttribute('disabled','');}
  const f=root.querySelector('[data-w-form]');
  if(f&&!result){f.oninput=()=>{ui.text=f.elements.word.value;};f.onsubmit=e=>{e.preventDefault();const text=f.elements.word.value,res=checkTyped(q,text);if(res==='empty')return;if(res==='near'&&!ui.near){ui.near=true;ui.text=text;note='差一個字母，再看一下！';live();return;}settle(res==='right',{text});};}
 }
 // Only the moving parts, so that a word being typed is never interrupted.
 function live(ev=[]){
  const set_=(s,fn)=>{const el=root.querySelector(s);if(el)fn(el);};
  set_('.rb-time',e=>{e.textContent=clock(b.t);e.classList.toggle('is-low',b.t<=20);});set_('.rb-hud .gd-bar i',e=>e.style.width=(b.mode==='star'?100:100*b.hp/b.max)+'%');set_('.rb-hud .gd-bar b',e=>e.textContent=b.mode==='star'?'星星 '+Math.floor(b.me):b.hp+' / '+b.max);
  set_('.rb-state',e=>e.textContent=status());set_('.rb-gauge i',e=>e.style.width=Math.min(100,100*b.gauge)+'%');set_('.rb-gauge',e=>e.classList.toggle('is-frozen',b.freeze>0));set_('.rb-note',e=>e.textContent=note);
  if(ev.length||b.mode==='star'&&Math.floor(b.you)!==live.you){live.you=Math.floor(b.you||0);set_('.rb-stage .bs',e=>{e.outerHTML=scene(beatOf(ev,true));});}
 }
 const beatOf=(ev,quiet=false)=>{const hit=ev.filter(e=>e.type==='hit').reduce((n,e)=>n+e.n,0),hurt=ev.filter(e=>e.type==='hurt').reduce((n,e)=>n+e.n,0);return hit||hurt||ev.some(e=>['gain','drop'].includes(e.type))||!quiet&&ev.length?{ok:!ev.some(e=>['hurt','drop'].includes(e.type)),dealt:hit,taken:hurt}:null;};
 function tell(ev){
  const out=[];for(const e of ev){if(e.type==='hit')out.push('打中 '+e.n+' 點！');if(e.type==='hurt')out.push('受到 '+e.n+' 點傷害。');if(e.type==='heal'&&e.n)out.push('回了 '+e.n+' 點生命。');if(e.type==='block')out.push('擋下來了！');if(e.type==='down')out.push(NAMES[e.id]+'倒下了！');if(e.type==='round')out.push(e.won?'這回合你贏了！':'這回合輸了。');if(e.type==='gain'&&e.n)out.push('搶到 '+e.n+' 顆星星！');if(e.type==='drop')out.push('掉了 '+e.n+' 顆星星。');}
  if(out.length)note=out.join(' ');
 }
 function ask(){
  const n=nextWord(deck);if(!n){finish();return;}
  const w=wordOf(n.key);if(!w){deck.keys=deck.keys.filter(k=>k!==n.key);ask();return;}
  const on=isStarted(w.state);q={...askWord(w,vocab(),on?kindFor(w.state):shuffle(['mean','listen'])[0],books()),back:n.back};ui={};result=null;fight();toTop(root);run();if(q.kind==='listen')say(w.word);
 }
 function run(){
  halt();last=performance.now();
  timer=setInterval(()=>{
   if(!root.isConnected){halt();stop();return;}
   const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;if(paused||result||document.hidden)return;
   const ev=tick(b,dt,LIMIT[q.kind]);if(ev.length)tell(ev);
   if(b.over){finish();return;}
   live(ev);
  },100);
 }
 function settle(ok,extra={}){
  if(result||b.over)return;halt();stop();
  const w=wordOf(q.key),hinted=!!(ui.hint||ui.gone),g=store.gradeWord(w.word,ok,{hinted}),fresh=!isStarted(w.state);
  if(!store.isStorageOK)notify('這題的結果沒有存成功，請檢查儲存空間');
  const old=log.find(x=>x.key===w.key);if(old)old.ok=old.ok&&ok;else log.push({key:w.key,ok});
  if(!ok)missWord(deck,w.key);
  const ev=answer(b,q,ok);tell(ev);
  result={ok,...extra,wait:fresh?'這是暖身，不算進複習。':g?.moved&&ok?waitText(g.dueAt)+(hinted?'（用了提示，所以間隔不加長）':''):ok?'還沒到複習日，日期不變。':'這個字今天會再考你。'};
  if(ok){bumpDeed('right');bumpDeed('combo',b.combo);if(typed(q))bumpDeed('type');if(q.kind==='listen')bumpDeed('listen');}
  fight(beatOf(ev));if(q.kind!=='mean')say(w.word);
  root.querySelector('.gd-go')?.scrollIntoView({block:'nearest'});
 }
 function finish(){
  halt();stop();if(!b.over)b.over='time';
  const pay=reward(b),points=score(b),r=record(),p=loadGameProfile(),best=points>(r.best[b.mode]||0);
  p.xp=(p.xp||0)+pay.xp;p.gold=(p.gold||0)+pay.gold;p.bestCombo=Math.max(p.bestCombo||0,b.best);
  const kept=saveGameProfile(p)&&saveStudio(RECORD,{kind:'guild-rumble-record',games:r.games+1,wins:r.wins+(b.over==='win'?1:0),best:{...r.best,...(best?{[b.mode]:points}:{})},won:b.over==='win'?[...new Set([...r.won,b.mode+':'+b.level])]:r.won});
  if(!kept)notify('獎勵沒有存成功，請檢查儲存空間');
  if(b.over==='win')bumpDeed('win');
  end={pay,points,best:best&&points>0};result=null;results();toTop(root);
 }
 function results(){
  const list=log.map(x=>({...x,w:wordOf(x.key)})).filter(x=>x.w),d=newDeck(vocab(),isStarted);
  root.innerHTML='<section class="gd-gate gd-over" style="--gd-art:url(./assets/guild/hall.webp)"><small>'+MODES[b.mode].zh+' · '+LEVELS[b.level].zh+'</small><h1>'+(b.over==='win'?'贏了！':b.over==='time'?'時間到':'這場輸了')+'</h1><p class="gd-gain">'+end.points+' 分'+(end.best?'　新紀錄！':'')+'</p><p>+'+end.pay.xp+' XP　🪙 +'+end.pay.gold+'</p></section><section class="card"><ul class="gd-stats"><li><b>'+b.right+'／'+(b.right+b.wrong)+'</b>答對</li><li><b>'+b.best+'</b>最長連對</li><li><b>'+list.length+'</b>個不同的字</li><li><b>'+d.due+'</b>個還沒複習</li></ul>'+act('start','再打一場 →','btn primary gd-go')+act('lobby','換角色或玩法')+' <button type="button" class="btn" data-daily-deck>練今天的單字</button></section>'+
  (list.length?'<section class="card"><h2>這場的字</h2><ul class="wp-list">'+list.sort((x,y)=>x.ok-y.ok).map(({w,ok})=>'<li>'+(ok?'✓':'✗')+' <b lang="en">'+esc(w.word)+'</b> '+esc(w.zh)+(isStarted(w.state)?' <small>'+waitText(w.state.dueAt)+'</small>':'')+'</li>').join('')+'</ul></section>':'');
 }
 function start(){b=newMatch({...set,arena:Math.floor(Math.random()*ARENAS.length)});deck=newDeck(vocab(),isStarted,Date.now(),shuffle);log=[];note='開打！';paused=false;end=null;saveStudio(PREFS,{kind:'guild-rumble-prefs',...set});ask();}
 function help(){if(q.options){const bad=shuffle(q.options.map((_,i)=>i).filter(i=>i!==q.answer));ui.gone=bad.slice(0,2);}else ui.hint=true;}
 root.onclick=ev=>{
  const el=ev.target.closest('[data-r],[data-w]');if(!el||el.disabled||!root.contains(el))return;const k=el.dataset.r,v=el.dataset.k;
  if(el.dataset.w){
   if(!q||!b)return;const a=el.dataset.w;
   if(a==='hear')say(q.word);else if(a==='scene')say(q.scene.text);else if(a==='show'){ui.shown=true;fight();}else if(a==='pick'){const pick=Number(el.dataset.i);settle(pick===q.answer,{pick});}
   return;
  }
  if(k==='mode'||k==='hero'){set[k]=v;root.innerHTML=lobby();root.querySelector('[data-r="'+k+'"][data-k="'+v+'"]')?.focus({preventScroll:true});return;}
  if(k==='level'){set.level=Number(v);root.innerHTML=lobby();root.querySelector('[data-r="level"][data-k="'+v+'"]')?.focus({preventScroll:true});return;}
  if(k==='start')return start();
  if(k==='lobby'||k==='quit'){halt();stop();b=null;q=null;root.innerHTML=lobby();return;}
  if(!b)return;
  if(k==='pause'){paused=true;stop();fight();}
  else if(k==='resume'){paused=false;fight();last=performance.now();}
  else if(k==='dunno')settle(false);
  else if(k==='next'){if(b.over)finish();else ask();}
  else if(k==='hint'){if(!b.hints||ui.hint||ui.gone)return;b.hints--;help();fight();}
  else if(k==='super'){const e=useSuper(b);if(!e.length)return;tell(e);if(b.over){finish();return;}fight(beatOf(e));}
  else if(k==='gadget'){const g=useGadget(b);if(!g){note='現在用不到這個道具。';live();return;}note=HEROES[set.hero].gad[0]+'！';tell(g.events);if(g.type==='skip'){ask();return;}if(g.type==='hint')help();fight(g.events.length?beatOf(g.events):null);}
 };
 if(b&&q&&!end){if(!result&&!b.over)paused=true;fight();run();}else{b=null;root.innerHTML=lobby();}
}
