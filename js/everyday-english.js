// Everyday English — 英美口語與聊天實戰室（詞庫 340 筆 + 情境對話演練 + 快譯挑戰）
import { EVERYDAY_CATS, EVERYDAY_ITEMS, EVERYDAY_SCENARIOS } from './everyday-english-data.js?v=20261226-ee1';
import { portraitThumbnailUrl, portraitUrl } from './portrait-art.js?v=20261217-thumb1';

const STORE_KEY = 'ecu_everyday_v1';
const LEVELS = ['未學', '認得', '會使用', '已熟練'];
const TOPICS = [
  ['all', '全部情境'],
  ['texting', '📱 聊天縮寫'],
  ['british', '🇬🇧 英式＆陷阱'],
  ['us_general', '🇺🇸 美式＆日常'],
  ['chunks', '💬 口說語塊'],
  ['banter', '😂 鬥嘴＆反應'],
  ['wrong', '❌ 錯題重練'],
];

const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catMap = Object.fromEntries(EVERYDAY_CATS.map(c => [c.id, c]));
const itemMap = Object.fromEntries(EVERYDAY_ITEMS.map(x => [x.id, x]));

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      mastery: raw.mastery && typeof raw.mastery === 'object' ? raw.mastery : {},
      notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
      solved: Array.isArray(raw.solved) ? raw.solved : [],
      wrong: Array.isArray(raw.wrong) ? raw.wrong : [],
      bestStreak: Number(raw.bestStreak) || 0,
      dailyShift: Number(raw.dailyShift) || 0,
    };
  } catch {
    return { mastery: {}, notes: {}, solved: [], wrong: [], bestStreak: 0, dailyShift: 0 };
  }
}

function saveState(st) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
}

function todaySeed(shift = 0) {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + shift * 7;
}

function pickDailyFive(st) {
  const pool = EVERYDAY_ITEMS.filter(x => (st.mastery[x.id] || 0) < 3);
  const src = pool.length >= 5 ? pool : EVERYDAY_ITEMS;
  const seed = todaySeed(st.dailyShift);
  const out = [];
  const used = new Set();
  for (let i = 0; out.length < 5 && i < src.length * 2; i++) {
    const idx = Math.abs((seed * 31 + i * 97) % src.length);
    if (!used.has(idx)) { used.add(idx); out.push(src[idx]); }
  }
  return out;
}

function statsOf(st) {
  let seen = 0, usable = 0, mastered = 0;
  for (const it of EVERYDAY_ITEMS) {
    const lv = Number(st.mastery[it.id] || 0);
    if (lv === 1) seen++;
    else if (lv === 2) usable++;
    else if (lv >= 3) mastered++;
  }
  const activeRate = Math.round(((usable + mastered) / EVERYDAY_ITEMS.length) * 100);
  return { total: EVERYDAY_ITEMS.length, seen, usable, mastered, activeRate, solved: st.solved.length, wrong: st.wrong.length };
}

function avatarHtml(name) {
  const url = portraitThumbnailUrl(name) || portraitUrl(name);
  return url
    ? `<img class="ee-avatar" src="${esc(url)}" alt="${esc(name)}" width="44" height="44" loading="lazy" decoding="async">`
    : `<span class="ee-avatar ee-avatar-fallback" aria-hidden="true">${esc((name || '?').slice(0, 1))}</span>`;
}

// Deterministic shuffle per scenario ID so correct answer isn't always #1
function shuffledOpts(sc) {
  const arr = sc.opts.map((o, origIdx) => ({ ...o, origIdx }));
  let h = 0;
  for (const ch of sc.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Module-scoped UI state
const ui = {
  tab: 'scenario',       // 'scenario' | 'quiz' | 'library'
  topic: 'all',
  scIdx: 0,
  scPicked: null,
  scShowHint: false,
  scShowZh: false,
  scFreeReply: '',
  scFreeResult: null,
  // Quiz state
  quizCat: 'all',
  quizQs: [],
  quizIdx: 0,
  quizScore: 0,
  quizStreak: 0,
  quizPicked: null,
  // Library state
  libCat: 'all',
  libQuery: '',
  libBonusOnly: false,
  libHideZh: false,
  libPage: 1,
};

function filteredScenarios(st) {
  if (ui.topic === 'all') return EVERYDAY_SCENARIOS;
  if (ui.topic === 'wrong') {
    const set = new Set(st.wrong);
    return EVERYDAY_SCENARIOS.filter(s => set.has(s.id));
  }
  return EVERYDAY_SCENARIOS.filter(s => s.topic === ui.topic);
}

function buildQuiz(cat = 'all', count = 10) {
  const pool = cat === 'all' ? EVERYDAY_ITEMS : EVERYDAY_ITEMS.filter(x => x.cat === cat);
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
  return shuffled.map((item, i) => {
    const mode = i % 2 === 0 ? 'en2zh' : 'zh2en';
    const sameCat = EVERYDAY_ITEMS.filter(x => x.cat === item.cat && x.id !== item.id);
    const distractorPool = sameCat.length >= 3 ? sameCat : EVERYDAY_ITEMS.filter(x => x.id !== item.id);
    const picks = [...distractorPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [
      { id: item.id, label: mode === 'en2zh' ? item.zh : item.expr, sub: mode === 'en2zh' ? item.full : item.full, ok: true },
      ...picks.map(p => ({ id: p.id, label: mode === 'en2zh' ? p.zh : p.expr, sub: p.full, ok: false })),
    ].sort(() => Math.random() - 0.5);
    return { item, mode, opts };
  });
}

function renderScenarioTab(st) {
  const list = filteredScenarios(st);
  const chips = TOPICS.map(([id, label]) => {
    const cnt = id === 'all' ? EVERYDAY_SCENARIOS.length : id === 'wrong' ? st.wrong.length : EVERYDAY_SCENARIOS.filter(s => s.topic === id).length;
    return `<button type="button" class="btn sm ${ui.topic === id ? 'primary' : ''}" data-ee-topic="${id}">${esc(label)} <small>(${cnt})</small></button>`;
  }).join('');

  if (!list.length) {
    return `<div class="ee-chips">${chips}</div>
      <div class="card ee-empty"><p>目前沒有錯題！太棒了，換個主題繼續演練吧。</p>
      <button type="button" class="btn primary" data-ee-topic="all">回到全部情境</button></div>`;
  }

  if (ui.scIdx >= list.length) ui.scIdx = 0;
  const sc = list[ui.scIdx];
  const opts = shuffledOpts(sc);
  const isSolved = st.solved.includes(sc.id);

  const optsHtml = opts.map((o, i) => {
    const chosen = ui.scPicked === i;
    const revealed = ui.scPicked !== null;
    let cls = 'ee-opt';
    if (revealed) {
      if (o.ok) cls += ' is-correct';
      else if (chosen) cls += ' is-wrong';
    }
    return `<button type="button" class="${cls}" data-ee-sc-pick="${i}" ${revealed ? 'disabled' : ''}>
      <span class="ee-opt-key">${String.fromCharCode(65 + i)}</span>
      <span class="ee-opt-body">
        <strong lang="en">${esc(o.en)}</strong>
        ${revealed ? `<small class="muted">${esc(o.zh)}</small><small class="ee-opt-why">${esc(o.why)}</small>` : ''}
      </span>
    </button>`;
  }).join('');

  const correctOpt = opts.find(o => o.ok);
  const feedbackHtml = ui.scPicked !== null ? `
    <div class="ee-feedback ${opts[ui.scPicked]?.ok ? 'ok' : 'bad'}">
      <div class="row">
        <strong>${opts[ui.scPicked]?.ok ? '✅ 超道地！這句直接像母語者回覆！' : '💡 差一點點！來看看為什麼這句最自然：'}</strong>
        <button type="button" class="btn sm" data-speak="${esc(correctOpt.en)}" data-accent="${esc(sc.accent)}">🔊 聽道地回覆</button>
      </div>
      <p class="small" style="margin:6px 0 0">${esc(sc.hint)}</p>
      <div class="row mt-sm">
        <button type="button" class="btn primary" data-ee-sc-next>下一題情境 →</button>
        <button type="button" class="btn sm" data-ee-sc-rand>🎲 隨機抽一題</button>
      </div>
    </div>` : '';

  const freeResultHtml = ui.scFreeResult ? `
    <div class="ee-free-feedback ${ui.scFreeResult.hit ? 'ok' : 'info'}">
      <p style="margin:0"><strong>${esc(ui.scFreeResult.title)}</strong></p>
      <p class="small" style="margin:4px 0 0">${esc(ui.scFreeResult.msg)}</p>
      <p class="small muted" style="margin:4px 0 0">示範道地回覆：<span lang="en">${esc(correctOpt.en)}</span>
        <button type="button" class="btn sm" data-speak="${esc(correctOpt.en)}" data-accent="${esc(sc.accent)}">🔊</button>
      </p>
    </div>` : '';

  return `
    <div class="ee-chips">${chips}</div>
    <section class="card ee-stage">
      <div class="ee-stage-head">
        <div class="ee-who">
          ${avatarHtml(sc.char)}
          <div>
            <strong>${esc(sc.char)}</strong>
            <span class="ee-badge">${esc(sc.place)}</span>
            ${isSolved ? '<span class="ee-badge ok">✓ 已練過</span>' : ''}
          </div>
        </div>
        <div class="ee-nav-mini">
          <button type="button" class="btn sm" data-ee-sc-prev aria-label="上一題">‹</button>
          <span class="small muted">${ui.scIdx + 1} / ${list.length}</span>
          <button type="button" class="btn sm" data-ee-sc-next aria-label="下一題">›</button>
        </div>
      </div>

      <div class="ee-bubble">
        <p class="ee-bubble-text" lang="en">${esc(sc.prompt)}</p>
        <div class="row mt-sm">
          <button type="button" class="btn sm" data-speak="${esc(sc.prompt)}" data-accent="${esc(sc.accent)}">🔊 聽他說</button>
          <button type="button" class="btn sm" data-ee-toggle="hint">${ui.scShowHint ? '隱藏縮寫提示' : '💡 縮寫／口語提示'}</button>
          <button type="button" class="btn sm" data-ee-toggle="zh">${ui.scShowZh ? '隱藏中文' : '👁 看中文意思'}</button>
        </div>
        ${ui.scShowHint ? `<p class="ee-hint-box">${esc(sc.hint)}</p>` : ''}
        ${ui.scShowZh ? `<p class="small muted" style="margin:8px 0 0">中文：${esc(sc.promptZh)}</p>` : ''}
      </div>

      <p class="ee-goal">🎯 <strong>輪到你回他：</strong>${esc(sc.goal)}</p>

      <div class="ee-opts">${optsHtml}</div>
      ${feedbackHtml}

      <details class="ee-free-box" ${ui.scFreeResult ? 'open' : ''}>
        <summary>✍️ 我想自己打一句英文回覆練手感</summary>
        <div class="ee-free-row">
          <input type="text" class="field" id="eeFreeInput" placeholder="試著用剛剛的縮寫或口語回他，例如：ngl im down..." value="${esc(ui.scFreeReply)}">
          <button type="button" class="btn primary sm" data-ee-free-check>檢查語感</button>
        </div>
        ${freeResultHtml}
      </details>
    </section>
  `;
}

function renderQuizTab(st) {
  if (!ui.quizQs.length) ui.quizQs = buildQuiz(ui.quizCat, 10);
  const catOpts = `<option value="all" ${ui.quizCat === 'all' ? 'selected' : ''}>全部分類（340 筆）</option>` +
    EVERYDAY_CATS.map(c => `<option value="${c.id}" ${ui.quizCat === c.id ? 'selected' : ''}>${esc(c.icon + ' ' + c.label)}</option>`).join('');

  if (ui.quizIdx >= ui.quizQs.length) {
    const pct = Math.round((ui.quizScore / ui.quizQs.length) * 100);
    return `
      <section class="card ee-quiz-done">
        <div class="eyebrow">QUICK DECODE COMPLETE</div>
        <h2>本輪快譯反應完成！ ${ui.quizScore} / ${ui.quizQs.length}（${pct}%）</h2>
        <p class="muted">最高連勝紀錄：${st.bestStreak} 題 · 答對的語塊已自動升級熟練度！</p>
        <div class="row">
          <button type="button" class="btn primary" data-ee-quiz-restart>再玩 10 題 →</button>
          <button type="button" class="btn" data-ee-tab="scenario">去情境對話演練</button>
        </div>
      </section>`;
  }

  const q = ui.quizQs[ui.quizIdx];
  const promptText = q.mode === 'en2zh' ? q.item.expr : q.item.zh;
  const subText = q.mode === 'en2zh' ? `例句：${q.item.ex}` : `情境提示：${q.item.exZh}`;
  const cat = catMap[q.item.cat];

  return `
    <section class="card">
      <div class="row" style="justify-content:space-between;align-items:center">
        <label class="small">出題範圍：
          <select class="field" style="width:auto;display:inline-block" data-ee-quiz-cat>${catOpts}</select>
        </label>
        <span class="small muted">第 ${ui.quizIdx + 1} / ${ui.quizQs.length} 題 · 得分 ${ui.quizScore} · 連勝 🔥 ${ui.quizStreak}</span>
      </div>
      <div class="ee-quiz-card">
        <span class="ee-badge">${esc(cat.icon + ' ' + cat.label)}${q.item.bonus ? ' · ✨ 延伸常用' : ''}</span>
        <p class="small muted" style="margin:6px 0 4px">${q.mode === 'en2zh' ? '看到這句英文，最接近哪個繁中語感？' : '想表達這個意思，母語者最常說哪一句？'}</p>
        <div class="row" style="align-items:center;gap:10px">
          <h2 style="margin:0" ${q.mode === 'en2zh' ? 'lang="en"' : ''}>${esc(promptText)}</h2>
          ${q.mode === 'en2zh' ? `<button type="button" class="btn sm" data-speak="${esc(q.item.ex)}" data-accent="${esc(q.item.accent)}">🔊 聽例句</button>` : ''}
        </div>
        <p class="small muted" style="margin:6px 0 0">${esc(subText)}</p>
      </div>
      <div class="ee-opts">
        ${q.opts.map((o, i) => {
          const rev = ui.quizPicked !== null;
          let cls = 'ee-opt';
          if (rev) {
            if (o.ok) cls += ' is-correct';
            else if (ui.quizPicked === i) cls += ' is-wrong';
          }
          return `<button type="button" class="${cls}" data-ee-quiz-pick="${i}" ${rev ? 'disabled' : ''}>
            <span class="ee-opt-key">${i + 1}</span>
            <span class="ee-opt-body">
              <strong>${esc(o.label)}</strong>
              ${rev ? `<small class="muted">${esc(o.sub)}</small>` : ''}
            </span>
          </button>`;
        }).join('')}
      </div>
      ${ui.quizPicked !== null ? `
        <div class="ee-feedback ${q.opts[ui.quizPicked]?.ok ? 'ok' : 'bad'}">
          <p style="margin:0"><strong>${esc(q.item.expr)}</strong> ＝ ${esc(q.item.full)}（${esc(q.item.zh)}）</p>
          <p class="small" style="margin:4px 0 0" lang="en">${esc(q.item.ex)} — <span class="muted">${esc(q.item.exZh)}</span>
            <button type="button" class="btn sm" data-speak="${esc(q.item.ex)}" data-accent="${esc(q.item.accent)}">🔊</button>
          </p>
          <button type="button" class="btn primary sm mt-sm" data-ee-quiz-next>${ui.quizIdx + 1 < ui.quizQs.length ? '下一題 →' : '看成績 →'}</button>
        </div>` : ''}
    </section>
  `;
}

function renderItemCard(it, st) {
  const lv = Number(st.mastery[it.id] || 0);
  const note = st.notes[it.id] || '';
  const cat = catMap[it.cat];
  const hideCls = ui.libHideZh ? 'ee-blur' : '';
  return `
    <article class="ee-item-card" data-ee-item="${it.id}">
      <div class="ee-item-top">
        <div>
          <strong class="ee-expr" lang="en">${esc(it.expr)}</strong>
          <span class="ee-full muted" lang="en">${esc(it.full)}</span>
          ${it.bonus ? '<span class="ee-badge bonus">✨ 延伸常用</span>' : ''}
        </div>
        <div class="row" style="gap:6px">
          <button type="button" class="btn sm" data-speak="${esc(it.expr.replace(/\s*\(UK\)|\s*\(adj\.\)|\s*\+\s*noun\s*\/\s*-ing/gi, ''))}" data-accent="${esc(it.accent)}" title="聽表達發音">🔊</button>
          <span class="ee-badge">${esc(cat.icon + ' ' + cat.label)}</span>
        </div>
      </div>
      <p class="ee-zh ${hideCls}" title="${ui.libHideZh ? '點一下偷看中文' : ''}" data-ee-peek>${esc(it.zh)}</p>
      <div class="ee-ex-row">
        <span lang="en">${esc(it.ex)}</span>
        <button type="button" class="btn sm" data-speak="${esc(it.ex)}" data-accent="${esc(it.accent)}" title="聽例句發音">🔊 例句</button>
      </div>
      <p class="small muted ${hideCls}" style="margin:2px 0 8px" data-ee-peek>${esc(it.exZh)}</p>
      <div class="ee-item-foot">
        <div class="ee-levels" role="group" aria-label="熟練度">
          ${LEVELS.map((name, idx) => `<button type="button" class="ee-lv ${lv === idx ? 'active lv-' + idx : ''}" data-ee-lv="${it.id}:${idx}">${name}</button>`).join('')}
        </div>
        <details class="ee-note-fold">
          <summary class="small">${note ? '📝 筆記（已填）' : '📝 我的造句'}</summary>
          <input type="text" class="field mt-sm" placeholder="寫一句你會對朋友說的例句..." value="${esc(note)}" data-ee-note="${it.id}">
        </details>
      </div>
    </article>
  `;
}

function renderLibraryTab(st) {
  const daily = pickDailyFive(st);
  const q = ui.libQuery.trim().toLowerCase();
  const filtered = EVERYDAY_ITEMS.filter(it => {
    if (ui.libCat !== 'all' && it.cat !== ui.libCat) return false;
    if (ui.libBonusOnly && !it.bonus) return false;
    if (q && ![it.expr, it.full, it.zh, it.ex, it.exZh].join(' ').toLowerCase().includes(q)) return false;
    return true;
  });

  const pageSize = 24;
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (ui.libPage > maxPage) ui.libPage = 1;
  const slice = filtered.slice((ui.libPage - 1) * pageSize, ui.libPage * pageSize);

  return `
    <details class="card ee-daily" open>
      <summary><strong>🌟 今日推薦 5 個語塊</strong> <small class="muted">（讀例句 → 遮中文回想 → 更新熟練度）</small></summary>
      <div class="row mt-sm" style="margin-bottom:10px">
        <button type="button" class="btn sm" data-ee-daily-shuffle>🎲 換另一組 5 個</button>
        <button type="button" class="btn sm ${ui.libHideZh ? 'primary' : ''}" data-ee-hide-zh>${ui.libHideZh ? '👁 顯示中文' : '🙈 遮住中文自我回想'}</button>
      </div>
      <div class="ee-grid">${daily.map(it => renderItemCard(it, st)).join('')}</div>
    </details>

    <section class="card">
      <div class="ee-lib-controls">
        <input type="search" class="field" placeholder="搜尋口語、縮寫或中文，例如 ngl、knackered、笑死..." value="${esc(ui.libQuery)}" data-ee-search>
        <button type="button" class="btn sm ${ui.libBonusOnly ? 'primary' : ''}" data-ee-bonus-only>✨ 只看延伸常用 (45)</button>
        <button type="button" class="btn sm ${ui.libHideZh ? 'primary' : ''}" data-ee-hide-zh>${ui.libHideZh ? '👁 顯示中文' : '🙈 遮住中文'}</button>
      </div>
      <div class="ee-chips mt-sm">
        <button type="button" class="btn sm ${ui.libCat === 'all' ? 'primary' : ''}" data-ee-lib-cat="all">全部 (${EVERYDAY_ITEMS.length})</button>
        ${EVERYDAY_CATS.map(c => {
          const n = EVERYDAY_ITEMS.filter(x => x.cat === c.id).length;
          return `<button type="button" class="btn sm ${ui.libCat === c.id ? 'primary' : ''}" data-ee-lib-cat="${c.id}">${esc(c.icon + ' ' + c.label)} (${n})</button>`;
        }).join('')}
      </div>
      <p class="small muted mt-sm">顯示 ${filtered.length} 筆結果（第 ${ui.libPage} / ${maxPage} 頁）</p>
      <div class="ee-grid">${slice.map(it => renderItemCard(it, st)).join('') || '<p class="muted">找不到符合的口語，換個關鍵字試試！</p>'}</div>
      ${maxPage > 1 ? `
        <div class="row mt-md" style="justify-content:center">
          <button type="button" class="btn sm" data-ee-page="${ui.libPage - 1}" ${ui.libPage <= 1 ? 'disabled' : ''}>← 上一頁</button>
          <span class="small muted">第 ${ui.libPage} / ${maxPage} 頁</span>
          <button type="button" class="btn sm" data-ee-page="${ui.libPage + 1}" ${ui.libPage >= maxPage ? 'disabled' : ''}>下一頁 →</button>
        </div>` : ''}
    </section>
  `;
}

export function renderEverydayEnglish() {
  const st = loadState();
  const s = statsOf(st);
  return `
    <div id="everydayEnglishRoot" class="ee-root">
      <section class="card ee-hero">
        <div class="eyebrow">EVERYDAY ENGLISH · 英語島口語＆聊天實戰室</div>
        <h1>英美口語、聊天縮寫與情境回覆</h1>
        <p>收錄你的完整 <strong>295 筆英美口語與聊天詞庫</strong> ＋ 額外精選 <strong>45 筆超常用延伸語塊</strong>（共 <strong>${s.total} 筆</strong>），加上 <strong>${EVERYDAY_SCENARIOS.length} 題英語島朋友對話演練</strong>，練到不假思索就能秒回！</p>
        <div class="ee-stats">
          <div><strong>${s.solved}/${EVERYDAY_SCENARIOS.length}</strong><small>已完成情境</small></div>
          <div><strong>${s.seen}</strong><small>認得</small></div>
          <div><strong>${s.usable}</strong><small>會使用</small></div>
          <div><strong>${s.mastered}</strong><small>已熟練</small></div>
          <div><strong>${s.activeRate}%</strong><small>主動使用率</small></div>
        </div>
        <div class="ee-tabs" role="tablist">
          <button type="button" class="btn ${ui.tab === 'scenario' ? 'primary' : ''}" data-ee-tab="scenario">💬 情境對話演練 (${EVERYDAY_SCENARIOS.length})</button>
          <button type="button" class="btn ${ui.tab === 'quiz' ? 'primary' : ''}" data-ee-tab="quiz">⚡ 快譯反應挑戰</button>
          <button type="button" class="btn ${ui.tab === 'library' ? 'primary' : ''}" data-ee-tab="library">📚 詞庫＆每日 5 語塊 (${s.total})</button>
        </div>
      </section>
      ${ui.tab === 'scenario' ? renderScenarioTab(st) : ui.tab === 'quiz' ? renderQuizTab(st) : renderLibraryTab(st)}
    </div>
  `;
}

// Compact daily slang widget for embedding on the English Island / Phone Messages
export function renderIslandEverydayCard() {
  const st = loadState();
  const picks = pickDailyFive(st).slice(0, 3);
  const sc = EVERYDAY_SCENARIOS[todaySeed(0) % EVERYDAY_SCENARIOS.length];
  return `
    <section class="card ee-island-card">
      <div class="row" style="justify-content:space-between;align-items:center">
        <div>
          <div class="eyebrow">ISLAND CHAT · 今日口語＆縮寫</div>
          <h3 style="margin:2px 0 4px">島上朋友今天都在講這些</h3>
        </div>
        <button type="button" class="btn primary sm" data-entry="slang">進入情境演練 →</button>
      </div>
      <div class="ee-mini-list">
        ${picks.map(it => `<div class="ee-mini-pill">
          <strong lang="en">${esc(it.expr)}</strong>
          <small class="muted">${esc(it.zh)}</small>
          <button type="button" class="btn sm" data-speak="${esc(it.ex)}" data-accent="${esc(it.accent)}" aria-label="聽例句">🔊</button>
        </div>`).join('')}
      </div>
      <p class="small muted" style="margin:8px 0 0">💬 ${esc(sc.char)} 剛傳來：「<span lang="en">${esc(sc.prompt)}</span>」— <button type="button" class="btn sm" data-entry="slang">去回覆他</button></p>
    </section>
  `;
}

let bound = false;
export function bindEverydayEnglish(rerender) {
  if (bound || typeof document === 'undefined') return;
  bound = true;

  const redraw = () => {
    const root = document.getElementById('everydayEnglishRoot');
    if (root) {
      root.outerHTML = renderEverydayEnglish();
    } else if (typeof rerender === 'function') {
      rerender();
    }
  };

  document.addEventListener('click', e => {
    const root = e.target.closest?.('#everydayEnglishRoot');
    if (!root) return;
    const b = e.target.closest('button, [data-ee-peek]');
    if (!b) return;
    const st = loadState();

    if (b.dataset.eePeek !== undefined) {
      b.classList.toggle('ee-blur');
      return;
    }
    if (b.dataset.eeTab) {
      ui.tab = b.dataset.eeTab;
      redraw();
      return;
    }
    if (b.dataset.eeTopic) {
      ui.topic = b.dataset.eeTopic;
      ui.scIdx = 0;
      ui.scPicked = null;
      ui.scShowHint = false;
      ui.scShowZh = false;
      ui.scFreeReply = '';
      ui.scFreeResult = null;
      redraw();
      return;
    }
    if (b.dataset.eeToggle === 'hint') { ui.scShowHint = !ui.scShowHint; redraw(); return; }
    if (b.dataset.eeToggle === 'zh') { ui.scShowZh = !ui.scShowZh; redraw(); return; }
    if (b.dataset.eeScPrev !== undefined || b.dataset.eeScNext !== undefined || b.dataset.eeScRand !== undefined) {
      const list = filteredScenarios(st);
      if (!list.length) return;
      if (b.dataset.eeScPrev !== undefined) ui.scIdx = (ui.scIdx - 1 + list.length) % list.length;
      else if (b.dataset.eeScNext !== undefined) ui.scIdx = (ui.scIdx + 1) % list.length;
      else ui.scIdx = Math.floor(Math.random() * list.length);
      ui.scPicked = null; ui.scShowHint = false; ui.scShowZh = false; ui.scFreeReply = ''; ui.scFreeResult = null;
      redraw();
      return;
    }
    if (b.dataset.eeScPick !== undefined) {
      const list = filteredScenarios(st);
      const sc = list[ui.scIdx];
      if (!sc) return;
      const pick = Number(b.dataset.eeScPick);
      const opts = shuffledOpts(sc);
      ui.scPicked = pick;
      if (opts[pick]?.ok) {
        if (!st.solved.includes(sc.id)) st.solved.push(sc.id);
        st.wrong = st.wrong.filter(id => id !== sc.id);
      } else {
        if (!st.wrong.includes(sc.id)) st.wrong.push(sc.id);
      }
      saveState(st);
      redraw();
      return;
    }
    if (b.dataset.eeFreeCheck !== undefined) {
      const inp = document.getElementById('eeFreeInput');
      const val = String(inp?.value || '').trim();
      ui.scFreeReply = val;
      if (!val) {
        ui.scFreeResult = { hit: false, title: '先打一句英文試試看！', msg: '不用怕寫錯，像平常回朋友訊息一樣短短一句也可以。' };
      } else {
        const list = filteredScenarios(st);
        const sc = list[ui.scIdx];
        const low = val.toLowerCase();
        const hits = (sc?.targetTokens || []).filter(tok => low.includes(tok.toLowerCase()));
        if (hits.length) {
          if (sc && !st.solved.includes(sc.id)) { st.solved.push(sc.id); saveState(st); }
          ui.scFreeResult = { hit: true, title: `🎉 超棒！你自然用到了「${hits.join('、')}」！`, msg: '語感很對，已經幫你記錄為完成這題情境！也可以對照下面的道地示範句聽發音。' };
        } else {
          ui.scFreeResult = { hit: false, title: '👍 意思有到，試試把口語／縮寫塞進去！', msg: `這題很適合順手用上：${(sc?.targetTokens || []).slice(0, 4).join(' / ')}。可以參考下面的道地示範句！` };
        }
      }
      redraw();
      return;
    }
    if (b.dataset.eeQuizPick !== undefined) {
      const q = ui.quizQs[ui.quizIdx];
      if (!q || ui.quizPicked !== null) return;
      const pick = Number(b.dataset.eeQuizPick);
      ui.quizPicked = pick;
      if (q.opts[pick]?.ok) {
        ui.quizScore++;
        ui.quizStreak++;
        if (ui.quizStreak > st.bestStreak) st.bestStreak = ui.quizStreak;
        const cur = Number(st.mastery[q.item.id] || 0);
        if (cur < 2) st.mastery[q.item.id] = cur + 1;
        saveState(st);
      } else {
        ui.quizStreak = 0;
      }
      redraw();
      return;
    }
    if (b.dataset.eeQuizNext !== undefined) {
      ui.quizIdx++;
      ui.quizPicked = null;
      redraw();
      return;
    }
    if (b.dataset.eeQuizRestart !== undefined) {
      ui.quizQs = buildQuiz(ui.quizCat, 10);
      ui.quizIdx = 0; ui.quizScore = 0; ui.quizStreak = 0; ui.quizPicked = null;
      redraw();
      return;
    }
    if (b.dataset.eeDailyShuffle !== undefined) {
      st.dailyShift = (st.dailyShift || 0) + 1;
      saveState(st);
      redraw();
      return;
    }
    if (b.dataset.eeHideZh !== undefined) { ui.libHideZh = !ui.libHideZh; redraw(); return; }
    if (b.dataset.eeBonusOnly !== undefined) { ui.libBonusOnly = !ui.libBonusOnly; ui.libPage = 1; redraw(); return; }
    if (b.dataset.eeLibCat) { ui.libCat = b.dataset.eeLibCat; ui.libPage = 1; redraw(); return; }
    if (b.dataset.eePage) { ui.libPage = Math.max(1, Number(b.dataset.eePage) || 1); redraw(); document.getElementById('everydayEnglishRoot')?.scrollIntoView({ block: 'start' }); return; }
    if (b.dataset.eeLv) {
      const [id, lv] = b.dataset.eeLv.split(':');
      st.mastery[id] = Number(lv) || 0;
      saveState(st);
      redraw();
      return;
    }
  });

  document.addEventListener('change', e => {
    const sel = e.target.closest?.('[data-ee-quiz-cat]');
    if (sel) {
      ui.quizCat = sel.value;
      ui.quizQs = buildQuiz(ui.quizCat, 10);
      ui.quizIdx = 0; ui.quizScore = 0; ui.quizStreak = 0; ui.quizPicked = null;
      redraw();
    }
  });

  let searchTimer = null;
  document.addEventListener('input', e => {
    const t = e.target;
    if (t?.dataset?.eeSearch !== undefined) {
      ui.libQuery = t.value;
      ui.libPage = 1;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const pos = t.selectionStart;
        redraw();
        const next = document.querySelector('[data-ee-search]');
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch {} }
      }, 180);
    } else if (t?.dataset?.eeNote) {
      const st = loadState();
      st.notes[t.dataset.eeNote] = t.value;
      saveState(st);
    }
  });
}
