import {mysteryLesson} from './mystery-files.js?v=20261215-audio1';
import {getAccent} from './human-audio.js?v=20261217-voice14';
import { readingStats, studioLog } from './studios.js?v=20261215-audio1';
import { practiceHistory } from './skill-lab.js?v=20261215-audio1';
import { getGrammarMistakes } from './academy.js?v=20261215-audio1';
import { renderJourney } from './journey.js?v=20261215-audio1';
import { getEpisodeCover } from './episode-covers.js?v=20261215-audio1';
import { exportMenu } from './newspaper.js?v=20261224-read2';
import { getPressCover } from './press-covers.js?v=20261215-audio1';
import { LEVEL_LABELS } from './store.js?v=20261224-safe1';
import { QUIZ_TYPES, SCHEMA_VERSION, normalizeWordKey } from './schema.js?v=20261215-audio1';
import { getPosterForSeries } from './ui-shared.js?v=20261215-audio1';

export const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

export const NAV_ITEMS = [
  { id: 'home', label: '首頁總覽', mobile: true, short: '首頁' },
  { id: 'cinema', label: 'Cinema 劇集閱讀', mobile: true, short: '劇集' },
  { id:'mystery',label:'懸疑推理解謎',mobile:false,short:'解謎' },
  { id: 'press', label: 'Press 外刊閱讀', mobile: false, short: '外刊' },
  { id: 'novels', label: 'Novel 小說書庫', mobile: true, short: '小說' },
  { id: 'game', label: 'Game Arena 打怪', mobile: true, short: '打怪' },
  { id: 'missions', label: 'Story Quests 劇情任務', mobile: false, short: '任務' },
  { id: 'vocab', label: 'Vocabulary 詞彙探索', mobile: false, short: '詞庫' },
  { id: 'grammar', label: 'Grammar Academy 文法學院', mobile: false, short: '文法' },
  { id: 'exam', label: 'Exam Centre', mobile: true, short: '測驗' },
  { id: 'toeic', label: 'TOEIC 閱讀救援', mobile: false, short: '多益' },
  { id: 'listening', label: 'Listening Lab 聽力', mobile: false, short: '聽力' },
  { id: 'recall', label: 'Word Summoning 詞彙遊戲', mobile: false, short: '拼字' },
  { id: 'studio', label: 'Reading Studio 閱讀室', mobile: false, short: '閱讀' },
  { id: 'british', label: 'British English Club 英式英文', mobile: false, short: '英式' },
  { id: 'ielts', label: 'IELTS Academic 雅思', mobile: false, short: '雅思' },
  { id: 'toefl', label: 'TOEFL iBT 托福', mobile: false, short: '托福' },
  { id: 'review', label: 'Review 間隔複習', mobile: false, short: '複習' },
  { id: 'analytics', label: 'Analytics 分析', mobile: false, short: '分析' },
  { id: 'data', label: '資料與匯入', mobile: false, short: '匯入' }
];

// LAB is stored as cinema for Schema v2.0 compatibility, but belongs in Press.
export const isLabReading = l => /^LAB-/i.test(l.episode || '') || /^press-lab-/i.test(l.id || '');
export const isPressReading = l => l.kind === 'press' || isLabReading(l);
const byEpisode = (a,b) => String(a.episode || a.id).localeCompare(String(b.episode || b.id), undefined, { numeric: true });

const LEVEL_NEXT = ['重測', '+1天', '+3天', '+7天'];
export function renderLevelButtons(word, state, { isDelayedReview = false } = {}) {
  return `<div class="row" role="group" aria-label="熟練度評級">
    ${LEVEL_LABELS.map((label, idx) => {
      const selected = state.seen && state.level === idx;
      return `<button type="button" class="btn sm ${selected ? 'selected' : ''}" data-rate-word="${esc(word)}" data-level="${idx}" data-delayed="${isDelayedReview ? '1' : '0'}">${label} · ${LEVEL_NEXT[idx]}</button>`;
    }).join('')}
  </div>`;
}

export function highlightArticleParagraph(lesson, paragraph, highlightEnabled) {
  const formMap = new Map();
  for (const w of lesson.words || []) {
    for (const form of [w.word, ...(w.forms || [])]) {
      if (form) formMap.set(form.toLowerCase(), w.word);
    }
  }
  const keys = [...formMap.keys()].sort((a, b) => b.length - a.length);
  if (!keys.length) return esc(paragraph);

  const pattern = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`\\b(${pattern})\\b`, 'gi');

  let out = '';
  let last = 0;
  for (const m of paragraph.matchAll(re)) {
    out += esc(paragraph.slice(last, m.index));
    const canonical = formMap.get(m[0].toLowerCase());
    // A span, because iPhone Safari does not let a reader select text inside a button.
    out += `<span role="button" tabindex="0" class="word-hit ${highlightEnabled ? '' : 'off'}" data-open-word="${esc(canonical)}" data-lesson-id="${esc(lesson.id)}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(paragraph.slice(last));
}

const TRACK_NAMES = { TOEIC:'TOEIC 多益', IELTS:'IELTS 雅思', TOEFL:'TOEFL 托福', EVERYDAY:'日常英文', ACADEMIC:'學術英文', 'BRITISH ENGLISH':'英式英文' };
const tagName = t => TRACK_NAMES[t] || t;
export function inferLessonLevel(lesson) {
  const code = String(lesson.episode || lesson.id || '').toUpperCase();
  if (/^(BRIT|STORY)/.test(code)) return 'B1 進階';
  if (/^(PRESS|LAB)/.test(code)) return 'C1 高階';
  if (/^(EXP)/.test(code)) return 'B2–C1 學術';
  return 'B2 中高階';
}
function renderStudyTags(lesson, includeTopics = true) {
  return `<div class="row mt-sm" style="gap:5px">
    <span class="tag ok">${esc(inferLessonLevel(lesson))}</span>
    ${(lesson.tracks || []).map(t => `<span class="tag">${esc(tagName(t))}</span>`).join('')}
    ${includeTopics ? (lesson.topics || []).map(t => `<span class="tag neutral">${esc(t)}</span>`).join('') : ''}
  </div>`;
}
export function renderHome(store, uiState = {}) {
  const curriculum = store.getCurriculum();
  const progress = store.getProgress();
  const active = store.getActiveLesson();
  const vocab = store.getMasterVocabulary();
  const due = store.getDueWords();
  const mistakes = store.getLatestMistakes();
  const pacing = store.getPacingRecommendation();

  const verifiedAttempts = progress.attempts.length;
  const verifiedCorrect = progress.attempts.filter(a => a.correct).length;
  const verifiedRate = verifiedAttempts ? `${Math.round((verifiedCorrect / verifiedAttempts) * 100)}%` : '尚無作答';
  const seenCount = vocab.filter(v => v.state.seen).length;
  const cinemaLessons = curriculum.lessons.filter(l => !isPressReading(l));
  const pressLessons = curriculum.lessons.filter(isPressReading);
  const pendingUnverified = progress.unverifiedNotes.filter(n => n.status === 'unverified');
  const trackOptions = [...new Set(curriculum.lessons.flatMap(l => l.tracks || []))];
  const topicOptions = [...new Set(curriculum.lessons.flatMap(l => l.topics || []))].sort((a,b)=>a.localeCompare(b,'zh-Hant'));
  const track = trackOptions.includes(uiState.lessonTrack) ? uiState.lessonTrack : 'all';
  const topic = topicOptions.includes(uiState.lessonTopic) ? uiState.lessonTopic : 'all';
  const filteredLessons = curriculum.lessons.filter(l => (track === 'all' || (l.tracks || []).includes(track)) && (topic === 'all' || (l.topics || []).includes(topic)));

  return `
    <section class="card hub-heading"><div class="eyebrow">LIBRARY OVERVIEW</div><h1>完整教材總覽</h1><p>查找所有教材、檢視閱讀紀錄與每日新詞設定。其他功能已整合至各自的學習中心。</p></section>
    <section class="stat-grid" aria-label="學習摘要指標">
      <div class="stat-card">
        <div class="stat-label">累計詞彙（跨集去重）</div>
        <div class="stat-value">${vocab.length}</div>
        <div class="stat-sub">已接觸 ${seenCount} 詞</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">今日待複習</div>
        <div class="stat-value">${due.length}</div>
        <div class="stat-sub">錯題待訂正 ${mistakes.length} 題</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">正式測驗作答</div>
        <div class="stat-value">${verifiedAttempts}</div>
        <div class="stat-sub">正式正確率：${verifiedRate}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${esc(active.episode||active.id)} 閱讀自評</div>
        <div class="stat-value">${progress.reading[active.id]?.understanding !== undefined ? esc(progress.reading[active.id].understanding)+'%' : '—'}</div>
        <div class="stat-sub">主觀自評（與測驗分開）</div>
      </div>
    </section>

    <div class="grid-2">
      <section class="card">
        <div class="row between">
          <h2>我的教材庫</h2>
          <button type="button" class="btn sm" data-nav="data">+ 匯入 JSON</button>
        </div>
        <div class="stack mt-sm">
          <label class="small muted" for="lessonTrackSelect">學習方向</label>
          <select id="lessonTrackSelect" class="field" style="width:100%">
            <option value="all">全部學習方向（${curriculum.lessons.length} 篇）</option>
            ${trackOptions.map(t => {
              const cnt = curriculum.lessons.filter(l => (l.tracks || []).includes(t)).length;
              return `<option value="${esc(t)}" ${track === t ? 'selected' : ''}>${esc(tagName(t))}（${cnt} 篇）</option>`;
            }).join('')}
          </select>
          <label class="small muted" for="lessonTopicSelect">跨領域主題</label>
          <select id="lessonTopicSelect" class="field" style="width:100%">
            <option value="all">全部主題（${curriculum.lessons.length} 篇）</option>
            ${topicOptions.map(t => {
              const cnt = curriculum.lessons.filter(l => (l.topics || []).includes(t)).length;
              return `<option value="${esc(t)}" ${topic === t ? 'selected' : ''}>${esc(t)}（${cnt} 篇）</option>`;
            }).join('')}
          </select>
          <p class="small muted mb-0">符合條件：${filteredLessons.length} / ${curriculum.lessons.length} 篇 · 考試標籤為練習方向（多數單元同時涵蓋多項考試能力），非官方考題。</p>
        </div>
        ${filteredLessons.length ? filteredLessons.map(l => {
          const rd = progress.reading[l.id];
          const split = store.getLessonVocabularySplit(l.id);
          return `<div class="list-row row between">
            <div>
              <div class="row">
                <span class="tag ${isPressReading(l) ? 'warn' : ''}">${esc(l.episode || l.id)}</span>
                <strong>${esc(l.title)}</strong>
              </div>
              ${renderStudyTags(l)}
              <div class="small muted mt-sm">${split.fresh.length} 新詞 · ${split.review.length} 複習詞 · ${l.phrases.length} 片語 · ${l.grammar.length} 文法 · ${l.quiz.length} 題 · ${rd?.done ? '已完成閱讀' : `自評 ${rd?.understanding ?? '—'}%`}</div>
            </div>
            <button type="button" class="btn sm" data-open-lesson="${esc(l.id)}" data-target-view="${isPressReading(l) ? 'press' : 'cinema'}">開啟</button>
          </div>`;
        }).join('') : '<p class="small muted mt-md">沒有符合條件的教材，請切換篩選條件。</p>'}
      </section>

      <section class="card">
        <h2>每日新詞節奏與學習基準</h2>
        <div class="row mt-sm">
          <label for="dailyGoalInput" class="small"><strong>每日新詞接觸目標（建議 30–50）</strong></label>
          <input id="dailyGoalInput" class="field" type="number" min="15" max="80" step="5" value="${progress.settings.dailyNewWordGoal}" style="width:86px">
          <span class="small muted">詞 / 日</span>
        </div>
        <div class="callout info mt-sm">
          <strong>延遲回想節奏建議：</strong>${esc(pacing.message)}
        </div>
        ${pendingUnverified.length ? `
          <div class="callout">
            <strong>未驗證紀錄說明：</strong>${esc(pendingUnverified[0].note)}
          </div>
        ` : ''}
      </section>
    </div>
  `;
}

function renderReadingWorkspace(store, lesson, uiState) {
  const progress = store.getProgress();
  const rd = progress.reading[lesson.id] || { understanding: 50, notes: '', done: false };
  const split = store.getLessonVocabularySplit(lesson.id);
  const wordCount = lesson.article.trim() ? lesson.article.trim().split(/\s+/).length : 0;
  const hasStrongLanguage = /\b(fuck|fucking|fucked|shit|bullshit|bastard)\b/i.test(lesson.article || '');

  if (isPressReading(lesson)) return renderPressFeature(lesson, uiState, {split, wordCount, hasStrongLanguage}) + renderReadingAfter(lesson, uiState, rd, split) + '</div>';

  return `
    <div class="reading-container">
      <section class="card">
        <div class="row between">
          <div>
            <div class="eyebrow">${esc(lesson.series || (lesson.kind === 'press' ? 'PRESS' : 'CINEMA'))} · ${esc(lesson.episode || lesson.id)}</div>
            <h1>${esc(lesson.title)}</h1>
          </div>
        </div>
        ${(()=>{const cover=isPressReading(lesson)?getPressCover(lesson.episode):getEpisodeCover(lesson.episode);return cover?`<div class="press-reading-cover"><img src="${esc(cover.src)}" alt="" width="640" height="380" decoding="async" fetchpriority="high"><span>${esc(cover.label)}</span></div>`:''})()}
        ${renderStudyTags(lesson)}
        <p class="small muted mt-sm mb-0">學習方向標籤代表適合練習的英文能力；非官方試題或難度認證。</p>

        ${hasStrongLanguage ? '<div class="callout"><strong>語言提示：</strong>本篇含劇集口語粗話（保留黑色幽默原劇語氣）。</div>' : ''}
        ${isLabReading(lesson) ? '<div class="callout"><strong>自編仿外刊｜非真實新聞</strong> · 人物、案例及事件為學習用虛構內容。</div>' : ''}
        ${lesson.sourceUrl && /^https?:\/\//i.test(lesson.sourceUrl) ? `
          <div class="callout info">
            <strong>${isLabReading(lesson) ? '延伸閱讀（非本文原文）：' : '原文來源（教材為改寫）：'}</strong>${esc(lesson.sourceName || '參考資料')} ${lesson.publishedAt ? `(${esc(lesson.publishedAt)})` : ''} ·
            <a href="${esc(lesson.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(lesson.sourceUrl)} ↗</a>
          </div>
        ` : ''}

        <div class="row small muted">
          <span class="tag ok">${split.fresh.length} 個新增詞彙</span>
          <span class="tag neutral">${split.review.length} 個舊詞複習</span>
          <span class="tag neutral">${lesson.phrases.length} 個片語</span>
          <span>約 ${wordCount} 字</span>
        </div>

        <div class="row mt-md">
          <button type="button" class="btn sm ${uiState.highlight ? 'selected' : ''}" data-act="toggleHighlight">${uiState.highlight ? '單字標記：開' : '單字標記：關'}</button>
          <button type="button" class="btn sm ${uiState.showSummary ? 'selected' : ''}" data-act="toggleSummary">${uiState.showSummary ? '隱藏中文摘要' : '顯示中文摘要'}</button>
          <button type="button" class="btn sm" data-act="speakArticle" data-lesson-id="${esc(lesson.id)}">▶ 朗讀全文</button>
          <button type="button" class="btn sm" data-act="stopSpeak">■ 停止</button>
          <button type="button" class="btn sm" data-act="openGlobalDictionary">查字典</button><button type="button" class="btn sm" data-act="openPronunciation" data-lesson-id="${esc(lesson.id)}">跟讀錄音</button><button type="button" class="btn sm" data-open-studio="${esc(lesson.id)}">沉浸閱讀工作室 →</button>
          <select id="accentSelect" class="field" aria-label="真人發音口音" style="padding:5px 9px;font-size:12.5px">
            ${[['en-GB','英式 (UK)'],['en-US','美式 (US)'],['compare','英美比較'],['mixed','多口音']].map(([v,t])=>`<option value="${v}" ${getAccent()===v?'selected':''}>${t}</option>`).join('')}
          </select>
        </div>

        ${uiState.showSummary && lesson.summary?.length ? `
          <div class="callout mt-sm">
            <strong>中文劇情／重點摘要</strong>
            <ul style="margin:6px 0 0;padding-left:18px">
              ${lesson.summary.map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="reading-progress" aria-hidden="true"><span id="readProgressBar" style="width:0%"></span></div>
        <p class="small muted mb-0">閱讀建議：先流暢讀完語境，遇到卡住的高亮詞再點擊查看英英解釋、繁中、搭配詞與發音。</p>
      </section>

      <section class="card reader-page" data-paper="auto">
        <article class="article-body novel-body lesson-reader-text">
          ${lesson.article.split(/\n\s*\n/).map((p,i) => p.trim() === '---' ? '<hr>' : `<div class="reading-paragraph"><p>${highlightArticleParagraph(lesson, p, uiState.highlight)}</p></div>`).join('')}
        </article>
        <div class="eyebrow mt-md">END OF ${esc(lesson.episode || lesson.id)}</div>
        ${lesson.quiz?.length ? `
          <div class="callout info mt-md">
            <strong>讀完了嗎？馬上驗收理解程度</strong>
            <p class="small muted mt-sm mb-0">做完本篇 ${lesson.quiz.length} 題理解與詞彙檢核，確認剛才真的看懂而不是只看過。</p>
            <div class="row mt-sm">
              <button type="button" class="btn primary sm" data-start-lesson-quiz="${esc(lesson.id)}">開始本篇理解測驗（${lesson.quiz.length} 題）→</button>
              <button type="button" class="btn sm" data-reading-deck>複習本篇詞卡 →</button>
            </div>
          </div>
        ` : ''}
      </section>

      ${renderReadingAfter(lesson, uiState, rd, split)}
    </div>
  `;
}

// Vocabulary, phrases, self-rating and notes: shared by every lesson reader.
function renderReadingAfter(lesson, uiState, rd, split) {
  return `
      <section class="card">
        <h2>本篇詞彙 · 混合學習</h2>
        <p class="small muted">新詞與已收錄詞在同一個流程回想；也可以直接點字查看解釋。</p>
        <div class="row"><button class="btn primary" data-reading-deck>本篇詞卡 →</button></div>
        <details class="mt-md" data-reader-panel="lesson-vocab" ${uiState.readerPanels?.["lesson-vocab"]===false?"":"open"}><summary>完整本篇詞彙（${(split.fresh.length+split.review.length)} 詞）</summary><div class="row mt-sm" style="flex-wrap:wrap;gap:6px">${[...split.fresh,...split.review].map(w=>`<button type="button" class="btn sm" data-open-word="${esc(w.word)}" data-lesson-id="${esc(lesson.id)}">${esc(w.word)}</button>`).join('')||'<span class="small muted">無</span>'}</div></details>
      </section>

      ${lesson.phrases?.length ? `
        <details class="card reader-panel" data-reader-panel="lesson-phrases" ${uiState.readerPanels?.["lesson-phrases"]===false?"":"open"}><summary>本篇核心片語（${lesson.phrases.length}）</summary><div class="reader-panel-content">
          ${lesson.phrases.map(p => `
            <div class="list-row row between">
              <div>
                <strong>${esc(p.phrase)}</strong> · <span>${esc(p.zh)}</span>
                <div class="small muted">${esc(p.example)}</div>
              </div>
              <button type="button" class="btn sm" data-speak="${esc(p.phrase)}">🔊</button>
            </div>
          `).join('')}
        </div></details>
      ` : ''}

      <section class="card">
        <div class="row between">
          <h2>閱讀主觀自評與筆記</h2>
          <span class="tag neutral">主觀自評（不混入測驗正確率）</span>
        </div>
        <div class="stack mt-sm">
          <label for="understandingRange">
            本篇理解程度自評：<strong id="understandingVal">${rd.understanding ?? 50}%</strong>
            ${rd.isInitialSelfAssessment ? '<span class="small muted">（初始基準）</span>' : ''}
          </label>
          <input id="understandingRange" type="range" min="0" max="100" step="5" value="${rd.understanding ?? 50}">
          <label for="readingNotes" class="small">閱讀筆記／感想／卡關句紀錄</label>
          <textarea id="readingNotes" class="field" placeholder="記錄不懂的語境、心得或吐槽...">${esc(rd.notes || '')}</textarea>
          <div class="row">
            <button type="button" class="btn" data-act="saveReading" data-lesson-id="${esc(lesson.id)}">儲存自評與筆記</button>
            <button type="button" class="btn primary" data-act="markReadingDone" data-lesson-id="${esc(lesson.id)}">${rd.done ? '已完成閱讀 ✓' : '標記閱讀完成'}</button>
            <button type="button" class="btn" data-start-lesson-quiz="${esc(lesson.id)}">練習本篇測驗（${lesson.quiz.length} 題）→</button>
          </div>
        </div>
      </section>
  `;
}

// Press lessons read as a magazine feature: cover, headline, story, then the study tools.
function renderPressFeature(lesson, uiState, {split, wordCount, hasStrongLanguage}) {
  const cover = getPressCover(lesson.episode), lab = isLabReading(lesson);
  const paragraphs = lesson.article.split(/\n\s*\n/).map(p => p.trim());
  const opening = paragraphs.findIndex(p => p.length > 140 && /^[A-Za-z]/.test(p) && !/^[A-Z][A-Z-]+ [A-Z]/.test(p));
  const paragraphClass = (p, i) => i === opening ? ' pf-opening' : /^[A-Z][A-Z-]+ [A-Z]{2}/.test(p) ? ' pf-note' : '';
  return `
    <div class="reading-container press-feature">
      <header class="pf-head">
        <div class="pf-cover">
          ${cover ? `<img src="${esc(cover.src)}" alt="" width="640" height="380" decoding="async" fetchpriority="high">` : ''}
          <span class="pf-name">Island Review</span>
        </div>
        <p class="pf-kicker">${esc(cover?.label || lesson.series || 'PRESS')}</p>
        <h1>${esc(lesson.title)}</h1>
        ${cover ? `<p class="pf-deck">${esc(cover.teaser)}</p>` : ''}
        <p class="pf-byline">${lab ? '<strong>自編仿外刊｜非真實新聞</strong> · ' : lesson.sourceName ? `<strong>教材改寫</strong>，資料來源 ${esc(lesson.sourceName)} · ` : ''}${wordCount} 字，約 ${Math.max(1, Math.round(wordCount / 200))} 分鐘</p>
        ${hasStrongLanguage ? '<div class="callout"><strong>語言提示：</strong>本篇含劇集口語粗話（保留黑色幽默原劇語氣）。</div>' : ''}
        <div class="pf-tools">
          <button type="button" class="btn sm" data-act="speakArticle" data-lesson-id="${esc(lesson.id)}">▶ 朗讀全文</button>
          <button type="button" class="btn sm" data-act="stopSpeak">■ 停止</button>
          <button type="button" class="btn sm ${uiState.highlight ? 'selected' : ''}" data-act="toggleHighlight">${uiState.highlight ? '單字標記：開' : '單字標記：關'}</button>
          ${exportMenu()}
          <details data-reader-panel="press-tools" ${uiState.readerPanels?.["press-tools"] ? 'open' : ''}><summary>更多工具</summary><div class="row">
            <select id="accentSelect" class="field" aria-label="真人發音口音" style="padding:5px 9px;font-size:12.5px">
            ${[['en-GB','英式 (UK)'],['en-US','美式 (US)'],['compare','英美比較'],['mixed','多口音']].map(([v,t])=>`<option value="${v}" ${getAccent()===v?'selected':''}>${t}</option>`).join('')}
          </select>
            <button type="button" class="btn sm ${uiState.showSummary ? 'selected' : ''}" data-act="toggleSummary">${uiState.showSummary ? '隱藏中文摘要' : '顯示中文摘要'}</button>
            <button type="button" class="btn sm" data-act="openGlobalDictionary">查字典</button>
            <button type="button" class="btn sm" data-act="openPronunciation" data-lesson-id="${esc(lesson.id)}">跟讀錄音</button>
            <button type="button" class="btn sm" data-open-studio="${esc(lesson.id)}">沉浸閱讀工作室 →</button>
          </div></details>
        </div>
        ${uiState.showSummary && lesson.summary?.length ? `
          <div class="callout mt-sm">
            <strong>中文劇情／重點摘要</strong>
            <ul style="margin:6px 0 0;padding-left:18px">
              ${lesson.summary.map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        <div class="reading-progress" aria-hidden="true"><span id="readProgressBar" style="width:0%"></span></div>
      </header>

      <section class="reader-page" data-paper="auto">
        <article class="article-body novel-body lesson-reader-text">
          ${paragraphs.map((p, i) => p === '---' ? '<hr>' : `<div class="reading-paragraph${paragraphClass(p, i)}"><p>${highlightArticleParagraph(lesson, p, uiState.highlight)}</p></div>`).join('')}
        </article>
        <div class="eyebrow mt-md">END OF ${esc(lesson.episode || lesson.id)}</div>
        ${lesson.quiz?.length ? `
          <div class="callout info mt-md">
            <strong>讀完了嗎？馬上驗收理解程度</strong>
            <p class="small muted mt-sm mb-0">做完本篇 ${lesson.quiz.length} 題理解與詞彙檢核，確認剛才真的看懂而不是只看過。</p>
            <div class="row mt-sm">
              <button type="button" class="btn primary sm" data-start-lesson-quiz="${esc(lesson.id)}">開始本篇理解測驗（${lesson.quiz.length} 題）→</button>
              <button type="button" class="btn sm" data-reading-deck>複習本篇詞卡 →</button>
            </div>
          </div>
        ` : ''}
      </section>

      <section class="card">
        <h2>關於這篇</h2>
        ${lab ? '<p class="mt-sm" data-press-source><strong>自編仿外刊｜非真實新聞</strong> · 人物、案例及事件為學習用虛構內容。</p>' : ''}
        ${lesson.sourceUrl && /^https?:\/\//i.test(lesson.sourceUrl) ? `
          <div class="callout info" data-press-source>
            <strong>${isLabReading(lesson) ? '延伸閱讀（非本文原文）：' : '原文來源（教材為改寫）：'}</strong>${esc(lesson.sourceName || '參考資料')} ${lesson.publishedAt ? `(${esc(lesson.publishedAt)})` : ''} ·
            <a href="${esc(lesson.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(lesson.sourceUrl)} ↗</a>
          </div>
        ` : ''}
        <div class="mt-sm">${renderStudyTags(lesson)}</div>
        <p class="small muted mt-sm">學習方向標籤代表適合練習的英文能力；非官方試題或難度認證。</p>
        <div class="row small muted">
          <span class="tag ok">${split.fresh.length} 個新增詞彙</span>
          <span class="tag neutral">${split.review.length} 個舊詞複習</span>
          <span class="tag neutral">${lesson.phrases.length} 個片語</span>
          <span>約 ${wordCount} 字</span>
        </div>
        <p class="small muted mb-0">${esc(lesson.series || 'PRESS')} · ${esc(lesson.episode || lesson.id)}。閱讀建議：先流暢讀完語境，遇到卡住的標記詞再點擊查看英英解釋、繁中、搭配詞與發音。</p>
      </section>
`;
}

export function renderCinema(store, uiState, view='cinema') {
  const lessons = store.getCurriculum().lessons.filter(l => !isPressReading(l)&&(view==='mystery'?mysteryLesson(l):!mysteryLesson(l)));
  if (!lessons.length) {
    return `<section class="card empty-box"><h2>尚無劇集教材</h2><p>請前往「資料與匯入」加入劇集 JSON。</p><button type="button" class="btn primary" data-nav="data">前往匯入</button></section>`;
  }
  const selected = lessons.find(l=>l.id===uiState.readingId);
  if(selected){const i=lessons.indexOf(selected);return '<div class="row reading-nav"><button class="btn" data-reading-list="'+view+'">← 返回目錄</button>'+[lessons[i-1],lessons[i+1]].map((l,j)=>l?'<button class="btn" data-open-lesson="'+esc(l.id)+'" data-target-view="'+view+'">'+(j?'下一篇 →':'← 上一篇')+'</button>':'').join('')+'<span class="small muted">'+(i+1)+' / '+lessons.length+'</span></div>'+renderReadingWorkspace(store,selected,uiState);}
  const query=String(uiState.readingSearch||'').trim().toLowerCase();
  const active={id:''};
  const matches=lessons.filter(l=>[l.title,l.series,l.episode,...(l.topics||[])].join(' ').toLowerCase().includes(query));
  return `
    <div class="card">
      <div class="row"><input type="search" class="field" id="readingSearchInput" value="${esc(uiState.readingSearch||'')}" placeholder="搜尋標題、系列、主題"><button class="btn" data-reading-search>搜尋</button><button class="btn" data-reading-clear>清除</button></div><p class="small muted">符合 ${matches.length} 篇</p>
      <div class="row between">
        <strong class="small">依系列選擇劇集（共 ${lessons.length} 集）</strong>
        <button type="button" class="btn sm" data-nav="data">+ 匯入新集數</button>
      </div>
      ${(() => {
        const normSeries = s => (s === 'EVERYDAY STORIES' ? 'EVERYDAY STORIES｜獨立短篇' : (s || '獨立閱讀'));
        return [...new Set(matches.map(l => normSeries(l.series)))].map(series => {
          const items = matches.filter(l => normSeries(l.series) === series).sort(byEpisode);
          return `
            <div class="series-poster-block">
              <div class="series-poster-banner" style="--poster-img:url('${esc(getPosterForSeries(series, false))}')">
                <div class="eyebrow">CINEMA SERIES · ${items.length} EPISODES</div>
                <h3>${esc(series)}</h3>
              </div>
              <div class="series-poster-body press-gallery-body"><div class="press-gallery">
                ${items.map(l => renderPressCard(store,l,active.id,view)).join('')}
              </div></div>
            </div>`;
        }).join('');
      })()}
    </div>
    ${matches.length?'':'<div class="card empty-box">沒有符合的教材，請調整搜尋。</div>'}
  `;
}

function renderPressCard(store, lesson, activeId, view='press') {
  const cover=view!=='press'?getEpisodeCover(lesson.episode):getPressCover(lesson.episode);
  const rd=store.getProgress().reading[lesson.id];
  const n=lesson.article?.trim().split(/\s+/).filter(Boolean).length||0;
  const mins=Math.max(1,Math.ceil(n/100));
  const current=lesson.id===activeId;
  return `<button type="button" class="press-tile ${current?'selected':''}" data-open-lesson="${esc(lesson.id)}" data-target-view="${view}" data-scroll-reading="true" aria-pressed="${current}">
    <span class="press-art"><img src="${esc(cover?.src||getPosterForSeries(lesson.series,view==='press'))}" alt="" width="640" height="380" loading="lazy" decoding="async">
      <span class="press-art-label">${esc(cover?.label||(isLabReading(lesson)?'EDITORIAL LAB':'GLOBAL PRESS'))}</span>
      <span class="press-art-status">${rd?.done?'✓ 已完成':rd?.notes||rd?.understanding!==undefined?'閱讀紀錄已建立':'未標記完成'}</span>
    </span>
    <span class="press-tile-body">
      <span class="press-kicker">${esc(lesson.episode||lesson.id)} · ${view!=='press'?'劇集／獨立短篇':isLabReading(lesson)?'自編案例':lesson.sourceUrl?'真實來源改寫':'獨立閱讀'}</span>
      <strong class="press-title">${esc(lesson.title)}</strong>
      ${cover?.teaser?`<span class="press-teaser">${esc(cover.teaser)}</span>`:''}
      <span class="press-tile-topics">${(lesson.topics||[]).slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}</span>
      <span class="press-tile-meta">約 ${n} 字 · 預估初讀 ${mins} 分鐘</span>
      <span class="press-tile-cta">${current?'正在閱讀 →':'開始閱讀 →'}</span>
    </span>
  </button>`;
}

export function renderPress(store, uiState) {
  const pressLessons = store.getCurriculum().lessons.filter(isPressReading);
  if (!pressLessons.length) {
    return `
      <section class="card">
        <div class="eyebrow">PRESS READING ROOM</div>
        <h1>Press 外刊閱讀區</h1>
        <p class="muted">目前尚未匯入外刊或仿外刊教材。真實外刊可從教學聊天室產出含 <code>sourceUrl</code> 的外刊 JSON 後直接匯入，即可享有與 Cinema 相同的點字查詞、朗讀、文法與測驗體驗。</p>
        <div class="row mt-md">
          <button type="button" class="btn primary" data-act="goDataWithPressExample">載入外刊 JSON 範例並前往匯入 →</button>
          <button type="button" class="btn" data-nav="cinema">先閱讀 Cinema 劇集</button>
        </div>
      </section>
    `;
  }
  const selected = pressLessons.find(l=>l.id===uiState.readingId);
  if(selected){const i=pressLessons.indexOf(selected);return '<div class="row reading-nav press-nav"><button class="btn" data-reading-list="press">← 返回目錄</button>'+[pressLessons[i-1],pressLessons[i+1]].map((l,j)=>l?'<button class="btn" data-open-lesson="'+esc(l.id)+'" data-target-view="press">'+(j?'下一篇 →':'← 上一篇')+'</button>':'').join('')+'<span class="small muted">'+(i+1)+' / '+pressLessons.length+'</span></div>'+renderReadingWorkspace(store,selected,uiState);}
  const query=String(uiState.readingSearch||'').trim().toLowerCase();
  const active={id:''};
  const matches=pressLessons.filter(l=>[l.title,l.series,l.episode,...(l.topics||[])].join(' ').toLowerCase().includes(query));
  // The cover story is the first source-based piece not finished yet; searching goes straight to the contents.
  const covers=pressLessons.filter(l=>!isLabReading(l)&&getPressCover(l.episode)).sort(byEpisode);
  const lead=query?null:covers.find(l=>!store.getProgress().reading[l.id]?.done)||covers[0];
  const cover=lead&&getPressCover(lead.episode);
  return `
    <div class="magazine">
      ${lead?`<button type="button" class="mag-cover" data-open-lesson="${esc(lead.id)}" data-target-view="press" data-scroll-reading="true"><img src="${esc(cover.src)}" alt="" width="640" height="380" decoding="async" fetchpriority="high"><span class="mag-name" lang="en">Island Review</span><span class="mag-issue">外刊研究室</span><span class="mag-lead"><strong lang="en">${esc(lead.title)}</strong><span>${esc(cover.teaser)}</span><b>開始閱讀 →</b></span></button>`:''}
      <div class="mag-tools"><input type="search" class="field" id="readingSearchInput" aria-label="搜尋外刊" value="${esc(uiState.readingSearch||'')}" placeholder="搜尋標題、系列、主題"><button type="button" class="btn" data-reading-search>搜尋</button><button type="button" class="btn" data-reading-clear>清除</button><button type="button" class="btn" data-nav="data">+ 匯入外刊</button><p class="small muted">${query?`符合 ${matches.length} 篇`:`共 ${pressLessons.length} 篇`}</p></div>
      ${[['真實來源改寫','依據真實機構的公開資料改寫，不是原文。',matches.filter(l=>!isLabReading(l)&&l.sourceUrl)],['其他閱讀','考試型短文，以及沒有附來源網址的匯入教材。',matches.filter(l=>!isLabReading(l)&&!l.sourceUrl)],['自編仿外刊','ECU 原創練習，人物與事件為虛構。',matches.filter(isLabReading)]].map(([label,note,items])=>items.length?`
        <section class="mag-section"><h2>${label}</h2><p class="small muted">${note}</p><div class="press-gallery">${items.sort(byEpisode).map(l=>renderPressCard(store,l,active.id)).join('')}</div></section>`:'').join('')}
    </div>
    ${matches.length?'':'<div class="card empty-box">沒有符合的教材，請調整搜尋。</div>'}
  `;
}

export function renderVocab(store, uiState) {
  const lessons = store.getCurriculum().lessons;
  const master = store.getMasterVocabulary();
  const now = Date.now();
  const q = uiState.vocabSearch.trim().toLowerCase();

  const filtered = master.filter(v => {
    if (uiState.vocabSource === 'novel-vocab') {
      if (!v.isNovel) return false;
    } else if (uiState.vocabSource.startsWith('cat:')) {
      const targetCat = uiState.vocabSource.slice(4);
      if (!(v.categories || []).includes(targetCat)) return false;
    } else if (uiState.vocabSource !== 'all' && !v.sources.some(s => s.lessonId === uiState.vocabSource)) {
      return false;
    }
    if (uiState.vocabFilter === 'new' && v.state.seen) return false;
    if (uiState.vocabFilter === 'weak' && !(v.state.seen && v.state.level === 0)) return false;
    if (uiState.vocabFilter === 'due' && !(v.state.seen && v.state.dueAt <= now)) return false;
    if (uiState.vocabFilter === 'mastered' && !(v.state.seen && v.state.level === 3)) return false;
    if (q) {
      const hay = [v.word, v.en, v.zh, v.coll, ...(v.forms || []), ...(v.categories || [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const novelCount = master.filter(v => v.isNovel).length;
  const vocabLimit = uiState.vocabLimit || 40;
  const visibleVocab = filtered.slice(0, vocabLimit);
  const remainingVocab = Math.max(0, filtered.length - visibleVocab.length);

  return `
    <section class="hero-card hero-poster learning-hero" style="--hero-img:url('./assets/posters/royal-delusion.webp')"><div class="eyebrow">THE LEXICON · WORD COLLECTION</div><h1>Vocabulary 詞彙收藏館</h1><p>把每個遇見的英文單字變成你的收藏，從認得一路到能使用。</p><div class="row"><button class="btn primary" data-nav="review">開始記憶複習 →</button><button class="btn ghost" data-nav="game">詞彙冒險</button></div></section>
    <div class="collection-grid">${[['all','全部詞彙',master.length],['new','尚未評定',master.filter(v=>!v.state.seen).length],['due','今日待複習',master.filter(v=>v.state.seen&&v.state.dueAt<=now).length],['mastered','會使用',master.filter(v=>v.state.seen&&v.state.level===3).length]].map(([key,label,count])=>`<button class="collection-stat ${uiState.vocabFilter===key?'selected':''}" data-vocab-quick="${key}"><small>${label}</small><strong>${count}</strong></button>`).join('')}</div>
    <section class="card">
      <div class="row between">
        <div>
          <div class="eyebrow">CUMULATIVE VOCABULARY BANK</div>
          <h2>累計詞庫（跨集自動去重 · 含小說單字）</h2>
          <p class="small muted mb-0">以單字原型（lemma）跨集去重，保留所有劇集、外刊與小說來源標籤與統一的間隔複習熟練度。各分類可重疊，分類加總不等於去重總數。</p>
        </div>
        <button type="button" class="btn sm ${uiState.vocabMask ? 'selected' : ''}" data-act="toggleVocabMask">${uiState.vocabMask ? '遮蔽釋義：開（自測模式）' : '遮蔽釋義：關'}</button>
      </div>

      <div class="row mt-md">
        <input id="vocabSearchInput" class="field" placeholder="搜尋單字、英英、中文、搭配詞或分類..." value="${esc(uiState.vocabSearch)}" style="flex:1;min-width:200px">
        <select id="vocabFilterSelect" class="field" aria-label="熟練度篩選">
          <option value="all" ${uiState.vocabFilter === 'all' ? 'selected' : ''}>全部狀態 (${master.length})</option>
          <option value="new" ${uiState.vocabFilter === 'new' ? 'selected' : ''}>未評定</option>
          <option value="weak" ${uiState.vocabFilter === 'weak' ? 'selected' : ''}>不熟</option>
          <option value="due" ${uiState.vocabFilter === 'due' ? 'selected' : ''}>今日待複習</option>
          <option value="mastered" ${uiState.vocabFilter === 'mastered' ? 'selected' : ''}>會使用</option>
        </select>
        <select id="vocabSourceSelect" class="field" aria-label="來源與分類篩選">
          <option value="all" ${uiState.vocabSource === 'all' ? 'selected' : ''}>全部來源與分類</option>
          <option value="novel-vocab" ${uiState.vocabSource === 'novel-vocab' ? 'selected' : ''}>📚 小說單字（${novelCount} 詞）</option>
          ${lessons.map(l => `<option value="${esc(l.id)}" ${uiState.vocabSource === l.id ? 'selected' : ''}>${esc(l.episode || l.id)} · ${esc(l.title)}</option>`).join('')}
        </select>
        <span class="small muted">顯示 ${visibleVocab.length} / ${filtered.length} 詞</span>
      </div>
    </section>

    <div class="word-grid">
      ${visibleVocab.map(v => {
        const revealed = !uiState.vocabMask || uiState.revealedWords.has(v.key);
        const statusLabel = v.state.seen ? LEVEL_LABELS[v.state.level] : '未評定';
        const statusCls = !v.state.seen ? 'neutral' : v.state.level === 0 ? 'bad' : v.state.level === 3 ? 'ok' : '';
        return `
          <article class="word-card collection-word level-${v.state.seen?v.state.level:'new'}">
            <div class="word-card-head">
              <div>
                <h3 class="word-lemma">${esc(v.word)}</h3>
                <span class="small muted">${esc(v.pos)}</span>
                ${v.ipa ? `<span class="small muted"> · ${esc(v.ipa)}</span>` : ''}
                ${v.forms?.length ? `<span class="small muted"> · ${esc(v.forms.join(', '))}</span>` : ''}
              </div>
              <span class="tag ${statusCls}">${statusLabel}</span>
            </div>

            <div class="row">
              ${v.sources.map(s => `<span class="tag ${s.kind === 'novel' ? 'warn' : 'neutral'}">${esc(s.label)}</span>`).join('')}
              ${(v.categories || []).filter(c => c !== '小說單字').map(c => `<span class="tag">${esc(c)}</span>`).join('')}
              <button type="button" class="btn sm" data-speak="${esc(v.word)}" data-speak-accent="en-GB">🇬🇧 英</button>
              <button type="button" class="btn sm" data-speak="${esc(v.word)}" data-speak-accent="en-US">🇺🇸 美</button>
              ${uiState.vocabMask ? `<button type="button" class="btn sm" data-reveal-word="${esc(v.key)}">${revealed ? '隱藏釋義' : '翻開釋義'}</button>` : ''}
            </div>

            ${revealed ? `
              <div class="word-en">${esc(v.en)}</div>
              <div class="word-zh">${esc(v.zh)}</div>
              ${v.coll ? `<div><span class="word-coll">${esc(v.coll)}</span></div>` : ''}
              ${v.examples.map(ex => `<div class="word-example">${esc(ex.text)}</div>`).join('')}
            ` : `<div class="callout info mb-0">先回想這個字的英文釋義與用法，再點「翻開釋義」核對。</div>`}

            <div class="mt-sm">
              <button class="btn sm" data-open-word="${esc(v.word)}">查看詞義與收錄</button>
            </div>
          </article>
        `;
      }).join('') || `<div class="card empty-box" style="grid-column:1/-1">沒有符合條件的詞彙。</div>`}
    </div>

    ${remainingVocab > 0 ? `
      <div class="pagination-bar">
        <button type="button" class="btn primary" data-act="loadMoreVocab">載入更多（尚餘 ${remainingVocab} 詞）</button>
        <button type="button" class="btn" data-act="showAllVocab">顯示全部 ${filtered.length} 詞</button>
      </div>
    ` : ''}
  `;
}

export function renderGrammar(store, uiState) {
  const lessons = store.getCurriculum().lessons;
  const novelGrammar = store.getNovelGrammar();
  const isNovelOnly = uiState.grammarSource === 'novel-grammar';
  const targetLessons = isNovelOnly
    ? []
    : (uiState.grammarSource === 'all' ? lessons : lessons.filter(l => l.id === uiState.grammarSource));

  const q = (uiState.grammarSearch || '').trim().toLowerCase();

  const novelGrammarItems = (uiState.grammarSource === 'all' || isNovelOnly)
    ? novelGrammar.map(g => ({
        lesson: { id: 'novel-grammar', episode: g.bookTitle ? `小說｜${g.bookTitle}` : '小說文法', title: g.bookTitle || '小說文法', isNovel: true },
        g
      }))
    : [];

  const grammarItems = [
    ...novelGrammarItems,
    ...targetLessons.flatMap(l => (l.grammar || []).map(g => ({ lesson: l, g })))
  ].filter(({ lesson, g }) => {
    if (!q) return true;
    return [g.title, g.rule, g.example, g.note, lesson.episode, lesson.title].join(' ').toLowerCase().includes(q);
  });

  // Deduplicate / collapse repeated collocations across episodes (normalizing leading be/to)
  const phraseMap = new Map();
  for (const l of targetLessons) {
    for (const p of l.phrases || []) {
      const raw = String(p.phrase || '').trim();
      const key = raw.toLowerCase().replace(/^(?:be|to)\s+/, '');
      if (!key) continue;
      const label = l.episode || l.id;
      if (!phraseMap.has(key)) {
        phraseMap.set(key, {
          phrase: raw,
          zh: p.zh,
          sources: [label],
          examples: p.example ? [{ text: p.example, source: label }] : []
        });
      } else {
        const entry = phraseMap.get(key);
        if (raw.length > entry.phrase.length) entry.phrase = raw;
        if (!entry.sources.includes(label)) entry.sources.push(label);
        if (p.example && !entry.examples.some(e => e.text === p.example)) {
          entry.examples.push({ text: p.example, source: label });
        }
      }
    }
  }

  const phraseItems = [...phraseMap.values()].filter(p => {
    if (!q) return true;
    return [p.phrase, p.zh, ...p.sources, ...p.examples.map(e => e.text)].join(' ').toLowerCase().includes(q);
  });

  const grammarLimit = uiState.grammarLimit || 15;
  const phraseLimit = uiState.phraseLimit || 24;
  const visibleGrammar = grammarItems.slice(0, grammarLimit);
  const visiblePhrases = phraseItems.slice(0, phraseLimit);
  const remGrammar = Math.max(0, grammarItems.length - visibleGrammar.length);
  const remPhrases = Math.max(0, phraseItems.length - visiblePhrases.length);

  return `
    <section class="hero-card hero-poster learning-hero" style="--hero-img:url('./assets/posters/grammar-lab.webp')"><div class="eyebrow">SPELLBOOK · GRAMMAR LAB</div><h1>Grammar 句型魔法書</h1><p>從故事、外刊和小說拆解句型，再用實際例句驗證規則。</p><div class="row"><button class="btn primary" data-exam-quick="grammar">文法挑戰 →</button><button class="btn ghost" data-nav="missions">情境任務</button></div></section>
    <section class="card">
      <div class="row between">
        <div>
          <div class="eyebrow">GRAMMAR & COLLOCATION LAB</div>
          <h1>Grammar Lab 文法與片語實驗室</h1>
          <p class="small muted mb-0">將劇集與外刊出現的句構拆解成核心規則；重複出現的片語已自動合併為跨單元對照。</p>
        </div>
        <button type="button" class="btn primary sm" data-start-type-quiz="文法">練習文法題 →</button>
      </div>

      <div class="row mt-md">
        <input id="grammarSearchInput" class="field" placeholder="搜尋文法主題、規則、片語、中文或例句..." value="${esc(uiState.grammarSearch || '')}" style="flex:1;min-width:200px">
        <select id="grammarSourceSelect" class="field" aria-label="篩選單元">
          <option value="all" ${uiState.grammarSource === 'all' ? 'selected' : ''}>全部單元（${lessons.length} 篇＋小說文法 ${novelGrammar.length} 筆）</option>
          <option value="novel-grammar" ${uiState.grammarSource === 'novel-grammar' ? 'selected' : ''}>📚 小說文法（${novelGrammar.length} 筆）</option>
          ${lessons.map(l => `<option value="${esc(l.id)}" ${uiState.grammarSource === l.id ? 'selected' : ''}>${esc(l.episode || l.id)} · ${esc(l.title)}</option>`).join('')}
        </select>
      </div>
    </section>

    <section class="card">
      <div class="row between">
        <h2>文法主題（顯示 ${visibleGrammar.length} / ${grammarItems.length}）</h2>
      </div>
      ${visibleGrammar.map(({ lesson, g }) => `
        <div class="list-row">
          <div class="row between">
            <div>
              <span class="tag">${esc(lesson.episode || lesson.id)}</span>
              <strong style="margin-left:6px;font-size:16px">${esc(g.title)}</strong>
            </div>
            <button type="button" class="btn sm" data-speak="${esc(g.example)}">🔊 朗讀例句</button>
          </div>
          <p class="mt-sm" style="margin-bottom:6px">${esc(g.rule)}</p>
          <div class="word-example">${esc(g.example)}</div>
          ${g.note ? `<p class="small muted mt-sm mb-0">補充：${esc(g.note)}</p>` : ''}
        </div>
      `).join('') || '<p class="muted">沒有符合條件的文法筆記。</p>'}
      ${remGrammar > 0 ? `
        <div class="pagination-bar">
          <button type="button" class="btn sm" data-act="loadMoreGrammar">載入更多文法（尚餘 ${remGrammar} 筆）</button>
        </div>
      ` : ''}
    </section>

    <section class="card">
      <div class="row between">
        <h2>片語與固定搭配（跨篇去重 · 顯示 ${visiblePhrases.length} / ${phraseItems.length}）</h2>
        <button type="button" class="btn sm" data-start-type-quiz="片語">練習片語題 →</button>
      </div>
      ${visiblePhrases.map(p => `
        <div class="list-row row between">
          <div>
            <div class="row" style="gap:5px;margin-bottom:4px">
              ${p.sources.map(src => `<span class="tag neutral">${esc(src)}</span>`).join('')}
              <strong>${esc(p.phrase)}</strong> · ${esc(p.zh)}
            </div>
            ${p.examples.slice(0, 2).map(ex => `<div class="small muted">${esc(ex.text)}${p.sources.length > 1 ? ` <span class="muted">(${esc(ex.source)})</span>` : ''}</div>`).join('')}
          </div>
          <button type="button" class="btn sm" data-speak="${esc(p.phrase)}">🔊</button>
        </div>
      `).join('') || '<p class="muted">沒有符合條件的片語資料。</p>'}
      ${remPhrases > 0 ? `
        <div class="pagination-bar">
          <button type="button" class="btn sm" data-act="loadMorePhrases">載入更多片語（尚餘 ${remPhrases} 筆）</button>
        </div>
      ` : ''}
    </section>
  `;
}

export function renderExam(store, uiState) {
  const lessons = store.getCurriculum().lessons;
  const progress = store.getProgress();
  const session = uiState.quizSession;

  if (!session) {
    const scopeLessons = uiState.examScope === 'all'
      ? lessons
      : lessons.filter(l => l.id === uiState.examScope);

    const pool = scopeLessons.filter(l=>!uiState.examTrack||uiState.examTrack==='all'||l.tracks?.includes(uiState.examTrack)).flatMap(l =>
      (l.quiz || []).map(q => ({ lesson: l, q }))
    ).filter(item => uiState.examType === 'all' || item.q.type === uiState.examType);

    const attemptedKeys = new Set(progress.attempts.map(a => `${a.lessonId}::${a.questionId}`));
    const unansweredCount = pool.filter(x => !attemptedKeys.has(`${x.lesson.id}::${x.q.id}`)).length;
    const wrongCount = store.getLatestMistakes().length;

    return `
      <section class="hero-card hero-poster learning-hero" style="--hero-img:url('./assets/posters/the-experiment.webp')"><div class="eyebrow">THE EXAM CHAMBER</div><h1>Exam Centre 英文訓練場</h1><p>選擇考試方向，短輪次專注挑戰。所有原有題目與作答紀錄保留。</p></section>
      <section class="card"><div class="eyebrow">SPECIALIST STUDIOS</div><h2>專項練習</h2><div class="row"><button class="btn primary" data-nav="toeic">TOEIC Part 5 / 6 / 7 →</button><button class="btn" data-nav="listening">盲聽與聽寫 →</button><button class="btn" data-nav="recall">單字主動回想 →</button><button class="btn" data-nav="ielts">IELTS 專項 →</button><button class="btn" data-nav="toefl">TOEFL 2026 專項 →</button></div><p class="small muted">獨立原創題庫與作答紀錄，既有文章測驗仍可在下方使用。</p></section>
      <div class="exam-mode-grid">${[['all','綜合英文','全部現有教材'],['TOEIC','TOEIC','職場與商務英文'],['IELTS','IELTS','議題與閱讀理解'],['TOEFL','TOEFL','學術英文'],['EVERYDAY','日常英文','生活與對話']].map(([key,label,desc])=>`<button class="exam-mode ${(uiState.examTrack||'all')===key?'selected':''}" data-exam-track="${key}"><strong>${label}</strong><small>${desc}</small></button>`).join('')}</div>
      <div class="quiz-box">
        <section class="card">
          <div class="eyebrow">EXAM CENTRE · ONE QUESTION AT A TIME</div>
          <h1>測驗中心</h1>
          <p class="muted">涵蓋詞彙、文法、片語、閱讀理解與同義改寫。採「一次一題」模式，<strong>送出作答後才會顯示正確答案與解析</strong>，並即時寫入本機正式作答紀錄。</p>

          <div class="row mt-md">
            <label class="small">範圍
              <select id="examScopeSelect" class="field" style="margin-left:6px">
                <option value="all" ${uiState.examScope === 'all' ? 'selected' : ''}>全部教材</option>
                ${lessons.map(l => `<option value="${esc(l.id)}" ${uiState.examScope === l.id ? 'selected' : ''}>${esc(l.episode || l.id)} · ${esc(l.title)} (${l.quiz.length}題)</option>`).join('')}
              </select>
            </label>
            <label class="small">題型
              <select id="examTypeSelect" class="field" style="margin-left:6px">
                <option value="all" ${uiState.examType === 'all' ? 'selected' : ''}>全部題型</option>
                ${QUIZ_TYPES.map(t => `<option value="${esc(t)}" ${uiState.examType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
              </select>
            </label>
          </div>

          <label class="small">本輪題數 <select id="examCountSelect" class="field">${[5,10,20,0].map(n=>`<option value="${n}" ${(uiState.examCount??10)===n?'selected':''}>${n||'全部符合題目'}</option>`).join('')}</select></label>
          <p class="small muted">考試方向按教材標籤篩選，並非完整官方模擬試題；錯題重測維持全站範圍。</p>
          <div class="callout info mt-md">
            目前篩選題池：<strong>${pool.length} 題</strong>（其中尚未作答 ${unansweredCount} 題；全站錯題待訂正 ${wrongCount} 題）。
          </div>

          <div class="row mt-md">
            <button type="button" class="btn primary" data-start-quiz="unanswered" ${unansweredCount === 0 ? 'disabled' : ''}>練習未作答題目 (${unansweredCount})</button>
            <button type="button" class="btn" data-start-quiz="all" ${pool.length === 0 ? 'disabled' : ''}>全部題目 (${pool.length})</button>
            <button type="button" class="btn" data-start-quiz="wrong" ${wrongCount === 0 ? 'disabled' : ''}>錯題重測 (${wrongCount})</button>
          </div>
        </section>
      </div>
    `;
  }

  if (session.index >= session.items.length) {
    const rate = session.items.length ? Math.round((session.correctCount / session.items.length) * 100) : 0;
    return `
      <div class="quiz-box">
        <section class="card">
          <div class="eyebrow">SESSION COMPLETE</div>
          <h1>本輪測驗完成</h1>
          <div class="stat-value" style="font-size:44px;color:var(--brand);margin:12px 0">${session.correctCount} / ${session.items.length} <span class="small muted">(${rate}%)</span></div>
          <p class="small muted">本輪經過時間：約 ${Math.max(0,Math.round(((session.finishedAt||Date.now())-(session.startedAt||Date.now()))/1000))} 秒（含閱讀、思考及解析時間）。</p>
          <p class="muted">本輪所有作答已作為「正式可核實紀錄」寫入個人學習進度，並同步更新至 Analytics 與錯題本。</p>
          <div class="row mt-md">
            <button type="button" class="btn primary" data-act="quizReset">返回測驗設定</button>
            <button type="button" class="btn" data-nav="review">前往錯題與複習</button>
            <button type="button" class="btn" data-nav="analytics">查看 Analytics</button>
          </div>
        </section>
      </div>
    `;
  }

  const { lesson, q } = session.items[session.index];
  const pct = Math.round((session.index / session.items.length) * 100);
  const isCorrect = session.graded && session.selected === q.answer;

  return `
    <div class="quiz-box">
      <section class="card">
        <div class="row between">
          <div class="row">
            <span class="tag">${esc(q.type)}</span>
            <span class="tag neutral">${esc(lesson.episode || lesson.id)} · ${esc(q.id)}</span>
          </div>
          <span class="small muted">第 ${session.index + 1} / ${session.items.length} 題</span>
        </div>

        <div class="reading-progress"><span style="width:${pct}%"></span></div>

        ${q.type==='閱讀'?`<details class="quest-passage" open><summary>閱讀資料</summary><div style="white-space:pre-wrap">${esc(lesson.article)}</div></details>`:''}
        <p class="quiz-question">${esc(q.q)}</p>

        <div role="radiogroup" aria-label="作答選項">
          ${q.options.map((opt, idx) => {
            let cls = '';
            const isChosen = !session.graded && idx === session.selected;
            if (session.graded) {
              if (idx === q.answer) cls = 'good';
              else if (idx === session.selected) cls = 'bad';
            } else if (isChosen) {
              cls = 'chosen';
            }
            return `<button type="button" role="radio" aria-checked="${idx === session.selected ? 'true' : 'false'}" class="quiz-option ${cls}" data-quiz-option="${idx}" ${session.graded ? 'disabled' : ''}>
              <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${esc(opt)}</span>
              ${session.graded && idx === q.answer ? '<span class="quiz-option-check">✓ 正解</span>' : session.graded && idx === session.selected ? '<span class="quiz-option-check">✕ 你的選擇</span>' : isChosen ? '<span class="quiz-option-check">✓ 已選</span>' : ''}
            </button>`;
          }).join('')}
        </div>

        ${session.graded ? `
          <div class="callout ${isCorrect ? 'ok' : 'bad'} mt-md">
            <strong>${isCorrect ? '✓ 答對了！' : `✕ 這題答錯了（正確答案：${String.fromCharCode(65 + q.answer)}）`}</strong>
            <p class="mt-sm mb-0">${esc(q.explain)}</p>
            ${q.word ? (() => {
              const ws = store.getWordState(q.word);
              return `<div class="row mt-sm">${ws.seen
                ? `<span class="small muted">✓「${esc(q.word)}」已在記憶寶庫中</span>`
                : `<button type="button" class="btn sm" data-enroll-word="${esc(q.word)}">＋將「${esc(q.word)}」加入記憶寶庫</button>`}
                <button type="button" class="btn sm" data-open-word="${esc(q.word)}">查看單字卡</button></div>`;
            })() : ''}
          </div>
          <div class="row between mt-md">
            <button type="button" class="btn primary" data-act="quizNext">${session.index + 1 < session.items.length ? '下一題 →' : '查看本輪成績 →'}</button>
            <button type="button" class="btn" data-act="quizReset">結束本輪</button>
          </div>
        ` : `
          <div class="row between mt-md">
            <button type="button" class="btn primary" data-act="quizSubmit" ${session.selected === null ? 'disabled' : ''}>提交答案並查看解析</button>
            <button type="button" class="btn" data-act="quizReset">離開測驗</button>
          </div>
        `}
      </section>
    </div>
  `;
}

export function renderReview(store, uiState) {
  const due = store.getDueWords();
  const mistakes = store.getLatestMistakes();
  const grammarMistakes = getGrammarMistakes();
  const totalMistakes = mistakes.length + grammarMistakes.length;
  const pacing = store.getPacingRecommendation();
  const currentDue = due[0] || null;

  return `
    <section class="hero-card hero-poster learning-hero" style="--hero-img:url('./assets/posters/game-arena.webp')"><div class="eyebrow">MEMORY VAULT · REVIEW</div><h1>記憶寶庫</h1><p>你的到期詞彙與錯題都在這裡，逐一翻開回想，把陌生變成熟悉。</p><div class="row"><span class="tag neutral">待複習 ${due.length} 詞</span><span class="tag neutral">錯題 ${totalMistakes} 題</span></div></section>
    <section class="card">
      <div class="eyebrow">SPACED REPETITION & MISTAKE NOTEBOOK</div>
      <h2>間隔複習與錯題本</h2>
      <div class="callout info mb-0">
        <strong>排程規則：</strong>不熟（立即重測）· 認得（+1 天）· 熟悉（+3 天）· 會使用（+7 天）。<br>
        <strong>延遲回想建議：</strong>${esc(pacing.message)}
      </div>
    </section>

    <div class="grid-2">
      <section class="card">
        <div class="row between">
          <h2>今日到期詞彙（${due.length}）</h2>
          ${currentDue ? `<div class="row" style="gap:6px"><button type="button" class="btn sm" data-speak="${esc(currentDue.word)}" data-speak-accent="en-GB">🇬🇧 英</button><button type="button" class="btn sm" data-speak="${esc(currentDue.word)}" data-speak-accent="en-US">🇺🇸 美</button></div>` : ''}
        </div>
        ${currentDue ? `
          <div style="padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--surface-alt);margin-top:10px">
            <div class="row between">
              <span class="tag neutral">${esc(currentDue.pos)}</span>
              <span class="small muted">來源：${esc(currentDue.sources.map(s => s.label).join(', '))}</span>
            </div>
            <h3 style="font-family:var(--font-serif);font-size:30px;margin:10px 0 4px">${esc(currentDue.word)}</h3>
            ${currentDue.ipa ? `<p class="small muted" style="margin:0 0 8px">${esc(currentDue.ipa)}</p>` : ''}
            ${uiState.reviewRevealed ? `
              <p class="word-en" style="margin-bottom:4px">${esc(currentDue.en)}</p>
              <p class="word-zh" style="margin-bottom:8px">${esc(currentDue.zh)}</p>
              ${currentDue.coll ? `<div style="margin-bottom:8px"><span class="word-coll">${esc(currentDue.coll)}</span></div>` : ''}
              ${currentDue.examples[0] ? `<div class="word-example">${esc(currentDue.examples[0].text)}</div>` : ''}
              <div class="mt-md">
                <div class="small muted" style="margin-bottom:6px">回想結果評級（將更新延遲回想率）：</div>
                ${renderLevelButtons(currentDue.word, currentDue.state, { isDelayedReview: true })}
              </div>
            ` : `
              <p class="small muted">先在腦中回想英文解釋與搭配詞，再翻開核對。</p>
              <button type="button" class="btn primary mt-sm" data-act="revealReviewCard">翻開解釋</button>
            `}
          </div>
          ${due.length > 1 ? `<p class="small muted mt-sm mb-0">佇列中尚有 ${due.length - 1} 個到期詞彙。</p>` : ''}
        ` : `<div class="empty-box">目前沒有到期的複習詞彙。可到劇集閱讀或詞庫標記單字熟練度。</div>`}
      </section>

      <section class="card">
        <div class="row between">
          <h2>尚未訂正的錯題（${totalMistakes}）</h2>
          <button type="button" class="btn primary sm" data-start-quiz="wrong" ${mistakes.length === 0 ? 'disabled' : ''}>教材錯題重測 →</button>
        </div>
        ${mistakes.map(a => {
          const lesson = store.getLesson(a.lessonId);
          const q = lesson?.quiz.find(item => item.id === a.questionId);
          if (!q) return '';
          return `
            <div class="list-row">
              <div class="row">
                <span class="tag bad">${esc(q.type)}</span>
                <span class="tag neutral">${esc(lesson.episode || lesson.id)} · ${esc(q.id)}</span>
              </div>
              <p style="margin:6px 0 4px;font-weight:600">${esc(q.q)}</p>
              <div class="small muted">上次選擇：${esc(q.options[a.selected] || '—')} · 正解：${esc(q.options[q.answer])}</div>
              <div class="small mt-sm">${esc(q.explain)}</div>
            </div>
          `;
        }).join('')}
        ${grammarMistakes.map(g => `
          <div class="list-row">
            <div class="row between">
              <div class="row"><span class="tag bad">文法學院</span><span class="tag neutral">${esc(g.zh)} · ${esc(g.topic)}</span></div>
              <button type="button" class="btn sm" data-academy-study="${esc(g.skill)}">洗牌重練 →</button>
            </div>
            <p style="margin:6px 0 4px;font-weight:600">${esc(g.stem)}</p>
            <div class="small muted">上次選擇：${esc(g.options?.[g.choice] || '—')} · 正解：<strong>${esc(g.options?.[g.answer] || '—')}</strong></div>
            <div class="small mt-sm">${esc(g.why)}</div>
          </div>
        `).join('')}
        ${totalMistakes === 0 ? '<div class="empty-box">目前沒有未訂正的錯題。</div>' : ''}
      </section>
    </div>
  `;
}

export function renderAnalytics(store) {
  const curriculum = store.getCurriculum();
  const progress = store.getProgress();
  const vocab = store.getMasterVocabulary();
  const pacing = store.getPacingRecommendation();

  const attempts = progress.attempts;
  const totalAttempts = attempts.length;
  const totalCorrect = attempts.filter(a => a.correct).length;
  const overallRate = totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const skillRecords=Object.values(practiceHistory()),read=readingStats(),outputs=Object.values(studioLog()).filter(x=>['output','retell'].includes(x.kind)&&x.text?.trim()).length;
  const modes=[...new Set(skillRecords.map(x=>x.mode))];

  const byType = QUIZ_TYPES.map(t => {
    const list = attempts.filter(a => a.type === t);
    const ok = list.filter(a => a.correct).length;
    return { type: t, total: list.length, ok, pct: list.length ? Math.round((ok / list.length) * 100) : 0 };
  });

  const levelCounts = [
    { label: '未評定', count: vocab.filter(v => !v.state.seen).length },
    { label: '不熟', count: vocab.filter(v => v.state.seen && v.state.level === 0).length },
    { label: '認得', count: vocab.filter(v => v.state.seen && v.state.level === 1).length },
    { label: '熟悉', count: vocab.filter(v => v.state.seen && v.state.level === 2).length },
    { label: '會使用', count: vocab.filter(v => v.state.seen && v.state.level === 3).length }
  ];

  return `
    <section class="card">
      <div class="eyebrow">ANALYTICS · VERIFIED VS. SELF-ASSESSMENT</div>
      <h1>學習分析（實際作答與主觀自評分離）</h1>
      <p class="small muted mb-0">為避免高估掌握度，本頁嚴格區分「系統可核實之正式測驗紀錄」與「主觀閱讀自評／未驗證對話紀錄」。</p>
    </section>

    <section class="card"><div class="eyebrow">STUDIO REPORT · MEASURED ACTIVITY</div><h2>專項學習與閱讀紀錄</h2><div class="skill-results"><div><small>專項作答次數</small><strong>${skillRecords.length}</strong></div><div><small>自選全文閱讀字數</small><strong>${read.words.toLocaleString()}</strong></div><div><small>已保存英文輸出</small><strong>${outputs}</strong></div></div><p class="small muted">閱讀字數及速度依自行啟停的全文計時；不等於理解速度或獨立不重複字數。專項正確率與正式考試分數分開。</p><h3>專項作答</h3>${modes.map(m=>{const rows=skillRecords.filter(x=>x.mode===m),ok=rows.filter(x=>x.correct&&!x.hint).length;return `<div class="bar-row"><span>${esc(m)}</span><div class="bar-track"><div class="bar-fill ok" style="width:${Math.round(ok/rows.length*100)}%"></div></div><span class="small">${ok}/${rows.length} 無提示答對</span></div>`}).join('')||'<p class="small muted">尚未有專項作答。</p>'}<h3>最近閱讀速度</h3>${read.last.map(t=>`<div class="list-row row between"><span>${esc(store.getLesson(t.lessonId)?.episode||t.lessonId)} · ${esc(t.level)} · ${t.words} 字</span><span>${Math.round(t.words*60/t.seconds)} WPM · ${Math.round(t.seconds)} 秒</span></div>`).join('')||'<p class="small muted">尚未完成閱讀計時。</p>'}</section>
    <div class="grid-2">
      <section class="card">
        <div class="row between">
          <h2>一、實際測驗表現（已核實）</h2>
          <span class="tag ok">Verified Only</span>
        </div>
        <div class="row mt-sm" style="gap:24px">
          <div>
            <div class="small muted">正式作答題數</div>
            <div class="stat-value">${totalAttempts}</div>
          </div>
          <div>
            <div class="small muted">累計正確率</div>
            <div class="stat-value">${overallRate !== null ? overallRate + '%' : '—'}</div>
          </div>
        </div>

        <h3 class="mt-md">各題型正確率</h3>
        ${byType.map(row => `
          <div class="bar-row">
            <span>${esc(row.type)}</span>
            <div class="bar-track"><div class="bar-fill ok" style="width:${row.total ? row.pct : 0}%"></div></div>
            <span class="small muted" style="text-align:right">${row.total ? `${row.ok}/${row.total} (${row.pct}%)` : '0 題'}</span>
          </div>
        `).join('')}

        <h3 class="mt-md">最近正式作答紀錄</h3>
        ${attempts.slice(-8).reverse().map(a => `
          <div class="list-row row between small">
            <div>
              <span class="tag ${a.correct ? 'ok' : 'bad'}">${a.correct ? '✓ 正確' : '× 錯誤'}</span>
              <strong style="margin-left:6px">${esc(a.lessonId)} · ${esc(a.questionId)}</strong>
              <span class="muted">(${esc(a.type)}${a.word ? ` / ${esc(a.word)}` : ''})</span>
            </div>
            <span class="muted">${esc(a.date)}</span>
          </div>
        `).join('') || '<p class="small muted">尚未在本站完成任何正式測驗題。請至 Exam Centre 開始作答。</p>'}
      </section>

      <div class="stack">
        <section class="card">
          <div class="row between">
            <h2>二、未驗證基準備註</h2>
            <span class="tag warn">Unverified</span>
          </div>
          ${progress.unverifiedNotes.map(n => `
            <div class="callout ${n.status === 'unverified' ? '' : 'ok'} mb-0">
              <strong>${esc(n.lessonId)} · ${esc(n.questionId)} (${esc(n.word)}) — ${n.status === 'unverified' ? '未驗證' : '已由本站正式作答覆蓋驗證'}</strong>
              <p class="mt-sm mb-0">${esc(n.note)}</p>
            </div>
          `).join('')}
        </section>

        <section class="card">
          <div class="row between">
            <h2>三、主觀自評與詞彙接觸</h2>
            <span class="tag neutral">Self-Assessment</span>
          </div>
          <h3>各篇閱讀理解自評</h3>
          ${curriculum.lessons.map(l => {
            const rd = progress.reading[l.id];
            const val = rd?.understanding ?? 0;
            return `
              <div class="bar-row">
                <span>${esc(l.episode || l.id)}</span>
                <div class="bar-track"><div class="bar-fill amber" style="width:${rd ? val : 0}%"></div></div>
                <span class="small muted" style="text-align:right">${rd ? `${val}%` : '未自評'}</span>
              </div>
            `;
          }).join('')}

          <h3 class="mt-md">詞彙熟練度分佈（共 ${vocab.length} 詞）</h3>
          ${levelCounts.map(item => {
            const pct = vocab.length ? Math.round((item.count / vocab.length) * 100) : 0;
            return `
              <div class="bar-row">
                <span>${esc(item.label)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                <span class="small muted" style="text-align:right">${item.count} 詞 (${pct}%)</span>
              </div>
            `;
          }).join('')}

          <div class="callout info mt-md mb-0">
            <strong>每日新詞目標：${progress.settings.dailyNewWordGoal} 詞</strong><br>
            ${esc(pacing.message)}
          </div>
        </section>
      </div>
    </div>
  `;
}

export function renderData(store, uiState) {
  const p = uiState.importPreview;
  let lastBackupAt = null;
  try {
    const raw = localStorage.getItem('ecu_last_full_backup_at_v1');
    if (raw && Number.isFinite(Date.parse(raw))) lastBackupAt = Date.parse(raw);
  } catch {}
  const backupAgeDays = lastBackupAt ? Math.floor((Date.now() - lastBackupAt) / 86400000) : null;
  const needsBackup = backupAgeDays === null || backupAgeDays >= 7;
  const chatPrompt = `請依 English Cinematic Universe Schema v${SCHEMA_VERSION} 產出合法 JSON（只輸出 JSON，不要加註解）：
- 新集數或外刊：包含 schemaVersion: "2.0", kind ("cinema" 或 "press"), id（穩定唯一 ID 如 "ep02"）, series, episode, title, tracks（TOEIC、IELTS、TOEFL、EVERYDAY、ACADEMIC、BRITISH ENGLISH，可複選）, topics（可選，繁中主題陣列）, article, summary[], words[{word,pos,en,zh,coll,example,forms}], phrases[[phrase,zh,example]], grammar[{id,title,rule,example,note}], quiz[{id,type,word,q,options[4],answer(0-3),explain}]。若為外刊（kind: "press"）須附 sourceName、sourceUrl、publishedAt。
- 既有關卡增補單字或題目：包含 schemaVersion: "2.0", mode: "merge", id: "ep01", words: [...], quiz: [...]（題號 id 須不重複，例如 q13、q14）。`;

  return `
    <section class="card">
      <div class="eyebrow">EXTENSIBLE CURRICULUM & PRIVATE BACKUP</div>
      <h2>教材與學習紀錄</h2>
      <p class="small muted mb-0">教材庫（<code>ecu_curriculum_v2</code>）與個人學習進度（<code>ecu_progress_v2</code>）完全分離。匯入新集數、外刊或既有集數增補題目時，依穩定 ID 去重更新，<strong>絕不覆蓋你的作答紀錄與單字熟練度</strong>。</p>
      ${needsBackup ? `<div class="callout warn mt-sm mb-0"><div class="row between"><div><strong>💾 備份提醒：</strong>${backupAgeDays === null ? '尚未在此裝置建立過裝置 JSON 備份。' : `距離上次裝置 JSON 備份已過 ${backupAgeDays} 天。`}所有紀錄存於本機瀏覽器，建議定期匯出！</div><button type="button" class="btn primary sm" data-act="exportFull">立即匯出裝置 JSON 備份</button></div></div>` : `<div class="callout ok mt-sm mb-0">✓ 最近一次裝置 JSON 備份：${new Date(lastBackupAt).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}（${backupAgeDays} 天前）</div>`}
    </section>

    <section class="card">
      <h2>1. 匯入教材 JSON 或 ZIP</h2>
      <p class="small muted">完全相容 v1（原始 <code>EP01_lesson.json</code>）與 v2（新劇集、外刊、既有集數增補 Patch、多集教材包）。</p>

      <div class="row mt-sm">
        <p class="small">教材 ZIP 可放子資料夾，最多 100 份 ECU 教材 JSON，解壓後共 10 MB。其他檔案會略過。選檔後先預覽，確認才匯入。音檔請用上方「影音收藏與私人音樂」。</p><input type="file" id="importFileInput" class="field" accept=".json,application/json,.zip,application/zip">
        <button type="button" class="btn sm" data-load-example="patch">載入 EP.01 增補範例</button>
        <button type="button" class="btn sm" data-load-example="episode">載入 EP.02 新集範例</button>
        <button type="button" class="btn sm" data-load-example="press">載入外刊範例</button>
      </div>

      <label for="importJsonText" class="small muted" style="display:block;margin-top:12px">或直接貼上教學聊天室產出的 JSON：</label>
      <textarea id="importJsonText" class="field code-field" placeholder='貼上 JSON 內容，然後點「驗證並預覽匯入」...'>${esc(uiState.importText)}</textarea>

      <div class="row mt-sm">
        <button type="button" class="btn primary" data-act="previewImport">驗證並預覽匯入</button>
        <button type="button" class="btn" data-act="clearImport">清除</button>
      </div>

      ${p ? `
        <div class="card mt-md" style="background:var(--surface-alt);margin-bottom:0">
          <div class="row between">
            <h3>匯入預覽與驗證結果</h3>
            <span class="tag ${p.ok ? 'ok' : 'bad'}">${p.ok ? '✓ 驗證通過' : '× 驗證失敗'} · ${esc(p.format)}</span>
          </div>

          ${p.errors.length ? `
            <div class="callout bad">
              <strong>錯誤清單（請修正後再匯入）：</strong>
              <ul style="margin:6px 0 0;padding-left:18px">${p.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
            </div>
          ` : ''}

          ${p.warnings.length ? `
            <div class="callout">
              <strong>提醒：</strong>
              <ul style="margin:6px 0 0;padding-left:18px">${p.warnings.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
            </div>
          ` : ''}

          ${p.items.length ? `
            <div class="stack mt-sm">
              ${p.items.map(it => `
                <div class="list-row">
                  <div class="row">
                    <span class="tag ${it.action === 'create' ? 'ok' : ''}">${it.action === 'create' ? '新增單元' : '合併更新既有單元'}</span>
                    <strong>${esc(it.id)}</strong> · ${esc(it.title)}
                  </div>
                  <div class="small muted mt-sm">
                    詞彙：+${it.wordsAdded} 新增 / ${it.wordsUpdated} 同集更新${it.wordsCrossEpisodeDupes ? `（其中 ${it.wordsCrossEpisodeDupes} 詞已存在他集，將自動跨集去重並保留既有熟練度）` : ''}
                    · 片語：+${it.phrasesAdded}
                    · 文法：+${it.grammarAdded}
                    · 測驗：+${it.quizAdded} 新增 / ${it.quizUpdated} 同題號更新
                    ${it.articleChanged ? ' · 內文將更新' : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${p.ok ? `
            <div class="callout ok mt-sm">
              <strong>進度安全保證：</strong>本次匯入僅更新教材庫，你原有的閱讀自評、單字熟練度與所有正式測驗作答紀錄均將完整保留。
            </div>
            <div class="row mt-sm">
              <button type="button" class="btn primary" data-act="confirmImport">確認匯入至教材庫</button>
              <button type="button" class="btn" data-act="cancelPreview">取消</button>
            </div>
          ` : ''}
        </div>
      ` : ''}
    </section>

    <div class="grid-2">
      <section class="card">
        <h2>2. 分離匯出與備份還原</h2>
        <div class="callout">
          <strong>裝置備份：</strong>新聞收藏、已讀與筆記、小島、電影紀錄、教材、學習紀錄、RPG、劇情任務、每日旅程、新專項作答、閱讀工作室／英文輸出、小說筆記與自動位置及已解析的小說與書籤都會納入。原始 EPUB/PDF、音樂原檔與播放清單、私人錄影與錄音檔、離線字典及進行中的戰鬥不包含。原始 PDF 與支援的私人錄影請使用本頁上方「私人檔案保險庫」匯出 ZIP（知識宇宙也保留同一入口）。JSON 與 ZIP 是不同的備份，不能互相取代。備份含私人內容，請勿公開上傳。
        </div>
        <div class="stack mt-sm">
          <div class="row">
            <button type="button" class="btn primary" data-act="exportFull">匯出裝置 JSON 備份</button>
            <button type="button" class="btn" data-act="exportCurriculum">僅匯出教材庫</button>
            <button type="button" class="btn" data-act="exportProgress">僅匯出個人學習紀錄</button>
          </div>
          <hr style="border:0;border-top:1px solid var(--line);width:100%">
          <label class="small"><strong>還原備份檔（.json）</strong></label>
          <div class="row">
            <input type="file" id="restoreFileInput" class="field" accept=".json,application/json">
            <button type="button" class="btn" data-act="restoreBackup">檢查備份／預覽合併</button>
          </div>
          ${uiState.deviceBackupPreview?`<div class="callout info backup-preview"><strong>裝置備份合併預覽</strong><p>新增教材 ${uiState.deviceBackupPreview.lessons} 篇 · 單字紀錄 ${uiState.deviceBackupPreview.words} 筆 · 作答 ${uiState.deviceBackupPreview.attempts} 筆 · 新閱讀紀錄 ${uiState.deviceBackupPreview.reading} 筆 · 專項作答 ${uiState.deviceBackupPreview.skillAttempts||0} 筆 · 工作室紀錄 ${uiState.deviceBackupPreview.studioEntries||0} 筆 · 新書籍 ${uiState.deviceBackupPreview.books} 本</p><p>島嶼日報新增已讀 ${uiState.deviceBackupPreview.newsRead||0} 篇、收藏 ${uiState.deviceBackupPreview.newsSaved||0} 篇、筆記 ${uiState.deviceBackupPreview.newsNotes||0} 則。相同網址但內容不同的筆記共 ${uiState.deviceBackupPreview.newsConflicts||0} 則，保留本機版本。</p><p>同 ID 教材差異 ${uiState.deviceBackupPreview.lessonConflicts} 篇：保留本機內文與既有題目，補入 ${uiState.deviceBackupPreview.addedMaterial} 筆缺少的單字／片語／文法／題目。已存在書籍 ${uiState.deviceBackupPreview.skippedBooks} 本保留本機書籤與內容。相同詞彙、閱讀、劇情或每日紀錄以本機為優先；未評定的初始閱讀自評可能由真實備份紀錄替代。RPG：${uiState.deviceBackupPreview.gameConflict?'兩份存檔不同，保留本機（不相加）':uiState.deviceBackupPreview.gameImported?'將加入備份的 RPG 存檔':'無衝突或無新增存檔'}。${({kept:'小島：兩份存檔不同，保留這台裝置的小島。',imported:'小島：這台還沒有玩過的小島，會放入備份裡的存檔。',same:'小島：兩份相同。'})[uiState.deviceBackupPreview.town]||''}</p><p>建議先匯出本機備份。確認前會核對完整資料內容；若有變動，須重新預覽。合併完成後會重新載入網站。</p><div class="row"><button type="button" class="btn primary" data-act="confirmDeviceBackup">確認安全合併</button><button type="button" class="btn" data-act="cancelDeviceBackup">取消</button></div></div>`:''}
          <p class="small muted">舊版教材／進度備份也會先預覽再合併，相同項目以本機為優先；只有格式不完整、無法合併的舊檔才會改用取代，並另外提示。</p>
          <div class="row mt-sm">
            <button type="button" class="btn danger sm" data-act="resetProgress">僅重設個人學習紀錄（保留教材）</button>
          </div>
        </div>
      </section>

      <section class="card">
        <h2>3. 給英文教學聊天室的 JSON 指令</h2>
        <p class="small muted">因為不同聊天室無法自動跨對話同步，請複製下方格式指令貼給你的英文教學聊天室，讓它直接產出可一鍵匯入的 JSON。</p>
        <pre class="schema-pre">${esc(chatPrompt)}</pre>
        <div class="row mt-sm">
          <button type="button" class="btn primary sm" data-copy-text="${esc(chatPrompt)}">複製給教學聊天室</button>
          <button type="button" class="btn sm" data-act="openSchemaModal">查看完整 Schema v2.0 規格</button>
          <a class="btn sm" href="https://github.com/ZYiCZY/eng-for-myself-learning/blob/main/docs/SCHEMA_v2.md" target="_blank" rel="noopener noreferrer">原始 Markdown ↗</a>
        </div>
      </section>
    </div>
  `;
}

export function renderSchemaModalContent() {
  const sampleSingle = JSON.stringify({
    schemaVersion: '2.0',
    kind: 'cinema',
    id: 'ep02',
    series: 'THE ROYAL DELUSION',
    episode: 'EP.02',
    title: "The Taxpayer Who Didn't Consent",
    tracks: ['TOEIC', 'IELTS'],
    topics: ['法律', '稅務'],
    article: 'Full English story...',
    summary: ['中文摘要第一點'],
    words: [{ word: 'jurisdiction', pos: 'n.', en: 'official legal authority', zh: '管轄權', coll: 'fall under the jurisdiction of', example: '...', forms: ['jurisdictions'] }],
    phrases: [['fall under', '屬於……管轄', 'The estate falls under local law.']],
    grammar: [{ id: 'gr:ep02-1', title: '非限定關係子句', rule: '...', example: '...', note: '...' }],
    quiz: [{ id: 'q1', type: '詞彙', word: 'jurisdiction', q: '...', options: ['A', 'B', 'C', 'D'], answer: 1, explain: '...' }]
  }, null, 2);

  const samplePatch = JSON.stringify({
    schemaVersion: '2.0',
    mode: 'merge',
    id: 'ep01',
    words: [{ word: 'sovereign', pos: 'adj.', en: 'independent; supreme', zh: '主權獨立的', coll: 'sovereign state', example: '...', forms: [] }],
    quiz: [{ id: 'q17', type: '詞彙', word: 'sovereign', q: '...', options: ['A', 'B', 'C', 'D'], answer: 1, explain: '...' }]
  }, null, 2);

  return `
    <div class="row between">
      <div>
        <div class="eyebrow">JSON SCHEMA v${SCHEMA_VERSION}</div>
        <h2 style="margin-bottom:0">教材匯入格式規格</h2>
      </div>
      <button type="button" class="modal-close" data-act="closeSchemaModal" aria-label="關閉">×</button>
    </div>
    <p class="small muted mt-sm">向後相容原始 v1（<code>EP01_lesson.json</code>）。教材存於 <code>ecu_curriculum_v2</code>，個人進度存於 <code>ecu_progress_v2</code>，匯入或更新均不影響既有作答紀錄與單字熟練度。</p>

    <h3>一、新增劇集（cinema）或外刊（press）</h3>
    <p class="small muted">若為外刊（<code>"kind": "press"</code>），請額外提供 <code>sourceName</code>、合法網址 <code>sourceUrl</code> 與 <code>publishedAt</code>。</p>
    <pre class="schema-pre">${esc(sampleSingle)}</pre>

    <h3 class="mt-md">二、既有關卡增補單字／測驗（mode: "merge"）</h3>
    <p class="small muted">免重貼全文，依穩定 <code>id</code> 合併新增單字與題號。</p>
    <pre class="schema-pre">${esc(samplePatch)}</pre>

    <h3 class="mt-md">三、支援測驗題型（quiz[].type）</h3>
    <p class="small muted"><code>詞彙</code>、<code>文法</code>、<code>片語</code>、<code>閱讀</code>、<code>同義改寫</code>；<code>answer</code> 為 0–3 整數索引，前端於作答後才顯示正解與 <code>explain</code>。</p>

    <div class="row between mt-md">
      <a class="btn sm" href="https://github.com/ZYiCZY/eng-for-myself-learning/blob/main/docs/SCHEMA_v2.md" target="_blank" rel="noopener noreferrer">開新分頁檢視原始 Markdown ↗</a>
      <button type="button" class="btn primary sm" data-act="closeSchemaModal">關閉視窗</button>
    </div>
  `;
}

export function renderWordModalContent(wordEntry, state) {
  return `
    <div class="row between">
      <div class="row">
        <span class="tag">${esc(wordEntry.pos)}</span>
        ${(wordEntry.sources || []).map(s => `<span class="tag neutral">${esc(s.label)}</span>`).join('')}
      </div>
      <button type="button" class="modal-close" data-act="closeModal" aria-label="關閉">×</button>
    </div>
    <h2 style="font-family:var(--font-serif);font-size:32px;margin:8px 0 4px">${esc(wordEntry.word)}</h2>
    ${wordEntry.ipa||wordEntry.phonetic?`<p class="small muted">${esc(wordEntry.ipa||wordEntry.phonetic)}</p>`:`<p class="small muted">IPA 尚未收錄 · <a target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(wordEntry.word)}">查詢音標</a></p>`}${wordEntry.forms?.length ? `<p class="small muted">詞形變化：${esc(wordEntry.forms.join(', '))}</p>` : ''}
    <p class="word-en" style="font-size:16px;margin-bottom:4px">${esc(wordEntry.en)}</p>
    <details class="translation-fold"><summary>中文釋義</summary><p class="word-zh">${esc(wordEntry.zh)}</p></details>
    ${wordEntry.coll ? `<div style="margin-bottom:12px"><div class="small muted">固定搭配</div><span class="word-coll mt-sm">${esc(wordEntry.coll)}</span></div>` : ''}
    <div style="margin-bottom:14px">
      <div class="small muted">例句</div>
      ${(wordEntry.examples?.length ? wordEntry.examples : [{ text: wordEntry.example }]).map(ex => `<div class="word-example mt-sm">${esc(ex.text)}</div>`).join('')}
    </div>
    <div class="row" style="margin-bottom:16px;gap:6px">
      <button type="button" class="btn sm primary" data-speak="${esc(wordEntry.word)}" data-speak-accent="en-GB" data-audio-pos="${esc(wordEntry.pos||'')}">🇬🇧 英式發音</button>
      <button type="button" class="btn sm primary" data-speak="${esc(wordEntry.word)}" data-speak-accent="en-US" data-audio-pos="${esc(wordEntry.pos||'')}">🇺🇸 美式發音</button>
      <button type="button" class="btn sm" data-speak="${esc(wordEntry.example || wordEntry.examples?.[0]?.text || '')}">🔊 例句發音</button>
    </div>
    <div>
      <p class="small muted">${state.seen?"已加入記憶寶庫；熟練度請到複習模式評定。":"查詞不會自動修改學習紀錄。"}</p>${state.seen?'<button class="btn sm" data-act="closeModal">關閉</button>':`<button class="btn primary" data-enroll-word="${esc(wordEntry.word)}">＋加入記憶寶庫</button>`}<button class="btn sm" data-undo-word="${esc(wordEntry.word)}" hidden id="undoEnrollWord">復原剛才加入</button>
    </div>
  `;
}
