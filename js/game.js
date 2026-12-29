import { CLASSES, academyStatus } from './academy.js?v=20261229-words1';
import { practiceHistory, savePractice } from './skill-lab.js?v=20261215-audio1';
const GAME_KEY = 'ecu_game_v1';

export const MONSTERS = [
  {
    id: 'slime',
    region:'hogwarts',
    name: '模糊史萊姆',
    enName: 'Ambiguity Slime',
    level: 1,
    emoji: '🟢',
    maxHp: 150,
    questions: 5,
    xpReward: 60,
    goldReward: 40,
    taunt: '「你確定真的記得這個字的意思，不是靠猜的嗎？」'
  },
  {
    id: 'gargoyle',
    region:'camp',
    name: '條款石像鬼',
    enName: 'Clause Gargoyle',
    level: 2,
    emoji: '🗿',
    maxHp: 280,
    questions: 8,
    xpReward: 120,
    goldReward: 85,
    taunt: '「分詞構句與間接問句的陷阱，看你怎麼破！」'
  },
  {
    id: 'dragon',
    region:'frontier',
    name: '句法主權巨龍',
    enName: 'Sovereign Syntax Dragon',
    level: 3,
    emoji: '🐉',
    maxHp: 450,
    questions: 12,
    xpReward: 220,
    goldReward: 160,
    taunt: '「唯有真正駕馭語境與詞彙的人，才能通過書庫聖殿！」'
  },
  {id:'wisp',name:'遺忘幽火',enName:'Memory Wisp',level:1,emoji:'✧',maxHp:120,questions:5,xpReward:55,goldReward:35,taunt:'「昨天學會的字，今天還記得嗎？」',region:'hogwarts',detail:'第一次錯答時回復 15% HP。',place:'禁林邊界',mechanic:'regen'},
  {id:'raven',name:'詭語渡鴉',enName:'Riddle Raven',level:1,emoji:'◆',maxHp:180,questions:6,xpReward:75,goldReward:50,taunt:'「一個小小的字，就能改變整句話。」',region:'hogwarts',detail:'每第三回合錯答時反擊 2 HP。',place:'圖書館屋頂',mechanic:'ambush'},
  {id:'mimic',name:'幻形寶箱',enName:'Lexical Mimic',level:2,emoji:'▣',maxHp:260,questions:8,xpReward:115,goldReward:80,taunt:'「這個字的另一個意思，你知道嗎？」',region:'hogwarts',detail:'首次錯答時回復 15% HP。',place:'地下金庫',mechanic:'regen'},
  {id:'wolf',name:'月影魔狼',enName:'Moonshadow Wolf',level:2,emoji:'◈',maxHp:300,questions:8,xpReward:135,goldReward:90,taunt:'「別被句子表面騙了。」',region:'camp',detail:'每第三回合錯答時反擊 2 HP。',place:'混血營森林',mechanic:'ambush'},
  {id:'siren',name:'迷音塞壬',enName:'Siren of Ambiguity',level:2,emoji:'♫',maxHp:320,questions:9,xpReward:145,goldReward:100,taunt:'「聽起來合理，不代表它是真的。」',region:'camp',detail:'第一次錯答時回復 15% HP。',place:'海岸洞穴',mechanic:'regen'},
  {id:'minotaur',name:'迷宮牛頭怪',enName:'Minotaur of Inference',level:3,emoji:'♜',maxHp:420,questions:11,xpReward:200,goldReward:145,taunt:'「用證據選擇道路。」',region:'frontier',detail:'血量降至一半後，錯答反擊 2 HP。',place:'地下迷宮',mechanic:'rage'},
  {id:'chimera',name:'三首奇美拉',enName:'Chimera of Context',level:3,emoji:'✷',maxHp:490,questions:12,xpReward:240,goldReward:175,taunt:'「詞彙、文法、語境——三者缺一不可。」',region:'frontier',detail:'血量降至一半後，錯答反擊 2 HP。',place:'星穹山脈',mechanic:'rage'},
  {id:'phoenix',name:'重生火鳳凰',enName:'Phoenix of Recall',level:3,emoji:'✦',maxHp:460,questions:12,xpReward:230,goldReward:165,taunt:'「忘掉的知識，還可以重新找回來。」',region:'frontier',detail:'首次錯答時回復 15% HP。',place:'熔岩神殿',mechanic:'regen'}
];

// Original fantasy study routes inspired by magical-school and Greek mythology adventures.
export const WORLDS = [
  {id:'academy',title:'ARCANE ACADEMY · 魔法學院',desc:'破解咒語、修復古籍、通過魔法考驗。',quests:[
    {id:'weak',name:'禁書區的遺忘咒',desc:'優先挑戰待複習與不熟的單字',monster:'slime',icon:'📚'},
    {id:'grammar',name:'魔咒教室',desc:'文法、片語與句型施法考驗',monster:'gargoyle',icon:'🪄'},
    {id:'ielts',name:'預言之塔',desc:'IELTS 標籤教材的閱讀與同義改寫',monster:'dragon',icon:'🔮'},
    {id:'novel',name:'會說話的藏書閣',desc:'從已收錄的小說單字出題，不讀後續劇情',monster:'slime',icon:'📖'}]},
  {id:'olympus',title:'OLYMPIAN CAMP · 半神營地',desc:'接受神諭，穿越迷宮並完成英雄試煉。',quests:[
    {id:'toeic',name:'赫耳墨斯的信使試煉',desc:'TOEIC 標籤教材的文法、片語與閱讀',monster:'gargoyle',icon:'⚡'},
    {id:'toefl',name:'雅典娜的智慧迷宮',desc:'TOEFL 標籤學術教材的閱讀與推論',monster:'dragon',icon:'🏛️'},
    {id:'everyday',name:'凡人世界的偽裝任務',desc:'日常情境、生活英文與英式對話',monster:'slime',icon:'🧭'},
    {id:'mixed',name:'奧林匹斯山最終試煉',desc:'五大題型與跨領域綜合挑戰',monster:'dragon',icon:'🐉'}]}
];
export const DUNGEONS = [
  { id:'vocab',label:'詞彙自由練習',desc:'從累計詞庫中抽取單字。' },
  ...WORLDS.flatMap(w=>w.quests.map(q=>({id:q.id,label:q.name,desc:q.desc})))
];

export const HERO_PATHS={academy:['星辰院 · Astronomy','古籍院 · Archives','魔藥院 · Alchemy'],olympus:['雅典娜 · Athena','赫耳墨斯 · Hermes','波塞冬 · Poseidon']};
export const HERO_PETS=['雪鴞 · Snowy owl','渡鴉 · Raven','翼馬 · Pegasus','狐狸 · Fox'];
export const CAMPAIGN=[
{id:'arrival',title:'I · 禁書區來信',quest:'weak',monster:'slime',npc:'Archivist: A missing page has scattered its words across the academy. Recover them before the bell.',zh:'圖書館的失落書頁需要你找回詞彙。'},
{id:'gate',title:'II · 守衛的誓約',quest:'grammar',monster:'gargoyle',npc:'Guardian: The gate responds only to a correctly formed sentence. Choose your words with care.',zh:'石門守衛要求以正確句型通過。'},
{id:'message',title:'III · 神諭信使',quest:'toeic',monster:'gargoyle',npc:'Hermes: A message was delivered to the wrong chamber. Read the details before you act.',zh:'神諭被送錯地方，必須仔細閱讀資訊。'},
{id:'tower',title:'IV · 星穹龍塔',quest:'mixed',monster:'dragon',npc:'Oracle: Two worlds are waiting. Bring together all you have learned.',zh:'雙世界的最終綜合試煉。'}
];
export function updateHero({name,world,path,pet}){
 const clean=String(name||'').trim().slice(0,30);
 if(!clean||!HERO_PATHS[world]?.includes(path)||!HERO_PETS.includes(pet))return {ok:false,error:'請填寫角色名稱並選擇陣營、學院／神祇與夥伴。'};
 const p=loadGameProfile();p.hero={name:clean,world,path,pet};return saveGameProfile(p)?{ok:true}:{ok:false,error:'角色儲存失敗'};
}
export function campaignProgress(profile){const clears=profile.campaignCleared||{};let unlocked=true;return CAMPAIGN.map(c=>{const done=Boolean(clears[c.id]),available=unlocked;unlocked=unlocked&&done;return {...c,done,available};});}
export const RELICS=[
{id:'ward',name:'Aegis of Athena',zh:'雅典娜的守護盾',symbol:'⛨',cost:70,desc:'每場戰鬥增加 1 點初始生命值。'},
{id:'oracle',name:'Oracle Lantern',zh:'神諭提燈',symbol:'✧',cost:100,desc:'每場戰鬥第一次神諭提示免費。'},
{id:'laurel',name:'Golden Laurel',zh:'金色桂冠',symbol:'♛',cost:45,desc:'角色收藏外觀，不改變答題或獎勵。'}
];
export function relicAction(id){const item=RELICS.find(r=>r.id===id);if(!item)return {ok:false,error:'未知收藏'};const p=loadGameProfile();const owned=Array.isArray(p.relics)?p.relics:[];if(!owned.includes(id)){if(p.gold<item.cost)return {ok:false,error:'金幣不足'};p.gold-=item.cost;p.relics=[...owned,id];}p.equippedRelic=p.equippedRelic===id?'':id;return saveGameProfile(p)?{ok:true}:{ok:false,error:'本機存檔失敗'};}
function defaultGameProfile() {
  return {
    xp: 0,
    gold: 0,
    defeatedCount: 0,
    bestCombo: 0,
    recentBattles: [],
    clearedQuests: {}, relics: [], equippedRelic: '', hero:null, campaignCleared:{}
  };
}

export function loadGameProfile() {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return defaultGameProfile();
    return { ...defaultGameProfile(), ...JSON.parse(raw) };
  } catch {
    return defaultGameProfile();
  }
}

export function saveGameProfile(profile) {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(profile));return true;
  } catch {
    return false;
  }
}

export function getLevelInfo(xp) {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1;
  const curLevelXp = Math.pow(level - 1, 2) * 50;
  const nextLevelXp = Math.pow(level, 2) * 50;
  const pct = Math.min(100, Math.round(((xp - curLevelXp) / Math.max(1, nextLevelXp - curLevelXp)) * 100));
  return { level, curLevelXp, nextLevelXp, pct };
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildVocabBattleQuestions(pool, allVocab, count) {
  const usable = pool.filter(v => v.word && (v.zh || v.en));
  const distractorsPool = allVocab.filter(v => v.word && (v.zh || v.en));
  if (usable.length < 4 && distractorsPool.length < 4) return [];

  const picked = usable.slice(0, count);
  return picked.map((target, idx) => {
    const others = shuffle(distractorsPool.filter(v => v.key !== target.key)).slice(0, 3);
    const askMeaning = idx % 2 === 0;
    if (askMeaning) {
      const options = shuffle([target, ...others]);
      const answer = options.findIndex(o => o.key === target.key);
      return {
        id: `gv_${target.key}_${idx}`,
        type: target.isNovel ? '小說單字' : '詞彙',
        word: target.word,
        q: `「${target.word}」(${target.pos || 'vocab'}) 最接近下列哪個解釋？`,
        options: options.map(o => o.zh ? `${o.zh}${o.en ? ` (${o.en})` : ''}` : o.en),
        answer,
        explain: `${target.word}：${target.en || ''} ${target.zh ? `｜${target.zh}` : ''}${target.example ? `\n例句：${target.example}` : ''}`
      };
    } else {
      const options = shuffle([target, ...others]);
      const answer = options.findIndex(o => o.key === target.key);
      return {
        id: `gv_rev_${target.key}_${idx}`,
        type: target.isNovel ? '小說單字' : '詞彙',
        word: target.word,
        q: `哪一個英文單字的意思是：「${target.en || target.zh}」？`,
        options: options.map(o => o.word),
        answer,
        explain: `正解為 ${target.word}（${target.zh || target.en}）。${target.coll ? `常見搭配：${target.coll}` : ''}`
      };
    }
  });
}

export function createBattleSession(store, dungeonId, monsterId, bookTitle = '') {
  const monster = MONSTERS.find(m => m.id === monsterId) || MONSTERS[0];
  const profile=loadGameProfile();const relic=(profile.relics||[]).includes(profile.equippedRelic)?profile.equippedRelic:'';
  const lessons = store.getCurriculum().lessons;
  const masterVocab = store.getMasterVocabulary();

  let questions = [];
  let notice = '';

  const weakFirst = pool => shuffle(pool).sort((a,b) => {
    const score = v => v.state?.seen && v.state?.dueAt > 0 && v.state.dueAt <= Date.now() ? 3 : v.state?.seen && v.state.level <= 1 ? 2 : !v.state?.seen ? 1 : 0;
    return score(b)-score(a);
  });
  if (dungeonId === 'vocab' || dungeonId === 'weak') {
    questions = buildVocabBattleQuestions(dungeonId === 'weak' ? weakFirst(masterVocab) : shuffle(masterVocab), masterVocab, monster.questions);
  } else if (dungeonId === 'novel') {
    const novelOnly = masterVocab.filter(v => v.isNovel && (!bookTitle || v.sources?.some(s=>s.kind==='novel'&&s.title===bookTitle)));
    questions = buildVocabBattleQuestions(weakFirst(novelOnly).map(v=>({...v,example:''})), masterVocab, monster.questions);
    notice = bookTitle ? '本場只考這本書已收錄的單字。' : '本場只考已收錄的小說單字。';
    if (!questions.length) return {ok:false,error:'這本書尚未收錄可出題的單字；先在閱讀器點字儲存，再回來挑戰。'};
  } else {
    const tracks = {toeic:'TOEIC',ielts:'IELTS',toefl:'TOEFL',everyday:'EVERYDAY'};
    const track = tracks[dungeonId];
    const pool = lessons.filter(l=>!track||l.tracks?.includes(track)).flatMap(l=>(l.quiz||[])
      .filter(q=>dungeonId==='grammar'?['文法','片語'].includes(q.type):dungeonId==='toeic'?['文法','片語','閱讀'].includes(q.type):['ielts','toefl'].includes(dungeonId)?['閱讀','同義改寫'].includes(q.type):true)
      .map(q=>({...q,lessonId:l.id,sourceLabel:l.episode||l.id,passage:q.type==='閱讀'?l.article:''})));
    const recent = new Map((store.getProgress?.().attempts||[]).map(a=>[a.lessonId+'::'+a.questionId,a.correct]));
    if(dungeonId==='grammar'){const history=Object.values(practiceHistory()).filter(r=>['academy','grammar-study','grammar-diagnostic','academy-rpg','forge','detective','evolution'].includes(r.mode));const latest=new Map(history.sort((a,b)=>String(a.at).localeCompare(String(b.at))).map(r=>[r.skill,r.correct]));const candidates=academyStatus().filter(c=>c.done).flatMap(c=>c.qs.map((q,i)=>({id:'academy-rpg:'+c.id+':'+i,type:'文法',q:q.stem,options:q.options,answer:q.answer,explain:q.why,sourceLabel:'ASTERWICK · '+c.topic,academySkill:c.id,priority:latest.get(c.id)===false?2:1})));pool.push(...candidates);if(candidates.length)notice='已通關的學院文法題加入副本；最近答錯的主題優先。';}
    questions = shuffle(pool).sort((a,b)=>(b.priority||0)-(a.priority||0)||Number(recent.get(b.lessonId+'::'+b.id)===false)-Number(recent.get(a.lessonId+'::'+a.id)===false)).slice(0,monster.questions);
    if (track) notice = track+' 標籤教材練習（非官方模擬試題）；優先出最近答錯的題目。';
  }

  if (!questions.length) {
    return { ok: false, error: '目前題庫不足，無法開啟此副本。' };
  }

  return {
    ok: true,
    session: {
      dungeonId,
      uid:'battle-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
      bookTitle,
      monster,
      notice,
      questions,
      index: 0,
      selected: null,
      graded: false,
      monsterHp: monster.maxHp,
      playerHp: relic==='ward'?5:4,
      playerMaxHp: relic==='ward'?5:4,
      equippedRelic:relic, freeHint:relic==='oracle',
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      answeredCount: 0,
      hintsUsed: 0,
      eliminated: [],
      lastEvent: monster.taunt,
      lastHitType: 'idle',
      finished: false,
      won: false,
      wrongWords: [], regenerated:false, phase:1
    }
  };
}

export function resolveBattleTurn(session, store) {
  if (!session || session.graded || session.selected === null) return session;
  const q = session.questions[session.index];
  const isCorrect = session.selected === q.answer;
  session.graded = true;
  session.answeredCount++;
  if(q.academySkill)savePractice({id:session.uid+'-'+session.index,questionId:q.id,mode:'academy-rpg',skill:q.academySkill,correct:isCorrect,hint:session.eliminated.length>0,plays:0,at:new Date().toISOString()});
  if(q.lessonId) store.recordQuizAttempt({lessonId:q.lessonId,questionId:q.id,type:q.type,word:q.word,selected:session.selected,correct:isCorrect,source:'game-arena'});

  if(q.word&&(!isCorrect||!q.lessonId))store.gradeWord(q.word,isCorrect,{hinted:session.eliminated.length>0});
  if (isCorrect) {
    session.correctCount++;
    session.combo++;
    session.maxCombo = Math.max(session.maxCombo, session.combo);
    const baseDamage = Math.ceil(session.monster.maxHp / session.questions.length);
    const isCrit = session.combo >= 3;
    const damage = isCrit ? Math.round(baseDamage * 1.45) : baseDamage;
    session.monsterHp = Math.max(0, session.monsterHp - damage);
    session.lastHitType = isCrit ? 'crit' : 'hit';
    session.lastEvent = isCrit
      ? `⚡ ${session.combo} 連擊暴擊！對 ${session.monster.name} 造成 ${damage} 點傷害！`
      : `🗡️ 命中！對 ${session.monster.name} 造成 ${damage} 點傷害！`;
  } else {
    session.combo = 0;
    const m=session.monster,damage=m.mechanic==='rage'&&session.monsterHp<=m.maxHp/2||m.mechanic==='ambush'&&(session.index+1)%3===0?2:1;
    session.playerHp = Math.max(0, session.playerHp - damage);
    session.lastHitType = 'hurt';
    session.lastEvent = `💥 回答失誤！${session.monster.name} 反擊造成 ${damage} 點生命傷害！`;
    if(m.mechanic==='regen'&&!session.regenerated){const heal=Math.min(m.maxHp-session.monsterHp,Math.ceil(m.maxHp*.15));session.monsterHp+=heal;session.regenerated=true;if(heal)session.lastEvent+=` 回復 ${heal} HP！`;}
    if (q.word) {
      session.wrongWords.push(q.word);
    }
  }

  if(session.monster.mechanic==='rage'&&session.monsterHp>0&&session.monsterHp<=session.monster.maxHp/2&&session.phase!==2){session.phase=2;session.lastEvent+=' · 進入狂暴階段！';}
  return session;
}

export function advanceBattleTurn(session) {
  if (!session || session.finished || !session.graded) return session;
  if (session.monsterHp <= 0) {
    session.finished = true;
    session.won = true;
  } else if (session.playerHp <= 0) {
    session.finished = true;
    session.won = false;
  } else if (session.index + 1 >= session.questions.length) {
    session.finished = true;
    session.won = false; // Victory requires reducing the monster HP to zero.
  } else {
    session.index++;
    session.selected = null;
    session.graded = false;
    session.lastHitType = 'idle';
    session.eliminated = [];
  }

  if (session.finished) {
    const profile = loadGameProfile();
    const earnedXp = session.won
      ? session.monster.xpReward + session.maxCombo * 10
      : Math.max(15, session.correctCount * 10);
    const earnedGold = session.won ? session.monster.goldReward : Math.max(10, session.correctCount * 5);
    profile.xp += earnedXp;
    profile.gold += earnedGold;
    if (session.won) {
      profile.defeatedCount += 1;
      const chapter=campaignProgress(profile).find(c=>c.id===session.campaignId&&c.available&&c.quest===session.dungeonId&&c.monster===session.monster.id);if(chapter)profile.campaignCleared={...(profile.campaignCleared||{}),[chapter.id]:true};
      profile.clearedQuests = {...(profile.clearedQuests||{}),[session.dungeonId]:(profile.clearedQuests?.[session.dungeonId]||0)+1};
    }
    profile.bestCombo = Math.max(profile.bestCombo, session.maxCombo);
    profile.recentBattles.unshift({
      monster: session.monster.name,
      dungeon: session.dungeonId,
      won: session.won,
      score: `${session.correctCount}/${session.answeredCount}`,
      xp: earnedXp,
      date: new Date().toISOString().slice(0, 10)
    });
    profile.recentBattles = profile.recentBattles.slice(0, 10);
    saveGameProfile(profile);
    session.earnedXp = earnedXp;
    session.earnedGold = earnedGold;
  }

  return session;
}

export function useBattleHint(session) {
  if (!session || session.finished || session.graded || session.eliminated.length) return {ok:false,error:'本回合已使用提示或已作答。'};
  const profile=loadGameProfile();
  const free=Boolean(session.freeHint);
  if(!free&&profile.gold<15)return {ok:false,error:'需要 15 金幣。'};
  const q=session.questions[session.index];
  const wrong=q.options.map((_,i)=>i).filter(i=>i!==q.answer);
  if(wrong.length<2)return {ok:false,error:'此題無法使用提示。'};
  session.eliminated=shuffle(wrong).slice(0,2);
  if(session.eliminated.includes(session.selected))session.selected=null;
  session.hintsUsed++;
  if(free)session.freeHint=false;else{profile.gold-=15;if(!saveGameProfile(profile)){session.eliminated=[];session.hintsUsed--;return {ok:false,error:'金幣存檔失敗'};}}
  return {ok:true};
}
