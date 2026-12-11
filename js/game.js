const GAME_KEY = 'ecu_game_v1';

export const MONSTERS = [
  {
    id: 'slime',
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
    name: '句法主權巨龍',
    enName: 'Sovereign Syntax Dragon',
    level: 3,
    emoji: '🐉',
    maxHp: 450,
    questions: 12,
    xpReward: 220,
    goldReward: 160,
    taunt: '「唯有真正駕馭語境與詞彙的人，才能通過書庫聖殿！」'
  }
];

export const DUNGEONS = [
  { id: 'vocab', label: '🗡️ 詞彙討伐戰', desc: '從 709+ 累計詞庫（含小說單字）動態生成英英／繁中四選一題！' },
  { id: 'grammar', label: '📜 文法與片語破陣', desc: '直接使用全站文法與片語題庫實戰對決！' },
  { id: 'mixed', label: '🎬 劇集外刊全能副本', desc: '隨機混合 21 篇教材的五大題型，全方位檢驗！' },
  { id: 'novel', label: '📚 小說單字專屬副本', desc: '優先使用你在小說閱讀器收集的「小說單字」出題！' }
];

function defaultGameProfile() {
  return {
    xp: 0,
    gold: 0,
    defeatedCount: 0,
    bestCombo: 0,
    recentBattles: []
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
    localStorage.setItem(GAME_KEY, JSON.stringify(profile));
  } catch {
    // ignore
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

  const picked = shuffle(usable).slice(0, count);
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

export function createBattleSession(store, dungeonId, monsterId) {
  const monster = MONSTERS.find(m => m.id === monsterId) || MONSTERS[0];
  const lessons = store.getCurriculum().lessons;
  const masterVocab = store.getMasterVocabulary();

  let questions = [];
  let notice = '';

  if (dungeonId === 'vocab') {
    questions = buildVocabBattleQuestions(masterVocab, masterVocab, monster.questions);
  } else if (dungeonId === 'novel') {
    const novelOnly = masterVocab.filter(v => v.isNovel);
    if (novelOnly.length >= monster.questions) {
      questions = buildVocabBattleQuestions(novelOnly, masterVocab, monster.questions);
    } else {
      const combined = [...novelOnly, ...shuffle(masterVocab.filter(v => !v.isNovel)).slice(0, monster.questions - novelOnly.length)];
      questions = buildVocabBattleQuestions(combined, masterVocab, monster.questions);
      notice = novelOnly.length === 0
        ? '你尚未收錄小說單字，本場自動以精選累計詞庫支援開戰！到「Novel 小說書庫」點字收錄後就會優先出現。'
        : `本場已放入全部 ${novelOnly.length} 個小說單字，並由累計詞庫補足其餘題數。`;
    }
  } else if (dungeonId === 'grammar') {
    const grammarPool = lessons.flatMap(l =>
      (l.quiz || [])
        .filter(q => q.type === '文法' || q.type === '片語')
        .map(q => ({ ...q, sourceLabel: l.episode || l.id }))
    );
    questions = shuffle(grammarPool).slice(0, monster.questions);
  } else {
    const allQuiz = lessons.flatMap(l =>
      (l.quiz || []).map(q => ({ ...q, sourceLabel: l.episode || l.id }))
    );
    questions = shuffle(allQuiz).slice(0, monster.questions);
  }

  if (!questions.length) {
    return { ok: false, error: '目前題庫不足，無法開啟此副本。' };
  }

  return {
    ok: true,
    session: {
      dungeonId,
      monster,
      notice,
      questions,
      index: 0,
      selected: null,
      graded: false,
      monsterHp: monster.maxHp,
      playerHp: 4,
      playerMaxHp: 4,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      lastEvent: monster.taunt,
      lastHitType: 'idle',
      finished: false,
      won: false,
      wrongWords: []
    }
  };
}

export function resolveBattleTurn(session, store) {
  if (!session || session.graded || session.selected === null) return session;
  const q = session.questions[session.index];
  const isCorrect = session.selected === q.answer;
  session.graded = true;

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
    session.playerHp = Math.max(0, session.playerHp - 1);
    session.lastHitType = 'hurt';
    session.lastEvent = `💥 回答失誤！${session.monster.name} 反擊造成 1 點生命傷害！`;
    if (q.word) {
      session.wrongWords.push(q.word);
      store.rateWord(q.word, 0); // Mark weak so it flows straight into Review queue!
    }
  }

  return session;
}

export function advanceBattleTurn(session) {
  if (!session) return session;
  if (session.monsterHp <= 0) {
    session.finished = true;
    session.won = true;
  } else if (session.playerHp <= 0) {
    session.finished = true;
    session.won = false;
  } else if (session.index + 1 >= session.questions.length) {
    session.finished = true;
    session.won = session.correctCount >= Math.ceil(session.questions.length * 0.6);
  } else {
    session.index++;
    session.selected = null;
    session.graded = false;
    session.lastHitType = 'idle';
  }

  if (session.finished) {
    const profile = loadGameProfile();
    const earnedXp = session.won
      ? session.monster.xpReward + session.maxCombo * 10
      : Math.max(15, session.correctCount * 10);
    const earnedGold = session.won ? session.monster.goldReward : Math.max(10, session.correctCount * 5);
    profile.xp += earnedXp;
    profile.gold += earnedGold;
    if (session.won) profile.defeatedCount += 1;
    profile.bestCombo = Math.max(profile.bestCombo, session.maxCombo);
    profile.recentBattles.unshift({
      monster: session.monster.name,
      dungeon: session.dungeonId,
      won: session.won,
      score: `${session.correctCount}/${session.questions.length}`,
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
