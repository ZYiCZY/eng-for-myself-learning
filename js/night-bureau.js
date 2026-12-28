// The Night Bureau: search by lantern, question a witness, solve the puzzle of the night, then close the case.
// Progress lives in ecu_studio_v1 under night:<case>. The older record (interactive-case:<case>) is only ever added to.
import {NIGHT_CASES,EPILOGUE} from './night-cases.js?v=20261228-stars1';
import {CASES} from './interactive-stories.js?v=20261215-audio1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {aliasAcademy,portrait,castConfig} from './academy-cast.js?v=20261215-audio1';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const STEPS=[['open','序幕'],['find','提燈搜查'],['talk0','質問證詞'],['talk1','再次質問'],['puzzle','夜間謎題'],['sort','證據法庭'],['exam','教授口試'],['close','尾聲']];
export const nightKey=id=>'night:'+id;
const RANKS=[['S',1],['A',4],['B',8],['C',Infinity]];
export const rankFor=n=>RANKS.find(r=>n<=r[1])[0];
const better=(a,b)=>!b||'SABC'.indexOf(a)<'SABC'.indexOf(b)?a:b;
export function nightState(id,log=studioLog()){
 const s=log[nightKey(id)]||{},c=NIGHT_CASES.find(x=>x.id===id),n=v=>Math.max(0,Number(v)||0);
 return {step:Number.isInteger(s.step)?Math.max(-1,Math.min(STEPS.length,s.step)):-1,found:Array.isArray(s.found)?s.found.filter(k=>c?.evidence[k]):[],slips:n(s.slips),hints:n(s.hints),hard:!!s.hard,rank:RANKS.some(r=>r[0]===s.rank)?s.rank:'',hardRank:RANKS.some(r=>r[0]===s.hardRank)?s.hardRank:'',done:!!s.done};
}
export const allNightsDone=(log=studioLog())=>NIGHT_CASES.every(c=>nightState(c.id,log).done);
// Stable shuffle that never hands over the finished order.
export function mix(n,seed=1){const a=[...Array(n).keys()].map(i=>[((i+1)*7919+seed*104729)%997,i]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);return n>1&&a.every((v,i)=>v===i)?[...a.slice(1),a[0]]:a;}
export const encode=(text,shift)=>text.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+shift+26)%26+65));
const minutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
const clockText=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
const session={get:k=>{try{return sessionStorage.getItem(k)||'';}catch{return '';}},set:(k,v)=>{try{sessionStorage.setItem(k,v);}catch{}}};
const OPEN='ecu_night_open',ZH='ecu_night_zh';
const live=new Map();
const fresh=()=>({i:0,say:'',good:false,done:false,gone:[],line:-1,ev:'',pressed:[],candles:0,order:[],turn:0,time:690,at:{},person:'',flash:'',pulse:'',seen:'',shown:false});

export function mountNightBureau(root,{addWord,notify=()=>{},speak,stop=()=>{}}={}){
 let lamp=[50,45];
 const zhOn=()=>session.get(ZH)==='1';
 const act=(k,label,cls='btn',extra='')=>'<button type="button" class="'+cls+'" data-nb="'+k+'" '+extra+'>'+label+'</button>';
 const two=(p,tag='p',cls='',hide=false)=>'<'+tag+' class="nb-en '+cls+'" lang="en">'+esc(p[0])+'</'+tag+'>'+(zhOn()&&!hide&&p[1]?'<'+tag+' class="nb-zh">'+esc(p[1])+'</'+tag+'>':'');
 const span=p=>'<span class="nb-en" lang="en">'+esc(p[0])+'</span>'+(zhOn()&&p[1]?'<span class="nb-zh">'+esc(p[1])+'</span>':'');
 const ear=t=>speak?act('say','🔊','nb-ear','data-text="'+esc(t)+'" aria-label="旁白朗讀這句英文"'):'';
 const img=c=>'./assets/night/'+c.img+'.webp';
 const put=html=>{root.innerHTML=aliasAcademy(html);};
 const nameOf=n=>{const i=['Iris','Theo','Mira'].indexOf(n);return i<0?n:castConfig()[i];};
 const face=n=>{const html=portrait(nameOf(n));return '<div class="nb-face">'+(html||'<span aria-hidden="true">🕯</span>')+'</div>';};
 const top=(title,extra='')=>'<div class="nb-top">'+act('leave','← 調查局')+'<strong lang="en">'+esc(title)+'</strong>'+extra+act('zh',zhOn()?'中文：開':'中文：關','btn'+(zhOn()?' selected':''),'aria-pressed="'+zhOn()+'"')+'</div>';

 function lobby(){
  root.className='nb';
  const states=NIGHT_CASES.map(c=>nightState(c.id)),solved=states.filter(s=>s.done).length,next=NIGHT_CASES.findIndex((c,i)=>!states[i].done),first=NIGHT_CASES[next<0?0:next],fs=states[next<0?0:next];
  const end=studioLog()['night:epilogue'];
  put('<div class="nb-back"><button type="button" class="btn" data-academy-mode="home">← 返回大廳</button></div>'+
   '<section class="nb-hero" style="--nb-art:url('+img(first)+')"><div><small>THE NIGHT BUREAU</small><h1>夜間調查局</h1><p>提一盞燈，走進熄燈後的學院。找線索、戳破證詞、解開每一夜的謎題。五個案子，是同一個祕密。</p>'+
   (next<0?'<p class="nb-gold">五個案子都破了。</p>':act('open',(fs.step>=0?'繼續：':'開始：')+esc(first.zh)+' →','btn primary nb-go','data-id="'+first.id+'"'))+'</div></section>'+
   '<ol class="nb-pieces" aria-label="五張紙片">'+NIGHT_CASES.map((c,i)=>'<li class="'+(states[i].done?'is-on':'')+'">'+(states[i].done?'<span lang="en">'+esc(c.piece[0])+'</span>':'<span aria-label="尚未取得">？</span>')+'</li>').join('')+'</ol>'+
   '<div class="nb-grid">'+NIGHT_CASES.map((c,i)=>{const s=states[i];return '<button type="button" class="nb-case" data-nb="open" data-id="'+c.id+'"><img src="'+img(c)+'" alt="" loading="lazy" width="1200" height="800"><span class="nb-night">第 '+(i+1)+' 夜</span>'+(s.rank?'<span class="nb-rank" aria-label="評等 '+s.rank+'">'+s.rank+'</span>':'')+'<span class="nb-info"><strong>'+esc(c.zh)+'</strong><em lang="en">'+esc(c.title)+'</em><span>'+esc(c.teaser)+'</span><small>'+esc(c.level)+' · 約 '+c.minutes+' 分鐘 · 謎題：'+esc(c.tool)+(s.hardRank?' · 挑戰 '+s.hardRank:'')+'</small><small>'+(s.step>=0&&s.step<STEPS.length?'調查中：'+STEPS[s.step][1]:s.done?'已結案，可以重玩或挑戰':'還沒調查')+'</small></span></button>';}).join('')+
   '<button type="button" class="nb-case nb-sixth" data-nb="sixth" '+(solved===5?'':'disabled')+'><span class="nb-night">第 6 夜</span><span class="nb-info"><strong>'+(solved===5?esc(EPILOGUE.zh):'？？？')+'</strong><span>'+(solved===5?(end?.done?'再讀一次最後那封信。':'五張紙片都到手了，把它們拼起來。'):'破完五個案子才會打開（目前 '+solved+'／5）。')+'</span></span></button></div>');
  root.onclick=click;
 }
 const current=()=>NIGHT_CASES.find(c=>c.id===session.get(OPEN));
 const L=()=>{const k=session.get(OPEN);if(!live.has(k))live.set(k,fresh());return live.get(k);};
 const reset=()=>live.set(session.get(OPEN),fresh());
 const save=(c,patch)=>{if(saveStudio(nightKey(c.id),{kind:'night-case',...patch}))return true;notify('進度存不進這台裝置，請檢查儲存空間');return false;};
 const slip=(c,why)=>{const l=L();l.good=false;l.say=why;l.flash='bad';save(c,{slips:nightState(c.id).slips+1});};
 const win=why=>{const l=L();l.good=true;l.done=true;l.say=why;l.flash='good';};
 const full=c=>nightState(c.id).hard?2:4;

 const evidenceCard=(c,k)=>'<article class="nb-ev"><strong>'+esc(c.evidence[k][0])+(zhOn()?' · '+esc(c.evidence[k][1]):'')+'</strong>'+two([c.evidence[k][2],c.evidence[k][3]])+ear(c.evidence[k][2])+'</article>';
 function dialogue(c,lines,l,last){
  const x=lines[l.i];
  return '<div class="nb-stage"><img src="'+img(c)+'" alt="'+esc(c.place)+'" width="1200" height="800">'+face(x[0])+'<div class="nb-speech" aria-live="polite"><b>'+esc(x[0])+'</b>'+two([x[1],x[2]])+ear(x[1])+'</div></div><div class="nb-foot"><small>'+(l.i+1)+'／'+lines.length+'</small>'+act('talknext',l.i<lines.length-1?'繼續 →':last,'btn primary nb-go')+'</div>';
 }
 const draw={
  open:(c,s,l)=>dialogue(c,c.open,l,'提起燈，開始搜查 →'),
  close:(c,s,l)=>dialogue(c,c.close,l,'結案 →'),
  find(c,s,l){
   const want=c.find.find(f=>!s.found.includes(f.k)),box=f=>'left:'+(f.x+f.w/2)+'%;top:'+(f.y+f.h/2)+'%;width:max('+f.w+'%,44px);height:max('+f.h+'%,44px)';
   return '<p class="nb-do">房間很暗。用手指或滑鼠移動燈光，讀懂英文提示，再點你要找的東西。</p>'+
    (want?'<div class="nb-quest"><small>線索 '+(s.found.length+1)+'／'+c.find.length+'</small>'+two(want.ask)+ear(want.ask[0])+'</div>':'')+
    '<div class="nb-stage nb-dark" data-nb-scene style="--x:'+lamp[0]+'%;--y:'+lamp[1]+'%"><img src="'+img(c)+'" alt="'+esc(c.place)+'，一片漆黑" width="1200" height="800"><div class="nb-shade'+(want?'':' is-off')+'"></div>'+
    c.decor.map((d,i)=>act('decor','','nb-spot nb-decor','data-i="'+i+'" style="'+box(d)+'" aria-label="看看這裡 '+(i+1)+'"')).join('')+
    c.find.map((f,i)=>act('spot',s.found.includes(f.k)?'✓':'','nb-spot'+(s.found.includes(f.k)?' is-found':'')+(l.pulse===f.k?' is-hint':''),'data-i="'+i+'" style="'+box(f)+'" aria-label="'+(s.found.includes(f.k)?esc(c.evidence[f.k][1])+'，已找到':'可疑的地方 '+(i+1))+'"')).join('')+'</div>'+
    (l.seen?evidenceCard(c,l.seen):'');
  },
  talk(c,s,l,t){
   const w=c.talks[t],cap=full(c);
   if(l.done)return '<div class="nb-objection" aria-hidden="true"><span>HOLD ON!</span></div><div class="nb-witness">'+face(w.who)+'<div><b>'+esc(w.after[0])+'</b>'+two([w.after[1],w.after[2]])+ear(w.after[1])+'</div></div><blockquote class="nb-lie">'+two(w.lines[w.lie])+'</blockquote>'+evidenceCard(c,w.proof);
   return '<p class="nb-do">四句話裡有一句和證據對不上。點一句話來追問，再選一份證據，出示給證人看。</p><div class="nb-witness">'+face(w.who)+'<div><b>'+esc(w.who)+'</b><small>'+esc(w.title)+'</small><div class="nb-candles" role="img" aria-label="剩 '+(l.candles||cap)+' 根蠟燭">'+Array.from({length:cap},(_,i)=>'<i class="'+(i<(l.candles||cap)?'is-lit':'')+'"></i>').join('')+'</div></div></div>'+
    '<div class="nb-lines">'+w.lines.map((x,i)=>'<div class="nb-line'+(l.line===i?' is-on':'')+'">'+act('line',span(x)+(l.pressed.includes(i)?'<small>已追問</small>':''),'nb-say','data-i="'+i+'" aria-pressed="'+(l.line===i)+'"')+(l.line===i?'<div class="nb-press"><small>你追問，'+esc(w.who)+' 回答：</small>'+two([x[2],x[3]])+ear(x[0]+' '+x[2])+'</div>':'')+'</div>').join('')+'</div>'+
    '<h3>證據袋</h3><div class="nb-bag">'+c.find.map(f=>act('ev',esc(c.evidence[f.k][0])+(zhOn()?'<small>'+esc(c.evidence[f.k][1])+'</small>':''),'nb-chip'+(l.ev===f.k?' is-on':''),'data-k="'+f.k+'" aria-pressed="'+(l.ev===f.k)+'"')).join('')+'</div>'+(l.ev?evidenceCard(c,l.ev):'')+
    '<div class="nb-foot">'+act('object','✋ 等一下！這句話和證據矛盾','btn primary nb-go',l.line>=0&&l.ev?'':'disabled')+'</div>';
  },
  puzzle(c,s,l){
   const p=c.puzzle,r=p.rounds[l.i];
   return '<p class="nb-do" lang="en">'+esc(p.intro[0])+'</p><p class="nb-zh">'+esc(p.intro[1])+'</p><div class="nb-dots" role="img" aria-label="第 '+(l.i+1)+' 題，共 '+p.rounds.length+' 題">'+p.rounds.map((_,i)=>'<i class="'+(i<l.i||l.done?'is-done':i===l.i?'is-now':'')+'"></i>').join('')+'</div>'+puzzles[p.type](c,p,r,l);
  },
  sort(c,s,l){
   const x=c.sort[l.i];
   return '<p class="nb-do">證據法庭：這句話是「已經證實」、「只是有可能」，還是「已經排除」？分清楚事實和猜測。</p><div class="nb-dots" role="img" aria-label="第 '+(l.i+1)+' 句，共 '+c.sort.length+' 句">'+c.sort.map((_,i)=>'<i class="'+(i<l.i||l.done?'is-done':i===l.i?'is-now':'')+'"></i>').join('')+'</div><blockquote class="nb-claim">'+two(x)+ear(x[0])+'</blockquote><div class="nb-verdicts">'+[['✅','Proven','已證實'],['❔','Possible','有可能'],['❌','Ruled out','已排除']].map((v,i)=>act('verdict','<span aria-hidden="true">'+v[0]+'</span><strong lang="en">'+v[1]+'</strong><small>'+v[2]+'</small>','nb-verdict'+(l.shown&&i===x[2]?' is-right':'')+(l.gone.includes(i)?' is-wrong':''),'data-i="'+i+'"'+(l.shown||l.gone.includes(i)?' disabled':''))).join('')+'</div>'+bag(c);
  },
  exam(c,s,l){
   const q=exam(c)[l.i];
   return '<p class="nb-do">最後一關。教授會問你三題，用你查到的東西回答。</p><div class="nb-witness">'+face('Rowan')+'<div><b>Professor</b><small>第 '+(l.i+1)+' 題，共 '+exam(c).length+' 題</small></div></div><h3 class="nb-q" lang="en">'+esc(q.stem)+'</h3><div class="nb-opts">'+q.options.map((o,i)=>act('exam','<span lang="en">'+esc(o)+'</span>','nb-opt'+(l.shown&&i===q.answer?' is-right':'')+(l.gone.includes(i)?' is-wrong':''),'data-i="'+i+'"'+(l.shown||l.gone.includes(i)?' disabled':''))).join('')+'</div>'+bag(c);
  }
 };
 draw.talk0=(c,s,l)=>draw.talk(c,s,l,0);draw.talk1=(c,s,l)=>draw.talk(c,s,l,1);
 const exam=c=>CASES.find(x=>x.id===c.id).qs;
 const bag=c=>'<details class="nb-details"><summary>翻證據袋（'+c.find.length+' 份）</summary>'+c.find.map(f=>evidenceCard(c,f.k)).join('')+(c.talks.map(t=>'<article class="nb-ev"><strong>'+esc(t.who)+'</strong>'+two([t.after[1],t.after[2]])+'</article>').join(''))+'</details>';
 const stage=(c,s)=>STEPS[s.step][0];
 const strips=(c,r,seed)=>mix(r.lines.length,seed+c.id.length);
 const puzzles={
  clock(c,p,r,l){
   const m=l.time%60,h=(l.time%720)/2;
   return '<blockquote class="nb-claim">'+two([r.en,r.zh])+ear(r.en)+'</blockquote><div class="nb-clock"><svg viewBox="0 0 200 200" role="img" aria-label="時鐘指著 '+clockText(l.time)+'"><circle cx="100" cy="100" r="94"/>'+Array.from({length:12},(_,i)=>{const a=(i+1)*Math.PI/6;return '<text x="'+(100+76*Math.sin(a)).toFixed(1)+'" y="'+(106-76*Math.cos(a)).toFixed(1)+'">'+['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i]+'</text>';}).join('')+'<line class="is-hour" x1="100" y1="106" x2="100" y2="56" transform="rotate('+h+' 100 100)"/><line class="is-min" x1="100" y1="110" x2="100" y2="34" transform="rotate('+m*6+' 100 100)"/><circle class="is-pin" cx="100" cy="100" r="6"/></svg><output class="nb-time">'+clockText(l.time)+' <small>p.m.</small></output><div class="nb-turn">'+[[-15,'−15 分'],[-5,'−5 分'],[5,'+5 分'],[15,'+15 分']].map(x=>act('tick',x[1],'btn','data-i="'+x[0]+'"'+(l.shown?' disabled':''))).join('')+'</div></div>'+timeline(c,l)+(l.shown?'':'<div class="nb-foot">'+act('check','就是這個時間','btn primary nb-go')+'</div>');
  },
  strips(c,p,r,l){
   const left=strips(c,r,l.i).filter(i=>!l.order.includes(i));
   return '<h3>'+esc(r.name[1])+' <small lang="en">'+esc(r.name[0])+'</small></h3><ol class="nb-paper">'+l.order.map((i,n)=>'<li>'+act('unstrip',span(r.lines[i]),'nb-strip is-in','data-i="'+n+'"'+(l.shown?' disabled':'')+' aria-label="拿掉第 '+(n+1)+' 條"')+'</li>').join('')+(left.length?'<li class="nb-gap">'+(l.order.length?'下一條是？':'先點第一條')+'</li>':'')+'</ol>'+(left.length?'<div class="nb-lines">'+left.map(i=>act('strip',span(r.lines[i]),'nb-strip'+(l.pulse===i?' is-hint':''),'data-i="'+i+'"')).join('')+'</div>':l.shown?'':'<div class="nb-foot">'+act('check','對照看看','btn primary nb-go')+'</div>');
  },
  brew(c,p,r,l){
   return '<div class="nb-brew"><div class="nb-pot" style="--pot:'+r.colour+'" aria-hidden="true"><b></b><i></i><i></i><i></i></div><div><small>規則 RULE</small>'+two(r.rule)+ear(r.rule[0])+'<small>大釜現在的樣子 NOW</small>'+two(r.now)+ear(r.now[0])+'</div></div><div class="nb-opts">'+r.opts.map((o,i)=>act('brew',span(o),'nb-opt'+(l.shown&&i===r.a?' is-right':'')+(l.gone.includes(i)?' is-wrong':''),'data-i="'+i+'"'+(l.shown||l.gone.includes(i)?' disabled':''))).join('')+'</div>'+(l.done?'<article class="nb-ev">'+two(p.done)+ear(p.done[0])+'</article>':'');
  },
  cipher(c,p,r,l){
   const text=encode(encode(r.plain,r.shift),-l.turn),ok=l.turn===r.shift;
   return '<blockquote class="nb-claim"><small>轉盤提示</small>'+two(r.hint)+ear(r.hint[0])+'</blockquote><div class="nb-cipher'+(ok?' is-open':'')+'"><p class="nb-code" aria-live="polite">'+esc(text)+'</p><div class="nb-wheel"><button type="button" class="btn" data-nb="turn" data-i="-1" aria-label="往回轉一格">−</button><input type="range" min="0" max="25" value="'+l.turn+'" data-nb-wheel aria-label="密碼輪轉了 '+l.turn+' 格"><button type="button" class="btn" data-nb="turn" data-i="1" aria-label="往前轉一格">＋</button></div><output>轉了 '+l.turn+' 格</output></div>'+(ok?(zhOn()?'<p class="nb-zh">'+esc(r.zh)+'</p>':'')+'<h3 class="nb-q">'+span(r.q)+'</h3><div class="nb-opts">'+r.opts.map((o,i)=>act('brew',span(o),'nb-opt'+(l.shown&&i===r.a?' is-right':'')+(l.gone.includes(i)?' is-wrong':''),'data-i="'+i+'"'+(l.shown||l.gone.includes(i)?' disabled':''))).join('')+'</div>':'');
  },
  map(c,p,r,l){
   return '<h3>'+r.when+' p.m. 每個人在哪裡？</h3><ul class="nb-clues">'+r.clues.map(x=>'<li>'+two(x)+ear(x[0])+'</li>').join('')+'</ul><div class="nb-people" role="group" aria-label="人物">'+r.people.map(n=>act('person',face(n)+'<span>'+esc(n)+'</span>','nb-person'+(l.person===n?' is-on':'')+(l.at[n]!=null?' is-set':''),'data-k="'+n+'" aria-pressed="'+(l.person===n)+'"'+(l.shown?' disabled':''))).join('')+'</div><p class="small">'+(l.person?'現在點一個地方，把 '+esc(l.person)+' 放進去。':'先點一個人，再點地方。')+'</p><div class="nb-rooms">'+r.rooms.map((x,i)=>{const n=r.people.find(p=>l.at[p]===i);return act('room','<strong lang="en">'+esc(x[0])+'</strong><small>'+esc(x[1])+'</small>'+(n?face(n)+'<span>'+esc(n)+'</span>':'<i>空的</i>'),'nb-room'+(l.shown?' is-right':''),'data-i="'+i+'"'+(l.shown?' disabled':''));}).join('')+'</div>'+(l.shown?'':'<div class="nb-foot">'+act('check','就是這樣','btn primary nb-go',r.people.every(n=>l.at[n]!=null)?'':'disabled')+'</div>');
  }
 };
 const timeline=(c,l)=>{const got=c.puzzle.rounds.slice(0,l.i+(l.shown?1:0));return got.length?'<ol class="nb-time-line">'+got.map(r=>'<li><b>'+r.at+'</b><span lang="en">'+esc(r.en)+'</span></li>').join('')+'</ol>':'';};

 function render(jump=false){
  const c=current();if(!c){session.get(OPEN)==='sixth'?sixth():lobby();return;}
  const s=nightState(c.id),l=L(),was=document.activeElement?.closest?.('[data-nb]'),again=root.contains(was)?JSON.stringify({...was.dataset}):'';
  root.className='nb is-playing'+(l.flash?' nb-'+l.flash:'');
  let body;
  if(s.step<0)body=brief(c,s);else if(s.step>=STEPS.length)body=ending(c,s);else{
   const k=stage(c,s);if(k==='find'&&s.found.length===c.find.length)l.done=true;
   const many=['puzzle','sort','exam'].includes(k),total=k==='puzzle'?c.puzzle.rounds.length:k==='sort'?c.sort.length:exam(c).length;
   const foot=k==='open'||k==='close'?'':l.done?act('next','繼續 →','btn primary nb-go'):l.shown&&many?act('round',l.i<total-1?'下一題 →':'完成 →','btn primary nb-go'):s.hard?'<small>挑戰模式：沒有提示</small>':act('hint','💡 給我提示');
   body='<ol class="nb-path" aria-label="調查進度">'+STEPS.map((x,i)=>'<li class="'+(i<s.step?'is-done':i===s.step?'is-now':'')+'"'+(i===s.step?' aria-current="step"':'')+'><span>'+x[1]+'</span></li>').join('')+'</ol><section class="nb-body"><h2>'+STEPS[s.step][1]+'</h2>'+draw[k](c,s,l)+'<p class="nb-reply '+(l.say?l.good?'is-good':'is-bad':'')+'" role="status">'+esc(l.say)+'</p>'+(foot?'<div class="nb-foot nb-main">'+foot+'</div>':'')+'</section>';
  }
  put(top(c.title,s.hard&&s.step<STEPS.length?'<span class="nb-hard">挑戰</span>':'')+body);l.flash='';
  if(again)[...root.querySelectorAll('[data-nb]')].find(b=>!b.disabled&&JSON.stringify({...b.dataset})===again)?.focus({preventScroll:true});
  root.onclick=click;lantern();wheel();
  if(jump)root.scrollIntoView({block:'start'});
 }
 function brief(c,s){
  return '<div class="nb-brief"><img src="'+img(c)+'" alt="" width="1200" height="800"><div><small>'+esc(c.place)+' · '+esc(c.level)+' · 約 '+c.minutes+' 分鐘</small><h1>'+esc(c.zh)+'</h1><p>'+esc(c.teaser)+'</p><ul class="nb-how"><li>🔦 提燈在黑暗裡找五份證據</li><li>✋ 抓出證詞裡的矛盾，兩回合</li><li>🧩 今晚的謎題：'+esc(c.tool)+'</li><li>⚖️ 分清楚事實和猜測，再過教授口試</li></ul>'+(s.rank?'<p>最佳評等 <b class="nb-gold">'+s.rank+'</b>'+(s.hardRank?'，挑戰模式 <b class="nb-gold">'+s.hardRank+'</b>':'')+'</p>':'')+'<div class="nb-foot">'+act('start',s.done?'再調查一次':'提起燈，出發 →','btn primary nb-go')+(s.done?act('start','🔥 挑戰模式','btn','data-hard="1"'):'')+'</div>'+(s.done?'<p class="small">挑戰模式：只有兩根蠟燭，沒有提示。</p>':'<p class="small">答錯可以再試，看不懂可以打開右上角的中文。答錯和用提示都會影響評等。</p>')+'</div></div>';
 }
 function ending(c,s){
  const n=s.slips+s.hints,r=rankFor(n),i=NIGHT_CASES.indexOf(c),next=NIGHT_CASES.slice(i+1).find(x=>!nightState(x.id).done)||NIGHT_CASES.find(x=>!nightState(x.id).done);
  return '<div class="nb-end"><div class="nb-seal" aria-label="評等 '+r+'">'+r+'</div><h1>結案</h1><p>失誤 '+s.slips+' 次，提示 '+s.hints+' 次。'+(r==='S'?'完美的調查。':'S 級：失誤加提示最多 1 次。')+'</p><div class="nb-slip"><small>你在口袋裡發現一張紙片：</small>'+two(c.piece)+ear(c.piece[0])+'</div><h3>今晚的單字</h3><ul class="nb-words">'+c.words.map((w,i)=>'<li><div><strong lang="en">'+esc(w[0])+'</strong> <small>'+esc(w[1])+'</small><p>'+esc(w[3])+' · <span lang="en">'+esc(w[2])+'</span></p></div>'+ear(w[0])+(addWord?act('add','加入單字','btn sm','data-i="'+i+'"'):'')+'</li>').join('')+'</ul><div class="nb-foot">'+(next?act('open','下一夜：'+esc(next.zh)+' →','btn primary nb-go','data-id="'+next.id+'"'):act('sixth','第六夜 →','btn primary nb-go'))+act('start','🔥 挑戰模式','btn','data-hard="1"')+act('leave','回調查局')+'</div></div>';
 }
 function sixth(){
  root.className='nb is-playing';const l=L(),done=l.done||studioLog()['night:epilogue']?.done,order=[2,0,4,1,3],c=NIGHT_CASES[0];
  if(!allNightsDone()){session.set(OPEN,'');lobby();return;}
  const x=EPILOGUE.open[Math.min(l.turn,EPILOGUE.open.length-1)];
  put(top(EPILOGUE.title)+'<section class="nb-body"><h1>'+EPILOGUE.zh+'</h1><div class="nb-stage"><img src="'+img(c)+'" alt="鐘塔" width="1200" height="800">'+(done?'':face(x[0])+'<div class="nb-speech"><b>'+x[0]+'</b>'+two([x[1],x[2]])+ear(x[1])+'</div>')+'</div>'+
   (done?'<article class="nb-letter">'+EPILOGUE.letter.map(p=>two(p)).join('')+ear(EPILOGUE.letter.map(p=>p[0]).join(' '))+'</article>'+EPILOGUE.close.map(p=>'<div class="nb-witness">'+face(p[0])+'<div><b>'+p[0]+'</b>'+two([p[1],p[2]])+'</div></div>').join('')+'<div class="nb-foot">'+act('leave','回調查局','btn primary nb-go')+'</div>':
   l.turn<EPILOGUE.open.length-1?'<div class="nb-foot">'+act('six-next','繼續 →','btn primary nb-go')+'</div>':
   '<ol class="nb-paper">'+l.order.map(i=>'<li><span class="nb-strip is-in" lang="en">'+esc(NIGHT_CASES[i].piece[0])+'</span></li>').join('')+'<li class="nb-gap">'+(l.order.length?'下一片？':'從哪一片開始？')+'</li></ol><div class="nb-lines">'+order.filter(i=>!l.order.includes(i)).map(i=>act('six',span(NIGHT_CASES[i].piece),'nb-strip','data-i="'+i+'"')).join('')+'</div>')+'<p class="nb-reply '+(l.good?'is-good':'is-bad')+'" role="status">'+esc(l.say)+'</p></section>');
  root.onclick=click;
 }
 function lantern(){
  const box=root.querySelector('[data-nb-scene]');if(!box)return;
  const move=e=>{const r=box.getBoundingClientRect();lamp=[Math.max(0,Math.min(100,100*(e.clientX-r.left)/r.width)),Math.max(0,Math.min(100,100*(e.clientY-r.top)/r.height))];box.style.setProperty('--x',lamp[0]+'%');box.style.setProperty('--y',lamp[1]+'%');};
  box.onpointerdown=move;box.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)move(e);};
  box.onfocusin=e=>{const b=e.target.closest('.nb-spot');if(b&&b.matches(':focus-visible')){const r=b.getBoundingClientRect();move({clientX:r.left+r.width/2,clientY:r.top+r.height/2});}};
 }
 function wheel(){const w=root.querySelector('[data-nb-wheel]');if(w)w.oninput=()=>{const l=L(),c=current(),r=c.puzzle.rounds[l.i];if(l.shown)return;l.turn=Number(w.value);root.querySelector('.nb-code').textContent=encode(encode(r.plain,r.shift),-l.turn);root.querySelector('.nb-cipher output').textContent='轉了 '+l.turn+' 格';w.setAttribute('aria-label','密碼輪轉了 '+l.turn+' 格');};
  if(w)w.onchange=()=>render();}
 const solved=(why)=>{const l=L(),c=current(),n=c.puzzle.rounds.length;l.shown=true;l.good=true;l.flash='good';l.say=why;if(l.i===n-1)l.done=true;};
 function check(c,l){
  const p=c.puzzle,r=p.rounds[l.i];
  if(p.type==='clock'){if(l.time===minutes(r.at))solved(r.at+'，正確。'+r.zh);else slip(c,l.time<minutes(r.at)?'還要再晚一點。':'早一點才對。');}
  if(p.type==='strips'){const bad=l.order.findIndex((v,i)=>v!==i);if(bad<0)solved('整張紙接起來了。');else{l.order=l.order.slice(0,bad);slip(c,'前 '+bad+' 條是對的，後面接不起來。看看 this、then、after that 這些字指的是什麼。');}}
  if(p.type==='map'){const bad=r.people.filter(n=>l.at[n]!==r.at[n]);if(!bad.length)solved('每個人都對上了。');else slip(c,'有 '+bad.length+' 個人的位置和線索不合，再讀一次。');}
 }
 function hint(c,s,l){
  const k=stage(c,s);l.good=false;
  if(k==='find'){l.pulse=c.find.find(f=>!s.found.includes(f.k)).k;const f=c.find.find(f=>f.k===l.pulse);lamp=[f.x+f.w/2,f.y+f.h/2];l.say='燈光移過去了，看發亮的地方。';}
  else if(k.startsWith('talk')){const w=c.talks[+k[4]];if(l.line!==w.lie){l.line=w.lie;l.say='問題出在這句話。哪一份證據和它矛盾？';}else{l.ev=w.proof;l.say='就是這份證據。讀一讀，再出示它。';}}
  else if(k==='puzzle'){const p=c.puzzle,r=p.rounds[l.i];
   if(p.type==='clock'){const m=minutes(r.at);l.time=m+(l.time<m?-5:5);l.say='很接近了，只差五分鐘。';}
   if(p.type==='strips'){const good=l.order.findIndex((v,i)=>v!==i);if(good>=0)l.order=l.order.slice(0,good);l.pulse=l.order.length;l.say='下一條是發亮的那條。';}
   if(p.type==='brew'||p.type==='cipher'&&l.turn===r.shift){const i=r.opts.findIndex((_,i)=>i!==r.a&&!l.gone.includes(i));if(i>=0&&l.gone.length<r.opts.length-1){l.gone.push(i);l.say='刪掉一個不對的了。';}}
   else if(p.type==='cipher'){l.turn=r.shift;l.say='幫你轉到對的位置了。';}
   if(p.type==='map'){const n=r.people.find(n=>l.at[n]!==r.at[n]);if(n){for(const x of r.people)if(l.at[x]===r.at[n])delete l.at[x];l.at[n]=r.at[n];l.say='幫你把 '+aliasAcademy(n)+' 放好了。';}}}
  else{const n=k==='sort'?3:exam(c)[l.i].options.length,a=k==='sort'?c.sort[l.i][2]:exam(c)[l.i].answer,i=[...Array(n).keys()].find(i=>i!==a&&!l.gone.includes(i));if(n-l.gone.length>2){l.gone.push(i);l.say='刪掉一個不對的了。';}else{l.say='只剩兩個了。翻翻證據袋再決定。';return;}}
  save(c,{hints:s.hints+1});
 }
 function finish(c,s){
  const r=rankFor(s.slips+s.hints),patch={step:STEPS.length,done:true,...(s.hard?{hardRank:better(r,s.hardRank)}:{}),rank:better(r,s.rank)};
  if(!save(c,patch))return;
  // The older case list and the map count this case as solved too.
  const old=CASES.find(x=>x.id===c.id),was=studioLog()['interactive-case:'+c.id]||{};
  saveStudio('interactive-case:'+c.id,{kind:'interactive-case',seen:old.evidence.map(x=>x.id),solved:old.qs.map((_,i)=>i),done:true,attempts:was.attempts||old.qs.length});
  bumpDeed('case');
 }
 async function say(t){if(!speak)return;try{const r=await speak(aliasAcademy(t),{accent:'en-GB'});if(r&&r.ok===false)notify(r.error||'這台裝置現在無法朗讀');}catch{notify('這台裝置現在無法朗讀');}}
 function click(ev){
  const b=ev.target.closest('[data-nb]');if(!b||!root.contains(b)||b.disabled)return;
  const k=b.dataset.nb,i=Number(b.dataset.i),c=current();
  if(k==='zh'){session.set(ZH,zhOn()?'':'1');render();return;}
  if(k==='say'){void say(b.dataset.text);return;}
  if(k==='open'){stop();session.set(OPEN,b.dataset.id);reset();render(true);return;}
  if(k==='sixth'){stop();session.set(OPEN,'sixth');reset();render(true);return;}
  if(k==='leave'){stop();session.set(OPEN,'');render(true);return;}
  const l=L();
  if(k==='six-next'){l.turn++;render();return;}
  if(k==='six'){if(i===l.order.length){l.order.push(i);l.say='';if(l.order.length===5){l.done=true;l.good=true;saveStudio('night:epilogue',{kind:'night-epilogue',done:true});}}else{l.good=false;l.say='接不起來。整句話要從「什麼時候」說起。';}render();return;}
  if(!c)return;const s=nightState(c.id);
  if(k==='start'){if(!save(c,{step:0,found:[],slips:0,hints:0,hard:!!b.dataset.hard}))return;stop();reset();lamp=[50,45];render(true);return;}
  if(k==='add'){const w=c.words[i],r=addWord({word:w[0],pos:w[1],en:w[2],zh:w[3],bookTitle:c.title,categories:['夜間調查局']});if(r?.ok){b.textContent='已加入';b.disabled=true;}else notify(r?.error||'加不進去，請再試一次');return;}
  if(s.step<0||s.step>=STEPS.length)return;
  const at=stage(c,s),go=()=>{stop();if(s.step===STEPS.length-1)finish(c,s);else save(c,{step:s.step+1});reset();render(true);};
  if(k==='talknext'){const lines=at==='open'?c.open:c.close;if(l.i<lines.length-1){stop();l.i++;render();}else go();return;}
  if(k==='next'){if(l.done)go();return;}
  if(k==='round'){if(!l.shown)return;const n=l.i+1,total=at==='sort'?c.sort.length:at==='exam'?exam(c).length:c.puzzle.rounds.length;if(n>=total){go();return;}const time=l.time;reset();L().i=n;L().time=time;render();root.querySelector('.nb-body').scrollIntoView({block:'start'});return;}
  if(k==='hint'){if(!s.hard)hint(c,s,l);render();return;}
  if(l.done)return;
  if(k==='decor'){l.good=true;l.say=c.decor[i].say.slice(0,zhOn()?2:1).join(' ');}
  if(k==='spot'){
   const f=c.find[i],want=c.find.find(x=>!s.found.includes(x.k));if(!want)return;
   if(s.found.includes(f.k)){l.seen=f.k;l.say='';}
   else if(f.k!==want.k){l.good=false;l.say='這裡有東西，但不是現在要找的。再讀一次提示。';}
   else{if(!save(c,{found:[...s.found,f.k]}))return;l.seen=f.k;l.pulse='';l.good=true;l.flash='good';l.say='找到了！';if(s.found.length+1===c.find.length)win('五份證據都到手了。讀一讀，接著去問證人。');}
  }
  if(k==='line'){l.line=l.line===i?-1:i;l.say='';if(l.line>=0&&!l.pressed.includes(i))l.pressed.push(i);}
  if(k==='ev'){l.ev=l.ev===b.dataset.k?'':b.dataset.k;l.say='';}
  if(k==='object'){
   const w=c.talks[+at[4]];if(l.line<0||!l.ev)return;
   if(l.line===w.lie&&(l.ev===w.proof||w.also?.includes(l.ev)))win(w.why[1]);
   else{l.candles=(l.candles||full(c))-1;const out=l.candles<=0;slip(c,(l.line===w.lie?'你抓對了話，但這份證據不能推翻它。':'證人搖搖頭。這句話和這份證據沒有矛盾。')+(out?' 蠟燭燒完了，深呼吸，重新點亮再來。':''));if(out){l.candles=full(c);l.line=-1;l.ev='';}}
  }
  if(k==='tick'&&!l.shown){l.time=Math.max(660,Math.min(720,l.time+i));l.say='';}
  if(k==='strip'){l.order.push(i);l.pulse='';l.say='';}
  if(k==='unstrip'){l.order=l.order.slice(0,i);l.say='';}
  if(k==='turn'&&!l.shown)l.turn=(l.turn+i+26)%26;
  if(k==='person'){l.person=b.dataset.k;}
  if(k==='room'){const r=c.puzzle.rounds[l.i];if(l.person){for(const n of r.people)if(l.at[n]===i)delete l.at[n];l.at[l.person]=i;l.person=r.people.find(n=>l.at[n]==null)||'';l.say='';}else{const n=r.people.find(n=>l.at[n]===i);if(n){delete l.at[n];l.person=n;}}}
  if(k==='check'&&!l.shown)check(c,l);
  if(k==='brew'&&!l.shown){const r=c.puzzle.rounds[l.i];if(i===r.a)solved(r.why||'沒錯！');else{l.gone.push(i);slip(c,c.puzzle.type==='brew'?'大釜砰的一聲冒出黑煙。條件還沒成立，再讀一次規則。':'信裡不是這個意思，再看一次。');}}
  if(k==='verdict'&&!l.shown){const x=c.sort[l.i];if(i===x[2]){l.shown=true;l.good=true;l.flash='good';l.say=x[3];if(l.i===c.sort.length-1)l.done=true;}else{l.gone.push(i);slip(c,i===0?'證據還沒有強到能「證實」它。':i===2?'沒有證據能完全排除它。':x[2]===0?'不只是有可能，證據已經夠了。':'證據已經直接推翻它了。');}}
  if(k==='exam'&&!l.shown){
   const q=exam(c)[l.i],ok=i===q.answer;
   if(!savePractice({id:'interactive:'+c.id+':'+l.i+':'+Date.now()+':'+Math.random().toString(36).slice(2,8),questionId:'interactive:'+c.id+':'+l.i,mode:'academy-rpg',skill:q.skill,correct:ok,hint:l.gone.length>0,plays:0,at:new Date().toISOString()}))notify('練習紀錄沒有存成功');
   if(ok){l.shown=true;l.good=true;l.flash='good';l.say=q.why;if(l.i===exam(c).length-1)l.done=true;}else{l.gone.push(i);slip(c,'教授挑了挑眉。再想一下。');}
  }
  render();
 }
 render();
}
