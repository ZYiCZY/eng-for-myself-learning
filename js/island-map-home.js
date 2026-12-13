// English Island map-first home with virtual joystick walking, strolling road NPCs,
// friend portrait thumbnails, quest markers, and synced Light/Dark themes.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {miniature,miniatureNames} from './island-miniatures.js?v=20261213-pixel2';
const W=900,H=1080;
const places=[
 ['home','溫莎小屋','Windsor House',25,16.67,'今日詞卡、住宅、小說與衣櫃','house'],
 ['academy','文法學院','Asterwick Academy',72.22,15.74,'正式課程與夜間調查局','academy'],
 ['market','市集','Market Street',19.44,32.41,'詞彙搭配、家具與購物','shop'],
 ['cafe','咖啡廳','Copper Kettle',51.67,32.41,'英式對話、打工與朋友聊天','coffee'],
 ['cinema','電影院','Picture House',81.67,33.33,'劇集閱讀、電影夜與票根','film'],
 ['friends','朋友住宅區','Willow Lane',18.89,50.93,'拜訪朋友、聚會與私人住宅','house'],
 ['library','圖書館','Reading Room',46.67,51.85,'小說與閱讀工作室','book'],
 ['press','報社','Island Gazette',78.89,52.31,'PRESS LAB、編輯與外刊','news'],
 ['mystery','偵探事務所','Detective Office',19.44,70.83,'懸疑故事與證據牆','detective'],
 ['exams','考試大廳','Exam Hall',77.22,71.30,'TOEIC、IELTS、TOEFL','exam'],
 ['beach','海灘','Sunset Cove',50.56,80.09,'散步、聽力與冒險','water']
];
// Connected road patrols around each landmark so NPCs genuinely stroll along village paths.
const ROAD_PATHS={
 home:[[22,22],[33,22],[33,28],[22,28]],
 academy:[[64,21],[76,21],[76,26],[64,26]],
 market:[[16,38],[29,38],[29,43],[16,43]],
 cafe:[[44,38],[59,38],[59,43],[44,43]],
 cinema:[[73,39],[85,39],[85,44],[73,44]],
 friends:[[14,56],[28,56],[28,61],[14,61]],
 library:[[40,57],[55,57],[55,62],[40,62]],
 press:[[71,58],[84,58],[84,63],[71,63]],
 mystery:[[15,76],[29,76],[29,81],[15,81]],
 exams:[[69,76],[83,76],[83,81],[69,81]],
 beach:[[39,85],[62,85],[57,89],[44,89]]
};
const requirements={cinema:[3,0],press:[5,1],library:[2,0],market:[3,0],beach:[5,0],exams:[10,2],mystery:[5,1]};
const unlocked=(id,m,g)=>!requirements[id]||m>=requirements[id][0]&&g>=requirements[id][1];
const direct={academy:'grammar',exams:'exams',mystery:'mystery'};
const entry=id=>id==='friends'?'data-island-mode="homes"':direct[id]?'data-entry="'+direct[id]+'"':'data-island-action="go" data-island-value="'+id+'"';
const portraitThumb=name=>'<img src="./assets/portraits/figma-v1/'+esc(name.toLowerCase())+'.png?v=20261212-figma1" alt="" width="26" height="30" loading="lazy" decoding="async" draggable="false">';
const skyPref='ecu_island_sky_v1';
let sky='auto';try{sky=localStorage.getItem(skyPref)==='game'?'game':'auto'}catch{}
let view={zoom:1,x:0,y:0},audio=null,fx=false,active=null,playerPos=null;

function skyData(gameMinute){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const real=Number(parts.find(p=>p.type==='hour').value)*60+Number(parts.find(p=>p.type==='minute').value);const m=sky==='game'?gameMinute:real;const phase=m<300||m>=1140?'night':m<420?'dawn':m<1020?'day':'dusk';return {phase,label:{night:'夜晚',dawn:'清晨',day:'白天',dusk:'黃昏'}[phase],clock:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};}
function dateLabel(){return new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'}).format(new Date());}

export function renderMapHome(store,s,ctx){
 const mastered=Object.values(store.getProgress().wordStates||{}).filter(w=>w.seen&&w.level>=2).length;
 const passed=ctx.passed||0, due=store.getDueWords().length,wrong=store.getLatestMistakes().length, weather=skyData(s.minute);
 const ep=ctx.episode,done=ctx.episodeDone,preferred=['cafe','library','beach','cafe','home'][(s.day-1)%5],next=unlocked(preferred,mastered,passed)?preferred:'cafe';
 const visiblePeople=ctx.people.map(n=>({...n,mapPlace:n.location.startsWith('house-')?'friends':n.location})).filter(n=>places.some(p=>p[0]===n.mapPlace));
 const currentPlace=s.place.startsWith('house-')?'friends':s.place;
 const anchor=id=>places.find(p=>p[0]===id)||places[0];
 const ch=anchor(currentPlace);
 const questNpc=!done&&ep?.cast?ep.cast:'';
 const startX=playerPos?playerPos.x:Math.max(8,Math.min(92,ch[3]-4.5));
 const startY=playerPos?playerPos.y:Math.max(12,Math.min(92,ch[4]+6.2));

 const residents=places.map(p=>{
   const list=visiblePeople.filter(n=>n.mapPlace===p[0]);
   const path=ROAD_PATHS[p[0]]||[[p[3]-4,p[4]+6],[p[3]+4,p[4]+6]];
   return list.map((n,i)=>{
    const pt=path[i%path.length];
    const x=Math.max(7,Math.min(93,pt[0]+((i%3)-1)*2.4));
    const y=Math.max(12,Math.min(93,pt[1]+Math.floor(i/3)*2.6));
    const hasQuest=n.name===questNpc;
    return '<button type="button" class="em-resident em-npc-walker'+(hasQuest?' has-quest':'')+'" data-em-site="'+p[0]+'" data-npc-name="'+esc(n.name)+'" data-npc-place="'+p[0]+'" data-npc-idx="'+i+'" style="left:'+x+'%;top:'+y+'%;z-index:'+Math.round(y*10)+'" aria-label="'+esc(n.name)+' · '+esc(p[1])+'">'+(hasQuest?'<i class="em-quest-mark" title="今日劇情任務">!</i>':'')+miniature(n.name)+'<span class="em-name-tag">'+esc(n.name)+'</span></button>';
   }).join('');
 }).join('');

 const player='<button type="button" class="em-resident em-player" data-island-mode="scene" data-player-x="'+startX.toFixed(2)+'" data-player-y="'+startY.toFixed(2)+'" style="left:'+startX+'%;top:'+startY+'%;z-index:'+Math.round(startY*10+5)+'" aria-label="Chloe · 用搖桿自由散步">'+miniature('Chloe',s.outfit)+'<span class="em-name-tag">Chloe</span></button>';
 const nextPlace=places.find(p=>p[0]===next),here=ctx.people.filter(n=>n.location===s.place),companion=here[0]?.name||'散步探索中';
 const task=done?(due?'複習 '+due+' 個到期單字':'完成下一堂文法課'):(ep?.zh||'今日情境劇情');
 const start=done?(due?'data-entry="review"':'data-entry="grammar"'):entry(next);

 const markers=places.map(([id,zh,en,x,y,desc,kind])=>{
  const open=unlocked(id,mastered,passed),ns=visiblePeople.filter(n=>n.mapPlace===id),count=id==='home'?due:id===next&&!done?1:0;
  return '<div class="em-site '+(open?'':'locked')+'" style="left:'+x+'%;top:'+y+'%"><button type="button" class="em-pin '+(currentPlace===id?'current':'')+'" data-em-site="'+id+'" aria-label="'+esc(zh)+(open?'':' 尚未解鎖')+'"><i></i>'+esc(zh)+'<small>'+(open?(count||''):'🔒')+'</small></button>'+(ns.length?'<button type="button" class="em-npcs" data-em-site="'+id+'" aria-label="'+esc(ns.map(n=>n.name).join('、'))+'">'+ns.slice(0,3).map(n=>portraitThumb(n.name)).join('')+'<span>'+esc(ns[0].name)+(ns.length>1?' +'+(ns.length-1):'')+'</span></button>':'')+'</div>';
 }).join('');

 const lamps=places.map(p=>'<i class="em-lamp" style="left:'+(p[3]-2.5)+'%;top:'+(p[4]-4)+'%"></i>').join('');
 const directory='<section class="em-place-card em-directory" data-em-card="directory" hidden><h2>島嶼地點</h2><div class="em-directory-list">'+places.map(p=>'<button type="button" data-em-site="'+p[0]+'">'+esc(p[1])+(unlocked(p[0],mastered,passed)?' →':' 🔒')+'</button>').join('')+'</div><button type="button" data-em-close>關閉</button></section>';
 const cards=places.map(([id,zh,en,x,y,desc])=>{
  const open=unlocked(id,mastered,passed),r=requirements[id],ns=visiblePeople.filter(n=>n.mapPlace===id);
  const faces=ns.length?'<div class="em-card-faces">'+ns.map(n=>'<span class="em-face-chip">'+portraitThumb(n.name)+'<strong>'+esc(n.name)+'</strong></span>').join('')+'</div>':'';
  return '<section class="em-place-card" data-em-card="'+id+'" hidden><small>'+esc(en)+'</small><h2>'+esc(zh)+'</h2><p>'+esc(desc)+'</p>'+faces+(open?'<button type="button" class="em-primary" '+entry(id)+'>進入地點 →</button>':'<p>解鎖條件：熟悉單字 '+mastered+'/'+r[0]+'；通過文法 '+passed+'/'+r[1]+' 章</p><button type="button" class="em-primary" data-entry="review">前往複習</button>')+'<button type="button" data-em-close>關閉</button></section>';
 }).join('');

 const isDark=(typeof document!=='undefined'&&document.documentElement?.dataset?.theme==='dark')||store.getProgress().settings?.theme==='dark';
 return '<section class="em-world" data-phase="'+weather.phase+'" data-game-minute="'+s.minute+'" data-current-place="'+esc(currentPlace)+'">'
  +'<div class="em-viewport" tabindex="0" aria-label="可拖移縮放的英語島地圖"><div class="em-canvas"><img class="em-art" src="./assets/maps/english-island-storybook.svg?v=20261213-storybook1" width="900" height="1080" alt="英語島插畫" draggable="false"><div class="em-tint"></div>'+lamps+markers+residents+player+'</div></div>'
  +'<div class="em-hud"><div class="em-profile"><strong>'+({night:'晚安',dawn:'早安',day:'你好',dusk:'傍晚好'}[weather.phase])+', Chloe</strong><span>£ '+esc(s.cash)+'</span><span>Day '+s.day+'</span><button type="button" data-toggle-theme aria-label="切換深淺色模式" title="切換深色／淺色模式">'+(isDark?'☀️':'🌙')+'</button><button type="button" data-island-mode="phone" aria-label="手機">📱'+(ctx.unread?' '+ctx.unread:'')+'</button><button type="button" id="menuBtnMap" data-em-menu aria-label="選單">☰</button></div>'
  +'<article class="em-paper"><div class="em-paper-head"><strong>The Island Gazette</strong><span>'+dateLabel()+'</span></div><div class="em-paper-kicker">英語島日報 · '+(done?'下一個挑戰':'今日劇情')+'</div><p>'+esc(task)+'</p><small>'+(done?'繼續你的學習路線':'下一站：'+esc(nextPlace[1])+' · 情境對話與選擇')+'</small><button type="button" '+start+'>點我出發 →</button></article>'
  +'<div class="em-clock"><button type="button" data-em-sky>天空：'+(sky==='game'?'遊戲':'台北')+' '+weather.clock+' · '+weather.label+'</button><button type="button" data-island-clock="open">劇情調時</button></div></div>'
  +'<div class="em-zoom"><button type="button" data-em-zoom="1" aria-label="放大">＋</button><button type="button" data-em-zoom="-1" aria-label="縮小">－</button><button type="button" data-em-center aria-label="定位到 Chloe">◎</button><button type="button" data-em-overview aria-label="全島總覽">▧</button></div>'
  +'<div class="em-joystick-dock" aria-label="移動搖桿（支援手指拖曳或鍵盤方向鍵）"><div class="em-joy-base" data-em-joy><div class="em-joy-knob" data-em-knob></div></div><span class="em-joy-hint">搖桿走路</span></div>'
  +'<div class="em-nearby-pill" data-em-nearby hidden></div>'
  +'<div class="em-bottom"><div class="em-companion">附近：'+esc(companion)+' · 到期 '+due+' · 錯題 '+wrong+'</div><div class="em-tools"><button type="button" data-em-music>♫ 音樂'+(audio&&!audio.paused?'開':'關')+'</button><button type="button" data-em-fx>♪ 音效'+(fx?'開':'關')+'</button><button type="button" data-island-mode="homes">朋友家</button><button type="button" data-island-mode="calendar">行事曆</button><button type="button" data-island-mode="scene">目前地點</button><button type="button" data-em-site="directory">地點</button><button type="button" data-em-site="cast">居民 (24)</button></div></div>'
  +'<div class="em-card-layer" hidden>'+directory+cards+'<section class="em-place-card" data-em-card="cast" hidden><h2>島上居民圖鑑（24 位像素小人）</h2><p>全部 24 位角色已換上透明去背 16-bit 像素小人，在地圖道路上也會自己散步！</p><div class="em-cast-grid">'+miniatureNames.map(n=>'<div>'+miniature(n,n==='Chloe'?s.outfit:'casual')+'<small>'+esc(n)+'</small></div>').join('')+'</div><button type="button" data-em-close>關閉</button></section></div></section>';
}

function playTick(){if(!fx)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=620;g.gain.setValueAtTime(.025,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.10);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.12);o.onended=()=>c.close();}catch{}}

export function mountMapHome(){
 const root=document.querySelector('.em-world');
 if(!root){active?.destroy();active=null;if(audio&&!audio.paused)audio.pause();return;}
 active?.destroy();
 const viewport=root.querySelector('.em-viewport'),canvas=root.querySelector('.em-canvas'),layer=root.querySelector('.em-card-layer');
 const playerEl=root.querySelector('.em-player'),joyBase=root.querySelector('[data-em-joy]'),joyKnob=root.querySelector('[data-em-knob]'),nearbyEl=root.querySelector('[data-em-nearby]');
 let points=new Map(),gesture=null,moved=false,suppressUntil=0;
 const base=()=>Math.min(viewport.clientWidth/W,viewport.clientHeight/H);
 function paint(){const k=base()*view.zoom,limitX=Math.max(0,(W*k-viewport.clientWidth)/2),limitY=Math.max(0,(H*k-viewport.clientHeight)/2);canvas.style.setProperty('--em-label-factor',String(Math.min(1.85,Math.max(.85,.74/k))));view.x=Math.max(-limitX,Math.min(limitX,view.x));view.y=Math.max(-limitY,Math.min(limitY,view.y));canvas.style.transform='translate(-50%,-50%) translate('+view.x+'px,'+view.y+'px) scale('+k+')';}
 function zoom(delta){view.zoom=Math.max(.8,Math.min(3,view.zoom*delta));paint();}
 function close(){layer.hidden=true;layer.querySelectorAll('[data-em-card]').forEach(c=>c.hidden=true);}
 function show(id){close();const c=[...layer.querySelectorAll('[data-em-card]')].find(c=>c.dataset.emCard===id);if(c){layer.hidden=false;c.hidden=false;}}

 // Player position & virtual joystick + WASD/Arrow movement
 let px=Number(playerEl?.dataset.playerX)||22, py=Number(playerEl?.dataset.playerY)||22;
 playerPos={x:px,y:py};
 let joyVec={x:0,y:0}, joyPtr=null;
 const keys=new Set();

 function updateNearby(){
  if(!nearbyEl)return;
  let nearest=null,best=999;
  for(const p of places){
   const d=Math.hypot(px-p[3],py-p[4]);
   if(d<best){best=d;nearest=p;}
  }
  if(nearest&&best<11.5){
   const label='📍 走到「'+nearest[1]+'」';
   if(nearbyEl.dataset.place!==nearest[0]){
    nearbyEl.dataset.place=nearest[0];
    nearbyEl.innerHTML='<span>'+esc(label)+'</span><button type="button" data-em-site="'+nearest[0]+'">查看／進入 →</button>';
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
  joyBase.addEventListener('pointerdown',e=>{e.stopPropagation();joyPtr=e.pointerId;try{joyBase.setPointerCapture(e.pointerId);}catch{}setJoy(e.clientX,e.clientY);});
  joyBase.addEventListener('pointermove',e=>{if(e.pointerId!==joyPtr)return;e.stopPropagation();setJoy(e.clientX,e.clientY);});
  joyBase.addEventListener('pointerup',e=>{if(e.pointerId===joyPtr)resetJoy();});
  joyBase.addEventListener('pointercancel',e=>{if(e.pointerId===joyPtr)resetJoy();});
 }

 const onKeyDown=e=>{
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){
   keys.add(e.key.toLowerCase());
   if(e.key.startsWith('Arrow'))e.preventDefault();
  }
 };
 const onKeyUp=e=>keys.delete(e.key.toLowerCase());
 window.addEventListener('keydown',onKeyDown);
 window.addEventListener('keyup',onKeyUp);

 // Live road-patrolling NPC animation loop + player joystick loop
 const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const npcWalkers=[...root.querySelectorAll('.em-npc-walker')].map((el,i)=>{
  const place=el.dataset.npcPlace||'cafe';
  const path=ROAD_PATHS[place]||[[48,40],[56,40]];
  const startIdx=(Number(el.dataset.npcIdx)||i)%path.length;
  const pt=path[startIdx];
  return {el,path,seg:startIdx,x:pt[0],y:pt[1],speed:2.1+(i%4)*0.45,pause:0.5+(i%5)*0.6};
 });

 let rafId=0, lastTs=0;
 function tick(ts){
  if(!lastTs)lastTs=ts;
  const dt=Math.min(0.05,(ts-lastTs)/1000);
  lastTs=ts;

  // Move Chloe with joystick or WASD/Arrows
  let vx=joyVec.x, vy=joyVec.y;
  if(keys.has('arrowleft')||keys.has('a'))vx-=1;
  if(keys.has('arrowright')||keys.has('d'))vx+=1;
  if(keys.has('arrowup')||keys.has('w'))vy-=1;
  if(keys.has('arrowdown')||keys.has('s'))vy+=1;
  const mag=Math.hypot(vx,vy);
  if(playerEl){
   if(mag>0.12){
    const nx=vx/Math.max(1,mag), ny=vy/Math.max(1,mag);
    px=Math.max(6,Math.min(94,px+nx*14.5*dt));
    py=Math.max(11,Math.min(93,py+ny*12.5*dt));
    playerPos={x:px,y:py};
    playerEl.style.left=px.toFixed(2)+'%';
    playerEl.style.top=py.toFixed(2)+'%';
    playerEl.style.zIndex=String(Math.round(py*10+5));
    playerEl.classList.add('is-walking');
    if(Math.abs(nx)>0.15)playerEl.classList.toggle('face-left',nx<0);
    updateNearby();
   } else {
    playerEl.classList.remove('is-walking');
   }
  }

  // Smoothly stroll NPCs along village roads
  if(!reducedMotion){
   for(const w of npcWalkers){
    if(w.pause>0){w.pause-=dt;w.el.classList.remove('is-walking');continue;}
    const nextIdx=(w.seg+1)%w.path.length;
    const target=w.path[nextIdx];
    const dx=target[0]-w.x, dy=target[1]-w.y, dist=Math.hypot(dx,dy);
    if(dist<0.45){
     w.seg=nextIdx;
     w.pause=1.4+(w.seg%3)*0.9;
     w.el.classList.remove('is-walking');
    } else {
     const step=Math.min(dist,w.speed*dt);
     w.x+=(dx/dist)*step;
     w.y+=(dy/dist)*step;
     w.el.style.left=w.x.toFixed(2)+'%';
     w.el.style.top=w.y.toFixed(2)+'%';
     w.el.style.zIndex=String(Math.round(w.y*10));
     w.el.classList.add('is-walking');
     if(Math.abs(dx)>0.2)w.el.classList.toggle('face-left',dx<0);
    }
   }
  }
  rafId=requestAnimationFrame(tick);
 }
 updateNearby();
 rafId=requestAnimationFrame(tick);

 viewport.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1){moved=false;gesture={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};}else if(points.size===2){const [a,b]=[...points.values()];gesture={dist:Math.hypot(a.x-b.x,a.y-b.y),zoom:view.zoom};}});
 viewport.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&gesture?.dist){const [a,b]=[...points.values()];view.zoom=Math.max(.8,Math.min(3,gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,gesture.dist)));moved=true;paint();}else if(points.size===1&&gesture?.x!==undefined){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.hypot(dx,dy)>7)moved=true;if(moved){try{viewport.setPointerCapture(e.pointerId)}catch{}view.x=gesture.vx+dx;view.y=gesture.vy+dy;paint();}}});
 function end(e){points.delete(e.pointerId);if(moved)suppressUntil=Date.now()+350;if(points.size===1){const a=[...points.values()][0];gesture={x:a.x,y:a.y,vx:view.x,vy:view.y};}else gesture=null;}
 viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
 viewport.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12);},{passive:false});
 function updateSky(){const v=skyData(Number(root.dataset.gameMinute));root.dataset.phase=v.phase;root.querySelector('[data-em-sky]').textContent='天空：'+(sky==='game'?'遊戲':'台北')+' '+v.clock+' · '+v.label;}
 root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b){if(e.target===layer)close();return;}const d=b.dataset;if(d.emSite){if(Date.now()<suppressUntil){e.preventDefault();return;}show(d.emSite);playTick();}else if(d.emClose!==undefined){close();}else if(d.emZoom){zoom(d.emZoom==='1'?1.25:.8);}else if(d.emCenter!==undefined){const k=base()*1.55;view={zoom:1.55,x:(50-px)/100*W*k,y:(50-py)/100*H*k};paint();}else if(d.emOverview!==undefined){view={zoom:1,x:0,y:0};paint();}else if(d.emMenu!==undefined){window.ecuSetDrawer?.(true);}else if(d.emSky!==undefined){sky=sky==='auto'?'game':'auto';try{localStorage.setItem(skyPref,sky)}catch{}updateSky();}else if(d.emFx!==undefined){fx=!fx;b.textContent='♪ 音效'+(fx?'開':'關');playTick();}else if(d.emMusic!==undefined){if(audio&&!audio.paused){audio.pause();b.textContent='♫ 音樂關';}else{try{audio=audio||new Audio('./assets/music/clair-de-lune.mp3');audio.loop=true;audio.volume=.24;await audio.play();b.textContent='♫ 音樂開';}catch{b.textContent='♫ 無法播放';}}} });
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(paint):null;observer?.observe(viewport);paint();const timer=setInterval(updateSky,15000);
 active={destroy(){observer?.disconnect();clearInterval(timer);cancelAnimationFrame(rafId);window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);}};
}
