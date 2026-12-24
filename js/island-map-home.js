import {sceneImageURL} from './scene-image-url.js?v=1';
import {musicState,trackListHTML,controlsHTML} from './music-player.js?v=20261217-voice2';
import {featureSearch} from './navigation.js?v=20261224-ereader1';
import {zones,localTime} from './island-time.js';
import {portraitUrl,portraitThumbnailUrl} from './portrait-art.js?v=20261217-thumb1';
// English Island map-first home: land-clamped virtual joystick walking, smooth camera follow,
// clear indoor vs. outdoor NPC presence, direct street NPC dialogue, and Light/Dark theme sync.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {miniature,miniatureNames} from './island-miniatures.js?v=20261215-audio1';
import {animateResident} from './sprite-motion.js?v=20261223-walk1';
const W=1024,H=683;
const places=[
 ['home','溫莎小屋','Windsor House',24,25,'今日詞卡、住宅、小說與衣櫃','house'],
 ['academy','文法學院','Asterwick Academy',50,27,'正式課程與夜間調查局','academy'],
 ['market','市集','Market Street',21,45,'詞彙搭配、家具與購物','shop'],
 ['cafe','咖啡廳','Copper Kettle',50,47,'英式對話、打工與朋友聊天','coffee'],
 ['cinema','電影院','Picture House',78,26,'劇集閱讀、電影夜與票根','film'],
 ['friends','朋友住宅區','Willow Lane',22,73,'拜訪朋友、聚會與私人住宅','house'],
 ['library','圖書館','Reading Room',50,69,'小說與閱讀工作室','book'],
 ['press','報社','Island Gazette',79,48,'PRESS LAB、編輯與外刊','news'],
 ['mystery','偵探事務所','Detective Office',70,70,'懸疑故事與證據牆','detective'],
 ['exams','考試大廳','Exam Hall',85,71,'TOEIC、IELTS、TOEFL','exam'],
 ['beach','海灘','Sunset Cove',50,82,'散步、聽力與冒險','water']
];
// Outdoor strolling routes along the village roads & beach promenade.
const OUTDOOR_PLACES=new Set(['market','beach']);
const ROAD_PATHS={
 market:[[12,43],[20,45],[28,46],[34,47],[36,42],[34,36],[29,34],[23,35],[15,39]],
 beach:[[29,77],[37,80],[45,80],[50,81],[59,80],[69,79],[75,77]],
 strollA:[[24,28],[32,25],[36,28],[39,32],[46,31],[50,30],[55,31],[60,32]],
 strollB:[[62,36],[65,42],[66,49],[71,52],[79,51],[85,52]],
 strollC:[[35,53],[36,60],[39,69],[47,71],[54,71],[61,69],[65,64],[63,57]]
};
const direct={academy:'grammar',exams:'exams',mystery:'mystery'};
const entry=id=>id==='friends'?'data-island-mode="homes"':direct[id]?'data-entry="'+direct[id]+'"':'data-island-action="go" data-island-value="'+id+'"';
const portraitThumb=name=>{const full=portraitUrl(name),small=portraitThumbnailUrl(name);return small?'<img src="'+esc(small)+'"'+(small!==full?' data-portrait-full="'+esc(full)+'"':'')+' alt="" width="26" height="30" loading="lazy" decoding="async" draggable="false">':'';};
let view={zoom:1,x:0,y:0},fx=false,active=null,playerPos=null,lastMapPlace=null;

// Keep Chloe strictly on the island landmass (never walking out into the blue sea).
function isOnIsland(x,y){
 const shore=[[8,15],[15,7],[28,6],[39,14],[49,7],[63,14],[76,8],[87,7],[93,20],[91,30],[96,42],[95,53],[94,62],[98,69],[94,78],[85,85],[78,89],[67,84],[56,83],[44,83],[33,87],[22,90],[11,85],[5,77],[8,66],[14,60],[31,56],[33,51],[15,49],[6,48],[3,42],[5,31],[7,23]];
 let inside=false;for(let i=0,j=shore.length-1;i<shore.length;j=i++){const [a,b]=shore[i],[c,d]=shore[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;
}

function skyData(m){const phase=m<300||m>=1140?'night':m<420?'dawn':m<1020?'day':'dusk';return {phase,label:{night:'夜晚',dawn:'清晨',day:'白天',dusk:'黃昏'}[phase],clock:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};}
function dateLabel(zone){return new Intl.DateTimeFormat('zh-TW',{timeZone:zone,month:'numeric',day:'numeric'}).format(new Date());}

export function renderMapHome(store,s,ctx){
 const due=store.getDueWords().length,wrong=store.getLatestMistakes().length, weather=skyData(s.minute);
 const ep=ctx.episode,done=ctx.episodeDone,preferred=['cafe','library','beach','cafe','home'][(s.day-1)%5],next=preferred;
 const visiblePeople=ctx.people.map(n=>({...n,mapPlace:n.location.startsWith('house-')?'friends':n.location})).filter(n=>places.some(p=>p[0]===n.mapPlace));
 const currentPlace=s.place.startsWith('house-')?'friends':s.place;
 const anchor=id=>places.find(p=>p[0]===id)||places[0];
 const ch=anchor(currentPlace);
 const questNpc=!done&&ep?.cast?ep.cast:'';
 if(lastMapPlace!==currentPlace){playerPos=null;lastMapPlace=currentPlace;}
 let startX=playerPos?playerPos.x:ch[3]+(isOnIsland(ch[3]+9,ch[4]+3.2)?9:-9);
 let startY=playerPos?playerPos.y:Math.max(15,Math.min(86,ch[4]+3.2));
 if(!isOnIsland(startX,startY)){startX=50;startY=45;}

 // Characters inside buildings stay INSIDE (shown on the building badge & inside the scene).
 // Only outdoor residents (market / beach) + up to 3 strolling townies walk outside on the roads!
 const outdoorPeople=visiblePeople.filter(n=>OUTDOOR_PLACES.has(n.mapPlace));
 const extraStrollers=[]; // Indoor NPCs remain in their scheduled scenes.
 const streetWalkers=[...outdoorPeople.slice(0,6),...extraStrollers];

 const residents=streetWalkers.map((n,i)=>{
  const pathKey=OUTDOOR_PLACES.has(n.mapPlace)?n.mapPlace:['strollA','strollB','strollC'][i%3];
  const path=ROAD_PATHS[pathKey]||ROAD_PATHS.strollA;
  const pt=path[i%path.length];
  const x=pt[0],y=pt[1];
  const hasQuest=n.name===questNpc;
  return '<button type="button" class="em-resident em-npc-walker'+(hasQuest?' has-quest':'')+'" data-em-npc="'+esc(n.name)+'" data-npc-name="'+esc(n.name)+'" data-npc-path="'+pathKey+'" data-npc-idx="'+i+'" style="left:'+x+'%;top:'+y+'%;z-index:'+Math.round(y*10)+'" aria-label="與 '+esc(n.name)+' 對話">'+(hasQuest?'<i class="em-quest-mark" title="今日劇情任務">!</i>':'')+miniature(n.name)+'<span class="em-name-tag">'+esc(n.name)+'</span></button>';
 }).join('');

 const player='<button type="button" class="em-resident em-player" data-island-mode="scene" data-player-x="'+startX.toFixed(2)+'" data-player-y="'+startY.toFixed(2)+'" style="left:'+startX+'%;top:'+startY+'%;z-index:'+Math.round(startY*10+5)+'" aria-label="Chloe · 用搖桿自由散步">'+miniature('Chloe',s.outfit)+'<span class="em-name-tag">Chloe</span></button>';
 const nextPlace=places.find(p=>p[0]===next),here=ctx.people.filter(n=>n.location===s.place),companion=here[0]?.name||'散步探索中';
 const epStep=Number(ctx.episodeStep)||0, epTotal=Number(ctx.episodeTotal)||2;
 const task=done?(due?'複習 '+due+' 個到期單字':wrong?'訂正 '+wrong+' 題錯題':'完成下一堂文法課'):(ep?.zh||'今日情境劇情')+(epStep>0?'（進行中 '+epStep+'/'+epTotal+'）':'');
 const start=done?(due||wrong?'data-entry="review"':'data-entry="grammar"'):entry(next);
 const studyCta=due?'<button type="button" data-entry="review">繼續學 · '+due+' 詞</button>':wrong?'<button type="button" data-entry="review">錯題本 · '+wrong+' 題</button>':'<button type="button" data-resume-reading>繼續閱讀</button>';

 // Building pins show indoor friends' portrait thumbnails cleanly without crowding the street.
 const markers=places.map(([id,zh,en,x,y,desc,kind])=>{
  const ns=visiblePeople.filter(n=>n.mapPlace===id),count=id==='home'?due:id===next&&!done?1:0;
  const indoorLabel=OUTDOOR_PLACES.has(id)?'':'室內 ';
  return '<div class="em-site" style="left:'+x+'%;top:'+y+'%"><button type="button" class="em-pin '+(currentPlace===id?'current':'')+'" data-em-site="'+id+'" aria-label="'+esc(zh)+'"><i></i>'+esc(zh)+'<small>'+(count||'')+'</small></button>'+(ns.length?'<button type="button" class="em-npcs" data-em-site="'+id+'" aria-label="'+esc(indoorLabel+ns.map(n=>n.name).join('、'))+'">'+ns.slice(0,3).map(n=>portraitThumb(n.name)).join('')+'<span>'+esc(ns[0].name)+(ns.length>1?' +'+(ns.length-1):'')+'</span></button>':'')+'</div>';
 }).join('');

 const lamps=places.map(p=>'<i class="em-lamp" style="left:'+(p[3]-2.5)+'%;top:'+(p[4]-4)+'%"></i>').join('');
 const invitation=ctx.offer?`<section class="em-place-card" data-em-card="visitor" hidden>
  <h2>${esc(ctx.offer.n)} 想來坐坐</h2>
  <p lang="en">${esc(ctx.offer.t)}</p><p>${esc(ctx.offer.z)}</p>
  <button class="em-primary" data-island-action="guest-offer" data-island-value="accept">回家招待</button>
  <button data-island-action="guest-offer" data-island-value="later">改天再來</button>
  <button data-em-close>稍後回覆</button></section>`:'';
 const menu='<section class="em-place-card" data-em-card="menu" hidden><h2>英語島選單</h2>'+featureSearch()+'<div class="em-directory-list">'+
  [['learn','學院'],['reading','圖書館'],['mystery','偵探事務所'],['exams','考試'],['game','冒險'],['data','設定與備份']].map(([id,label])=>'<button data-entry="'+id+'">'+label+'</button>').join('')+
  '<button type="button" class="em-town" data-island-mode="town">回到新的小島</button><button data-island-mode="diary">日記</button><button data-island-mode="career">職業</button><button data-em-site="clock">時間設定</button><button data-island-clock="open">推進時間</button></div><button data-em-close>關閉</button></section>';
 const clock='<section class="em-place-card" data-em-card="clock" hidden><h2>島嶼時區與時間</h2><p>可自由切換「台北／英國倫敦／美國紐約／手動」。預設跟隨台北時間；切換時區或手動調時都不會弄丟任何朋友訊息或學習紀錄！</p><div class="em-directory-list">'+
  Object.entries(zones).map(([zone,label])=>{
   const minute=zone==='manual'?(s.zone==='manual'?s.minute:(s.manualTime?.minute??540)):localTime(zone).minute;
   return '<button data-island-action="zone" data-island-value="'+zone+'" aria-pressed="'+(zone===s.zone)+'" class="'+(zone===s.zone?'em-primary':'')+'">'+(zone===s.zone?'✓ ':'')+label+' '+skyData(minute).clock+'</button>';
  }).join('')+'</div><button data-em-close>關閉</button></section>';
 const directory='<section class="em-place-card em-directory" data-em-card="directory" hidden><h2>島嶼地點</h2><div class="em-directory-list">'+places.map(p=>'<button type="button" data-em-site="'+p[0]+'">'+esc(p[1])+' →'+'</button>').join('')+'</div><button type="button" data-em-close>關閉</button></section>';
 const cards=places.map(([id,zh,en,x,y,desc])=>{
  const ns=visiblePeople.filter(n=>n.mapPlace===id);
  const faces=ns.length?'<div class="em-card-faces">'+ns.map(n=>'<span class="em-face-chip">'+portraitThumb(n.name)+'<strong>'+esc(n.name)+'</strong></span>').join('')+'</div>':'<p class="small muted">目前裡面很安靜，可以獨自專心探索。</p>';
  return '<section class="em-place-card" data-em-card="'+id+'" hidden><small>'+esc(en)+'</small><h2>'+esc(zh)+'</h2><p>'+esc(desc)+'</p>'+faces+'<button type="button" class="em-primary" '+entry(id)+'>走進場景 →</button>'+'<button type="button" data-em-close>關閉</button></section>';
 }).join('');

 // Direct street NPC conversation cards (when clicking a walking NPC on the road!).
 const npcCards=streetWalkers.map(n=>{
  const p=places.find(x=>x[0]===n.mapPlace)||places[0];
  const accent=n.accent==='美式'?'en-US':'en-GB';
  return '<section class="em-place-card em-npc-dialog" data-em-card="npc:'+esc(n.name)+'" hidden>'
   +'<div class="em-npc-dialog-head">'+portraitThumb(n.name)+'<div><small>'+esc(n.accent||'英式')+' · 路遇 '+esc(n.zh||n.name)+'</small><h2 style="margin:0">'+esc(n.name)+'</h2></div></div>'
   +'<div class="em-npc-quote">“'+esc(n.line||'Fancy meeting you on the road, Chloe!')+'”</div>'
   +(n.zhLine?'<details class="translation-fold mb-sm"><summary>查看中文翻譯</summary><p>'+esc(n.zhLine)+'</p></details>':'')
   +'<div class="row" style="gap:6px;margin-top:8px">'
    +'<button type="button" data-speak="'+esc(n.line||'Fancy meeting you on the road, Chloe!')+'" data-speak-character="'+esc(n.name)+'" data-speak-accent="'+accent+'">🔊 聽他講這句</button>'
    +'<button type="button" class="em-primary" '+entry(p[0])+'>一起進 '+esc(p[1])+' 深聊 →</button>'
    +'<button type="button" data-phone-app="messages" data-island-chat="contact:'+esc(n.name)+'">💬 傳私訊</button>'
    +(n.hasHome?'<button type="button" data-island-action="friend-request-visit" data-island-value="'+esc(n.name)+'">🚪 去他家</button>':'')
    +'<button type="button" data-em-close>先道別</button>'
   +'</div></section>';
 }).join('');

 const isDark=(typeof document!=='undefined'&&document.documentElement?.dataset?.theme==='dark')||store.getProgress().settings?.theme==='dark';
 return '<section class="em-world" data-phase="'+weather.phase+'" data-game-minute="'+s.minute+'" data-current-place="'+esc(currentPlace)+'">'
  +'<div class="em-viewport" tabindex="0" aria-label="可拖移縮放的英語島地圖"><div class="em-canvas"><img class="em-art" src="'+esc(sceneImageURL('./assets/maps/english-island-figma.png?v=20261213-stable1'))+'" width="1024" height="683" alt="英語島插畫" loading="eager" decoding="async" fetchpriority="high" draggable="false"><div class="em-tint"></div>'+lamps+markers+residents+player+'</div></div>'
  +'<div class="em-hud"><div class="em-profile"><strong>'+({night:'晚安',dawn:'早安',day:'你好',dusk:'傍晚好'}[weather.phase])+', Chloe</strong><span>£ '+esc(s.cash)+'</span><span>Day '+s.day+'</span><button type="button" data-toggle-theme aria-label="切換深淺色模式" title="切換深色／淺色模式">'+(isDark?'☀️':'🌙')+'</button><button type="button" data-island-mode="phone" aria-label="手機">📱'+(ctx.unread?' '+ctx.unread:'')+'</button><button type="button" id="menuBtnMap" data-em-menu aria-label="選單">☰</button></div>'
  +'<article class="em-paper"><div class="em-paper-head"><strong>The Island Gazette</strong><span>'+(s.zone==='manual'?'Day '+s.day:dateLabel(s.zone))+'</span></div><div class="em-paper-kicker">英語島日報 · '+(done?'下一個挑戰':epStep>0?'進行中 '+epStep+'/'+epTotal:'今日劇情')+'</div><p>'+esc(task)+'</p><small>'+(done?'繼續你的學習路線':'下一站：'+esc(nextPlace[1])+(epStep>0?' · 繼續下一幕':' · 情境對話與選擇'))+'</small><div class="em-paper-actions">'+studyCta+'<button type="button" '+start+'>'+(done?'開始練習 →':epStep>0?'繼續下一幕 →':'點我出發 →')+'</button></div></article>'
  +'<div class="em-clock"><button type="button" data-em-site="clock">'+zones[s.zone]+' '+weather.clock+' ▾</button><button type="button" data-island-clock="set">手動調時</button><button type="button" class="em-town" data-island-mode="town">← 回到新的小島</button></div></div>'
  +'<div class="em-zoom"><button type="button" data-em-zoom="1" aria-label="放大">＋</button><button type="button" data-em-zoom="-1" aria-label="縮小">－</button><button type="button" data-em-center aria-label="定位到 Chloe">◎</button><button type="button" data-em-overview aria-label="全島總覽">▧</button></div>'
  +'<div class="em-joystick-dock" aria-label="移動搖桿（支援手指拖曳或鍵盤方向鍵）"><div class="em-joy-base" data-em-joy><div class="em-joy-knob" data-em-knob></div></div><span class="em-joy-hint">搖桿走路</span></div>'
  +'<div class="em-nearby-pill" data-em-nearby hidden></div>'
  +'<div class="em-bottom">'+(ctx.offer?'<button class="em-companion" data-em-site="visitor">✉ '+esc(ctx.offer.n)+' 想來拜訪 · 查看</button>':'<div class="em-companion">附近：'+esc(companion)+' · 到期 '+due+' · 錯題 '+wrong+'</div>')+'<div class="em-tools"><button type="button" data-entry="mystery">偵探事務所</button><button type="button" data-island-mode="homes">朋友家</button><button type="button" data-island-mode="scene">目前地點</button><details class="em-more"><summary>更多</summary><div><button type="button" data-music-switch>♫ 音樂'+(musicState().playing?'開':'關')+'</button><button type="button" data-em-site="music">♫ 選歌</button><button type="button" data-em-fx>♪ 音效'+(fx?'開':'關')+'</button><button type="button" data-island-mode="calendar">行事曆</button><button type="button" data-em-site="directory">地點</button><button type="button" data-em-site="cast">居民 (24)</button></div></details></div></div>'
  +'<div class="em-card-layer" hidden>'+invitation+menu+clock+directory+cards+npcCards+'<section class="em-place-card em-music-card" data-em-card="music" hidden><h2>島上音樂</h2><p>選一首當背景音樂。和手機「音樂」App 是同一個播放器，換頁也會繼續播。</p>'+controlsHTML()+trackListHTML(esc)+'<button type="button" data-em-close>關閉</button></section><section class="em-place-card" data-em-card="cast" hidden><h2>島上居民圖鑑（24 位像素小人）</h2><p>在建築內的朋友會顯示於建築門牌與室內場景，在戶外散步的朋友可以直接在路上點開對話！</p><div class="em-cast-grid">'+miniatureNames.map(n=>'<div>'+miniature(n,n==='Chloe'?s.outfit:'casual')+'<small>'+esc(n)+'</small></div>').join('')+'</div><button type="button" data-em-close>關閉</button></section></div></section>';
}

function playTick(){if(!fx)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=620;g.gain.setValueAtTime(.025,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.10);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.12);o.onended=()=>c.close();}catch{}}

export function mountMapHome(){
 const root=document.querySelector('.em-world');
 if(!root){active?.destroy();active=null;return;}
 active?.destroy();
 const viewport=root.querySelector('.em-viewport'),canvas=root.querySelector('.em-canvas'),layer=root.querySelector('.em-card-layer');
 const playerEl=root.querySelector('.em-player'),joyBase=root.querySelector('[data-em-joy]'),joyKnob=root.querySelector('[data-em-knob]'),nearbyEl=root.querySelector('[data-em-nearby]');
 let points=new Map(),gesture=null,moved=false,suppressUntil=0,followCamera=false;
 const base=()=>Math.min(viewport.clientWidth/W,viewport.clientHeight/H);
 function paint(){const k=base()*view.zoom,limitX=Math.max(0,(W*k-viewport.clientWidth)/2),limitY=Math.max(0,(H*k-viewport.clientHeight)/2);canvas.style.setProperty('--em-label-factor',String(Math.min(1.85,Math.max(.85,.74/k))));view.x=Math.max(-limitX,Math.min(limitX,view.x));view.y=Math.max(-limitY,Math.min(limitY,view.y));canvas.style.transform='translate(-50%,-50%) translate('+view.x+'px,'+view.y+'px) scale('+k+')';}
 function zoom(delta){followCamera=false;view.zoom=Math.max(.8,Math.min(3,view.zoom*delta));paint();}
 function close(){layer.hidden=true;layer.querySelectorAll('[data-em-card]').forEach(c=>c.hidden=true);}
 function show(id){keys.clear();joyVec={x:0,y:0};if(joyKnob)joyKnob.style.transform='translate(0px,0px)';close();const c=[...layer.querySelectorAll('[data-em-card]')].find(c=>c.dataset.emCard===id);if(c){layer.hidden=false;c.hidden=false;}}

 // Player position, land collision clamping & smooth camera follow
 let px=Number(playerEl?.dataset.playerX)||22, py=Number(playerEl?.dataset.playerY)||22;
 if(!isOnIsland(px,py)){px=50;py=45;}
 playerPos={x:px,y:py};
 let joyVec={x:0,y:0}, joyPtr=null;
 const keys=new Set();

 const npcWalkers=[...root.querySelectorAll('.em-npc-walker')].map((el,i)=>{
  const pathKey=el.dataset.npcPath||'strollA';
  const path=ROAD_PATHS[pathKey]||ROAD_PATHS.strollA;
  const startIdx=(Number(el.dataset.npcIdx)||i)%path.length;
  const pt=path[startIdx];
  return {el,walk:animateResident(el),phase:i*.3,name:el.dataset.npcName||'',path,seg:startIdx,x:pt[0],y:pt[1],speed:2.0+(i%4)*0.45,pause:0.5+(i%5)*0.6};
 });

 const playerWalk=playerEl?animateResident(playerEl):()=>{};let playerPhase=0;

 function updateNearby(){
  if(!nearbyEl)return;
  // Check nearby walking NPC first (for instant street talk!), then nearby building
  let nearNpc=null, bestNpc=8.0;
  for(const w of npcWalkers){
   const d=Math.hypot(px-w.x,py-w.y);
   if(d<bestNpc){bestNpc=d;nearNpc=w;}
  }
  if(nearNpc){
   const key='npc:'+nearNpc.name;
   if(nearbyEl.dataset.place!==key){
    nearbyEl.dataset.place=key;
    nearbyEl.innerHTML='<span>💬 遇見「'+esc(nearNpc.name)+'」</span><button type="button" data-em-npc="'+esc(nearNpc.name)+'">跟他說話 →</button>';
   }
   nearbyEl.hidden=false;
   return;
  }
  let nearest=null,best=11.0;
  for(const p of places){
   const d=Math.hypot(px-p[3],py-p[4]);
   if(d<best){best=d;nearest=p;}
  }
  if(nearest){
   if(nearbyEl.dataset.place!==nearest[0]){
    nearbyEl.dataset.place=nearest[0];
    nearbyEl.innerHTML='<span>📍 走到「'+esc(nearest[1])+'」</span><button type="button" data-em-site="'+nearest[0]+'">走進場景 →</button>';
   }
   nearbyEl.hidden=false;
  } else {
   nearbyEl.hidden=true;
   nearbyEl.dataset.place='';
  }
 }

 if(joyBase&&joyKnob){
  const maxR=26;
  const setJoy=(cx,cy)=>{
   const r=joyBase.getBoundingClientRect(),ox=r.left+r.width/2,oy=r.top+r.height/2;
   let dx=cx-ox,dy=cy-oy;
   const dist=Math.hypot(dx,dy);
   if(dist>maxR){dx=dx/dist*maxR;dy=dy/dist*maxR;}
   joyKnob.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
   joyVec={x:dx/maxR,y:dy/maxR};
  };
  const resetJoy=()=>{joyPtr=null;joyVec={x:0,y:0};joyKnob.style.transform='translate(0px,0px)';};
  joyBase.addEventListener('pointerdown',e=>{e.stopPropagation();joyPtr=e.pointerId;followCamera=true;try{joyBase.setPointerCapture(e.pointerId);}catch{}setJoy(e.clientX,e.clientY);});
  joyBase.addEventListener('pointermove',e=>{if(e.pointerId!==joyPtr)return;e.stopPropagation();setJoy(e.clientX,e.clientY);});
  joyBase.addEventListener('pointerup',e=>{if(e.pointerId===joyPtr)resetJoy();});
  joyBase.addEventListener('pointercancel',e=>{if(e.pointerId===joyPtr)resetJoy();});
 }

 const onKeyDown=e=>{
  if(e.key==='Escape'&&!layer.hidden){close();return;}
  if(!layer.hidden||e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){
   keys.add(e.key.toLowerCase());
   followCamera=true;
   if(e.key.startsWith('Arrow'))e.preventDefault();
  }
 };
 const onKeyUp=e=>keys.delete(e.key.toLowerCase());
 window.addEventListener('keydown',onKeyDown);
 window.addEventListener('keyup',onKeyUp);

 const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 let rafId=0, lastTs=0,lastNearby=0;
 function tick(ts){
  if(!lastTs)lastTs=ts;
  const dt=Math.min(0.05,(ts-lastTs)/1000);
  lastTs=ts;

  let vx=joyVec.x, vy=joyVec.y;
  if(keys.has('arrowleft')||keys.has('a'))vx-=1;
  if(keys.has('arrowright')||keys.has('d'))vx+=1;
  if(keys.has('arrowup')||keys.has('w'))vy-=1;
  if(keys.has('arrowdown')||keys.has('s'))vy+=1;
  const mag=Math.hypot(vx,vy);
  if(playerEl){
   if(mag>0.12){
    const nx=vx/Math.max(1,mag), ny=vy/Math.max(1,mag);
    const tryX=px+nx*14.5*dt, tryY=py+ny*12.5*dt;
    // Slide cleanly along island coastline without entering blue water!
    if(isOnIsland(tryX,tryY)){px=tryX;py=tryY;}
    else if(isOnIsland(tryX,py)){px=tryX;}
    else if(isOnIsland(px,tryY)){py=tryY;}
    playerPos={x:px,y:py};
    playerEl.style.left=px.toFixed(2)+'%';
    playerEl.style.top=py.toFixed(2)+'%';
    playerEl.style.zIndex=String(Math.round(py*10+5));
    playerEl.classList.add('is-walking');playerWalk((playerPhase+=dt*2)%1);
    if(Math.abs(nx)>0.15)playerEl.classList.toggle('face-left',nx<0);
    if(followCamera){
     if(view.zoom<1.45)view.zoom+=(1.45-view.zoom)*Math.min(1,dt*5);
     const k=base()*view.zoom;
     const targetX=(50-px)/100*W*k, targetY=(50-py)/100*H*k;
     const ease=Math.min(1,dt*7);
     view.x+=(targetX-view.x)*ease;
     view.y+=(targetY-view.y)*ease;
     paint();
    }
    updateNearby();
   } else {
    playerEl.classList.remove('is-walking');playerWalk(null);
   }
  }

  if(!reducedMotion){
   for(const w of npcWalkers){
    if(w.pause>0){w.pause-=dt;w.el.classList.remove('is-walking');w.walk(null);continue;}
    const nextIdx=(w.seg+1)%w.path.length;
    const target=w.path[nextIdx];
    const dx=target[0]-w.x, dy=target[1]-w.y, dist=Math.hypot(dx,dy);
    if(dist<0.45){
     w.seg=nextIdx;
     w.pause=1.5+(w.seg%3)*0.9;
     w.el.classList.remove('is-walking');
    } else {
     const step=Math.min(dist,w.speed*dt);
     w.x+=(dx/dist)*step;
     w.y+=(dy/dist)*step;
     w.el.style.left=w.x.toFixed(2)+'%';
     w.el.style.top=w.y.toFixed(2)+'%';
     w.el.style.zIndex=String(Math.round(w.y*10));
     w.el.classList.add('is-walking');w.walk((w.phase+=dt*1.6)%1);
     if(Math.abs(dx)>0.2)w.el.classList.toggle('face-left',dx<0);
    }
   }
  }
  if(ts-lastNearby>250){lastNearby=ts;updateNearby();}
  rafId=requestAnimationFrame(tick);
 }
 updateNearby();
 rafId=requestAnimationFrame(tick);

 viewport.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;followCamera=false;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1){moved=false;gesture={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};}else if(points.size===2){const [a,b]=[...points.values()];gesture={dist:Math.hypot(a.x-b.x,a.y-b.y),zoom:view.zoom};}});
 viewport.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&gesture?.dist){const [a,b]=[...points.values()];view.zoom=Math.max(.8,Math.min(3,gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,gesture.dist)));moved=true;paint();}else if(points.size===1&&gesture?.x!==undefined){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.hypot(dx,dy)>7)moved=true;if(moved){try{viewport.setPointerCapture(e.pointerId)}catch{}view.x=gesture.vx+dx;view.y=gesture.vy+dy;paint();}}});
 function end(e){points.delete(e.pointerId);if(moved)suppressUntil=Date.now()+350;if(points.size===1){const a=[...points.values()][0];gesture={x:a.x,y:a.y,vx:view.x,vy:view.y};}else gesture=null;}
 viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
 viewport.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12);},{passive:false});
 root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b){if(e.target===layer)close();return;}const d=b.dataset;if(d.emNpc){if(Date.now()<suppressUntil){e.preventDefault();return;}show('npc:'+d.emNpc);playTick();}else if(d.emSite){if(Date.now()<suppressUntil){e.preventDefault();return;}show(d.emSite);playTick();}else if(d.emClose!==undefined){close();}else if(d.emZoom){zoom(d.emZoom==='1'?1.25:.8);}else if(d.emCenter!==undefined){followCamera=true;const k=base()*1.55;view={zoom:1.55,x:(50-px)/100*W*k,y:(50-py)/100*H*k};paint();}else if(d.emOverview!==undefined){followCamera=false;view={zoom:1,x:0,y:0};paint();}else if(d.emMenu!==undefined){show('menu');}else if(d.emFx!==undefined){fx=!fx;b.textContent='♪ 音效'+(fx?'開':'關');playTick();} });
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(paint):null;observer?.observe(viewport);if(view.zoom===1){const k=base()*1.4;view={zoom:1.4,x:(50-px)/100*W*k,y:(50-py)/100*H*k};}paint();
 active={destroy(){observer?.disconnect();cancelAnimationFrame(rafId);window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);}};
}
