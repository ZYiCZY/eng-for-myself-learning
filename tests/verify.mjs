import assert from 'node:assert/strict';
import { createStore, CURRICULUM_KEY, PROGRESS_KEY } from '../js/store.js';
import {
  EXAMPLE_NEW_EPISODE,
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

const mem = createMemoryStorage();
const store = createStore(mem);

// 1. Verify initial EP.01 counts from attached EP01_lesson.json
const ep01 = store.getLesson('ep01');
assert.equal(ep01.words.length, 30, 'EP.01 must have 30 words');
assert.equal(ep01.phrases.length, 12, 'EP.01 must have 12 phrases');
assert.equal(ep01.grammar.length, 4, 'EP.01 must have 4 grammar topics');
assert.equal(ep01.quiz.length, 12, 'EP.01 must have 12 quiz items');

// 2. Verify storage separation
assert.ok(mem.getItem(CURRICULUM_KEY), 'Curriculum stored under separate key');
assert.ok(mem.getItem(PROGRESS_KEY), 'Progress stored under separate key');

// 3. Verify initial self-assessment = 55% and unverified disclose note (0 verified attempts)
const initialProgress = store.getProgress();
assert.equal(initialProgress.reading.ep01.understanding, 55);
assert.equal(initialProgress.attempts.length, 0, 'Unverified chat claim must NOT be counted as verified attempt');
assert.equal(initialProgress.unverifiedNotes[0].status, 'unverified');

// 4. Record real progress before importing patch
store.rateWord('disclose', 2); // 熟悉
store.saveReadingFeedback('ep01', { understanding: 65, notes: '二讀更順', done: false });
store.recordQuizAttempt({
  lessonId: 'ep01',
  questionId: 'q1',
  type: '詞彙',
  word: 'disclose',
  selected: 2,
  correct: true
});
assert.equal(store.getProgress().attempts.length, 1);
assert.equal(store.getProgress().unverifiedNotes[0].status, 'superseded_by_verified_attempt');

// 5. Preview and apply EP.01 patch (add 1 word + 1 quiz) -> must preserve progress!
const patchPreview = store.previewImport(EXAMPLE_PATCH_EP01);
assert.equal(patchPreview.ok, true);
assert.equal(patchPreview.format, 'v2-patch');
assert.equal(patchPreview.summary.wordsAdded, 1);
assert.equal(patchPreview.summary.quizAdded, 1);

const patchRes = store.applyImport(EXAMPLE_PATCH_EP01);
assert.equal(patchRes.ok, true);
assert.equal(store.getLesson('ep01').words.length, 31);
assert.equal(store.getLesson('ep01').quiz.length, 13);
// Progress preserved!
assert.equal(store.getProgress().attempts.length, 1, 'Existing quiz attempt preserved');
assert.equal(store.getWordState('disclose').level, 2, 'Existing word mastery preserved');
assert.equal(store.getProgress().reading.ep01.notes, '二讀更順', 'Existing reading note preserved');

// 6. Test cross-episode vocabulary deduplication (EP.02 includes "disclose" again + "jurisdiction")
const ep02WithDup = {
  ...EXAMPLE_NEW_EPISODE,
  words: [
    ...EXAMPLE_NEW_EPISODE.words,
    {
      word: 'disclose',
      pos: 'v.',
      en: 'reveal; make information known',
      zh: '揭露、透露',
      coll: 'disclose tax records',
      example: 'Freddy refused to disclose his tax records.',
      forms: ['disclosed']
    }
  ]
};
const ep02Preview = store.previewImport(ep02WithDup);
assert.equal(ep02Preview.ok, true);
assert.equal(ep02Preview.summary.wordsCrossEpisodeDupes, 1, 'Detects cross-episode duplicate word in preview');
store.applyImport(ep02WithDup);

const masterVocab = store.getMasterVocabulary();
// 31 (ep01) + 1 unique new word (jurisdiction) = 32 unique words total
assert.equal(masterVocab.length, 32, 'Cross-episode dedup produces 32 unique words');
const discloseEntry = masterVocab.find(v => v.key === 'disclose');
assert.equal(discloseEntry.sources.length, 2, 'disclose linked to both EP.01 and EP.02');
assert.equal(discloseEntry.state.level, 2, 'disclose mastery level preserved across episodes');

// 7. Test Press article import + URL validation
const badPress = { ...EXAMPLE_PRESS_ARTICLE, id: 'press-bad', sourceUrl: 'not-a-url' };
assert.equal(store.previewImport(badPress).ok, false, 'Invalid press sourceUrl must fail validation');
const goodPressRes = store.applyImport(EXAMPLE_PRESS_ARTICLE);
assert.equal(goodPressRes.ok, true);
assert.equal(store.getLesson('press-2026-example').kind, 'press');

// 8. Test separated export & restore
const progressBackup = store.exportProgress();
store.resetProgressOnly();
assert.equal(store.getProgress().attempts.length, 0);
assert.equal(store.getCurriculum().lessons.length, 3, 'Resetting progress keeps all 3 lessons');
const restoreRes = store.restoreBackup(progressBackup);
assert.equal(restoreRes.ok, true);
assert.equal(store.getProgress().attempts.length, 1, 'Restored progress brings back verified attempts');

console.log('ALL TESTS PASSED ✓', {
  lessons: store.getCurriculum().lessons.length,
  uniqueMasterVocab: store.getMasterVocabulary().length,
  ep01Quizzes: store.getLesson('ep01').quiz.length,
  verifiedAttempts: store.getProgress().attempts.length
});
