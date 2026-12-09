import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createStore, CURRICULUM_KEY, PROGRESS_KEY } from '../js/store.js';
import { SEED_VERSION } from '../js/seed.js';
import {
  EXAMPLE_PATCH_EP01,
  EXAMPLE_PRESS_ARTICLE
} from '../js/schema.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    keys: () => [...map.keys()]
  };
}

// 1. Verify fresh install has all 5 built-in lessons with exact verified counts
const mem = createMemoryStorage();
const store = createStore(mem);

assert.equal(store.getCurriculum().seedVersion, SEED_VERSION);
assert.equal(store.getCurriculum().lessons.length, 5, 'Should have 5 built-in lessons');

const ep01 = store.getLesson('ep01');
assert.equal(ep01.words.length, 30, 'EP.01 must have 30 words');
assert.equal(ep01.phrases.length, 12, 'EP.01 must have 12 phrases');
assert.equal(ep01.grammar.length, 4, 'EP.01 must have 4 grammar topics');
assert.equal(ep01.quiz.length, 16, 'EP.01 must have 16 quiz items (upgraded bundle)');

assert.equal(store.getLesson('ep02').quiz.length, 14);
assert.equal(store.getLesson('experiment-01').quiz.length, 14);
assert.equal(store.getLesson('press-lab-001').quiz.length, 18);
assert.equal(store.getLesson('press-oecd-ai-20260119').kind, 'press');
assert.equal(store.getLesson('press-oecd-ai-20260119').quiz.length, 14);

assert.equal(store.getMasterVocabulary().length, 109, 'Cross-episode deduplicated master vocab should be 109');

// 2. Verify storage separation & unverified baseline note
assert.ok(mem.getItem(CURRICULUM_KEY), 'Curriculum stored under separate key');
assert.ok(mem.getItem(PROGRESS_KEY), 'Progress stored under separate key');
assert.equal(store.getProgress().reading.ep01.understanding, 55);
assert.equal(store.getProgress().attempts.length, 0);
assert.equal(store.getProgress().unverifiedNotes[0].status, 'unverified');

// 3. Verify lossless auto-sync for returning user who only had old EP.01 (12q) cached
const legacyMem = createMemoryStorage();
const oldEp01 = JSON.parse(fs.readFileSync('data/ep01.json', 'utf8'));
legacyMem.setItem(CURRICULUM_KEY, JSON.stringify({
  schemaVersion: '2.0',
  updatedAt: '2026-12-07T00:00:00.000Z',
  lessons: [oldEp01]
}));
legacyMem.setItem(PROGRESS_KEY, JSON.stringify({
  schemaVersion: '2.0',
  activeLessonId: 'ep01',
  wordStates: { disclose: { level: 2, seen: true, dueAt: Date.now() + 86400000, reviewCount: 1 } },
  reading: { ep01: { understanding: 65, notes: '舊紀錄保留測試', done: false } },
  attempts: [{ attemptId: 'att_old', lessonId: 'ep01', questionId: 'q1', type: '詞彙', word: 'disclose', selected: 2, correct: true, verified: true, date: '2026-12-07' }],
  unverifiedNotes: []
}));

const migratedStore = createStore(legacyMem);
assert.equal(migratedStore.getCurriculum().lessons.length, 5, 'Auto-syncs all 5 built-in lessons');
assert.equal(migratedStore.getLesson('ep01').quiz.length, 16, 'Auto-merges EP.01 +4 new quizzes');
assert.equal(migratedStore.getProgress().attempts.length, 1, 'Preserves existing verified quiz attempts');
assert.equal(migratedStore.getWordState('disclose').level, 2, 'Preserves existing word mastery');
assert.equal(migratedStore.getProgress().reading.ep01.notes, '舊紀錄保留測試', 'Preserves existing reading notes');

// 4. Verify EP.01 patch import still works on top of 16q (note: EXAMPLE_PATCH_EP01 uses q13 which updates q13 and adds sovereign)
store.rateWord('disclose', 2);
store.recordQuizAttempt({
  lessonId: 'ep01',
  questionId: 'q1',
  type: '詞彙',
  word: 'disclose',
  selected: 2,
  correct: true
});
const patchRes = store.applyImport(EXAMPLE_PATCH_EP01);
assert.equal(patchRes.ok, true);
assert.equal(store.getLesson('ep01').words.length, 31);
assert.equal(store.getProgress().attempts.length, 1);

// 5. Verify Press URL validation & separated backup/restore
const badPress = { ...EXAMPLE_PRESS_ARTICLE, id: 'press-bad', sourceUrl: 'not-a-url' };
assert.equal(store.previewImport(badPress).ok, false);

const progressBackup = store.exportProgress();
store.resetProgressOnly();
assert.equal(store.getProgress().attempts.length, 0);
assert.equal(store.getCurriculum().lessons.length, 5, 'Resetting progress keeps all 5 lessons');
assert.equal(store.restoreBackup(progressBackup).ok, true);
assert.equal(store.getProgress().attempts.length, 1);

console.log('ALL TESTS PASSED ✓', {
  lessons: store.getCurriculum().lessons.length,
  uniqueMasterVocab: store.getMasterVocabulary().length,
  ep01Quizzes: store.getLesson('ep01').quiz.length,
  totalQuizzes: store.getCurriculum().lessons.reduce((s, l) => s + l.quiz.length, 0)
});
