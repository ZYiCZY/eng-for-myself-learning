export const SCHEMA_VERSION = '2.0';

export const QUIZ_TYPES = ['詞彙', '文法', '片語', '閱讀', '同義改寫'];

export function normalizeWordKey(word) {
  return String(word || '').trim().toLowerCase();
}

export function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

export function normalizePhrase(p) {
  if (Array.isArray(p)) {
    const phrase = String(p[0] || '').trim();
    return {
      id: 'ph:' + slugify(phrase),
      phrase,
      zh: String(p[1] || '').trim(),
      example: String(p[2] || '').trim(),
      note: p[3] ? String(p[3]).trim() : ''
    };
  }
  if (p && typeof p === 'object') {
    const phrase = String(p.phrase || p.en || '').trim();
    return {
      id: String(p.id || ('ph:' + slugify(phrase))).trim(),
      phrase,
      zh: String(p.zh || '').trim(),
      example: String(p.example || '').trim(),
      note: String(p.note || '').trim()
    };
  }
  return null;
}

export function normalizeGrammar(g) {
  if (!g || typeof g !== 'object') return null;
  const title = String(g.title || '').trim();
  return {
    id: String(g.id || ('gr:' + slugify(title))).trim(),
    title,
    rule: String(g.rule || '').trim(),
    example: String(g.example || '').trim(),
    note: String(g.note || '').trim()
  };
}

export function normalizeWord(w) {
  if (!w || typeof w !== 'object') return null;
  const word = String(w.word || '').trim();
  const forms = Array.isArray(w.forms)
    ? [...new Set(w.forms.map(f => String(f || '').trim()).filter(Boolean))]
    : [];
  return {
    id: String(w.id || ('w:' + normalizeWordKey(word))).trim(),
    word,
    key: normalizeWordKey(word),
    pos: String(w.pos || '').trim(),
    en: String(w.en || '').trim(),
    zh: String(w.zh || '').trim(),
    coll: String(w.coll || '').trim(),
    example: String(w.example || '').trim(),
    ipa: String(w.ipa || w.phonetic || '').trim(),
    forms
  };
}

export function normalizeQuizItem(q) {
  if (!q || typeof q !== 'object') return null;
  const rawType = String(q.type || '詞彙').trim();
  const typeMap = {
    '單字': '詞彙',
    '詞彙': '詞彙',
    'vocab': '詞彙',
    'vocabulary': '詞彙',
    '文法': '文法',
    'grammar': '文法',
    '片語': '片語',
    'phrase': '片語',
    '閱讀': '閱讀',
    '閱讀理解': '閱讀',
    'reading': '閱讀',
    '同義改寫': '同義改寫',
    'paraphrase': '同義改寫'
  };
  const type = typeMap[rawType.toLowerCase()] || typeMap[rawType] || rawType;
  return {
    id: String(q.id || '').trim(),
    type,
    word: q.word ? String(q.word).trim() : '',
    q: String(q.q || '').trim(),
    options: Array.isArray(q.options) ? q.options.map(o => String(o ?? '').trim()) : [],
    answer: q.answer,
    explain: String(q.explain || '').trim()
  };
}

export function normalizeLesson(raw) {
  const kind = raw.kind === 'press' ? 'press' : 'cinema';
  const id = String(raw.id || '').trim();
  const tracks = Array.isArray(raw.tracks)
    ? [...new Set(raw.tracks.map(t => String(t).trim()).filter(Boolean))]
    : (kind === 'press' ? ['IELTS', 'TOEFL'] : ['TOEIC', 'IELTS']);

  return {
    schemaVersion: SCHEMA_VERSION,
    id,
    kind,
    series: String(raw.series || (kind === 'press' ? (raw.sourceName || 'PRESS') : '')).trim(),
    episode: String(raw.episode || (kind === 'press' ? (raw.publishedAt || 'PRESS') : '')).trim(),
    title: String(raw.title || '').trim(),
    sourceName: String(raw.sourceName || '').trim(),
    sourceUrl: String(raw.sourceUrl || '').trim(),
    publishedAt: String(raw.publishedAt || '').trim(),
    tracks,
    topics: Array.isArray(raw.topics) ? [...new Set(raw.topics.map(t => String(t).trim()).filter(Boolean))] : [],
    article: typeof raw.article === 'string' ? raw.article : '',
    translations: Array.isArray(raw.translations) ? raw.translations.map(x=>String(x??'')) : [],
    summary: Array.isArray(raw.summary) ? raw.summary.map(s => String(s ?? '').trim()).filter(Boolean) : [],
    words: Array.isArray(raw.words) ? raw.words.map(normalizeWord).filter(Boolean) : [],
    phrases: Array.isArray(raw.phrases) ? raw.phrases.map(normalizePhrase).filter(Boolean) : [],
    grammar: Array.isArray(raw.grammar) ? raw.grammar.map(normalizeGrammar).filter(Boolean) : [],
    quiz: Array.isArray(raw.quiz) ? raw.quiz.map(normalizeQuizItem).filter(Boolean) : []
  };
}

function isValidHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateWordList(words, prefix, errors) {
  const seen = new Set();
  words.forEach((w, idx) => {
    const label = `${prefix} words[${idx}]`;
    if (!w || typeof w !== 'object') {
      errors.push(`${label} 必須為物件`);
      return;
    }
    const nw = normalizeWord(w);
    if (!nw.word) errors.push(`${label} 缺少 word`);
    if (!nw.pos) errors.push(`${label} (${nw.word || idx}) 缺少 pos`);
    if (!nw.en) errors.push(`${label} (${nw.word || idx}) 缺少英英解釋 en`);
    if (!nw.zh) errors.push(`${label} (${nw.word || idx}) 缺少繁中解釋 zh`);
    if (!nw.example) errors.push(`${label} (${nw.word || idx}) 缺少例句 example`);
    if (nw.key) {
      if (seen.has(nw.key)) {
        errors.push(`${label} 單字 "${nw.word}" 在同一份匯入檔中重複`);
      }
      seen.add(nw.key);
    }
  });
}

function validatePhraseList(phrases, prefix, errors) {
  phrases.forEach((p, idx) => {
    const np = normalizePhrase(p);
    if (!np || !np.phrase || !np.zh) {
      errors.push(`${prefix} phrases[${idx}] 須包含片語與中文解釋（陣列 [片語, 中文, 例句] 或物件 {phrase, zh, example}）`);
    }
  });
}

function validateGrammarList(grammar, prefix, errors) {
  grammar.forEach((g, idx) => {
    const ng = normalizeGrammar(g);
    if (!ng || !ng.title || !ng.rule || !ng.example) {
      errors.push(`${prefix} grammar[${idx}] 須包含 title、rule、example`);
    }
  });
}

function validateQuizList(quiz, prefix, errors) {
  const seenIds = new Set();
  quiz.forEach((q, idx) => {
    const nq = normalizeQuizItem(q);
    const label = `${prefix} quiz[${idx}]`;
    if (!nq || !nq.id) errors.push(`${label} 缺少穩定題號 id`);
    if (nq && nq.id) {
      if (seenIds.has(nq.id)) errors.push(`${label} 題號 id "${nq.id}" 在同一份匯入檔中重複`);
      seenIds.add(nq.id);
    }
    if (!nq || !nq.q) errors.push(`${label} (${nq?.id || idx}) 缺少題幹 q`);
    if (!nq || !Array.isArray(nq.options) || nq.options.length !== 4 || nq.options.some(o => !o)) {
      errors.push(`${label} (${nq?.id || idx}) options 必須為 4 個非空字串`);
    }
    if (!nq || !Number.isInteger(nq.answer) || nq.answer < 0 || nq.answer > 3) {
      errors.push(`${label} (${nq?.id || idx}) answer 必須為 0–3 的整數索引`);
    }
    if (!nq || !nq.explain) errors.push(`${label} (${nq?.id || idx}) 缺少答後解析 explain`);
  });
}

/**
 * Validates and previews a curriculum JSON import (v1 legacy, v2 single, v2 patch, or v2 bundle).
 * Never mutates existingLessons.
 */
export function previewCurriculumImport(rawInput, existingLessons = []) {
  const errors = [];
  const warnings = [];

  let data;
  if (typeof rawInput === 'string') {
    try {
      data = JSON.parse(rawInput);
    } catch (e) {
      return {
        ok: false,
        format: 'invalid',
        errors: [`JSON 語法錯誤：${e.message}`],
        warnings: [],
        items: [],
        summary: null,
        applyPlan: []
      };
    }
  } else {
    data = rawInput;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      ok: false,
      format: 'invalid',
      errors: ['匯入內容必須是 JSON 物件（支援單一教材、增補 Patch 或含 lessons 陣列的教材包）。'],
      warnings: [],
      items: [],
      summary: null,
      applyPlan: []
    };
  }

  let format = 'v2-single';
  let rawItems = [];

  if (Array.isArray(data.lessons)) {
    format = data.schemaVersion === '2.0' ? 'v2-bundle' : 'v1-bundle';
    rawItems = data.lessons;
    if (rawItems.length === 0) {
      errors.push('lessons 陣列為空，沒有可匯入的教材。');
    }
  } else if (data.mode === 'merge' || (data.id && !data.article && (data.words || data.phrases || data.grammar || data.quiz))) {
    format = 'v2-patch';
    rawItems = [{ ...data, mode: 'merge' }];
  } else {
    format = data.schemaVersion === '2.0' ? 'v2-single' : 'v1-legacy';
    rawItems = [data];
  }

  const existingById = new Map(existingLessons.map(l => [l.id, l]));
  const globalWordOwners = new Map();
  for (const l of existingLessons) {
    for (const w of l.words || []) {
      const k = normalizeWordKey(w.word);
      if (!globalWordOwners.has(k)) globalWordOwners.set(k, new Set());
      globalWordOwners.get(k).add(l.id);
    }
  }

  const previewItems = [];
  const applyPlan = [];

  rawItems.forEach((raw, idx) => {
    const prefix = rawItems.length > 1 ? `lessons[${idx}]` : '教材';
    if (!raw || typeof raw !== 'object') {
      errors.push(`${prefix} 必須為物件`);
      return;
    }

    const id = String(raw.id || '').trim();
    if (!id) {
      errors.push(`${prefix} 缺少穩定識別碼 id（例如 "ep01" 或 "press-2026-01"）`);
      return;
    }

    const existing = existingById.get(id);
    const isPatch = raw.mode === 'merge' || (existing && !raw.article);

    if (!existing && isPatch && !raw.article) {
      errors.push(`${prefix} (${id}) 為局部增補格式（缺少 article），但目前教材庫中找不到 id="${id}" 的既有單元。`);
      return;
    }

    if (!existing) {
      // Full new lesson validation
      if (!raw.title || !String(raw.title).trim()) errors.push(`${prefix} (${id}) 缺少 title`);
      if (!raw.article || !String(raw.article).trim()) errors.push(`${prefix} (${id}) 缺少 article 內文`);
      if (raw.kind === 'press') {
        if (!raw.sourceUrl || !isValidHttpUrl(String(raw.sourceUrl))) {
          errors.push(`${prefix} (${id}) 外刊教材須提供有效的 sourceUrl（http:// 或 https://）`);
        }
        if (!raw.sourceName || !String(raw.sourceName).trim()) {
          warnings.push(`${prefix} (${id}) 建議填寫 sourceName（例如 The Economist、BBC）`);
        }
      } else {
        if (!raw.series || !String(raw.series).trim()) warnings.push(`${prefix} (${id}) 未填寫 series，將保留空白`);
        if (!raw.episode || !String(raw.episode).trim()) warnings.push(`${prefix} (${id}) 未填寫 episode（例如 EP.02）`);
      }
    } else if (raw.sourceUrl && !isValidHttpUrl(String(raw.sourceUrl))) {
      errors.push(`${prefix} (${id}) 的 sourceUrl 格式無效`);
    }

    if (raw.words !== undefined) {
      if (!Array.isArray(raw.words)) errors.push(`${prefix} (${id}) words 必須為陣列`);
      else validateWordList(raw.words, `${prefix} (${id})`, errors);
    }
    if (raw.phrases !== undefined) {
      if (!Array.isArray(raw.phrases)) errors.push(`${prefix} (${id}) phrases 必須為陣列`);
      else validatePhraseList(raw.phrases, `${prefix} (${id})`, errors);
    }
    if (raw.grammar !== undefined) {
      if (!Array.isArray(raw.grammar)) errors.push(`${prefix} (${id}) grammar 必須為陣列`);
      else validateGrammarList(raw.grammar, `${prefix} (${id})`, errors);
    }
    if (raw.quiz !== undefined) {
      if (!Array.isArray(raw.quiz)) errors.push(`${prefix} (${id}) quiz 必須為陣列`);
      else validateQuizList(raw.quiz, `${prefix} (${id})`, errors);
    }

    const incomingWords = Array.isArray(raw.words) ? raw.words.map(normalizeWord).filter(Boolean) : [];
    const incomingPhrases = Array.isArray(raw.phrases) ? raw.phrases.map(normalizePhrase).filter(Boolean) : [];
    const incomingGrammar = Array.isArray(raw.grammar) ? raw.grammar.map(normalizeGrammar).filter(Boolean) : [];
    const incomingQuiz = Array.isArray(raw.quiz) ? raw.quiz.map(normalizeQuizItem).filter(Boolean) : [];

    const existingWordKeys = new Set((existing?.words || []).map(w => normalizeWordKey(w.word)));
    const existingPhraseIds = new Set((existing?.phrases || []).map(p => p.id));
    const existingGrammarIds = new Set((existing?.grammar || []).map(g => g.id));
    const existingQuizIds = new Set((existing?.quiz || []).map(q => q.id));

    let wordsAdded = 0;
    let wordsUpdated = 0;
    let wordsCrossEpisodeDupes = 0;

    for (const w of incomingWords) {
      if (existingWordKeys.has(w.key)) {
        wordsUpdated++;
      } else {
        wordsAdded++;
        const owners = globalWordOwners.get(w.key);
        if (owners && [...owners].some(ownerId => ownerId !== id)) {
          wordsCrossEpisodeDupes++;
        }
      }
    }

    const phrasesAdded = incomingPhrases.filter(p => !existingPhraseIds.has(p.id)).length;
    const phrasesUpdated = incomingPhrases.length - phrasesAdded;

    const grammarAdded = incomingGrammar.filter(g => !existingGrammarIds.has(g.id)).length;
    const grammarUpdated = incomingGrammar.length - grammarAdded;

    const quizAdded = incomingQuiz.filter(q => !existingQuizIds.has(q.id)).length;
    const quizUpdated = incomingQuiz.length - quizAdded;

    const articleChanged = Boolean(existing && typeof raw.article === 'string' && raw.article.trim() && raw.article !== existing.article);

    previewItems.push({
      id,
      kind: raw.kind === 'press' || existing?.kind === 'press' ? 'press' : 'cinema',
      title: String(raw.title || existing?.title || id),
      episode: String(raw.episode || existing?.episode || ''),
      action: existing ? 'merge' : 'create',
      wordsAdded,
      wordsUpdated,
      wordsCrossEpisodeDupes,
      phrasesAdded,
      phrasesUpdated,
      grammarAdded,
      grammarUpdated,
      quizAdded,
      quizUpdated,
      articleChanged
    });

    applyPlan.push({
      id,
      action: existing ? 'merge' : 'create',
      raw,
      incomingWords,
      incomingPhrases,
      incomingGrammar,
      incomingQuiz
    });
  });

  const summary = previewItems.reduce(
    (acc, item) => {
      if (item.action === 'create') acc.lessonsCreated++;
      else acc.lessonsUpdated++;
      acc.wordsAdded += item.wordsAdded;
      acc.wordsUpdated += item.wordsUpdated;
      acc.wordsCrossEpisodeDupes += item.wordsCrossEpisodeDupes;
      acc.phrasesAdded += item.phrasesAdded;
      acc.grammarAdded += item.grammarAdded;
      acc.quizAdded += item.quizAdded;
      acc.quizUpdated += item.quizUpdated;
      return acc;
    },
    {
      lessonsCreated: 0,
      lessonsUpdated: 0,
      wordsAdded: 0,
      wordsUpdated: 0,
      wordsCrossEpisodeDupes: 0,
      phrasesAdded: 0,
      grammarAdded: 0,
      quizAdded: 0,
      quizUpdated: 0
    }
  );

  return {
    ok: errors.length === 0 && applyPlan.length > 0,
    format,
    errors,
    warnings,
    items: previewItems,
    summary,
    applyPlan
  };
}

export const EXAMPLE_PATCH_EP01 = {
  schemaVersion: '2.0',
  mode: 'merge',
  id: 'ep01',
  words: [
    {
      word: 'sovereign',
      pos: 'adj./n.',
      en: 'having supreme power or authority; an independent ruler',
      zh: '主權獨立的；君主、統治者',
      coll: 'sovereign state; sovereign ruler',
      example: 'The document described Freddy as the sovereign ruler of a newly established state.',
      forms: ['sovereignty']
    }
  ],
  quiz: [
    {
      id: 'q13',
      type: '詞彙',
      word: 'sovereign',
      q: 'The treaty formally recognised the island as a ____ state with full self-governance.',
      options: ['reluctant', 'sovereign', 'preliminary', 'confidential'],
      answer: 1,
      explain: 'sovereign state = 主權國家。reluctant 是不情願的，preliminary 是初步的，confidential 是機密的。'
    }
  ]
};

export const EXAMPLE_NEW_EPISODE = {
  schemaVersion: '2.0',
  kind: 'cinema',
  id: 'ep02',
  series: 'THE ROYAL DELUSION',
  episode: 'EP.02',
  title: "The Taxpayer Who Didn't Consent",
  tracks: ['TOEIC', 'IELTS'],
  article: 'Sample episode text goes here. Replace with the full story generated by your teaching chatroom.\n\nUse blank lines to separate paragraphs and --- for scene breaks.',
  summary: ['第一點中文劇情摘要', '第二點中文劇情摘要'],
  words: [
    {
      word: 'jurisdiction',
      pos: 'n.',
      en: 'the official power to make legal decisions and judgements',
      zh: '管轄權、司法權',
      coll: 'fall under the jurisdiction of; legal jurisdiction',
      example: 'The tax office insisted the estate remained under British jurisdiction.',
      forms: ['jurisdictions']
    }
  ],
  phrases: [
    {
      id: 'ph:fall-under',
      phrase: 'fall under',
      zh: '屬於……範圍／管轄',
      example: 'The property falls under local tax law.'
    }
  ],
  grammar: [
    {
      id: 'gr:ep02-relative',
      title: '非限定關係子句（, which ...）',
      rule: '用逗號隔開的 which 可補充說明前面整個子句或特定名詞，不可用 that 取代。',
      example: 'Freddy declared tax exemption, which alarmed his accountant immediately.',
      note: 'TOEIC Part 5/6 與 IELTS 寫作高頻考點。'
    }
  ],
  quiz: [
    {
      id: 'q1',
      type: '詞彙',
      word: 'jurisdiction',
      q: 'Because the dispute occurred abroad, the local court had no ____ over the case.',
      options: ['compensation', 'jurisdiction', 'coercion', 'premise'],
      answer: 1,
      explain: 'jurisdiction = 管轄權。'
    }
  ]
};

export const EXAMPLE_PRESS_ARTICLE = {
  schemaVersion: '2.0',
  kind: 'press',
  id: 'press-2026-example',
  series: 'THE ECONOMIST',
  episode: '2026-12-01',
  title: 'Example Press Reading Title',
  sourceName: 'The Economist',
  sourceUrl: 'https://www.economist.com/',
  publishedAt: '2026-12-01',
  tracks: ['IELTS', 'TOEFL'],
  article: 'Paste the excerpt or study passage from your English teaching chatroom here.',
  summary: ['外刊重點摘要（中文）'],
  words: [
    {
      word: 'unprecedented',
      pos: 'adj.',
      en: 'never having happened or existed in the past',
      zh: '史無前例的',
      coll: 'unprecedented scale; unprecedented growth',
      example: 'Central banks faced an unprecedented policy dilemma.',
      forms: []
    }
  ],
  phrases: [
    ['in the wake of', '在……之後（多指重大事件後果）', 'In the wake of the reform, exports rebounded.']
  ],
  grammar: [
    {
      title: '分詞構句表原因與背景',
      rule: '省略連接詞與重複主詞，將主動動詞改為 V-ing、被動改為 p.p.。',
      example: 'Faced with rising costs, firms delayed expansion.',
      note: '外刊與 TOEFL/IELTS 閱讀常見精簡句構。'
    }
  ],
  quiz: [
    {
      id: 'q1',
      type: '同義改寫',
      word: 'unprecedented',
      q: 'Which word is closest in meaning to "unprecedented"?',
      options: ['routine', 'unmatched', 'temporary', 'modest'],
      answer: 1,
      explain: 'unprecedented = 史無前例的，最接近 unmatched（無可匹敵／前所未見）。'
    }
  ]
};
