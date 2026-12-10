import { createStore } from './store.js?v=20261210-ux2';
import {
  EXAMPLE_NEW_EPISODE,
  EXAMPLE_PATCH_EP01,
  EXAMPLE_PRESS_ARTICLE,
  normalizeWordKey
} from './schema.js?v=20261210-ux2';
import { speakText, stopSpeaking } from './speech.js?v=20261210-ux2';
import {
  NAV_ITEMS,
  renderAnalytics,
  renderCinema,
  renderData,
  renderExam,
  renderGrammar,
  renderHome,
  renderPress,
  renderReview,
  renderSchemaModalContent,
  renderVocab,
  renderWordModalContent
} from './renderers.js?v=20261210-ux2';

const store = createStore();

const uiState = {
  view: 'home',
  lessonTrack: 'all',
  lessonTopic: 'all',
  highlight: true,
  showSummary: false,
  vocabSearch: '',
  vocabFilter: 'all',
  vocabSource: 'all',
  vocabMask: false,
  vocabLimit: 40,
  revealedWords: new Set(),
  grammarSource: 'all',
  grammarSearch: '',
  grammarLimit: 15,
  phraseLimit: 24,
  examScope: 'all',
  examType: 'all',
  quizSession: null,
  reviewRevealed: false,
  importText: '',
  importPreview: null,
  modalWordKey: null
};

const $ = id => document.getElementById(id);

let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function applyTheme() {
  const theme = store.getProgress().settings.theme || 'light';
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  const sidebarBtn = $('themeToggle');
  if (sidebarBtn) sidebarBtn.textContent = isDark ? '☀️ 切換淺色模式' : '🌙 切換深色模式';
  const mobileBtn = $('mobileThemeToggle');
  if (mobileBtn) mobileBtn.textContent = isDark ? '☀️' : '🌙';
  const desktopBtn = $('desktopThemeToggle');
  if (desktopBtn) desktopBtn.textContent = isDark ? '☀️ 淺色' : '🌙 深色';
}

function closeDrawer() {
  $('sidebar')?.classList.remove('open');
  $('drawerBackdrop')?.classList.remove('open');
}

function navigate(view) {
  uiState.view = view;
  closeDrawer();
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function startQuiz(mode) {
  const lessons = store.getCurriculum().lessons;
  const progress = store.getProgress();
  let items = [];

  if (mode === 'wrong') {
    const mistakes = store.getLatestMistakes();
    items = mistakes
      .map(a => {
        const lesson = store.getLesson(a.lessonId);
        const q = lesson?.quiz.find(x => x.id === a.questionId);
        return lesson && q ? { lesson, q } : null;
      })
      .filter(Boolean);
  } else {
    const scopeLessons = uiState.examScope === 'all'
      ? lessons
      : lessons.filter(l => l.id === uiState.examScope);

    const attemptedKeys = new Set(progress.attempts.map(a => `${a.lessonId}::${a.questionId}`));
    items = scopeLessons
      .flatMap(lesson => (lesson.quiz || []).map(q => ({ lesson, q })))
      .filter(item => uiState.examType === 'all' || item.q.type === uiState.examType)
      .filter(item => mode !== 'unanswered' || !attemptedKeys.has(`${item.lesson.id}::${item.q.id}`));
  }

  if (!items.length) {
    showToast('目前篩選條件下沒有可作答的題目。');
    return;
  }

  uiState.quizSession = {
    items,
    index: 0,
    selected: null,
    graded: false,
    correctCount: 0
  };
  document.activeElement?.blur?.();
  navigate('exam');
}

function openWordModal(word) {
  const key = normalizeWordKey(word);
  store.markWordSeen(key);
  const entry = store.getMasterVocabulary().find(v => v.key === key);
  if (!entry) return;
  uiState.modalWordKey = key;
  const modal = $('wordModal');
  modal.innerHTML = renderWordModalContent(entry, store.getWordState(key));
  if (!modal.open) modal.showModal();
}

function refreshModalIfOpen() {
  const modal = $('wordModal');
  if (modal?.open && uiState.modalWordKey) {
    const entry = store.getMasterVocabulary().find(v => v.key === uiState.modalWordKey);
    if (entry) {
      modal.innerHTML = renderWordModalContent(entry, store.getWordState(uiState.modalWordKey));
    }
  }
}

function renderNav() {
  const dueCount = store.getDueWords().length;
  const wrongCount = store.getLatestMistakes().length;

  $('sidebarNav').innerHTML = NAV_ITEMS.map(item => {
    let badge = '';
    if (item.id === 'review' && (dueCount + wrongCount) > 0) {
      badge = `<span class="nav-badge">${dueCount + wrongCount}</span>`;
    }
    return `<button type="button" class="nav-btn ${uiState.view === item.id ? 'active' : ''}" data-nav="${item.id}">
      <span>${item.label}</span>
      ${badge}
    </button>`;
  }).join('');

  $('mobileTabbar').innerHTML = NAV_ITEMS.filter(i => i.mobile).map(item => `
    <button type="button" class="${uiState.view === item.id ? 'active' : ''}" data-nav="${item.id}">
      <span>${item.short}</span>
    </button>
  `).join('');

  const currentItem = NAV_ITEMS.find(i => i.id === uiState.view);
  $('breadcrumb').textContent = `English Cinematic Universe 英文學習中心 / ${currentItem?.label || ''}`;
  $('mobileTitle').textContent = currentItem?.label || 'English Cinematic Universe';
  $('storageBadge').textContent = store.isStorageOK ? '本機儲存正常（私有）' : '本機儲存受限，請匯出備份';
}

function render() {
  applyTheme();
  renderNav();

  const viewMap = {
    home: () => renderHome(store, uiState),
    cinema: () => renderCinema(store, uiState),
    press: () => renderPress(store, uiState),
    vocab: () => renderVocab(store, uiState),
    grammar: () => renderGrammar(store, uiState),
    exam: () => renderExam(store, uiState),
    review: () => renderReview(store, uiState),
    analytics: () => renderAnalytics(store),
    data: () => renderData(store, uiState)
  };

  const content = (viewMap[uiState.view] || viewMap.home)();
  $('app').innerHTML = `
    ${content}
    <footer class="footer-note">
      <span>English Cinematic Universe 英文學習中心 · Schema v2.0</span>
      <span>教材與個人紀錄分離儲存於瀏覽器本機 · 不串接外部 AI API</span>
    </footer>
  `;
}

// Event Delegation
document.addEventListener('click', async e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.id === 'menuBtn') {
    $('sidebar')?.classList.toggle('open');
    $('drawerBackdrop')?.classList.toggle('open');
    return;
  }

  if (btn.id === 'closeDrawerBtn') {
    closeDrawer();
    return;
  }

  if (btn.id === 'backToTopBtn') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (btn.id === 'themeToggle' || btn.hasAttribute('data-toggle-theme')) {
    const cur = store.getProgress().settings.theme || 'light';
    store.updateSettings({ theme: cur === 'dark' ? 'light' : 'dark' });
    applyTheme();
    return;
  }

  const d = btn.dataset;

  if (d.nav) {
    navigate(d.nav);
    return;
  }

  if (d.openLesson) {
    store.setActiveLesson(d.openLesson);
    navigate(d.targetView || 'cinema');
    return;
  }

  if (d.openWord) {
    openWordModal(d.openWord);
    return;
  }

  if (d.rateWord !== undefined && d.level !== undefined) {
    const isDelayed = d.delayed === '1';
    store.rateWord(d.rateWord, Number(d.level), { isDelayedReview: isDelayed });
    if (isDelayed) {
      uiState.reviewRevealed = false;
      showToast('已更新延遲回想與複習排程');
    } else {
      showToast('已更新單字熟練度');
    }
    refreshModalIfOpen();
    render();
    return;
  }

  if (d.speak) {
    const s = store.getProgress().settings;
    const res = speakText(d.speak, { accent: s.accent, rate: s.speechRate });
    if (!res.ok) showToast(res.error);
    return;
  }

  if (d.revealWord) {
    if (uiState.revealedWords.has(d.revealWord)) uiState.revealedWords.delete(d.revealWord);
    else uiState.revealedWords.add(d.revealWord);
    render();
    return;
  }

  if (d.startLessonQuiz) {
    uiState.examScope = d.startLessonQuiz;
    uiState.examType = 'all';
    uiState.quizSession = null;
    navigate('exam');
    return;
  }

  if (d.startTypeQuiz) {
    uiState.examScope = 'all';
    uiState.examType = d.startTypeQuiz;
    uiState.quizSession = null;
    navigate('exam');
    return;
  }

  if (d.startQuiz) {
    startQuiz(d.startQuiz);
    return;
  }

  if (d.quizOption !== undefined && uiState.quizSession && !uiState.quizSession.graded) {
    uiState.quizSession.selected = Number(d.quizOption);
    render();
    return;
  }

  if (d.loadExample) {
    const map = {
      patch: EXAMPLE_PATCH_EP01,
      episode: EXAMPLE_NEW_EPISODE,
      press: EXAMPLE_PRESS_ARTICLE
    };
    const obj = map[d.loadExample];
    if (obj) {
      uiState.importText = JSON.stringify(obj, null, 2);
      uiState.importPreview = store.previewImport(uiState.importText);
      render();
      showToast('已載入範例並產生預覽');
    }
    return;
  }

  if (d.copyText) {
    try {
      await navigator.clipboard.writeText(d.copyText);
      showToast('已複製到剪貼簿');
    } catch {
      showToast('無法自動複製，請手動選取文字複製');
    }
    return;
  }

  switch (d.act) {
    case 'closeModal':
      $('wordModal')?.close();
      uiState.modalWordKey = null;
      render();
      break;
    case 'toggleHighlight':
      uiState.highlight = !uiState.highlight;
      render();
      break;
    case 'toggleSummary':
      uiState.showSummary = !uiState.showSummary;
      render();
      break;
    case 'speakArticle': {
      const lesson = store.getLesson(d.lessonId);
      const s = store.getProgress().settings;
      const res = speakText(lesson.article, { accent: s.accent, rate: s.speechRate });
      if (!res.ok) showToast(res.error);
      break;
    }
    case 'stopSpeak':
      stopSpeaking();
      break;
    case 'saveReading':
    case 'markReadingDone': {
      const understanding = Number($('understandingRange')?.value ?? 50);
      const notes = $('readingNotes')?.value ?? '';
      store.saveReadingFeedback(d.lessonId, {
        understanding,
        notes,
        done: d.act === 'markReadingDone' ? true : undefined
      });
      showToast(d.act === 'markReadingDone' ? '已標記完成閱讀並儲存自評' : '已儲存閱讀自評與筆記');
      render();
      break;
    }
    case 'toggleVocabMask':
      uiState.vocabMask = !uiState.vocabMask;
      uiState.revealedWords.clear();
      render();
      break;
    case 'loadMoreVocab':
      uiState.vocabLimit = (uiState.vocabLimit || 40) + 40;
      render();
      break;
    case 'showAllVocab':
      uiState.vocabLimit = 99999;
      render();
      break;
    case 'loadMoreGrammar':
      uiState.grammarLimit = (uiState.grammarLimit || 15) + 15;
      render();
      break;
    case 'loadMorePhrases':
      uiState.phraseLimit = (uiState.phraseLimit || 24) + 24;
      render();
      break;
    case 'openSchemaModal': {
      const modal = $('schemaModal');
      if (modal) {
        modal.innerHTML = renderSchemaModalContent();
        if (!modal.open) modal.showModal();
      }
      break;
    }
    case 'closeSchemaModal':
      $('schemaModal')?.close();
      break;
    case 'goDataWithPressExample':
      uiState.importText = JSON.stringify(EXAMPLE_PRESS_ARTICLE, null, 2);
      uiState.importPreview = store.previewImport(uiState.importText);
      navigate('data');
      break;
    case 'quizSubmit': {
      const z = uiState.quizSession;
      if (!z || z.graded || z.selected === null) return;
      const { lesson, q } = z.items[z.index];
      const ok = z.selected === q.answer;
      z.graded = true;
      if (ok) z.correctCount++;
      store.recordQuizAttempt({
        lessonId: lesson.id,
        questionId: q.id,
        type: q.type,
        word: q.word,
        selected: z.selected,
        correct: ok
      });
      render();
      break;
    }
    case 'quizNext':
      if (uiState.quizSession) {
        uiState.quizSession.index++;
        uiState.quizSession.selected = null;
        uiState.quizSession.graded = false;
        document.activeElement?.blur?.();
        render();
      }
      break;
    case 'quizReset':
      uiState.quizSession = null;
      render();
      break;
    case 'revealReviewCard':
      uiState.reviewRevealed = true;
      render();
      break;
    case 'previewImport': {
      const text = $('importJsonText')?.value || '';
      uiState.importText = text;
      if (!text.trim()) {
        showToast('請先選擇 JSON 檔案或貼上 JSON 內容');
        return;
      }
      uiState.importPreview = store.previewImport(text);
      render();
      break;
    }
    case 'clearImport':
      uiState.importText = '';
      uiState.importPreview = null;
      render();
      break;
    case 'cancelPreview':
      uiState.importPreview = null;
      render();
      break;
    case 'confirmImport': {
      if (!uiState.importText.trim()) return;
      const res = store.applyImport(uiState.importText);
      if (res.ok) {
        const lastId = res.preview.items[res.preview.items.length - 1]?.id;
        if (lastId) store.setActiveLesson(lastId);
        uiState.importPreview = null;
        uiState.importText = '';
        showToast('教材已無損合併匯入，原有學習紀錄完整保留！');
        render();
      } else {
        uiState.importPreview = res.preview;
        render();
      }
      break;
    }
    case 'exportFull':
      downloadJson(store.exportFullBackup(), `ecu-full-backup-${new Date().toISOString().slice(0, 10)}.json`);
      showToast('已下載完整備份');
      break;
    case 'exportCurriculum':
      downloadJson(store.exportCurriculum(), `ecu-curriculum-${new Date().toISOString().slice(0, 10)}.json`);
      showToast('已下載教材庫備份');
      break;
    case 'exportProgress':
      downloadJson(store.exportProgress(), `ecu-progress-${new Date().toISOString().slice(0, 10)}.json`);
      showToast('已下載個人學習紀錄備份');
      break;
    case 'restoreBackup': {
      const file = $('restoreFileInput')?.files?.[0];
      if (!file) {
        showToast('請先選擇備份 JSON 檔案');
        return;
      }
      try {
        const text = await file.text();
        if (!window.confirm('確定要還原這份備份嗎？對應的本機資料將被取代。')) return;
        const res = store.restoreBackup(text);
        if (res.ok) {
          uiState.quizSession = null;
          showToast(`已成功還原（類型：${res.restored}）`);
          render();
        } else {
          showToast(res.error);
        }
      } catch (err) {
        showToast(`讀取備份失敗：${err.message}`);
      }
      break;
    }
    case 'resetProgress':
      if (window.confirm('確定只重設個人學習紀錄（熟練度、作答紀錄、自評）？已匯入的教材會完整保留。')) {
        store.resetProgressOnly();
        uiState.quizSession = null;
        showToast('已重設個人學習紀錄，教材庫未受影響');
        render();
      }
      break;
  }
});

$('drawerBackdrop')?.addEventListener('click', closeDrawer);

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'understandingRange') {
    const valEl = $('understandingVal');
    if (valEl) valEl.textContent = `${t.value}%`;
  } else if (t.id === 'vocabSearchInput') {
    const pos = t.selectionStart;
    uiState.vocabSearch = t.value;
    uiState.vocabLimit = 40;
    render();
    const el = $('vocabSearchInput');
    if (el) {
      el.focus();
      el.setSelectionRange(pos, pos);
    }
  } else if (t.id === 'grammarSearchInput') {
    const pos = t.selectionStart;
    uiState.grammarSearch = t.value;
    uiState.grammarLimit = 15;
    uiState.phraseLimit = 24;
    render();
    const el = $('grammarSearchInput');
    if (el) {
      el.focus();
      el.setSelectionRange(pos, pos);
    }
  } else if (t.id === 'importJsonText') {
    uiState.importText = t.value;
  }
});

document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'lessonTrackSelect') {
    uiState.lessonTrack = t.value;
    render();
    document.getElementById('lessonTrackSelect')?.focus();
  } else if (t.id === 'lessonTopicSelect') {
    uiState.lessonTopic = t.value;
    render();
    document.getElementById('lessonTopicSelect')?.focus();
  } else if (t.id === 'dailyGoalInput') {
    const val = Math.max(15, Math.min(80, Number(t.value) || 40));
    store.updateSettings({ dailyNewWordGoal: val });
    showToast(`每日新詞目標已更新為 ${val} 詞`);
    render();
  } else if (t.id === 'accentSelect') {
    store.updateSettings({ accent: t.value });
    showToast(`朗讀口音已切換為 ${t.value === 'en-GB' ? '英式 (UK)' : '美式 (US)'}`);
  } else if (t.id === 'vocabFilterSelect') {
    uiState.vocabFilter = t.value;
    uiState.vocabLimit = 40;
    render();
  } else if (t.id === 'vocabSourceSelect') {
    uiState.vocabSource = t.value;
    uiState.vocabLimit = 40;
    render();
  } else if (t.id === 'grammarSourceSelect') {
    uiState.grammarSource = t.value;
    uiState.grammarLimit = 15;
    uiState.phraseLimit = 24;
    render();
  } else if (t.id === 'examScopeSelect') {
    uiState.examScope = t.value;
    render();
  } else if (t.id === 'examTypeSelect') {
    uiState.examType = t.value;
    render();
  } else if (t.id === 'importFileInput') {
    const file = t.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      uiState.importText = text;
      uiState.importPreview = store.previewImport(text);
      render();
      showToast(`已讀取 ${file.name} 並產生匯入預覽`);
    } catch (err) {
      showToast(`檔案讀取失敗：${err.message}`);
    }
  }
});

window.addEventListener('scroll', () => {
  const bar = $('readProgressBar');
  if (bar) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
    bar.style.width = `${pct}%`;
  }
  const topBtn = $('backToTopBtn');
  if (topBtn) {
    topBtn.hidden = window.scrollY < 450;
  }
});

render();
