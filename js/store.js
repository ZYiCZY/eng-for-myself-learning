import { SEED_LESSONS, SEED_VERSION } from './seed.js?v=20261215-audio1';
import { IPA_MAP } from './ipa-map.js?v=20261215-audio1';
import {
  SCHEMA_VERSION,
  normalizeLesson,
  normalizeWordKey,
  previewCurriculumImport
} from './schema.js?v=20261215-audio1';

export const CURRICULUM_KEY = 'ecu_curriculum_v2';
export const PROGRESS_KEY = 'ecu_progress_v2';
export const DAMAGED = ':damaged';
export const DAY_MS = 86400000;
// How many days until a word comes back. Each time it is remembered on its day it moves one step on; forgotten, it starts again.
// The first four steps are also the four levels: 0 不熟, 1 認得, 2 熟悉, 3 會使用 (and everything after).
export const SRS_INTERVALS_DAYS = [0, 1, 3, 7, 16, 30, 60, 120];
export const DAILY_NEW_WORDS = 10;
// Saves made before the steps existed only have a level, which stood for the same waits.
export const stepOf = state => Number.isInteger(state?.step) ? Math.max(0, Math.min(SRS_INTERVALS_DAYS.length - 1, state.step)) : Math.max(0, Math.min(3, Number(state?.level) || 0));
// A word that was only saved while reading has never been tested yet.
export const isStarted = state => Boolean(state?.seen && (state.lastReviewedAt || state.reviewCount > 0));
const isDue = (state, now) => isStarted(state) && state.dueAt <= now;
// Where a self-rating would put the word, so that the buttons can say the real wait.
export function stepForLevel(state, level, now = Date.now()) {
  if (level < 3) return level;
  const step = stepOf(state);
  return isDue(state, now) ? Math.min(SRS_INTERVALS_DAYS.length - 1, Math.max(3, step + 1)) : Math.max(3, step);
}
export const LEVEL_LABELS = ['不熟', '認得', '熟悉', '會使用'];

// A separate sync marker is required: old clients set seedVersion before syncing.
const SEED_SYNC_VERSION = SEED_VERSION + ':reconcile-1';
const cloneSeed = x => JSON.parse(JSON.stringify(x));
function reconcileBuiltin(curriculum) {
  if (curriculum.seedSyncVersion === SEED_SYNC_VERSION) return curriculum;
  const recovery = cloneSeed(curriculum.seedRecovery || {});
  const existing = new Map(curriculum.lessons.map(l => [l.id,l]));
  const seeds = SEED_LESSONS.map(normalizeLesson);
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const result = seeds.map(next => {
    const old = existing.get(next.id);
    if (!old) return next;
    existing.delete(next.id);
    const saved = recovery[next.id] || {};
    const merged = {...old,...next};
    const fields = ['words','phrases','grammar','quiz'];
    for (const [key,val] of Object.entries(next)) {
      if (fields.includes(key) || key==='id' || key==='tracks' || key==='topics') continue;
      if (old[key]!==undefined && !same(old[key],val) && !Object.hasOwn(saved,key)) saved[key]=cloneSeed(old[key]);
    }
    for (const field of ['tracks','topics']) merged[field]=[...new Set([...(next[field]||[]),...(old[field]||[])])];
    for (const field of fields) {
      const id = field==='words'?'key':'id';
      const before = new Map((old[field]||[]).map(x=>[x[id],x]));
      const canonical = new Map((next[field]||[]).map(x=>[x[id],x]));
      const archived = saved[field] || {};
      for (const [k,v] of canonical) {
        if (before.has(k) && !same(before.get(k),v) && !Object.hasOwn(archived,k)) archived[k]=cloneSeed(before.get(k));
        before.delete(k);
      }
      if (Object.keys(archived).length) saved[field]=archived;
      merged[field]=[...canonical.values(),...before.values()];
    }
    if(Object.keys(saved).length) recovery[next.id]=saved;
    return merged;
  });
  return {...curriculum,lessons:[...result,...existing.values()],seedVersion:SEED_VERSION,seedSyncVersion:SEED_SYNC_VERSION,seedRecovery:recovery,updatedAt:new Date().toISOString()};
}

export function createInitialCurriculum() {
  return {
    schemaVersion: SCHEMA_VERSION,
    seedVersion: SEED_VERSION,
    seedSyncVersion: SEED_SYNC_VERSION,
    updatedAt: new Date().toISOString(),
    lessons: SEED_LESSONS.map(normalizeLesson)
  };
}

export function createInitialProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    activeLessonId: 'ep01',
    settings: {
      dailyNewWordGoal: DAILY_NEW_WORDS,
      wordPlan: 2,
      accent: 'en-GB',
      speechRate: 0.92,
      theme: 'light',
      focusTracks: ['TOEIC', 'IELTS', 'CINEMA']
    },
    wordStates: {},
    reading: {
      ep01: {
        understanding: 55,
        isInitialSelfAssessment: true,
        notes: '',
        done: false,
        updatedAt: null
      }
    },
    attempts: [],
    novelWords: [],
    novelGrammar: [],
    unverifiedNotes: [
      {
        id: 'baseline-ep01-q1',
        lessonId: 'ep01',
        questionId: 'q1',
        word: 'disclose',
        status: 'unverified',
        note: '原教學對話提及 disclose（q1）已答對，但因無可核實之系統作答紀錄，未計入正式測驗統計；實際作答後將以系統紀錄為準。'
      }
    ]
  };
}

const usableProgress = p => Boolean(p) && typeof p === 'object' && Boolean(p.wordStates) && Array.isArray(p.attempts);
function tidyProgress(p) {
  const initial = createInitialProgress();
  const old = p.settings || {};
  p.settings = { ...initial.settings, ...old };
  // 40 a day was the old default and more than anyone can keep up with. Another number was chosen by the learner and stays.
  if (!old.wordPlan && Number(old.dailyNewWordGoal) === 40) p.settings.dailyNewWordGoal = DAILY_NEW_WORDS;
  p.reading = p.reading || {};
  p.novelWords = Array.isArray(p.novelWords) ? p.novelWords : [];
  p.novelGrammar = Array.isArray(p.novelGrammar) ? p.novelGrammar : [];
  p.unverifiedNotes = Array.isArray(p.unverifiedNotes) ? p.unverifiedNotes : initial.unverifiedNotes;
  return p;
}

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore
  }
  return null;
}

export function createStore(storageAdapter = getDefaultStorage()) {
  let storageOK = Boolean(storageAdapter);
  const lastRaw = {}; // what this page last read or wrote, so a change made by another tab can be noticed
  const locked = new Set(); // saves that could not be read and could not be set aside: left alone

  function readKey(key) {
    if (!storageAdapter) return null;
    try {
      const raw = storageAdapter.getItem(key);
      lastRaw[key] = raw;
      return raw ? JSON.parse(raw) : null;
    } catch {
      storageOK = false;
      return null;
    }
  }

  // A save that cannot be used is put aside before a new one takes its place.
  function setAside(key) {
    if (!lastRaw[key]) return;
    storageOK = false;
    try {
      storageAdapter.setItem(key + DAMAGED, lastRaw[key]);
    } catch {
      locked.add(key);
    }
  }

  function writeKey(key, value) {
    if (!storageAdapter || locked.has(key)) {
      storageOK = false;
      return false;
    }
    try {
      const raw = JSON.stringify(value);
      storageAdapter.setItem(key, raw);
      lastRaw[key] = raw;
      return true;
    } catch {
      storageOK = false;
      return false;
    }
  }

  let curriculum = readKey(CURRICULUM_KEY);
  if (!curriculum || !Array.isArray(curriculum.lessons) || curriculum.lessons.length === 0) {
    setAside(CURRICULUM_KEY);
    curriculum = createInitialCurriculum();
    writeKey(CURRICULUM_KEY, curriculum);
  } else {
    curriculum.lessons = curriculum.lessons.map(normalizeLesson);
    const candidate = reconcileBuiltin(curriculum);
    if (candidate !== curriculum && writeKey(CURRICULUM_KEY,candidate)) curriculum=candidate;
  }

  let progress = readKey(PROGRESS_KEY);
  if (!usableProgress(progress)) {
    setAside(PROGRESS_KEY);
    progress = createInitialProgress();
    writeKey(PROGRESS_KEY, progress);
  } else {
    tidyProgress(progress);
  }

  let masterCache = null;

  // Every open tab keeps its own copy in memory. Before a change is made, take in what another tab has saved since,
  // so that saving adds this change to it instead of putting an old copy back.
  function refresh() {
    let changed = false;
    for (const key of [CURRICULUM_KEY, PROGRESS_KEY]) {
      let raw = null, next = null;
      try {
        raw = storageAdapter?.getItem(key) ?? null;
        if (!raw || raw === lastRaw[key]) continue;
        next = JSON.parse(raw);
      } catch {
        continue;
      }
      if (key === CURRICULUM_KEY) {
        if (!Array.isArray(next?.lessons) || !next.lessons.length) continue;
        next.lessons = next.lessons.map(normalizeLesson);
        curriculum = reconcileBuiltin(next);
      } else {
        if (!usableProgress(next)) continue;
        next.activeLessonId = progress.activeLessonId; // the lesson open here stays open
        progress = tidyProgress(next);
      }
      lastRaw[key] = raw;
      masterCache = null;
      changed = true;
    }
    return changed;
  }
  function saveCurriculum() {
    masterCache=null;
    curriculum.updatedAt = new Date().toISOString();
    writeKey(CURRICULUM_KEY, curriculum);
  }

  function saveProgress() {
    masterCache=null;
    progress.updatedAt = new Date().toISOString();
    writeKey(PROGRESS_KEY, progress);
  }

  function schedule(key, prev, step, counts, passed, now) {
    const at = new Date(now).toISOString();
    progress.wordStates[key] = {
      level: Math.min(3, step),
      step,
      seen: true,
      seenAt: prev.seenAt || at,
      firstAt: prev.firstAt || (isStarted(prev) ? prev.seenAt : at),
      lastReviewedAt: at,
      dueAt: now + SRS_INTERVALS_DAYS[step] * DAY_MS,
      reviewCount: (prev.reviewCount || 0) + 1,
      delayedRecallTotal: (prev.delayedRecallTotal || 0) + (counts ? 1 : 0),
      delayedRecallPassed: (prev.delayedRecallPassed || 0) + (counts && passed ? 1 : 0)
    };
    saveProgress();
  }

  const api = {
    get isStorageOK() {
      return storageOK;
    },
    refresh,
    getCurriculum() {
      return curriculum;
    },
    getProgress() {
      return progress;
    },
    getLesson(id) {
      return curriculum.lessons.find(l => l.id === id) || curriculum.lessons[0];
    },
    getActiveLesson() {
      return this.getLesson(progress.activeLessonId);
    },
    setActiveLesson(id) {
      refresh();
      if (curriculum.lessons.some(l => l.id === id)) {
        progress.activeLessonId = id;
        saveProgress();
      }
    },
    updateSettings(partial) {
      refresh();
      progress.settings = { ...progress.settings, ...partial };
      saveProgress();
    },
    getWordState(word) {
      const key = normalizeWordKey(word);
      return progress.wordStates[key] || {
        level: 0,
        seen: false,
        seenAt: null,
        lastReviewedAt: null,
        dueAt: 0,
        reviewCount: 0,
        delayedRecallTotal: 0,
        delayedRecallPassed: 0
      };
    },
    markWordSeen(word, now = Date.now()) {
      refresh();
      const key = normalizeWordKey(word);
      if (!key) return;
      const cur = progress.wordStates[key];
      if (!cur || !cur.seen) {
        progress.wordStates[key] = {
          level: 0,
          seen: true,
          seenAt: new Date(now).toISOString(),
          lastReviewedAt: null,
          dueAt: now,
          reviewCount: 0,
          delayedRecallTotal: 0,
          delayedRecallPassed: 0
        };
        saveProgress();
      }
    },
    undoNewWord(word,seenAt) {
      refresh();
      const key=normalizeWordKey(word), cur=progress.wordStates[key];
      if(!cur?.seen||cur.seenAt!==seenAt||cur.reviewCount||cur.lastReviewedAt)return false;
      delete progress.wordStates[key];saveProgress();return storageOK;
    },
    rateWord(word, level, { isDelayedReview = false, now = Date.now() } = {}) {
      refresh();
      const key = normalizeWordKey(word);
      if (!key) return;
      const clamped = Math.max(0, Math.min(3, Number(level) || 0));
      const prev = this.getWordState(key);
      const countDelayed = isDelayedReview || isDue(prev, now);
      schedule(key, prev, stepForLevel(prev, clamped, now), countDelayed, clamped >= 2, now);
    },
    // The result of a real question. Only an answer on the due day moves a word on, so extra practice never stretches the wait.
    // introduce: this is the lesson where the word is taught. Without it, a word that has not been taught is never put on the calendar.
    gradeWord(word, ok, { hinted = false, introduce = false, now = Date.now() } = {}) {
      refresh();
      const key = normalizeWordKey(word);
      if (!key) return null;
      const prev = this.getWordState(key), started = isStarted(prev), due = isDue(prev, now), step = stepOf(prev);
      if (!started && !introduce) {
        if (!ok) this.markWordSeen(key, now);
        return { moved: false, step: 0, dueAt: this.getWordState(key).dueAt };
      }
      if (started && ok && !due) return { moved: false, step, dueAt: prev.dueAt };
      const next = !ok ? 0 : hinted ? Math.max(1, step) : Math.min(SRS_INTERVALS_DAYS.length - 1, step + 1);
      schedule(key, prev, next, due && step > 0, ok, now);
      return { moved: true, step: next, dueAt: progress.wordStates[key].dueAt };
    },
    // Undo only the most recent rating if no later review changed this word.
    undoWordRating(word,before,after) {
      refresh();
      const key=normalizeWordKey(word),cur=progress.wordStates[key];
      if(!key||!cur||JSON.stringify(cur)!==JSON.stringify(after))return false;
      const oldUpdated=progress.updatedAt;
      if(before===null)delete progress.wordStates[key];
      else progress.wordStates[key]={...before};
      masterCache=null;progress.updatedAt=new Date().toISOString();
      if(writeKey(PROGRESS_KEY,progress))return true;
      progress.wordStates[key]=cur;progress.updatedAt=oldUpdated;masterCache=null;return false;
    },
    saveReadingFeedback(lessonId, { understanding, notes, done }) {
      refresh();
      const prev = progress.reading[lessonId] || {};
      progress.reading[lessonId] = {
        understanding: Math.max(0, Math.min(100, Number(understanding ?? prev.understanding ?? 50))),
        isInitialSelfAssessment: false,
        notes: String(notes ?? prev.notes ?? ''),
        done: done !== undefined ? Boolean(done) : Boolean(prev.done),
        updatedAt: new Date().toISOString()
      };
      saveProgress();
    },
    recordQuizAttempt({ lessonId, questionId, type, word, selected, correct, source = 'site-exam', now = Date.now() }) {
      refresh();
      const attempt = {
        attemptId: `att_${now}_${Math.random().toString(36).slice(2, 7)}`,
        lessonId,
        questionId,
        type,
        word: word || '',
        selected,
        correct: Boolean(correct),
        verified: true,
        source,
        timestamp: new Date(now).toISOString(),
        date: new Date(now).toISOString().slice(0, 10)
      };
      progress.attempts.push(attempt);

      // Do not silently auto-enroll words on quiz attempts; the learner can opt in explicitly from feedback.

      // If this supersedes an unverified baseline note (e.g. ep01::q1), mark it verified-superseded
      for (const note of progress.unverifiedNotes) {
        if (note.lessonId === lessonId && note.questionId === questionId && note.status === 'unverified') {
          note.status = 'superseded_by_verified_attempt';
          note.supersededAt = attempt.timestamp;
        }
      }

      saveProgress();
      return attempt;
    },
    previewImport(rawInput) {
      refresh();
      return previewCurriculumImport(rawInput, curriculum.lessons);
    },
    applyImport(rawInput) {
      refresh();
      const preview = previewCurriculumImport(rawInput, curriculum.lessons);
      if (!preview.ok) {
        return { ok: false, preview };
      }

      for (const step of preview.applyPlan) {
        if (step.action === 'create') {
          curriculum.lessons.push(normalizeLesson(step.raw));
        } else {
          const idx = curriculum.lessons.findIndex(l => l.id === step.id);
          const existing = curriculum.lessons[idx];
          const raw = step.raw;

          // Merge words by normalized key (update existing, append new)
          const wordMap = new Map(existing.words.map(w => [w.key, { ...w }]));
          for (const nw of step.incomingWords) {
            if (wordMap.has(nw.key)) {
              const prev = wordMap.get(nw.key);
              wordMap.set(nw.key, {
                ...prev,
                ...nw,
                ipa: nw.ipa||prev.ipa||'',
                forms: [...new Set([...(prev.forms || []), ...(nw.forms || [])])]
              });
            } else {
              wordMap.set(nw.key, nw);
            }
          }

          // Merge phrases by stable id
          const phraseMap = new Map(existing.phrases.map(p => [p.id, { ...p }]));
          for (const np of step.incomingPhrases) {
            phraseMap.set(np.id, { ...(phraseMap.get(np.id) || {}), ...np });
          }

          // Merge grammar by stable id
          const grammarMap = new Map(existing.grammar.map(g => [g.id, { ...g }]));
          for (const ng of step.incomingGrammar) {
            grammarMap.set(ng.id, { ...(grammarMap.get(ng.id) || {}), ...ng });
          }

          // Merge quiz by stable id (never touches progress.attempts!)
          const quizMap = new Map(existing.quiz.map(q => [q.id, { ...q }]));
          for (const nq of step.incomingQuiz) {
            quizMap.set(nq.id, { ...(quizMap.get(nq.id) || {}), ...nq });
          }

          curriculum.lessons[idx] = {
            ...existing,
            kind: raw.kind === 'press' ? 'press' : existing.kind,
            series: raw.series ? String(raw.series).trim() : existing.series,
            episode: raw.episode ? String(raw.episode).trim() : existing.episode,
            title: raw.title ? String(raw.title).trim() : existing.title,
            sourceName: raw.sourceName ? String(raw.sourceName).trim() : existing.sourceName,
            sourceUrl: raw.sourceUrl ? String(raw.sourceUrl).trim() : existing.sourceUrl,
            publishedAt: raw.publishedAt ? String(raw.publishedAt).trim() : existing.publishedAt,
            tracks: Array.isArray(raw.tracks) ? [...new Set([...existing.tracks, ...raw.tracks])] : existing.tracks,
            topics: Array.isArray(raw.topics) ? [...new Set([...(existing.topics || []), ...raw.topics.map(t => String(t).trim()).filter(Boolean)])] : (existing.topics || []),
            article: typeof raw.article === 'string' && raw.article.trim() ? raw.article : existing.article,
            translations: Array.isArray(raw.translations)?raw.translations.map(x=>String(x??'')):(typeof raw.article==='string'&&raw.article.trim()&&raw.article!==existing.article?[]:existing.translations||[]),
            summary: Array.isArray(raw.summary) && raw.summary.length ? raw.summary : existing.summary,
            words: [...wordMap.values()],
            phrases: [...phraseMap.values()],
            grammar: [...grammarMap.values()],
            quiz: [...quizMap.values()]
          };
        }
      }

      reconcileSeedDisplayMetadata();
      saveCurriculum();
      return { ok: true, preview };
    },
    // First occurrence in curriculum order is a new target; later lessons review it.
    // This classification is independent of the learner's personal SRS state.
    getLessonVocabularySplit(lessonId) {
      const prior = new Set();
      for (const lesson of curriculum.lessons) {
        if (lesson.id === lessonId) {
          const fresh = [], review = [], local = new Set();
          for (const word of lesson.words || []) {
            const key = normalizeWordKey(word.word);
            if (!key || local.has(key)) continue;
            local.add(key);
            (prior.has(key) ? review : fresh).push(word);
          }
          return { fresh, review };
        }
        for (const word of lesson.words || []) prior.add(normalizeWordKey(word.word));
      }
      return { fresh: [], review: [] };
    },
    getMasterVocabulary() {
      if(masterCache)return masterCache.slice();
      const map = new Map();
      for (const lesson of curriculum.lessons) {
        for (const w of lesson.words) {
          const key = normalizeWordKey(w.word);
          const sourceRef = {
            lessonId: lesson.id,
            kind: lesson.kind,
            label: lesson.episode || lesson.id,
            title: lesson.title
          };
          if (!map.has(key)) {
            map.set(key, {
              ...w,
              key,
              sources: [sourceRef],
              examples: w.example ? [{ text: w.example, source: sourceRef.label }] : [],
              state: this.getWordState(key)
            });
          } else {
            const entry = map.get(key);
            if (!entry.sources.some(s => s.lessonId === lesson.id)) {
              entry.sources.push(sourceRef);
            }
            if(w.ipa&&!entry.ipa)entry.ipa=w.ipa;
            entry.forms = [...new Set([...(entry.forms || []), ...(w.forms || [])])];
            if (w.example && !entry.examples.some(e => e.text === w.example)) {
              entry.examples.push({ text: w.example, source: sourceRef.label });
            }
            if (w.coll && !entry.coll.includes(w.coll)) {
              entry.coll = entry.coll ? `${entry.coll}; ${w.coll}` : w.coll;
            }
          }
        }
      }

      // Merge user-collected Novel Words (小說單字) into the unified master vocabulary bank
      for (const nw of progress.novelWords || []) {
        const key = normalizeWordKey(nw.word);
        if (!key) continue;
        const cats = Array.isArray(nw.categories) && nw.categories.length ? nw.categories : ['小說單字'];
        const titles = [...new Set([...(nw.bookTitles || []), nw.bookTitle].filter(Boolean))];
        const refs = (titles.length ? titles : ['']).map(title=>({
          lessonId:'novel-vocab',kind:'novel',label:title?`小說｜${title}`:'小說單字',title:title||'小說閱讀收集'
        }));
        const sourceRef = refs.find(ref=>ref.title===nw.bookTitle)||refs[0];
        if (!map.has(key)) {
          map.set(key, {
            id: `w:${key}`,
            word: nw.word,
            key,
            pos: nw.pos || 'n./v.',
            en: nw.en || '',
            zh: nw.zh || '',
            coll: nw.coll || '',
            example: nw.example || '',
            forms: [],
            isNovel: true,
            categories: [...new Set(['小說單字', ...cats])],
            sources: refs,
            examples: nw.example ? [{ text: nw.example, source: sourceRef.label }] : [],
            state: this.getWordState(key)
          });
        } else {
          const entry = map.get(key);
          entry.isNovel = true;
          entry.categories = [...new Set([...(entry.categories || []), '小說單字', ...cats])];
          for(const ref of refs) if(!entry.sources.some(s=>s.label===ref.label)) entry.sources.push(ref);
          if (nw.example && !entry.examples.some(e => e.text === nw.example)) {
            entry.examples.push({ text: nw.example, source: sourceRef.label });
          }
          if (nw.zh && !entry.zh) entry.zh = nw.zh;
          if (nw.en && !entry.en) entry.en = nw.en;
        }
      }

      const dedupColl = raw => {
        const seen = new Map();
        for (const item of String(raw || '').split(/\s*[;；]\s*/).map(x => x.trim()).filter(Boolean)) {
          const normKey = item.toLowerCase().replace(/^(?:be|to)\s+/, '');
          if (!seen.has(normKey) || item.length > seen.get(normKey).length) {
            seen.set(normKey, item);
          }
        }
        return [...seen.values()].join('; ');
      };
      masterCache = [...map.values()].map(v => ({
        ...v,
        ipa: v.ipa || v.phonetic || IPA_MAP[v.key] || '',
        coll: dedupColl(v.coll),
        examples: [...new Map((v.examples || []).map(x => [String(x.text || '').trim().toLowerCase(), x])).values()]
      }));
      return masterCache.slice();
    },
    getNovelWords() {
      return progress.novelWords || [];
    },
    addNovelWord({ word, pos = '', en = '', zh = '', coll = '', example = '', bookTitle = '', categories = ['小說單字'] }) {
      refresh();
      const cleanWord = String(word || '').trim();
      const key = normalizeWordKey(cleanWord);
      if (!key) return { ok: false, error: '請輸入單字' };
      const cleanCats = [...new Set(['小說單字', ...(Array.isArray(categories) ? categories : []).filter(Boolean)])];
      const existingIdx = progress.novelWords.findIndex(w => normalizeWordKey(w.word) === key);
      const item = {
        id: `nw:${key}`,
        word: cleanWord,
        pos: String(pos).trim(),
        en: String(en).trim(),
        zh: String(zh).trim(),
        coll: String(coll).trim(),
        example: String(example).trim(),
        bookTitle: String(bookTitle).trim(),
        bookTitles: [...new Set([...(progress.novelWords[existingIdx]?.bookTitles||[]),progress.novelWords[existingIdx]?.bookTitle,String(bookTitle).trim()].filter(Boolean))],
        categories: cleanCats,
        savedAt: new Date().toISOString()
      };
      if (existingIdx >= 0) {
        progress.novelWords[existingIdx] = {
          ...progress.novelWords[existingIdx],
          ...item,
          categories: [...new Set([...(progress.novelWords[existingIdx].categories || []), ...cleanCats])]
        };
      } else {
        progress.novelWords.unshift(item);
      }
      this.markWordSeen(key);
      saveProgress();
      return { ok: true, item };
    },
    removeNovelWord(word) {
      refresh();
      const key = normalizeWordKey(word);
      progress.novelWords = (progress.novelWords || []).filter(w => normalizeWordKey(w.word) !== key);
      saveProgress();
    },
    getNovelGrammar() {
      return progress.novelGrammar || [];
    },
    addNovelGrammar({ title, rule, example, note = '', bookTitle = '' }) {
      refresh();
      const cleanTitle = String(title || '').trim();
      const cleanExample = String(example || '').trim();
      if (!cleanTitle || !cleanExample) return { ok: false, error: '請填寫文法標題與小說例句' };
      const item = {
        id: `ng_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        rule: String(rule || '').trim() || '小說語境句型筆記',
        example: cleanExample,
        note: String(note || '').trim(),
        bookTitle: String(bookTitle || '').trim(),
        savedAt: new Date().toISOString()
      };
      progress.novelGrammar.unshift(item);
      saveProgress();
      return { ok: true, item };
    },
    removeNovelGrammar(id) {
      refresh();
      progress.novelGrammar = (progress.novelGrammar || []).filter(g => g.id !== id);
      saveProgress();
    },
    getDueWords(now = Date.now()) {
      return this.getMasterVocabulary().filter(v => isDue(v.state, now));
    },
    getLatestMistakes() {
      const latestByQ = new Map();
      for (const a of progress.attempts) {
        latestByQ.set(`${a.lessonId}::${a.questionId}`, a);
      }
      return [...latestByQ.values()].filter(a => !a.correct);
    },
    getPacingRecommendation(now = Date.now()) {
      const vocab = this.getMasterVocabulary();
      const dueCount = vocab.filter(v => isDue(v.state, now)).length;
      const totals = vocab.reduce(
        (acc, v) => {
          acc.total += v.state.delayedRecallTotal || 0;
          acc.passed += v.state.delayedRecallPassed || 0;
          return acc;
        },
        { total: 0, passed: 0 }
      );
      const goal = progress.settings.dailyNewWordGoal || DAILY_NEW_WORDS;

      if (totals.total < 5) {
        return {
          recommended: Math.min(DAILY_NEW_WORDS, goal),
          recallRate: null,
          dueCount,
          status: 'calibrating',
          message: '到期複習還不到 5 次，看不出記得多少。先一天 10 個新詞，過幾天再調整。'
        };
      }

      const recallRate = Math.round((totals.passed / totals.total) * 100);
      if (recallRate < 70 || dueCount > 35) {
        return {
          recommended: 5,
          recallRate,
          dueCount,
          status: 'ease',
          message: `延遲回想率 ${recallRate}%（待複習 ${dueCount} 詞）。先把新詞降到一天 5 個，優先清掉到期的字。`
        };
      }
      if (recallRate >= 85 && dueCount <= 15) {
        return {
          recommended: 15,
          recallRate,
          dueCount,
          status: 'boost',
          message: `延遲回想率 ${recallRate}% 記得很穩，想多學可以加到一天 15 個。`
        };
      }
      return {
        recommended: DAILY_NEW_WORDS,
        recallRate,
        dueCount,
        status: 'steady',
        message: `延遲回想率 ${recallRate}% 剛剛好，維持一天 10 個新詞左右。`
      };
    },
    exportCurriculum() {
      return {
        exportType: 'ecu-curriculum',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        curriculum
      };
    },
    exportProgress() {
      return {
        exportType: 'ecu-progress',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        progress
      };
    },
    exportFullBackup() {
      return {
        exportType: 'ecu-full-backup',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        curriculum,
        progress
      };
    },
    restoreBackup(rawInput) {
      refresh();
      let data;
      try {
        data = typeof rawInput === 'string' ? JSON.parse(rawInput) : rawInput;
      } catch (e) {
        return { ok: false, error: `JSON 解析失敗：${e.message}` };
      }

      if (!data || typeof data !== 'object') {
        return { ok: false, error: '備份檔格式不正確' };
      }

      if (data.exportType === 'ecu-progress' && data.progress) {
        if (!data.progress.wordStates || !Array.isArray(data.progress.attempts)) {
          return { ok: false, error: '學習紀錄備份格式不完整' };
        }
        progress = {
          ...createInitialProgress(),
          ...data.progress,
          settings: { ...createInitialProgress().settings, ...(data.progress.settings || {}) }
        };
        saveProgress();
        return { ok: true, restored: 'progress' };
      }

      if (data.exportType === 'ecu-curriculum' && data.curriculum?.lessons?.length) {
        curriculum = reconcileBuiltin({...data.curriculum, schemaVersion: SCHEMA_VERSION, lessons:data.curriculum.lessons.map(normalizeLesson)});
        reconcileSeedDisplayMetadata();
        saveCurriculum();
        return { ok: true, restored: 'curriculum' };
      }

      if (data.exportType === 'ecu-full-backup' && data.curriculum?.lessons?.length && data.progress) {
        curriculum = reconcileBuiltin({...data.curriculum, schemaVersion: SCHEMA_VERSION, lessons:data.curriculum.lessons.map(normalizeLesson)});
        progress = {
          ...createInitialProgress(),
          ...data.progress,
          settings: { ...createInitialProgress().settings, ...(data.progress.settings || {}) }
        };
        reconcileSeedDisplayMetadata();
        saveCurriculum();
        saveProgress();
        return { ok: true, restored: 'full' };
      }

      return { ok: false, error: '無法辨識的備份類型（請使用本系統匯出的教材、學習紀錄或完整備份檔）。' };
    },
    resetProgressOnly() {
      refresh();
      progress = createInitialProgress();
      saveProgress();
    }
  };

  // Always repair display metadata, even if an earlier cached release already
  // marked the seed version as applied. Never change lesson/question identities.
  function reconcileSeedDisplayMetadata() {
    const byId = new Map(SEED_LESSONS.map(raw => [raw.id, raw]));
    let changed = false;
    for (const lesson of curriculum.lessons) {
      const raw = byId.get(lesson.id);
      if (!raw) continue;
      // Metadata only: add built-in study tags without replacing personal/imported tags.
      for (const field of ['tracks', 'topics']) {
        const previous = Array.isArray(lesson[field]) ? lesson[field] : [];
        const next = [...new Set([...previous, ...(Array.isArray(raw[field]) ? raw[field] : [])])];
        if (!Array.isArray(lesson[field]) || JSON.stringify(previous) !== JSON.stringify(next)) {
          lesson[field] = next;
          changed = true;
        }
      }
      for (const field of ['series', 'episode', 'sourceName', 'sourceUrl', 'publishedAt']) {
        if (raw[field] && lesson[field] !== raw[field]) {
          lesson[field] = raw[field];
          changed = true;
        }
      }
    }
    if (changed) saveCurriculum();
  }

  reconcileSeedDisplayMetadata();

  return api;
}
