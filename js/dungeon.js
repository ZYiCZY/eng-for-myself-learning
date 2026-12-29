// The Endless Stair: a run through three chapters. Every blow is an English question.
// The rules (top half) know nothing about the page, so scripts/guild-test.mjs can play whole runs without a browser.
import {CHAPTERS,NAMES,MOVES,RELICS,DIFFICULTY,EVENTS} from './dungeon-data.js?v=20261228-stars1';
import {makeQuestion,questionHtml,freshAnswer,answerWith,answerText,nudge,reveal,shuffle,esc} from './challenge.js?v=20261228-stars1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {castConfig,portrait} from './academy-cast.js?v=20261215-audio1';
import {SUPPORT} from './two-worlds.js?v=20261228-stars1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261229-words1';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
import {battleScene} from './battle-scene.js?v=20261228-stars1';
export const RUN='guild:dungeon',RECORD='guild:dungeon-record';
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const FOES={mob:[34,46,58],elite:[52,70,86],boss:[74,96,124]},HIT=[7,9,11];
const PLANS={mob:['a','a','h'],armour:['a','s','h'],healer:['a','r','a','h'],boss:['a','s','h','r','a','h']};
const PLAN={gargoyle:'armour',mimic:'armour',dragon:'armour',wisp:'healer',phoenix:'healer',siren:'healer'};
export const INTENT={a:['⚔','準備攻擊'],h:['💥','蓄力重擊，傷害很高'],s:['🛡','舉盾：你的傷害減半，用「破綻」可以打穿'],r:['💚','準備回血，用力打斷它']};
export function buildMap(){
 const rows=[['fight','fight']],middle=()=>{const x=Math.random();return x<.42?'fight':x<.65?'event':x<.76?'treasure':x<.87?'shop':'elite';};
 for(let r=1;r<5;r++)rows.push(Array.from({length:2+rnd(2)},()=>r===1&&Math.random()<.5?'fight':middle()));
 if(!rows.flat().includes('event'))rows[2][0]='event';if(!rows.flat().includes('shop'))rows[3][rows[3].length-1]='shop';
 rows.push(['camp','camp'],['boss']);return rows;
}
const X=(n,i)=>n===1?.5:n===2?.25+i*.5:i*.5;
export const linked=(rows,r,a,b)=>Math.abs(X(rows[r].length,a)-X(rows[r+1].length,b))<=(rows[r].length===3&&rows[r+1].length===3?.5:.3)||rows[r+1].length===1;
export const canGo=(s,col)=>s.at.row<0?true:linked(s.map,s.at.row,s.at.col,col);
export function newRun(hard=0,party=[]){return {v:1,hard,party,chapter:0,map:buildMap(),at:{row:-1,col:0},trail:[],hp:50,max:50,coins:15,scrolls:1,relics:[],used:[],wrong:[],events:[],right:0,asked:0,rooms:0,wins:0,combo:0,best:0,room:null,over:'',settled:false,run:Date.now()+'-'+rnd(1e6)};}
const has=(s,id)=>s.relics.includes(id);
const heal=(s,n)=>{const was=s.hp;s.hp=Math.max(0,Math.min(s.max,s.hp+n));return s.hp-was;};
export function gainRelic(s,id){if(has(s,id))return;s.relics.push(id);if(id==='apple'){s.max+=10;heal(s,10);}}
const freeRelics=s=>shuffle(RELICS.filter(r=>!has(s,r.id)).map(r=>r.id));
const deal=s=>{const kinds=Object.keys(MOVES),h=shuffle(kinds).slice(0,3);if(!h.some(k=>MOVES[k].dmg>=12))h[2]=pick(['error','order','type'].filter(k=>!h.includes(k)));return h;};
export function enter(s,col){
 const row=s.at.row+1;if(s.room||s.over||!s.map[row]?.[col]||!canGo(s,col))return false;
 const type=s.map[row][col],c=CHAPTERS[s.chapter];s.at={row,col};s.trail.push(col);
 if(['fight','elite','boss'].includes(type)){
  const id=type==='boss'?c.boss:type==='elite'?c.elite:pick(c.mobs),size=type==='fight'?'mob':type,max=Math.round(FOES[size][s.chapter]*DIFFICULTY[s.hard].foe);
  s.combo=has(s,'owl')?1:0;
  s.room={type,foe:id,hp:max,max,plan:type==='boss'?'boss':PLAN[id]||'mob',turn:0,block:has(s,'quill')?8:0,hand:deal(s),help:{},stage:'choose',mercy:has(s,'clock'),focus:false,power:0,log:''};
 }else if(type==='event'){const left=EVENTS.filter(e=>!s.events.includes(e.id)),e=pick(left.length?left:EVENTS);s.events.push(e.id);s.room={type,id:e.id,order:shuffle(e.choices.map((_,i)=>i)),chose:-1};}
 else if(type==='treasure')s.room={type,relics:freeRelics(s).slice(0,2)};
 else if(type==='shop')s.room={type,relic:freeRelics(s)[0]||'',sold:[]};
 else s.room={type:'camp',done:''};
 return true;
}
export const intentOf=s=>{const p=PLANS[s.room.plan];return p[s.room.turn%p.length];};
export const blow=s=>{const k=intentOf(s);return k==='a'||k==='h'?Math.round(HIT[s.chapter]*DIFFICULTY[s.hard].foe*(k==='h'?1.7:1)*(s.room.type==='boss'?1.15:1)):0;};
export function choose(s,kind,vocab){
 const r=s.room;if(!r||r.stage!=='choose'||!r.hand.includes(kind))return false;
 const again=s.wrong.find(q=>q.kind===kind&&!q.back);
 if(again&&Math.random()<.4){again.back=true;r.q={...again,again:true};}else r.q=makeQuestion(kind,CHAPTERS[s.chapter].level,vocab,s.used);
 s.used.push(r.q.id);r.kind=kind;r.u=freshAnswer();r.hinted=false;r.stage='ask';if(r.focus){r.focus=false;r.helped=true;nudge(r.q,r.u);}else r.helped=false;
 return true;
}
export function resolve(s,ok){
 const r=s.room;if(!r||r.stage!=='ask')return false;
 const m=MOVES[r.kind],k=intentOf(s),hit=blow(s),out=[];s.asked++;let dealt=0,taken=0,healed=0;
 if(ok){
  s.right++;s.combo++;s.best=Math.max(s.best,s.combo);
  dealt=m.dmg+(has(s,'ink')?3:0)+(r.kind==='order'&&has(s,'needle')?7:0)+(r.kind==='error'&&has(s,'lens')?7:0)+r.power;r.power=0;
  if(s.combo>=3)dealt=Math.round(dealt*(1+Math.min(5,s.combo-1)*.1));
  if(k==='s'&&!m.breaks)dealt=Math.ceil(dealt/2);
  if(m.block)r.block+=m.block+(has(s,'shell')?7:0);
  if(r.kind==='type'&&has(s,'chalk'))healed+=heal(s,5);
  r.hp=Math.max(0,r.hp-dealt);out.push('命中，造成 '+dealt+' 點傷害。'+(k==='s'?m.breaks?'盾牌被你打穿了！':'盾牌擋掉一半。':''));
 }else{s.combo=has(s,'owl')?1:0;if(!s.wrong.some(q=>q.id===r.q.id))s.wrong.push({...r.q,back:false});out.push('招式落空。');}
 if(r.hp>0){
  if(k==='r'){if(ok&&dealt>=15)out.push('你打斷了它回血。');else{const n=Math.min(r.max-r.hp,Math.round(r.max*.12));r.hp+=n;if(n)out.push('敵人回了 '+n+' 點生命。');}}
  if(hit){
   if(!ok&&r.mercy){r.mercy=false;out.push('沙漏倒轉，敵人這一下沒打到你。');}
   else if(ok&&s.combo>=3)out.push('連對 '+s.combo+' 題，你完全躲開了反擊。');
   else{const raw=ok?Math.ceil(hit/2):hit,stop=Math.min(r.block,raw);r.block-=stop;taken=raw-stop;s.hp=Math.max(0,s.hp-taken);out.push(taken?'敵人反擊，你受到 '+taken+' 點傷害。'+(stop?'護盾擋下 '+stop+' 點。':''):'護盾把反擊全擋下了。');}
  }
 }
 r.last={ok,dealt,taken,healed};r.log=out.join('');r.stage='result';r.turn++;
 return true;
}
export function afterTurn(s){
 const r=s.room;if(!r||r.stage!=='result')return false;
 if(s.hp<=0){s.over='lost';s.room=null;return true;}
 if(r.hp<=0){
  s.wins++;let coins=(r.type==='boss'?40:r.type==='elite'?28:14)+rnd(6);if(has(s,'purse'))coins=Math.round(coins*1.5);s.coins+=coins;if(has(s,'ember'))heal(s,4);
  const relics=r.type==='fight'?[]:freeRelics(s).slice(0,r.type==='boss'?3:2);s.room={type:'spoils',from:r.type,foe:r.foe,coins,relics};return true;
 }
 r.stage='choose';r.hand=deal(s);r.q=null;return true;
}
export function helper(s,name,type){
 const r=s.room;if(!r||r.stage!=='choose'||!s.party.includes(name)||(r.help[name]||0)>=(has(s,'thread')?2:1))return false;
 if(type==='shield')r.block+=12;else if(type==='heal'){if(s.hp>=s.max)return false;heal(s,9);}else if(type==='strike'){if(r.power)return false;r.power=10;}else{if(r.focus)return false;r.focus=true;}
 r.help[name]=(r.help[name]||0)+1;return true;
}
export function scroll(s){const r=s.room;if(r?.stage!=='ask'||r.hinted||s.scrolls<1)return false;s.scrolls--;r.hinted=true;nudge(r.q,r.u);return true;}
export function decide(s,i){const r=s.room,e=EVENTS.find(x=>x.id===r?.id),c=e?.choices[i];if(!c||r.chose>=0)return false;const x=c[1][2];if((x.gold||0)<0&&s.coins<-x.gold)return false;
 r.chose=i;s.asked++;if(c[2])s.right++;if(x.max)s.max+=x.max;if(x.hp)s.hp=x.hp<0?Math.max(1,s.hp+x.hp):Math.min(s.max,s.hp+x.hp);if(x.gold)s.coins+=x.gold;if(x.relic){r.relic=freeRelics(s)[0]||'';if(r.relic)gainRelic(s,r.relic);else s.coins+=40;}return true;}
export const PRICE={potion:20,scroll:15,relic:55};
export function buy(s,what){const r=s.room;if(r?.type!=='shop'||s.coins<PRICE[what]||what!=='scroll'&&r.sold.includes(what)||what==='relic'&&!r.relic||what==='potion'&&s.hp>=s.max)return false;s.coins-=PRICE[what];r.sold.push(what);if(what==='potion')heal(s,20);if(what==='scroll')s.scrolls++;if(what==='relic')gainRelic(s,r.relic);return true;}
export function take(s,id){const r=s.room;if(!['treasure','spoils'].includes(r?.type)||r.took||!r.relics.includes(id))return false;gainRelic(s,id);r.took=id;return true;}
export function rest(s){const r=s.room;if(r?.type!=='camp'||r.done)return false;r.gain=heal(s,Math.round(s.max*.4));r.done='rest';return true;}
export function study(s,ok){const r=s.room;if(r?.type!=='camp'||r.done!=='study'||r.graded)return false;r.graded=true;r.ok=ok;if(ok){s.max+=8;heal(s,14);s.wrong=s.wrong.filter(q=>q.id!==r.q.id);}return true;}
export function leave(s){
 const r=s.room;if(!r||r.stage||r.type==='event'&&r.chose<0||r.type==='camp'&&!r.done)return false;
 s.rooms++;s.room=null;
 if(r.from==='boss'){if(s.chapter===CHAPTERS.length-1){s.over='won';return true;}s.chapter++;s.map=buildMap();s.at={row:-1,col:0};s.trail=[];heal(s,Math.round(s.max*.5));}
 return true;
}
export function reward(s){const g=DIFFICULTY[s.hard].gain,won=s.over==='won';return {xp:Math.round((s.rooms*8+s.right*3+(won?120:0))*g),gold:Math.round((s.rooms*5+s.coins*.4+(won?80:0))*g)};}
export function dungeonRecord(log=studioLog()){const r=log[RECORD]||{};return {runs:Number(r.runs)||0,clears:Array.isArray(r.clears)?r.clears.map(Number):[0,0,0],best:Number(r.best)||0,combo:Number(r.combo)||0};}
export const loadRun=(log=studioLog())=>{const s=log[RUN];return s?.v===1&&Array.isArray(s.map)&&s.at&&CHAPTERS[s.chapter]&&DIFFICULTY[s.hard]?JSON.parse(JSON.stringify(s)):null;};
const keep=s=>saveStudio(RUN,{kind:'guild-dungeon',...s});
export function settle(s){
 if(!s.over||s.settled)return true;const gain=reward(s),r=dungeonRecord(),p=loadGameProfile();
 s.settled=true;s.gain=gain;if(!keep(s))return false;
 p.xp=(p.xp||0)+gain.xp;p.gold=(p.gold||0)+gain.gold;p.bestCombo=Math.max(p.bestCombo||0,s.best);
 if(!saveGameProfile(p)){s.settled=false;keep(s);return false;}
 if(s.over==='won')r.clears[s.hard]=(r.clears[s.hard]||0)+1;
 return saveStudio(RECORD,{kind:'guild-dungeon-record',runs:r.runs+1,clears:r.clears,best:Math.max(r.best,s.rooms),combo:Math.max(r.combo,s.best)});
}

// ————— the page —————
const ICON={fight:['⚔','戰鬥'],elite:['💀','強敵'],event:['❔','奇遇'],treasure:['🎁','寶箱'],shop:['🧺','商人'],camp:['🔥','營火'],boss:['👑','魔王']};
const HELP={shield:['🛡','擋 12 點'],heal:['💚','回 9 點'],strike:['⚔','下一擊 +10'],focus:['💡','下一題有提示']};
export function mountDungeon(root,{store,notify=()=>{},speak,stop=()=>{}}={}){
 let s=loadRun(),ask=false,flash='',zh=true;
 const vocab=()=>store?.getMasterVocabulary?.()||[];
 const act=(k,html,cls='btn',more='')=>'<button type="button" class="'+cls+'" data-gd="'+k+'" '+more+'>'+html+'</button>';
 const say=(p,cls='')=>'<div class="gd-say '+cls+'"><p lang="en">'+esc(p[0])+'</p>'+(zh?'<p class="gd-zh">'+esc(p[1])+'</p>':'')+'</div>';
 const relicOf=id=>RELICS.find(r=>r.id===id);
 const relicCard=(id,button='')=>{const r=relicOf(id);return r?'<article class="gd-relic"><span aria-hidden="true">'+r.icon+'</span><div><strong>'+r.name+'</strong><small lang="en">'+r.en+'</small><p>'+r.text+'</p></div>'+button+'</article>':'';};
 const bar=(n,max,cls)=>'<span class="gd-bar '+cls+'"><i style="width:'+Math.max(0,100*n/max)+'%"></i><b>'+n+' / '+max+'</b></span>';
 const hud=()=>'<div class="gd-hud"><span class="gd-life">❤️ '+bar(s.hp,s.max,'is-hp')+'</span><span>🪙 '+s.coins+'</span><span>📜 '+s.scrolls+'</span><span>'+(s.relics.length?s.relics.map(id=>'<i title="'+relicOf(id).name+'：'+relicOf(id).text+'">'+relicOf(id).icon+'</i>').join(''):'還沒有寶物')+'</span></div>';
 function lobby(){
  const r=dungeonRecord(),won=r.clears.reduce((a,b)=>a+(b||0),0);
  return '<section class="gd-gate" style="--gd-art:url(./assets/guild/labyrinth.webp)"><small>THE ENDLESS STAIR</small><h1>無盡階梯</h1><p>公會地下的樓梯，通往三個不同的世界。每次走進去，路線、敵人和寶物都不一樣。</p><p>最深走過 '+r.best+' 個房間 · 通關 '+won+' 次 · 最長連擊 '+r.combo+'</p></section>'+
  (s&&!s.over?'<section class="card gd-resume"><h2>你還在樓梯裡</h2><p>第 '+(s.chapter+1)+' 章「'+CHAPTERS[s.chapter].zh+'」，生命 '+s.hp+'／'+s.max+'。</p>'+act('resume','繼續往下走 →','btn primary')+(ask?' '+act('drop','確定放棄這一趟','btn danger')+' '+act('ask','不要'):' '+act('ask','放棄，重新開始'))+'</section>':
  '<section class="card"><h2>選擇難度</h2><div class="gd-levels">'+DIFFICULTY.map(d=>{const lock=d.id===2&&!won;return '<button type="button" class="gd-level" data-gd="start" data-i="'+d.id+'" '+(lock?'disabled':'')+'><strong>'+d.name+'</strong><small lang="en">'+d.en+'</small><span>'+d.text+'</span><small>獎勵 ×'+d.gain+(r.clears[d.id]?' · 通關 '+r.clears[d.id]+' 次':'')+(lock?' · 還沒解鎖':'')+'</small></button>';}).join('')+'</div></section>')+
  '<section class="card"><h2>怎麼玩</h2><ol class="gd-how"><li>在地圖上選一條路。走過的地方不能回頭。</li><li>戰鬥時從三個招式選一個，<b>每個招式就是一種英文題</b>。越難的題目打得越痛。</li><li>先看敵人頭上的預告。答對時敵人只能還你半下；<b>連對三題以上，反擊完全打不到你</b>。</li><li>答錯的題目會再出現，也能在營火旁重新學會。</li></ol><p class="small muted">走完一趟大約 40 到 60 分鐘。進度會自動存，隨時可以離開。</p></section>';
 }
 function map(){
  const c=CHAPTERS[s.chapter],n=s.map.length,W=300,H=n*74,pt=(r,i)=>[W*(.14+.72*X(s.map[r].length,i)),H-37-r*74];
  let lines='';for(let r=0;r<n-1;r++)s.map[r].forEach((_,a)=>s.map[r+1].forEach((_,b)=>{if(linked(s.map,r,a,b)){const [x1,y1]=pt(r,a),[x2,y2]=pt(r+1,b),on=s.trail[r]===a&&(s.trail[r+1]===b||r===s.at.row&&s.trail.length===r+1);lines+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+(on?'is-on':'')+'"/>';}}));
  const nodes=s.map.map((row,r)=>row.map((t,i)=>{const [x,y]=pt(r,i),here=s.at.row===r&&s.at.col===i,open=r===s.at.row+1&&canGo(s,i),was=s.trail[r]===i;return '<button type="button" class="gd-node is-'+t+(here?' is-here':'')+(open?' is-open':'')+(was?' is-was':'')+'" style="left:'+(100*x/W)+'%;top:'+(100*y/H)+'%" data-gd="go" data-i="'+i+'" data-row="'+r+'" '+(open?'':'disabled')+' aria-label="'+ICON[t][1]+(open?'，可以走':here?'，你在這裡':'')+'"><span aria-hidden="true">'+ICON[t][0]+'</span></button>';}).join('')).join('');
  return '<section class="gd-chapter" style="--gd-art:url(./assets/guild/'+c.art+'.webp)"><small>第 '+(s.chapter+1)+' 章，共 '+CHAPTERS.length+' 章</small><h1>'+c.zh+'</h1>'+(s.at.row<0?say(c.intro):'')+'</section><p class="gd-tip">'+(s.at.row<0?'從最下面開始。選一個發亮的地方。':'選下一個發亮的地方。')+'</p><div class="gd-map" style="--gd-art:url(./assets/guild/'+c.art+'.webp)"><div class="gd-lines" style="aspect-ratio:'+W+'/'+H+'"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+lines+'</svg>'+nodes+'</div></div><ul class="gd-key">'+Object.values(ICON).map(x=>'<li>'+x[0]+' '+x[1]+'</li>').join('')+'</ul>';
 }
 function fight(){
  const r=s.room,k=intentOf(s),hit=blow(s),done=r.stage==='result',c=CHAPTERS[s.chapter],last=done?r.last:null;
  const scene=battleScene({art:c.art,foe:r.foe,name:NAMES[r.foe],hp:r.hp,max:r.max,party:s.party,beat:done&&flash?last:null,fallen:done&&r.hp<=0,label:done?'':INTENT[k][0]+(hit?' '+hit:''),block:r.block,combo:s.combo});
  let body='';
  if(r.stage==='choose')body='<div class="gd-intent"><b>'+INTENT[k][0]+' '+NAMES[r.foe]+'</b>：'+INTENT[k][1]+(hit?'（'+hit+' 點）':'')+'</div><h2>選一個招式</h2><div class="gd-hand">'+r.hand.map(m=>{const x=MOVES[m];return '<button type="button" class="gd-card is-'+m+'" data-gd="move" data-k="'+m+'"><span class="gd-icon" aria-hidden="true">'+x.icon+'</span><strong>'+x.name+'</strong><small lang="en">'+x.en+'</small><span>'+x.what+'</span><b>⚔ '+(x.dmg+r.power+(has(s,'ink')?3:0))+(x.block?' · 🛡 '+(x.block+(has(s,'shell')?7:0)):'')+(x.breaks?' · 破盾':'')+'</b></button>';}).join('')+'</div>'+(r.power||r.focus?'<p class="gd-tip">'+(r.power?'⚔ 下一擊加強了。':'')+(r.focus?'💡 下一題會有提示。':'')+'</p>':'')+'<h3>請隊友幫忙</h3><div class="gd-party">'+s.party.map(n=>{const t=SUPPORT[n]?.type||'focus',left=(has(s,'thread')?2:1)-(r.help[n]||0);return '<button type="button" class="gd-mate" data-gd="help" data-k="'+esc(n)+'" '+(left<1?'disabled':'')+'><span class="gd-face">'+portrait(n)+'</span><strong>'+esc(n)+'</strong><small>'+HELP[t][0]+' '+HELP[t][1]+'</small></button>';}).join('')+'</div>';
  else{
   body='<div class="gd-ask"><span class="tag">'+MOVES[r.kind].icon+' '+MOVES[r.kind].name+'</span>'+(r.q.again?'<span class="tag warn">這題你剛剛錯過，再試一次</span>':'')+(r.helped?'<span class="tag ok">💡 隊友給了提示</span>':'')+'</div>'+questionHtml(r.q,r.u,{graded:done,zh:true});
   if(done)body+='<div class="gd-result '+(last.ok?'is-good':'is-bad')+'" role="status"><strong>'+(last.ok?'答對了！':'答錯了。正確答案：')+(last.ok?'':'<span lang="en">'+esc(reveal(r.q))+'</span>')+'</strong><p>'+esc(r.q.why)+'</p><p class="gd-log">'+esc(r.log)+'</p></div>'+act('turn',s.hp<=0?'……':r.hp<=0?'撿起戰利品 →':'下一回合 →','btn primary gd-go');
   else body+='<div class="gd-foot">'+act('scroll','📜 用提示卷軸（'+s.scrolls+'）','btn',s.scrolls<1||r.hinted?'disabled':'')+'</div>';
  }
  return scene+'<section class="card gd-panel">'+body+'</section>';
 }
 const gift=(x,id)=>[x.hp?x.hp>0?'❤️ +'+x.hp:'💔 '+x.hp:'',x.gold?'🪙 '+(x.gold>0?'+':'')+x.gold:'',x.max?'生命上限 +'+x.max:'',id?'得到一件寶物':''].filter(Boolean).join(' · ');
 const rooms={
  event(r){const e=EVENTS.find(x=>x.id===r.id),c=e.choices[r.chose];return '<section class="card gd-panel gd-event"><div class="gd-big" aria-hidden="true">'+e.icon+'</div><h1>'+esc(e.title[1])+' <small lang="en">'+esc(e.title[0])+'</small></h1>'+say(e.text,'is-story')+(c?'<div class="gd-result '+(c[2]?'is-good':'')+'" role="status">'+say(c[1])+'<p><b>'+gift(c[1][2],r.relic)+'</b></p></div>'+(r.relic?relicCard(r.relic):'')+act('leave','繼續走 →','btn primary gd-go'):'<p class="gd-tip">讀清楚再決定。答案就在文字裡。</p><div class="ch-opts">'+r.order.map(i=>{const x=e.choices[i],poor=(x[1][2].gold||0)<0&&s.coins<-x[1][2].gold;return act('decide','<span lang="en">'+esc(x[0][0])+'</span>'+(zh?'<small>'+esc(x[0][1])+'</small>':'')+(poor?'<small>銀幣不夠</small>':''),'ch-opt','data-i="'+i+'" '+(poor?'disabled':''));}).join('')+'</div>')+'</section>';},
  treasure(r){return '<section class="card gd-panel"><div class="gd-big" aria-hidden="true">🎁</div><h1>寶箱</h1>'+(r.relics.length?'<p>'+(r.took?'你拿走了它。':'只能帶走一件。')+'</p>'+r.relics.filter(id=>!r.took||id===r.took).map(id=>relicCard(id,r.took?'':act('take','拿走','btn primary','data-k="'+id+'"'))).join(''):'<p>裡面是空的。所有寶物你都有了。</p>')+act('leave',r.took||!r.relics.length?'繼續走 →':'都不拿，繼續走','btn '+(r.took||!r.relics.length?'primary gd-go':''))+'</section>';},
  spoils(r){return '<section class="card gd-panel"><div class="gd-big" aria-hidden="true">🏆</div><h1>打敗了'+NAMES[r.foe]+'</h1><p>🪙 +'+r.coins+(r.from==='boss'&&s.chapter<2?'。走進下一章時會恢復一半生命。':'')+'</p>'+(r.relics.length?'<p>'+(r.took?'你拿走了它。':'選一件戰利品：')+'</p>'+r.relics.filter(id=>!r.took||id===r.took).map(id=>relicCard(id,r.took?'':act('take','拿走','btn primary','data-k="'+id+'"'))).join(''):'')+act('leave',r.from==='boss'?s.chapter<2?'走進下一章 →':'走出樓梯 →':'繼續走 →','btn primary gd-go',r.relics.length&&!r.took?'disabled':'')+'</section>';},
  shop(r){const row=(k,icon,name,text,off)=>'<article class="gd-relic"><span aria-hidden="true">'+icon+'</span><div><strong>'+name+'</strong><p>'+text+'</p></div>'+act('buy','🪙 '+PRICE[k],'btn primary','data-k="'+k+'" '+(off||s.coins<PRICE[k]?'disabled':''))+'</article>',x=relicOf(r.relic);return '<section class="card gd-panel"><div class="gd-big" aria-hidden="true">🧺</div><h1>流浪商人</h1>'+say(['Everything is for sale, except the cat. The cat is in charge.','什麼都賣，除了那隻貓。那隻貓是老闆。'])+row('potion','🧪','治療藥水',r.sold.includes('potion')?'賣完了。':'回 20 點生命。',r.sold.includes('potion')||s.hp>=s.max)+row('scroll','📜','提示卷軸','戰鬥中看不懂題目時用。',false)+(x?row('relic',x.icon,x.name,r.sold.includes('relic')?'是你的了。':x.text,r.sold.includes('relic')):'')+act('leave','繼續走 →','btn gd-go')+'</section>';},
  camp(r){const w=s.wrong.length;return '<section class="card gd-panel gd-camp"><div class="gd-big gd-fire" aria-hidden="true">🔥</div><h1>營火</h1>'+(!r.done?'<p>魔王就在前面。你只有時間做一件事。</p><div class="ch-opts">'+act('rest','<b>休息</b><small>回 '+Math.round(s.max*.4)+' 點生命</small>','ch-opt')+act('study','<b>重新學會一題</b><small>'+(w?'再答一次你錯過的題目。答對：生命上限 +8，並回 14 點':'你還沒答錯過任何題目')+'</small>','ch-opt',w?'':'disabled')+'</div>':r.done==='rest'?'<p>你睡了一下，回了 '+r.gain+' 點生命。</p>'+act('leave','去見魔王 →','btn primary gd-go'):questionHtml(r.q,r.u,{graded:!!r.graded})+(r.graded?'<div class="gd-result '+(r.ok?'is-good':'is-bad')+'" role="status"><strong>'+(r.ok?'這次會了！生命上限 +8。':'還差一點。答案是：<span lang="en">'+esc(reveal(r.q))+'</span>')+'</strong><p>'+esc(r.q.why)+'</p></div>'+act('leave','去見魔王 →','btn primary gd-go'):''))+'</section>';}
 };
 function over(){const g=s.gain||reward(s);return '<section class="gd-gate gd-over" style="--gd-art:url(./assets/guild/hall.webp)"><small>'+(s.over==='won'?'THE STAIR IS SILENT':'CARRIED HOME')+'</small><h1>'+(s.over==='won'?'你走到了最底下':'隊友把你扶回公會')+'</h1><p>'+(s.over==='won'?'三個世界，全部走完。':'走到第 '+(s.chapter+1)+' 章「'+CHAPTERS[s.chapter].zh+'」。下次路線會不一樣。')+'</p><p class="gd-gain">+'+g.xp+' XP　🪙 +'+g.gold+'</p></section><section class="card"><h2>這一趟</h2><ul class="gd-stats"><li><b>'+s.rooms+'</b>個房間</li><li><b>'+s.wins+'</b>場勝利</li><li><b>'+s.right+'／'+s.asked+'</b>答對</li><li><b>'+s.best+'</b>最長連擊</li></ul>'+act('home',s.over==='won'?'再走一趟 →':'再試一次 →','btn primary gd-go')+'</section>'+(s.wrong.length?'<section class="card"><h2>還沒學會的題目（'+s.wrong.length+'）</h2><ul class="gd-review">'+s.wrong.map(q=>'<li><strong lang="en">'+esc(q.kind==='type'||q.kind==='vocab'?q.word:q.kind==='listen'?q.text:q.kind==='fill'?q.stem.replace('____','［'+q.options[q.answer]+'］'):q.kind==='error'?q.parts.map((p,i)=>i===q.answer?'［'+q.fix+'］':p).join(' '):q.parts.join(' '))+'</strong><p>'+esc(q.why)+'</p></li>').join('')+'</ul></section>':'');}
 function render(top=false){
  const inside=s&&!s.over&&ask!=='lobby'&&!ask;
  root.className='gd';
  let html;
  if(s?.over&&ask!=='lobby')html=over();else if(inside&&s.open){html=hud()+(s.room?s.room.stage?fight():rooms[s.room.type](s.room):map())+'<div class="gd-out">'+act('pause','先休息，離開樓梯')+'</div>';}else html=lobby();
  root.innerHTML=html;flash='';
  if(top)root.scrollIntoView({block:'start'});
  const f=root.querySelector('[data-ch-form]');if(f)f.onsubmit=e=>{e.preventDefault();const r=s.room,ok=answerText(r.q,r.u,f.elements.word.value);if(ok===null)return;graded(ok);};
 }
 function record(q,ok,hint){if(q.word)store?.gradeWord?.(q.word,ok,{hinted:!!hint});if(!savePractice({id:'guild:'+s.run+':'+s.asked+':'+Math.random().toString(36).slice(2,6),questionId:'guild:'+q.id,mode:'adaptive',skill:q.skill,correct:ok,hint:!!hint,plays:0,at:new Date().toISOString()}))notify('練習紀錄沒有存成功');}
 function graded(ok){
  const r=s.room,q=r.q,hint=r.helped||r.hinted||!!r.u.shown;stop();
  if(r.type==='camp')study(s,ok);else{resolve(s,ok);flash='1';}
  record(q,ok,hint);
  if(ok){bumpDeed('right');if(['order','type','error','listen'].includes(q.kind))bumpDeed(q.kind);bumpDeed('combo',s.combo);}
  store_();render();
  const res=root.querySelector('.gd-go');if(res)res.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 }
 function store_(){if(!keep(s))notify('進度存不進這台裝置，請檢查儲存空間');}
 root.onclick=ev=>{
  const ch=ev.target.closest('[data-ch]');
  if(ch&&!ch.disabled&&s?.room?.q){
   if(ch.dataset.ch==='hear'){Promise.resolve(speak?.(ch.dataset.text,{accent:'en-GB'})).then(r=>{if(r?.ok===false)notify(r.error||'這台裝置現在無法朗讀，可以改看文字');}).catch(()=>notify('這台裝置現在無法朗讀，可以改看文字'));return;}
   const res=answerWith(s.room.q,s.room.u,ch);if(res===undefined)return;if(res===null){store_();render();return;}graded(res);return;
  }
  const b=ev.target.closest('[data-gd]');if(!b||b.disabled||!root.contains(b))return;const k=b.dataset.gd,i=Number(b.dataset.i),v=b.dataset.k;let top=true,ok=true;
  if(k==='start'){s=newRun(i,castConfig());s.open=true;ask=false;}
  else if(k==='resume'){s.open=true;ask=false;}
  else if(k==='pause'){s.open=false;stop();}
  else if(k==='ask'){ask=!ask;render();return;}
  else if(k==='drop'){s.over='lost';ask=false;if(!settle(s))notify('獎勵沒有存成功');}
  else if(k==='home'){s=null;ask='lobby';render(true);ask=false;return;}
  else if(k==='go')ok=enter(s,i);
  else if(k==='move'){ok=choose(s,v,vocab());top=false;}
  else if(k==='help'){const n=SUPPORT[v];ok=helper(s,v,n?.type);top=false;if(ok&&n?.hello)notify(v+'：'+n.right);else if(!ok)notify('現在用不到這個幫忙');}
  else if(k==='scroll'){ok=scroll(s);top=false;}
  else if(k==='turn'){const won=s.room.hp<=0;ok=afterTurn(s);top=!s.room?.stage;if(won){bumpDeed('win');}if(s.over&&!settle(s))notify('獎勵沒有存成功');}
  else if(k==='decide'){ok=decide(s,i);top=false;if(ok&&EVENTS.find(e=>e.id===s.room.id).choices[i][2])bumpDeed('right');}
  else if(k==='take'){ok=take(s,v);top=false;}
  else if(k==='buy'){ok=buy(s,v);top=false;}
  else if(k==='rest'){ok=rest(s);top=false;}
  else if(k==='study'){const q=s.wrong[0];ok=!!q&&!s.room.done;if(ok){s.room.done='study';s.room.q={...q};s.room.u=freshAnswer();}top=false;}
  else if(k==='leave'){ok=leave(s);if(ok)bumpDeed('room');if(s.over&&!settle(s))notify('獎勵沒有存成功');}
  if(!ok){render();return;}
  store_();render(top);
  if(k==='move')root.querySelector('.gd-panel')?.scrollIntoView({block:'nearest'});
 };
 render();
}
