// The Guild Rumble: three minutes in real time, and every blow is one of the learner's own words.
// Adapted from the rules of the owner's other game (Brawl-Stars-eng-learning, js/engine.js). No page here, so scripts/rumble-test.mjs can play whole matches.
export const HEROES={
 Chloe:{role:'射手',hp:100,atk:22,sup:['書頁暴雨','打出 2.5 倍傷害'],gad:['再讀一遍','下一次答對，傷害加倍'],pas:['越讀越快','連對的加成變兩倍']},
 Percy:{role:'坦克',hp:140,atk:22,sup:['海浪護盾','擋兩次攻擊，打出 1.3 倍傷害'],gad:['藍色餅乾','回 25% 生命'],pas:['海神之子','受到的傷害少四分之一']},
 Luke:{role:'刺客',hp:85,atk:24,sup:['影子突刺','打出兩倍傷害，敵人重新蓄力'],gad:['溜走','跳過這一題'],pas:['背水一戰','生命低於一半時，傷害多三成']},
 Hermione:{role:'法師',hp:95,atk:22,sup:['時間凝結','打出 1.5 倍傷害，敵人停 15 秒'],gad:['靜止咒','敵人停 12 秒'],pas:['準備充分','敵人蓄力慢兩成']},
 Harry:{role:'補師',hp:105,atk:22,sup:['守護之光','回 40% 生命，打出 1.5 倍傷害'],gad:['靈光一閃','給這一題的提示'],pas:['大家都在','每次答對回 5 點生命']},
 Draco:{role:'連擊手',hp:90,atk:23,sup:['連續詛咒','連打兩下，每下 1.3 倍傷害'],gad:['加倍奉還','大招多兩格'],pas:['從不等人','大招只要兩格就能放']},
 Annabeth:{role:'控場',hp:110,atk:22,sup:['完美戰術','打出兩倍傷害，多一次提示'],gad:['看穿','給這一題的提示'],pas:['智慧女神','自己寫出來的題目，傷害多兩成']},
 Ron:{role:'老將',hp:125,atk:23,sup:['騎士衝鋒','打出兩倍傷害，回 15% 生命'],gad:['棋子擋刀','下一次答錯不受傷'],pas:['記仇','打回剛剛錯過的字，傷害再多五成']}
};
export const LEVELS=[{zh:'輕鬆',hp:1,atk:1,win:20},{zh:'認真',hp:1.7,atk:1.35,win:35},{zh:'王者',hp:2.6,atk:1.8,win:55}];
export const MODES={boss:{icon:'👑',zh:'打王',text:'三分鐘內打倒兩隻小怪和大魔王。'},star:{icon:'⭐',zh:'搶星星',text:'答對搶星星，答錯會掉。先拿到 10 顆，再守住 15 秒。'},last:{icon:'🔥',zh:'最後一人',text:'九個對手排隊上場，打倒一個就變強，但他們越來越快。'},duel:{icon:'⚔',zh:'三戰兩勝',text:'一對一，先贏兩回合。對手不會等你。'}};
export const ARENAS=[{id:'forest',zh:'低語森林',foes:['slime','wolf','sphinx']},{id:'coast',zh:'沉沒海岸',foes:['mimic','siren','hydra']},{id:'labyrinth',zh:'最後的迷宮',foes:['specter','minotaur','titan']}];
export const LIMIT={mean:15,listen:18,cloze:24,fill:34,spell:30},POWER={mean:.85,listen:1,cloze:1,fill:1.35,spell:1.35};
const FOES=[[60,14],[75,16],[120,20]],PASSIVE_STAR=22;
export const chargeOf=b=>b.hero==='Draco'?2:3;
export function newMatch({hero='Chloe',level=0,mode='boss',arena=0,hints=3}={}){
 const h=HEROES[hero],d=LEVELS[level],ids=ARENAS[arena].foes,soft=mode==='last'?[1,.8,.7][level]:1,make=(id,[hp,atk])=>({id,hp:Math.round(hp*d.hp*soft),max:Math.round(hp*d.hp*soft),atk:Math.round(atk*d.atk)});
 const b={hero,level,mode,arena,max:h.hp,hp:h.hp,atk:h.atk,t:180,foe:0,foes:ids.map((id,i)=>make(id,FOES[i])),combo:0,best:0,charge:0,shield:0,right:0,wrong:0,hints,gadgets:2,double:false,guard:false,freeze:0,gauge:0,clock:0,over:''};
 if(mode==='star')Object.assign(b,{foes:[make(ids[2],[1,0])],me:1,you:0,hold:0,owner:''});
 if(mode==='duel')Object.assign(b,{foes:[make(ids[2],[92,17])],wins:0,losses:0});
 if(mode==='last')Object.assign(b,{left:10,foes:Array.from({length:9},(_,i)=>make(ids[i%3],[36+i*6,23+i*3]))});
 return b;
}
export const foeOf=b=>b.foes[b.foe];
function heal(b,part){
 if(b.mode==='star'){b.me+=part*5;return [{type:'gain',n:Math.round(part*5)}];}
 const n=Math.min(b.max-b.hp,Math.round(b.max*part));b.hp+=n;return [{type:'heal',n}];
}
function round(b,won){
 won?b.wins++:b.losses++;b.gauge=0;b.freeze=0;const f=foeOf(b);
 if(b.wins===2)b.over='win';else if(b.losses===2)b.over='lose';else{b.hp=b.max;f.hp=f.max;}
 return {type:'round',won};
}
function strike(b,n){
 n=Math.round(n*(b.hero==='Luke'&&b.mode!=='star'&&b.hp<b.max/2?1.3:1));
 if(b.mode==='star'){const was=Math.floor(b.me);b.me+=n/PASSIVE_STAR;return [{type:'gain',n:Math.floor(b.me)-was}];}
 const f=foeOf(b);f.hp=Math.max(0,f.hp-n);const ev=[{type:'hit',n}];
 if(f.hp)return ev;
 if(b.mode==='duel'){ev.push(round(b,true));return ev;}
 ev.push({type:'down',id:f.id});b.gauge=0;
 if(b.mode==='last'){b.left--;b.atk=Math.round(b.atk*1.06);b.hp=Math.min(b.max,b.hp+Math.round(b.max*.05));}
 if(b.foe===b.foes.length-1)b.over='win';else b.foe++;
 return ev;
}
function foeHits(b){
 b.gauge=0;
 if(b.guard){b.guard=false;return [{type:'block'}];}
 if(b.shield){b.shield--;return [{type:'block'}];}
 if(b.mode==='star'){const n=Math.min(Math.floor(b.me),b.hero==='Percy'?1:2);b.me-=n;b.you+=1;return [{type:'drop',n}];}
 const n=Math.round(foeOf(b).atk*(b.hero==='Percy'?.75:1));b.hp=Math.max(0,b.hp-n);const ev=[{type:'hurt',n}];
 if(!b.hp){if(b.mode==='duel')ev.push(round(b,false));else b.over='lose';}
 return ev;
}
// q: {kind, back}. back marks a word that was missed earlier in this match.
export function answer(b,q,ok){
 if(b.over)return [];
 if(!ok){b.wrong++;b.combo=0;return foeHits(b);}
 b.right++;b.combo++;b.best=Math.max(b.best,b.combo);b.charge=Math.min(chargeOf(b),b.charge+1);if(b.mode!=='duel')b.gauge=0;
 let n=b.atk*POWER[q.kind]*(1+Math.min(5,b.combo-1)*(b.hero==='Chloe'?.2:.1));
 if(q.back)n*=b.hero==='Ron'?2:1.5;if(b.double){n*=2;b.double=false;}
 if(b.hero==='Annabeth'&&(q.kind==='fill'||q.kind==='spell'))n*=1.2;
 const ev=strike(b,n);if(b.hero==='Harry'&&!b.over)ev.push(...heal(b,.05));
 return ev;
}
export function useSuper(b){
 if(b.over||b.charge<chargeOf(b))return [];
 b.charge=0;const ev=[{type:'super'}],hit=k=>{if(!b.over)ev.push(...strike(b,b.atk*k));};
 ({Chloe(){hit(2.5);},Percy(){b.shield=2;hit(1.3);},Luke(){b.gauge=0;hit(2);},Hermione(){hit(1.5);b.freeze=15;},Harry(){ev.push(...heal(b,.4));hit(1.5);},Draco(){hit(1.3);hit(1.3);},Annabeth(){b.hints++;hit(2);},Ron(){ev.push(...heal(b,.15));hit(2);}})[b.hero]();
 return ev;
}
// skip and hint change the question, so the page does those.
export function useGadget(b){
 if(b.over||!b.gadgets)return null;
 const type={Chloe:'double',Percy:'heal',Luke:'skip',Hermione:'freeze',Harry:'hint',Draco:'charge',Annabeth:'hint',Ron:'guard'}[b.hero];
 if(type==='heal'&&b.mode!=='star'&&b.hp>=b.max||type==='double'&&b.double||type==='guard'&&b.guard||type==='charge'&&b.charge>=chargeOf(b))return null;
 b.gadgets--;
 if(type==='double')b.double=true;if(type==='freeze')b.freeze=12;if(type==='guard')b.guard=true;if(type==='charge')b.charge=Math.min(chargeOf(b),b.charge+2);if(type==='skip')b.gauge=0;
 return {type,events:type==='heal'?heal(b,.25):[]};
}
// Not called while an answer is being explained, so reading never costs time.
export function tick(b,dt,limit){
 if(b.over)return [];
 b.t=Math.max(0,b.t-dt);b.clock+=dt;const ev=[];
 if(b.mode==='star'){
  if(!b.freeze)b.you+=dt/[17,11,7][b.level];
  const me=Math.floor(b.me),you=Math.floor(b.you),owner=me>=10&&me>you?'me':you>=10&&you>me?'you':'';
  if(owner!==b.owner){b.owner=owner;b.hold=0;}
  if(owner){b.hold+=dt;if(b.hold>=15){b.over=owner==='me'?'win':'lose';return ev;}}
 }
 if(!b.t){b.over=b.mode==='star'&&b.me>=b.you+1?'win':'time';return ev;}
 if(b.freeze){b.freeze=Math.max(0,b.freeze-dt);return ev;}
 const speed=(b.hero==='Hermione'?.8:1)*(b.mode==='last'?1+b.clock/80:1);
 b.gauge+=dt*speed/(b.mode==='duel'?[12,9.5,7][b.level]:limit);if(b.gauge>=1)ev.push(...foeHits(b));
 return ev;
}
export const score=b=>Math.max(0,b.right*100+b.best*30-b.wrong*30+(b.over==='win'?200+Math.round(b.t):0));
export const reward=b=>({xp:b.right*4+(b.over==='win'?LEVELS[b.level].win:0),gold:b.right*3+(b.over==='win'?LEVELS[b.level].win:0)});

/* The words of a match: due ones first, then others already on the calendar, then (only when there are too few) lesson words as a warm-up. */
export function newDeck(vocab,started,now=Date.now(),shuffle=a=>a){
 const ok=vocab.filter(w=>w.word&&w.zh),on=ok.filter(w=>started(w.state)),due=on.filter(w=>w.state.dueAt<=now).sort((a,b)=>a.state.dueAt-b.state.dueAt),rest=shuffle(on.filter(w=>w.state.dueAt>now));
 const warm=on.length<12?shuffle(ok.filter(w=>!started(w.state))).sort((a,b)=>Number(!!b.state?.seen)-Number(!!a.state?.seen)).slice(0,20):[];
 return {keys:[...due.map(w=>w.key),...rest.map(w=>w.key),...warm.map(w=>w.key)],due:due.length,on:on.length,at:0,missed:[]};
}
export function nextWord(d){
 const i=d.missed.findIndex(m=>m.at<=d.at);d.at++;
 if(i>=0)return {key:d.missed.splice(i,1)[0].key,back:true};
 if(!d.keys.length)return d.missed.length?{key:d.missed.shift().key,back:true}:null;
 const key=d.keys.shift();d.keys.push(key);return {key,back:false};
}
export const missWord=(d,key)=>{if(!d.missed.some(m=>m.key===key))d.missed.push({key,at:d.at+2});};
