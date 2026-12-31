import {renderMystery,mysteryAction,mysteryLesson} from './mystery-files.js?v=20261225-desk1';
import {renderActing,stageAction,stageDone,stageText,stageLines} from './acting-lab.js?v=20261231-ship1';
import {chapterLabels,chapterKind,readingProgress} from './novel-chapters.js?v=20261215-audio1';
import {markRead,addQuestion,eligibleQuestions,renderQuestionEditor,renderStudyQuiz,recordStudy} from './novel-study.js?v=20261215-audio1';
import {bookIdentity} from './book-identity.js?v=20261215-audio1';
import {renderIsland,islandAction,islandState,islandWord} from './island.js?v=20261229-words1';
import {renderTownHome,mountTownHome} from './town-home.js?v=20261230-strip1';
import {takeTown,renderTownMisses} from './town-review.js?v=20261224-ebc1';
import {mountMapHome} from './island-map-home.js?v=20261225-shelf1';
import './paper-layer.js'; // before this file's own router
import './mini-player.js?v=20261225-own1';
import {bindMusic,externalMusicMode} from './music-player.js?v=20261217-voice2';
import {SAMPLE_BOOK,saveParagraphTranslation,paragraphKey} from './reading-support.js?v=20261225-shelf1';
import {bindHumanAudio,renderHumanLibrary,getAccent,setAccent,saveLocalAudio,matchAudio,playPronComparison,playHumanId,getActingScripts,playCharacterScene,characterVoice,playCharacterClip} from './human-audio.js?v=20261231-ship1';
import {chapterOpen} from './star-progress.js?v=20261228-stars1';
import {renderAtlas,selectAtlasNode,atlasState,NODES,REGIONS} from './world-atlas.js?v=20261228-stars1';
import {isNews,mountEreader,mountEreaderNovels,renderEreaderHome} from './ereader.js?v=20261230-books1';
import {searchFeatures,groupedNav,mobileTabs,viewLabel,hubBar,renderHub,renderDashboard,renderAcademyHub,renderGuildHub} from './navigation.js?v=20261231-studio1';
import {renderEverydayEnglish,bindEverydayEnglish} from './everyday-english.js?v=20261226-ee1';
import {renderWorld,travelWorld,visitAnswer} from './two-worlds.js?v=20261228-stars1';
import {renderCast,saveCast,changeCast,decorateAcademy} from './academy-cast.js?v=20261215-audio1';
import {bumpDeed,claimBounty} from './guild-deeds.js?v=20261228-stars1';
import {renderExpedition,expeditionState,expeditionProfile,startExpedition,expeditionAnswer,castSpell,settleExpedition,useCompanion,craftGear,equipGear,selectTactic} from './expedition.js?v=20261228-stars1';
import {renderTimed,timedState,startTimed,timedPick,timedMove,finishTimed} from './timed-toeic.js?v=20261224-toeic1';
import { NOVELS, getNovelEpisode, vnAvailable, vnState, vnChoose, vnAnswer, vnRestart, vnWords, renderVN, renderVNHub, renderQuickHome } from './visual-novel.js?v=20261215-audio1';
import { buildMemory, startAdaptive, gradeAdaptive, adaptiveState, renderAdaptive, renderMemory, renderStoryWords } from './adaptive-memory.js?v=20261215-audio1';
import { getUnit, unitState, scenarioHub, renderScenario, notePlay, submitScenario, restartScenario, saveScenarioOutput } from './scenario-missions.js?v=20261229-voice17';
import { renderStoryHub, renderStory, renderCampusMap, investigate, answerCase, savePlayer, CASES, caseAvailable, citeCaseEvidence } from './interactive-stories.js?v=20261215-audio1';
import { renderLexicon, renderAcademy, collectionWords, COLLECTIONS, startClass, gradeClass, finishClass, academyStatus } from './academy.js?v=20261229-words1';
import {FOCUS_TOPICS,focusTopicsForWords,renderFocus,startFocus,gradeFocus,advanceFocus} from './focus-lab.js?v=20261218-rc5.5a';
import { startLearningGame, puzzlePick, gradePuzzle, renderLearningGame } from './learning-games.js?v=20261215-audio1';
import { OUTPUTS, BRIDGES, studioText, studioSentences, studioLog, saveStudio, novelResume, novelNote, chapterSearch, renderReadingStudio, renderOutput, speakingTransition } from './studios.js?v=20261225-voice1';
import { makePractice, gradePractice, advancePractice, savePractice, practiceHistory, renderSkillLab, makeMatch, gradeMatch, renderMatch } from './skill-lab.js?v=20261229-voice17';
import { makeDeviceBackup, parseDeviceBackup, fromOldBackup, planDeviceMerge, applyDeviceMerge, backupRevision, deviceStorageStamp, isDeviceBackupKey } from './device-backup.js?v=20261230-shelves1';
import { getJourney, saveJourney, renderJourney, renderDailyShortcut, dailyWordStatus } from './journey.js?v=20261229-words1';
import { lookupBilingual, dictionaryReachable, bilingualCount, installBilingual, bundledDictionary, installFullOffline } from './dictionary.js?v=20261224-dict1';
import { mountSelectLookup } from './select-lookup.js?v=20261231-private1';
import { createStore, isStarted, CURRICULUM_KEY, PROGRESS_KEY } from './store.js?v=20261229-words1';
import {planWords,newSitting,extraWords,bookScenes} from './word-plan.js?v=20261229-words1';
import {
  EXAMPLE_NEW_EPISODE,
  EXAMPLE_PATCH_EP01,
  EXAMPLE_PRESS_ARTICLE,
  normalizeWordKey
} from './schema.js?v=20261215-audio1';
import { speakText, stopSpeaking, isSpeaking } from './speech.js?v=20261231-ship1';
import {
  NAV_ITEMS, isPressReading,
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
} from './renderers.js?v=20261231-ship1';
import {
  renderGameArena,
  renderNovelGrammarModal,
  renderNovelLookupModal,
  renderNovels
} from './extra-views.js?v=20261230-books1';
import {packBooks,articlePack,planPack} from './library-pack.js?v=20261223-mystery1';
import {identicalBook,mergeBookImport,shelfRows} from './library-shelf.js?v=20261230-shelves1';
import {addToShelf,createShelf,deleteShelf,ownShelf,removeFromShelf,renameShelf} from './library-shelves.js?v=20261230-shelves1';
import {bookCategory,categoryLabel,isCategory,saveCategories} from './library-categories.js?v=20261223-b1';
import {
  deleteBook,
  getDictCacheCount,
  importOfflineDictionaryFile,
  listBooks,
  listBooksStrict,
  addBackupBooks,
  lookupNovelWord,
  parseNovelFile,
  saveBook
} from './novels.js?v=20261224-dict1';
import {
  advanceBattleTurn,
  createBattleSession,
  resolveBattleTurn,
  useBattleHint,
  relicAction,
  updateHero, campaignProgress, loadGameProfile, MONSTERS
} from './game.js?v=20261229-words1';

const store = createStore();

const uiState = {
  view: 'home',islandMode:'town',islandChat:'',phoneApp:'home',phoneSub:'',islandDecor:null,islandClock:null,islandStep:15,islandSetDay:null,islandSetTime:'',readingId:null,readingSearch:'',lastEnroll:null,
  lessonTrack: 'all',
  lessonTopic: 'all',
  highlight: true,
  showSummary: false,
  lexMode:'home',lexDeck:null,academyMode:'home',academySession:null,focusSession:null,learningGame:null,storyIds:{},scenarioIds:{},adaptiveOpen:false,vnIds:{},homeExpanded:false,expeditionOpen:false,timedOpen:false,guildTab:'home',atlasReturn:false,partyReturn:null,examPanels:{},returnScroll:0,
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
  examTrack:'all', examCount:10,
  examType: 'all',
  quizSession: null,
  skillSessions:{}, matchSession:null, studioLesson:null, studioLevel:'original', studioSentence:0, studioFocus:false, studioTimer:null, outputId:null, novelSearch:'', novelFocus:false, readerMenu:false, readerPanel:'', readerEdge:null, readerAt:'', readerPanels:readReaderPanels(), readerSelection:null, campaignId:null,
  importText: '',
  importPreview: null,
  deviceBackupPreview:null, deviceBackupIncoming:null, deviceBackupRevision:null, backupBusy:false,
  modalWordKey: null,
  novelBooks: [],novelLibraryLoading:true,novelLibraryError:false,
  activeBookId: null,
  readerFrom: null,
  novelLoading: false,novelImportSummary:'',shelfOptions:{query:'',format:'all',status:'all',sort:'recent',category:'all',own:''},shelfBatch:false,shelfPicked:[],shelfBatchCategory:'',shelfNaming:'',shelfNamingBook:'',shelfPutOpen:'',
  novelError: '',
  dictCacheCount: 0,
  bilingualCount: 0, bundleCount:0,
  dictInstalling:false,
  dictInstallStatus:'',
  gameDungeon: 'weak',
  gameBookTitle: '',
  gameMonster: 'slime',
  battleSession: null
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
  try{localStorage.setItem('ecu_theme_hint',theme);}catch{}
  const sidebarBtn = $('themeToggle');
  if (sidebarBtn) sidebarBtn.textContent = isDark ? '☀️ 切換淺色模式' : '🌙 切換深色模式';
  const mobileBtn = $('mobileThemeToggle');
  if (mobileBtn) mobileBtn.textContent = isDark ? '☀️' : '🌙';
  document.querySelectorAll('.em-profile [data-toggle-theme]').forEach(el => { el.textContent = isDark ? '☀️' : '🌙'; });
  const desktopBtn = $('desktopThemeToggle');
  if (desktopBtn) desktopBtn.textContent = isDark ? '☀️ 淺色' : '🌙 深色';
}

let scrollRaf = 0;
let lastReadPct = -1;
let lastTopBtnHidden = null;

// v1 also stored panels that were only open by default; keep just the ones the reader closed.
function readReaderPanels(){try{const v2=JSON.parse(localStorage.getItem('ecu_reader_panels_v2')||'null');if(v2)return v2;return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('ecu_reader_panels_v1')||'{}')||{}).filter(([,open])=>open===false));}catch{return {};}}
function closeDrawer() {window.ecuSetDrawer?.(false);}

// Where a book was opened from, so that 上一頁 can lead back there. From the shelf itself there is nowhere else to go.
function openReader(id,from=''){
  uiState.readerFrom=from?{hash:from,y:0}:['novels','ereader'].includes(uiState.view)?null:{hash:location.hash,y:window.scrollY};
  uiState.activeBookId=id;navigate('novels');
}
function leaveReader(){
  const from=uiState.readerFrom;if(!from)return;
  clearReaderSelection();stopSpeaking();uiState.activeBookId=null;uiState.novelFocus=false;uiState.novelSearch='';uiState.readerFrom=null;
  if(from.hash.startsWith('#/paper')){render();location.hash=from.hash;return;}
  history.pushState(null,'',from.hash||'#/home');routeFromHash();
  // The page fills in after its data arrives, so the old place is looked for until it exists or the reader scrolls.
  const until=Date.now()+2000,stop=()=>{clearInterval(timer);for(const n of ['wheel','touchstart','keydown'])removeEventListener(n,stop);};
  const timer=setInterval(()=>{if(Date.now()>until||location.hash!==(from.hash||'#/home'))return stop();window.scrollTo(0,from.y);if(Math.abs(window.scrollY-from.y)<2)stop();},60);
  for(const n of ['wheel','touchstart','keydown'])addEventListener(n,stop,{passive:true});
}
function navigate(view) {
  if(uiState.view!==view){clearTimeout(toastTimer);$('toast')?.classList.remove('show');clearReaderSelection();stopSpeaking();if(uiState.view==='studio')uiState.studioTimer=null;if(['british','ielts','toefl'].includes(uiState.view))uiState.outputId=null;}
  ['wordModal','humanAudioDialog','novelModal'].forEach(id=>{const d=$(id);if(d?.open)d.close();});
  uiState.view = view;if(!['novels','ereader'].includes(view))uiState.readerFrom=null;
  if(view==='novels')void prepareBuiltInDictionary();
  const suffix=['cinema','press','mystery'].includes(view)&&uiState.readingId?'/'+encodeURIComponent(uiState.readingId):'';
  const target='#/'+view+suffix;if(location.hash!==target)history.pushState(null,'',target);
  closeDrawer();
  render();
  window.scrollTo(0, 0);
}

function shuffleList(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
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
    items = scopeLessons.filter(l=>uiState.examTrack==='all'||l.tracks?.includes(uiState.examTrack))
      .flatMap(lesson => (lesson.quiz || []).map(q => ({ lesson, q })))
      .filter(item => uiState.examType === 'all' || item.q.type === uiState.examType)
      .filter(item => mode !== 'unanswered' || !attemptedKeys.has(`${item.lesson.id}::${item.q.id}`));
  }

  if (!items.length) {
    showToast('目前篩選條件下沒有可作答的題目。');
    return;
  }

  items = shuffleList(items);
  if(uiState.examCount>0)items=items.slice(0,uiState.examCount);
  uiState.quizSession = {
    items, startedAt:Date.now(),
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
 const due=store.getDueWords().length+store.getLatestMistakes().length;
 const html=groupedNav(uiState.view,due),side=$('sidebarNav');
 if(side.dataset.rendered!==html){const y=side.scrollTop;side.innerHTML=html;side.dataset.rendered=html;side.scrollTop=y;}
 const tab=mobileTabs(uiState.view),tabs=$('mobileTabbar');
 if(tabs.dataset.rendered!==tab){tabs.innerHTML=tab;tabs.dataset.rendered=tab;}
 $('breadcrumb').textContent='English Cinematic Universe / '+viewLabel(uiState.view);
 $('mobileTitle').textContent=viewLabel(uiState.view);
 $('storageBadge').textContent=store.isStorageOK?'本機儲存正常（私有）':'本機儲存受限，請匯出備份';
}


function readingWords(){
 const all=store.getMasterVocabulary(),view=uiState.view;
 let pool=[];
 if(view==='novels'){const book=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!book)return [];pool=all.filter(w=>w.isNovel&&w.sources?.some(s=>s.kind==='novel'&&s.title===book.title));}
 else{const lessons=store.getCurriculum().lessons;const subset=view==='press'?lessons.filter(isPressReading):view==='cinema'?lessons.filter(l=>!isPressReading(l)&&!mysteryLesson(l)):view==='mystery'?lessons.filter(mysteryLesson):lessons;const requested=view==='studio'?(uiState.studioLesson||store.getActiveLesson()?.id):(uiState.readingId||store.getProgress().activeLessonId);const id=(subset.find(l=>l.id===requested)||subset[0])?.id;pool=all.filter(w=>w.sources?.some(s=>s.lessonId===id));}
 const rank=w=>w.state?.seen&&w.state.dueAt<=Date.now()?3:w.state?.seen&&w.state.level<=1?2:!w.state?.seen?1:0;
 return pool.sort((a,b)=>rank(b)-rank(a));
}
function renderReadingBridge(includeDeck=true){
 const words=readingWords();if(!words.length)return '';
 const topics=focusTopicsForWords(words);if(!includeDeck&&!topics.length)return '';
 const due=words.filter(w=>isStarted(w.state)&&w.state.dueAt<=Date.now()).length;
 const drill=topics.length?'<button type="button" class="btn primary" data-reading-focus>閱讀詞彙變形訓練（'+topics.length+' 個觀念）→</button><p class="small muted">使用已收錄詞彙相符的研究室原創題，沿用同一個錯題與間隔重測紀錄。</p>':'<p class="small muted">本來源尚無相符的研究室觀念，仍可練習既有詞卡。</p>';
 return '<section class="card reading-bridge"><div class="eyebrow">READ → RECALL → RETURN</div><h3>這個閱讀來源的詞彙</h3><p class="small muted">'+words.length+' 詞 · '+due+' 待複習；僅使用既有詞條，小說只使用本書已收藏單字，不掃描其他章節。</p><div class="row">'+(includeDeck?'<button class="btn" data-reading-deck>練這篇的單字 →</button>':'')+drill+'</div></section>';
}
function checkTimedDeadline(){
 const s=timedState();if(!s||s.done)return false;
 if(Date.now()>=s.deadline){const r=finishTimed();if(!r){showToast('時間到，但交卷保存失敗');return false;}if(r==='practice-failed')showToast('已交卷，但部分作答紀錄保存失敗');return true;}
 return false;
}


function enterPage(view){
 if(!['home','learn','slang','reading','ereader','exams','overview','acting','threads','research','unknown','universe','university',...NAV_ITEMS.map(x=>x.id)].includes(view))return;
 // Explicit menu selection returns to that area's lobby, not a stale exercise.
 // In-memory sessions and persistent attempts remain available from resume controls.
 if(['cinema','press','mystery'].includes(view)){uiState.readingId=null;uiState.readingSearch='';uiState.mysteryReading=false;}
 if(view==='home'){uiState.islandMode='town';uiState.islandChat='';uiState.islandClock=null;}
 if(view==='grammar'){uiState.academyMode='home';uiState.learningGame=null;}
 if(view==='vocab'){uiState.lexMode='home';uiState.learningGame=null;}
 if(view==='listening'&&uiState.skillSessions.listening?.finishedAt)delete uiState.skillSessions.listening;if(view==='game'){uiState.guildTab='home';uiState.expeditionOpen=false;uiState.atlasReturn=false;}
 if(['toeic','ielts','british','toefl'].includes(view)){uiState.examPanels[view]='home';delete uiState.scenarioIds[view];if(view==='toeic')uiState.timedOpen=false;uiState.outputId=null;}
 if(view==='analytics')uiState.adaptiveOpen=false;
 navigate(view);
}
function examPanel(view){
 const s=uiState.skillSessions[view],panel=uiState.examPanels[view]||'home';
 if(view==='toeic'&&uiState.timedOpen)return renderTimed(true);
 if(uiState.scenarioIds[view])return renderScenario(uiState.scenarioIds[view]);
 const back='<button class="btn" data-exam-panel="home">← 返回'+view.toUpperCase()+'大廳</button>';
 if(panel==='skills')return back+renderSkillLab(view,s,store);
 if(panel==='timed')return back+renderTimed();
 if(panel==='scenarios')return back+scenarioHub(view,undefined,uiState.scenarioFilter||'all');
 if(panel==='output')return back+renderOutput(view,uiState.outputId);
 const titles={toeic:['TOEIC 多益','870 目標 · 依 Part 練習或限時挑戰'],ielts:['IELTS 雅思','四科 6.5 目標 · 選擇要練的技能'],toefl:['TOEFL 托福','閱讀、聽力、口說、寫作'],british:['British English Club','情境與自然口語']};
 const [title,desc]=titles[view];
 const btn=(a,t,d)=>'<button class="hub-tile" '+a+'><span class="hub-icon">✦</span><span><strong>'+t+'</strong><small>'+d+'</small></span><span class="hub-chevron">›</span></button>';
 let options='';
 if(view==='toeic')options=btn('data-exam-panel="timed"','限時閱讀','Part 5、短版 30 題、半份 50 題，每次換題')+btn('data-exam-panel="skills"','Part 5–7 專項','快速練習與逐題解析')+btn('data-exam-panel="scenarios" data-scenario-filter="all"','情境任務','商業文件、公告、短篇聽力')+btn('data-entry="listening"','聽力與聽寫','盲聽、聽寫與逐字稿');
 if(view==='ielts')options=[['reading','Reading 閱讀','證據定位、段落主旨'],['audio','Listening 聽力','筆記填空、日期與拼寫'],['speaking','Speaking 口說','Part 1–3 與追問、錄音'],['writing','Writing 寫作','Task 1 / 2、範文與草稿']].map(([f,t,d])=>btn('data-exam-panel="scenarios" data-scenario-filter="'+f+'"',t,d)).join('')+btn('data-exam-panel="skills"','短篇題庫','舊版閱讀、聽力快速練習')+btn('data-exam-panel="output"','其他輸出教材','原有口說與寫作工具');
 if(view==='toefl')options=btn('data-exam-panel="skills"','閱讀、聽力與句子重組','原有 2026 題型練習')+btn('data-exam-panel="output"','口說與寫作','原有輸出任務');
 if(view==='british')options=btn('data-entry="acting"','短篇劇場 · 情緒口說','角色對話、情緒與真人故事')+btn('data-exam-panel="scenarios" data-scenario-filter="all"','情境對話','茶會、邀約、室友談判')+btn('data-exam-panel="skills"','短題挑戰','反諷、語域與俚語')+btn('data-exam-panel="output"','口語輸出','自然回應與跟讀')+btn('data-open-lesson="british-001" data-target-view="cinema"','茶會故事','原有英式閱讀教材');
 const t=timedState(),resume=(view==='toeic'&&t&&!t.done?'<button class="btn primary" data-timed-resume>繼續限時作答</button>':'')+(s?'<button class="btn" data-exam-panel="skills">'+(s.index<s.items.length?'繼續專項練習':'查看上次專項結果')+'</button>':'');
 return '<section class="card hub-heading"><div class="eyebrow">'+view.toUpperCase()+'</div><h1>'+title+'</h1><p>'+desc+'</p><div class="row">'+resume+'</div></section><div class="hub-grid">'+options+'</div>'+(['toeic','ielts','toefl'].includes(view)?'<section class="card" id="listeningPackRoot" data-exam="'+view.toUpperCase()+'"></section>':'');
}
function dashboardResumes(){
 const out=[],t=timedState(),r=expeditionState();
 if(uiState.lexDeck?.id==='daily'&&uiState.lexDeck.answered&&uiState.lexDeck.queue.length)out.push({attrs:'data-daily-deck',title:'繼續今天的單字',desc:'完成 '+uiState.lexDeck.finished.length+'／'+uiState.lexDeck.total+' 個'});
 if(t&&!t.done)out.push({attrs:'data-resume-timed',title:'繼續多益限時',desc:'已答 '+Object.keys(t.answers||{}).length+'/'+t.ids.length+' 題'});
 if(r&&!r.done)out.push({attrs:'data-resume-raid',title:'繼續 Boss 遠征',desc:'第 '+(r.index+1)+' 回合'});
 const vn=NOVELS.find(x=>{const a=vnState(x.id);return a?.path?.length&&!a.done&&vnAvailable(x);});if(vn)out.push({attrs:'data-vn-open="'+vn.id+'"',title:'接續視覺小說',desc:vn.zh});
 const lesson=store.getActiveLesson();
 if(lesson)out.push({attrs:'data-resume-reading',title:'繼續教材閱讀',desc:lesson.title||lesson.id});
 return out;
}
const daySitting=(more=false)=>{const vocab=store.getMasterVocabulary(),left=dailyWordStatus(store).remaining;return {vocab,plan:planWords(vocab,{remaining:left,more})};};
// Today's words, or the words of one collection or one reading. With nothing due and nothing new, words already learned are gone over.
function openSitting(id,{words=null,label='今天的單字',more=false}={}){
 const {vocab,plan}=daySitting(more),pick=words?planWords(words,{remaining:10,more:true}):plan;
 const extra=!pick.due.length&&!pick.fresh.length?extraWords(words||vocab):[];
 if(!pick.due.length&&!pick.fresh.length&&!extra.length)return false;
 uiState.lexDeck=newSitting(id,{...pick,extra},label);uiState.lexMode='deck';uiState.learningGame=null;navigate('vocab');return true;
}
let sceneCache=new Map();
const ownScenes=()=>sceneCache;
// Looks through the read part of the learner's own books for sentences with these words. It stays on this device.
function findScenes(keys){
 const want=new Set(keys),words=store.getMasterVocabulary().filter(w=>want.has(w.key));
 try{sceneCache=bookScenes(words,uiState.novelBooks,(b,ch)=>novelResume(b.id,ch)??b.bookmarks?.[ch]??-1);}catch(err){console.warn('No sentences from books',err);sceneCache=new Map();}
}
// A large shelf can be slow to open; after a moment the lesson sentences do.
const withScenes=(key,words)=>Promise.all([deferredModule(key),Promise.race([Promise.resolve(libraryReady).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).then(()=>findScenes(words))]).then(([mod])=>mod);

// Only known, same-name repository assets may act as alternate formats.
// Never substitute unrelated scene art or change an existing photo's identity.
const SOCIAL_ALTERNATES=new Set(['afternoon-tea','blue-lemonade','cafe-candid','chloe-bookshop','coffee-books','diner-breakfast','friends-dinner','harry-movie','movie-night-preview','rainy-bookshop','ron-lunch','trio-cafe']);
function hydratePhonePhotos(){
 const phone=document.querySelector('.iphone16-screen');if(!phone)return;
 for(const img of phone.querySelectorAll('img[src]')){
   const path=img.getAttribute('src')||'';
   if(!/^\.\/assets\/(?:optimized\/)?social\//.test(path))continue;
   const alt=img.alt||'English Island';
   const fail=()=>{
     if(!img.isConnected)return;
     const current=img.getAttribute('src')||'';
     const derivative=current.match(/^\.\/assets\/optimized\/social\/([a-z0-9-]+)\.webp(?:\?[^#]*)?$/i);
     if(derivative&&SOCIAL_ALTERNATES.has(derivative[1])){
       img.dataset.assetFallback='original';img.src='./assets/social/'+derivative[1]+'.png';return;
     }
     const match=current.match(/^\.\/assets\/social\/([a-z0-9-]+)\.png(?:\?[^#]*)?$/i);
     if(match&&SOCIAL_ALTERNATES.has(match[1])&&img.dataset.assetFallback!=='true'){
       img.dataset.assetFallback='true';img.src='./assets/social/'+match[1]+'.svg';return;
     }
     img.removeEventListener('error',fail);img.alt=alt+'（照片暫時無法載入）';img.classList.add('ip-image-error');
   };
   img.addEventListener('error',fail);
   img.addEventListener('load',()=>{img.removeEventListener('error',fail);img.classList.remove('ip-image-error');},{once:true});
   if(img.complete&&!img.naturalWidth)fail();
 }
}
// Route-scoped feature modules. Retain successful module promises; a stale render
// must never mount into a later page or duplicate an interactive panel.
const deferredModules=new Map();
const deferredFiles={
 night:'./night-bureau.js?v=20261228-stars1',
 dungeon:'./dungeon.js?v=20261229-words1',
 wordPractice:'./word-practice.js?v=20261229-words1',
 rumble:'./rumble.js?v=20261229-words1',
 placeQuest:'./place-quests.js?v=20261228-stars1',
 mapChapter:'./map-chapter.js?v=20261228-stars1',
 missions:'./mission-play.js?v=20261228-quest1',
 bookExport:'./book-export.js?v=20261231-ship1',
 knowledge:'./knowledge.js?v=20261231-ship1',
 floors:'./astral-floors.js?v=20261231-ship1',
 university:'./university-press.js?v=20261231-ship1',
 openLibrary:'./open-library.js?v=20261224-read2',
 mysteryShelf:'./mystery-shelf.js?v=20261224-read2',
 libraryFloors:'./library-floors.js?v=20261230-shelves1',
 art:'./astral-art.js?v=20261217-astral5',
 desk:'./detective-play.js?v=20261227-big1',
 mystery:'./mystery-hub.js?v=20261217-mystery1',
 cases:'./original-cases.js?v=20261227-big1',
 cloud:'./cloud-backup.js?v=auto5',
 vault:'./astral-vault.js?v=20261224-zip4',
 listeningPack:'./listening-pack.js?v=20261217-rc5.4b'
};
// One dropped download should not leave a feature missing. Some browsers remember a failed module address, so the second try uses a new one.
const loadModule=file=>import(file).catch(err=>{console.warn('Module retry: '+file,err);return new Promise(r=>setTimeout(r,400)).then(()=>import(file+'&retry=1'));});
function deferredModule(key){
 if(!deferredModules.has(key)){
  const pending=loadModule(deferredFiles[key]).catch(err=>{deferredModules.delete(key);throw err;});
  deferredModules.set(key,pending);
 }
 return deferredModules.get(key);
}
// The guild's daily board counts what happens in the older battles too.
const countDeeds=(ok,combo,won)=>{if(ok){bumpDeed('right');bumpDeed('combo',combo);}if(won)bumpDeed('win');};
const detectiveTools=()=>({addWord:w=>store.addNovelWord(w),notify:showToast,speak:speakText,stop:stopSpeaking});
function deferredMount(root,key,load,mount){
 if(!root||root.dataset['ecuDeferred'+key])return;
 const flag='ecuDeferred'+key;root.dataset[flag]='loading';
 load().then(mod=>{
  if(!root.isConnected)return;
  mount(mod,root);root.dataset[flag]='ready';
 }).catch(err=>{
  console.warn('ECU feature unavailable: '+key,err);
  if(!root.isConnected)return;
  root.dataset[flag]='error';
  const notice=document.createElement('p');notice.className='small muted';notice.setAttribute('role','status');
  notice.textContent='此功能暫時無法載入，學習資料未變更。請重新開啟此頁或重新整理。';
  root.append(notice);
 });
}
// Cross-tab storage updates can leave the in-memory study store stale.
let backupExternalChange=false;
window.addEventListener('storage',event=>{
 if(event.storageArea!==localStorage)return;
 if(isDeviceBackupKey(event.key))backupExternalChange=true;
 if(event.key===PROGRESS_KEY||event.key===CURRICULUM_KEY)store.refresh(); // the next page drawn here shows what the other tab saved
});
// Books that came in from another device.
window.addEventListener('ecu-files',async({detail:{kinds,renamed}})=>{
 if(!kinds.includes('book'))return;
 const open=uiState.activeBookId;if(renamed[open])uiState.activeBookId=renamed[open];
 // A page being read is not drawn again under her eyes.
 if(open&&uiState.view==='novels'){try{uiState.novelBooks=await listBooksStrict();}catch{/* read again on the next visit */}return;}
 await refreshNovelLibrary();
});
function clearDevicePreview(){
 uiState.deviceBackupIncoming=null;uiState.deviceBackupPreview=null;uiState.deviceBackupRevision=null;
}
async function prepareDevicePreview(incoming,verifyAccount=()=>{}){
 verifyAccount();
 if(backupExternalChange)throw Error('另一個分頁已修改資料，請先重新整理此頁再預覽備份。');
 const stamp=deviceStorageStamp(localStorage),local=await makeDeviceBackup(store,localStorage,listBooksStrict);
 if(backupExternalChange||stamp!==deviceStorageStamp(localStorage))throw Error('資料在讀取期間變更，請重新整理再試。');
 verifyAccount();const summary=planDeviceMerge(local,incoming).summary;
 uiState.deviceBackupIncoming=incoming;uiState.deviceBackupPreview=summary;
 uiState.deviceBackupRevision={stamp,local:backupRevision(local),incoming:backupRevision(incoming),verifyAccount};
 render();
}
function mountDeferredFeatures(){
 const view=uiState.view;
 const listeningPack=$('listeningPackRoot');
 deferredMount(listeningPack,'ListeningPack',()=>deferredModule('listeningPack'),(mod,root)=>mod.mountListeningPack(root,{savePractice,exam:root.dataset.exam||undefined}));
 const mediaVault=$('mediaVault');
 if(mediaVault&&!mediaVault.dataset.bound){
  mediaVault.dataset.bound='1';
  mediaVault.ontoggle=()=>{
   if(!mediaVault.open||mediaVault.dataset.loaded)return;
   mountListeningBackup($('linksBackup'));
   mountLocalMusic($('localMusicBackup'));musicDownloads($('musicDownloads'),privateMusic);
   mediaVault.dataset.loaded='1';
  };
 }
 const cloud=$('cloudBackupRoot');
 deferredMount(cloud,'Cloud',()=>deferredModule('cloud'),(mod,root)=>mod.mountCloudBackup(root,{makeBackup:async includeBooks=>makeDeviceBackup(store,localStorage,includeBooks?listBooksStrict:async()=>[]),validateBackup:parseDeviceBackup,downloadFile:downloadJson,previewMerge:prepareDevicePreview}));
 deferredMount($('privateBackupRoot'),'Vault',()=>deferredModule('vault'),(mod,root)=>mod.mountAssetVault(root));
 const art=document.querySelector('[data-astral-art]');
 deferredMount(art?.parentElement,'Art',()=>deferredModule('art'),mod=>mod.mountAstralArt());
 deferredMount($('astralElevator'),'Floors',()=>deferredModule('floors'),mod=>mod.mountAstralFloors(uiState));
 deferredMount($('astralElevator'),'LibraryFloors',()=>deferredModule('libraryFloors'),mod=>mod.mountLibraryFloors(SAMPLE_BOOK.id));
 deferredMount($('ereaderNovels'),'EreaderNovels',()=>Promise.resolve(),(mod,root)=>mountEreaderNovels(root));
 deferredMount($('openTextbooks'),'OpenTextbooks',()=>deferredModule('openLibrary'),(mod,root)=>mod.mountOpenTextbooks(root));
 for(const id of ['mysteryNovels','mysteryNovels2F','mysteryNovelsBureau'])deferredMount($(id),'MysteryShelf',()=>deferredModule('mysteryShelf'),(mod,root)=>mod.mountMysteryShelf(root));
 deferredMount($('universityRoot'),'University',()=>deferredModule('university'),(mod,root)=>mod.mountUniversity(root,{log:()=>studioLog(),save:saveStudio,addWord:w=>store.addNovelWord(w),notify:showToast,stopAudio:stopSpeaking,speaking:isSpeaking,shelf:async()=>{await libraryReady;return new Set(uiState.novelBooks.map(b=>b.id));}}));
 deferredMount($('mysteryRegions'),'Mystery',()=>deferredModule('mystery'),mod=>mod.mountMysteryHub());
 for(const region of ['uk','us'])deferredMount($('originalCases-'+region),'Cases',()=>deferredModule('cases'),(mod,root)=>mod.mountOriginalCases(root,region,detectiveTools()));
 deferredMount($('detectiveDesk'),'Desk',()=>deferredModule('desk'),(mod,root)=>mod.mountDetectiveDesk(root,detectiveTools()));
 deferredMount($('wordPractice'),'Words',()=>withScenes('wordPractice',(uiState.lexDeck?.queue||[]).map(x=>x.key)),(mod,root)=>{if(uiState.lexDeck)mod.mountWordPractice(root,{store,session:uiState.lexDeck,books:ownScenes,plan:()=>daySitting().plan,notify:showToast,speak:speakText,stop:stopSpeaking,next:k=>{if(k==='home'){uiState.lexDeck=null;uiState.lexMode='home';navigate('vocab');}else if(!openSitting('daily',{more:k==='more'}))showToast('現在沒有要練的字');}});});
 deferredMount($('guildRumble'),'Rumble',()=>withScenes('rumble',store.getDueWords().slice(0,40).map(w=>w.key)),(mod,root)=>mod.mountRumble(root,{store,books:ownScenes,notify:showToast,speak:speakText,stop:stopSpeaking}));
 deferredMount($('guildDungeon'),'Dungeon',()=>deferredModule('dungeon'),(mod,root)=>mod.mountDungeon(root,{store,...detectiveTools()}));
 deferredMount($('placeQuest'),'PlaceQuest',()=>deferredModule('placeQuest'),(mod,root)=>mod.mountPlaceQuest(root,root.dataset.place,detectiveTools()));
 deferredMount($('mapChapter'),'MapChapter',()=>deferredModule('mapChapter'),(mod,root)=>mod.mountMapChapter(root,root.dataset.chapter,{...detectiveTools(),speechRate:()=>store.getProgress().settings.speechRate}));
 deferredMount($('missionRoot'),'Missions',()=>deferredModule('missions'),(mod,root)=>mod.mountMissions(root,{...detectiveTools(),speechRate:()=>store.getProgress().settings.speechRate}));
 deferredMount($('nightBureau'),'Night',()=>deferredModule('night'),(mod,root)=>mod.mountNightBureau(root,detectiveTools()));
 deferredMount($('astralSeats'),'Seats',()=>Promise.all([deferredModule('knowledge'),deferredModule('floors')]),([mod,floors],root)=>mod.mountAstralSeats(root,{getClock:()=>islandState(),mountArt:floors.mountFloorArtwork}));
 deferredMount($('universeRoot'),'Universe',()=>deferredModule('knowledge'),(mod,root)=>mod.mountUniverse(root));
 const memory=view==='home'&&document.querySelector('[data-npc-memory-person]');
 deferredMount(memory?.parentElement,'Memory',()=>deferredModule('knowledge'),mod=>mod.mountIslandKnowledge());
 deferredMount($('knowledgeRoot'),'Knowledge',()=>deferredModule('knowledge'),(mod,root)=>mod.mountKnowledge(root,view,store,books=>{uiState.novelBooks=books;},text=>!!islandAction('social-text-post',JSON.stringify({platform:'threads',text}))));
}

function render() {
  const oldPhone=document.querySelector('.iphone16-viewport'),oldPhoneKey=oldPhone?.dataset.phoneScreen,oldPhoneScroll=oldPhone?.scrollTop||0;
  checkTimedDeadline();
  applyTheme();
  renderNav();

  if(['home','learn','review','vocab','grammar'].includes(uiState.view))takeTown(store); // words and sentences kept on the island
  const viewMap = {
    threads: () => '<div id="knowledgeRoot"></div><p class="row"><button type="button" class="btn sm" data-phone-home="1">← 返回手機桌面</button><button type="button" class="btn sm" data-phone-app="threads">返回 Threads 社群</button></p>',
    research: () => '<div id="knowledgeRoot"></div>',
    unknown: () => '<div id="knowledgeRoot"></div>',
    university: () => '<div id="universityRoot"></div>',
    universe: () => '<div id="universeRoot"></div>',
    acting: () => renderActing(uiState),
    slang: () => renderEverydayEnglish(),
    home: () => uiState.islandMode==='town'&&!uiState.islandClock?renderTownHome(store):(uiState.islandMode==='map'?renderDailyShortcut(store,practiceHistory()):'')+renderIsland(store,uiState),
    overview: () => renderHome(store,uiState),
    learn: () => renderJourney(store,practiceHistory(),studioLog())+renderHub('learn',store)+'<details class="card"><summary>接續上次與其他快捷操作</summary>'+renderDashboard(store,'',dashboardResumes())+'</details>',
    reading: () => renderHub('reading',store),
    exams: () => renderHub('exams',store),
    cinema: () => renderCinema(store, uiState),
    mystery: () => renderMystery(store,uiState,()=>renderCinema(store,uiState,'mystery')),
    press: () => renderPress(store, uiState),
    ereader: () => renderEreaderHome(uiState),
    novels: () => renderNovels(store, uiState),
    game: () => uiState.expeditionOpen?renderExpedition(store,true):uiState.guildTab==='dungeon'?'<button class="btn" data-guild-tab="home">← 返回公會</button><div id="guildDungeon"></div>':uiState.guildTab==='brawl'?'<button class="btn" data-guild-tab="home">← 返回公會</button><div id="guildRumble"></div>':uiState.guildTab==='world'?renderWorld():uiState.guildTab==='chapter'?'<button class="btn" data-guild-tab="map">← 返回地圖</button><div id="mapChapter" data-chapter="'+atlasState().node+'"></div>':uiState.guildTab==='map'?'<button class="btn" data-guild-tab="home">← 返回公會</button>'+renderAtlas():uiState.guildTab==='classic'?'<button class="btn" data-guild-tab="'+(uiState.atlasReturn?'map':'home')+'">← '+(uiState.atlasReturn?'返回地圖':'返回公會')+'</button>'+renderGameArena(store,uiState):uiState.guildTab==='raid'||uiState.guildTab==='forge'?'<button class="btn" data-guild-tab="home">← 返回公會</button>'+renderExpedition(store,false,undefined,uiState.guildTab):renderGuildHub(loadGameProfile(),expeditionState(),expeditionProfile(),!!uiState.battleSession),
    missions: () => '<div id="missionRoot"></div>',
    vocab: () => uiState.lexMode==='focus'?renderFocus('vocab',uiState.focusSession,practiceHistory()):uiState.lexMode==='vn-hub'?renderVNHub('lex'):uiState.lexMode==='vn'?renderVN(uiState.vnIds.lex,'lex'):uiState.lexMode==='stories'?renderStoryHub('lex'):uiState.lexMode==='story'?renderStory(uiState.storyIds.lex,'lex'):uiState.learningGame?.origin==='vocab'?renderLearningGame(uiState.learningGame):renderLexicon(store,uiState,()=>renderVocab(store,uiState)),
    grammar: () => uiState.academyMode==='focus'?renderFocus('grammar',uiState.focusSession,practiceHistory()):uiState.learningGame?.origin==='grammar'?renderLearningGame(uiState.learningGame):uiState.academyMode==='home'?renderAcademyHub(academyStatus()):uiState.academyMode==='world'?'<button class="btn" data-guild-tab="map">← 返回世界地圖</button>'+renderWorld():uiState.academyMode==='cast'?'<button class="btn" data-party-back>← 返回'+(uiState.partyReturn?'原頁':'學院')+'</button>'+renderCast():uiState.academyMode==='vn-hub'?renderVNHub('academy'):uiState.academyMode==='vn'?renderVN(uiState.vnIds.academy,'academy'):uiState.academyMode==='map'?renderCampusMap(undefined,academyStatus()):uiState.academyMode==='stories'||uiState.academyMode==='story'?'<div id="nightBureau"></div>':uiState.learningGame?.origin==='grammar'?renderLearningGame(uiState.learningGame):renderAcademy(store,uiState,()=>renderGrammar(store,uiState)),
    exam: () => renderExam(store, uiState),
    toeic: () => examPanel('toeic'),
    listening: () => uiState.skillSessions.listening?renderSkillLab('listening',uiState.skillSessions.listening,store):'<section class="card" id="listeningPackRoot"></section>'+renderSkillLab('listening',null,store)+renderHumanLibrary(store.getMasterVocabulary()),
    recall: () => uiState.matchSession?renderMatch(uiState.matchSession):renderSkillLab('recall',uiState.skillSessions.recall,store),
    studio: () => '<section class="card"><button class="btn primary" data-entry="acting">短篇劇場 · 情緒口說 →</button></section>'+renderReadingStudio(store,uiState),
    british: () => examPanel('british'),
    ielts: () => examPanel('ielts'),
    toefl: () => examPanel('toefl'),
    review: () => '<section class="card review-links"><h2>今天想練什麼？</h2><div class="ecu-backup-actions"><button type="button" class="btn" data-entry="slang">💬 口語與縮寫實戰</button><button type="button" class="btn" data-entry="toeic">TOEIC 多益</button><button type="button" class="btn" data-entry="ielts">IELTS 雅思</button><button type="button" class="btn" data-entry="acting">跟讀與錄音</button><button type="button" class="btn" data-entry="ereader">電子閱讀器</button></div><div class="row"><button type="button" class="btn" data-entry="analytics">學習分析</button><button type="button" class="btn" data-entry="overview">完整教材總覽</button></div></section>'+renderMemory(store,{compact:true})+renderStoryWords(store)+renderTownMisses()+renderReview(store, uiState),
    analytics: () => uiState.adaptiveOpen?renderAdaptive():renderMemory(store)+renderAnalytics(store),
    data: () => '<section class="card"><div class="eyebrow">ACCOUNT & BACKUP</div><h1>備份與資料管理</h1><p>登入後會自動備份，換裝置時登入同一個帳號就會回來。</p><div class="ecu-backup-actions"><button type="button" class="btn primary" data-backup-jump="cloudBackupRoot">帳號備份</button><button type="button" class="btn" data-act="exportFull">下載裝置 JSON</button><button type="button" class="btn" data-backup-jump="restoreFileInput">還原與合併</button><button type="button" class="btn" data-offline-open>離線下載與搬家檔</button><button type="button" class="btn" data-backup-jump="importFileInput">匯入教材</button><button type="button" class="btn" data-backup-jump="deviceHealthResultBtn">儲存檢查</button></div><p class="small"><strong>裝置 JSON</strong>　學習進度、書庫文字、小島存檔、電影紀錄及新聞收藏、已讀和筆記。</p><p class="small"><strong>私人 ZIP</strong>　支援的 PDF 與錄影。請另存 EPUB、音樂和錄音原檔，另行匯出播放清單。</p><p class="small muted">書、歌曲、播放清單、小島照片和錄音也會跟著帳號走，不用再搬。沒有帳號時才需要「搬家檔」。</p></section><section class="card" id="cloudBackupRoot" tabindex="-1" style="scroll-margin:90px 0;overflow-wrap:anywhere"></section><div id="privateBackupRoot"></div><details class="card" id="mediaVault"><summary>影音收藏與私人音樂 · JSON／ZIP</summary><div id="linksBackup"></div><h3>匯入音樂 ZIP</h3><p>先匯入音檔，再還原音樂資料 JSON。每包最多 100 首，解壓後共 150 MB，單首上限 100 MB。音檔只留在本機。</p><input class="field" id="zipMusic" aria-label="匯入音樂 ZIP" type="file" accept=".zip,application/zip"><p role="status" id="zipMusicResult"></p><div id="musicDownloads"></div><div id="localMusicBackup" style="overflow-wrap:anywhere;overflow-x:auto"></div></details><section class="card"><div class="eyebrow">DEVICE HEALTH · 唯讀</div><h2>裝置儲存與健康檢查</h2><p>檢查書庫、學習紀錄、備份與字典狀態；不會修改你的任何資料。</p><button class="btn primary" id="deviceHealthResultBtn" data-act="deviceHealth">執行檢查</button><pre id="deviceHealthResult" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre></section>'+renderData(store, uiState)
  };

  let content;try{content=(viewMap[uiState.view]||viewMap.home)();}catch(err){console.error(err);content='<section class="card"><h2>這個頁面暫時無法載入</h2><p>學習資料未清除。請重新開啟首頁或重新整理。</p><button class="btn primary" data-nav="home">回首頁</button></section>';}
  if((uiState.view==='vocab'&&uiState.lexMode==='home'&&!uiState.learningGame)||(uiState.view==='grammar'&&uiState.academyMode==='home'&&!uiState.learningGame)){
    const kind=uiState.view,focusTitle=kind==='vocab'?'情境詞彙研究室':'文法弱點訓練室';
    const topics=FOCUS_TOPICS.filter(t=>t.kind===kind),questionCount=topics.reduce((n,t)=>n+t.qs.length,0);
    const entry='<section class="card"><h2>'+focusTitle+'</h2><p>'+topics.length+' 個觀念 · '+questionCount+' 題情境變化 · 1／3／7 日間隔重測</p><button type="button" class="btn primary" data-focus-open="'+kind+'">進入訓練室 →</button></section>';
    const end=content.indexOf('</section>');content=end>=0?content.slice(0,end+10)+entry+content.slice(end+10):entry+content;
  }
  if(['grammar','game','analytics','cinema','overview'].includes(uiState.view))content=decorateAcademy(content);
  const readerActive=uiState.view==='novels'&&!!uiState.activeBookId;
  document.body.classList.toggle('reader-active',readerActive);
  document.body.classList.toggle('em-home',uiState.view==='home'&&uiState.islandMode==='map'&&!uiState.islandClock&&content.includes('em-world'));
  if(!readerActive&&uiState.view!=='ereader')content=hubBar(uiState.view)+content;
  if(uiState.view==='vocab'&&uiState.lexMode==='deck'&&uiState.lexDeck?.id==='reading')content='<button class="btn" data-reading-return>← 返回原閱讀來源</button>'+content;
  if(uiState.view==='studio')content=renderReadingBridge()+content;
  if(readerActive)content=content+renderReadingBridge();
  if(['cinema','press'].includes(uiState.view)&&uiState.readingId)content+=renderReadingBridge(false);
  const fileFields=['novelFileInput','ecdictFileInput'].map($).filter(n=>n&&!n.value);
  $('app').innerHTML = `
    ${content}
    <footer class="footer-note">
      <span>English Cinematic Universe 英文學習中心</span>
      <span>個人學習紀錄保存在瀏覽器本機 · 記得定期匯出備份</span>
    </footer>
  `;
  // A file window may be open while the page is drawn again: its choice arrives at the field it was opened from, so that field stays.
  for(const old of fileFields){const n=$(old.id);if(n){old.disabled=n.disabled;n.replaceWith(old);}}
  mountMapHome();
  const town=uiState.view==='home'&&uiState.islandMode==='town'&&!uiState.islandClock;
  mountTownHome(town,uiState.view==='data',store);
  // The island's own links lead to #/home/phone and the like; #/home itself always means the island.
  if(town&&/^#\/home\/./.test(location.hash))history.replaceState(null,'','#/home');
  mountDeferredFeatures();
  lastReadPct = -1;
  lastTopBtnHidden = null;
  const newPhone=document.querySelector('.iphone16-viewport');if(newPhone&&oldPhoneKey===newPhone.dataset.phoneScreen)newPhone.scrollTop=oldPhoneScroll;hydratePhonePhotos();
  if(readerActive&&uiState.readerSelection)showReaderSelection();
}

// Local-only pronunciation & Acting Lab recorder. No AI API or fake scoring claims.
let pronRecorder=null, pronStream=null, pronBlob=null, pronUrl='', pronChunks=[], pronPending=false, pronStarted=0, pronReference='', pronHumanId=null, pronSceneTitle='', pronVoiceContext=null;
const pronModal=()=>document.getElementById('pronunciationModal');
function pronStatus(t){const el=$('pronStatus');if(el)el.textContent=t;}
function releasePronStream(){pronStream?.getTracks().forEach(t=>t.stop());pronStream=null;}
function clearPronAudio(){if(pronUrl)URL.revokeObjectURL(pronUrl);pronUrl='';pronBlob=null;$('pronPlayback').removeAttribute('src');$('pronPlayback').hidden=true;$('pronDownload').disabled=true;}
function downloadPronFile(blob,name){const url=URL.createObjectURL(blob), el=document.createElement('a');el.href=url;el.download=name;el.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function applyPronSceneMeta({title='',cast='',tone='',focus='',zh='',accent='en-GB',humanAudioId=null,character='',lines=null,text='',cue='',clipId=''}={}){
  const n=character||(!humanAudioId&&characterVoice(cast.split(' ')[0])?cast.split(' ')[0]:'');
  pronVoiceContext=(n||lines?.length)?{character:n,lines,cue,clipId,text:String(text||'').trim()}:null;
  pronHumanId=humanAudioId||null;
  pronSceneTitle=title||'';
  const accSel=$('pronAccentSelect');
  if(accSel){if(accent==='en-GB'||accent==='en-US')accSel.value=characterVoice(n)?.accent||accent;accSel.disabled=!!(pronVoiceContext||humanAudioId);accSel.title=accSel.disabled?'原始錄音與角色聲線固定口音；自訂稿才可更改。':'';}
  const meta=$('pronSceneMeta');
  if(meta){
    if(title||tone||focus||humanAudioId){
      meta.hidden=false;
      meta.innerHTML='<strong>'+(humanAudioId?'🎙 合法真人原聲可對照':pronVoiceContext?'🔊 角色專屬 AI 神經聲線':'🔊 一般示範語音')+'</strong>'+(title?' · '+title:'')+(cast?'（'+cast+'）':'')+(tone?'<div class="small mt-sm">語氣：'+tone+'</div>':'')+(focus?'<div class="small">練習焦點：'+focus+'</div>':'');
    } else {
      meta.hidden=true;meta.innerHTML='';
    }
  }
  const zhWrap=$('pronSceneZh'), zhBody=$('pronSceneZhBody');
  if(zhWrap&&zhBody){
    if(zh){zhWrap.hidden=false;zhWrap.open=false;zhBody.textContent=zh;}
    else {zhWrap.hidden=true;zhBody.textContent='';}
  }
  const mBtn=$('pronModelBtn');
  if(mBtn)mBtn.textContent=humanAudioId?'▶ 聽真人原聲':pronVoiceContext?'▶ 聽角色專屬聲線':'🔊 聽示範語音';
}
function populatePronSelect(selectedId='custom'){
  const sel=$('pronScriptSelect');if(!sel)return;
  const scripts=getActingScripts();
  sel.innerHTML='<option value="custom"'+(selectedId==='custom'?' selected':'')+'>✎ 自訂／目前帶入的台詞</option>'+scripts.map(sc=>'<option value="'+sc.id+'"'+(selectedId===sc.id?' selected':'')+'>'+(sc.humanAudioId?'🎙 ':'🎭 ')+sc.title+'</option>').join('');
}
function openActingStudio({actingId='',text='',accent='',humanAudioId=null,title='',zh='',tone='',focus='',character='',lines=null,cue='',clipId=''}={}){
  const dialog=pronModal();if(!dialog)return;
  if(pronRecorder?.state==='recording'||pronPending){showToast('請先結束目前錄音');return;}
  const scripts=getActingScripts();
  const preset=actingId?scripts.find(x=>x.id===actingId):null;
  const nextText=preset?preset.text:text;
  if(pronBlob&&String(nextText||'').trim()!==String($('pronunciationText').value||'').trim()){if(!dialog.open)dialog.showModal();showToast('已有未下載的錄音，先保留原稿及角色聲線。');return;}
  populatePronSelect(preset?preset.id:'custom');
  const nextAccent=preset?preset.accent:(accent==='en-US'?'en-US':'en-GB');
  const nextHuman=preset?preset.humanAudioId:humanAudioId;
  applyPronSceneMeta(preset||{title,accent:nextAccent,humanAudioId:nextHuman,zh,tone,focus,character,lines,cue,clipId,text:nextText});
  if(pronBlob){showToast('已有未下載的錄音；可在錄音視窗中下載或重新錄製。');}
  else if(nextText){$('pronunciationText').value=nextText;}
  if(!dialog.open)dialog.showModal();
}
function buildAiFeedbackPrompt(text){
  const acc=$('pronAccentSelect')?.value==='en-US'?'American English (美式英語)':'British English (英式英語 / RP)';
  const scene=pronSceneTitle?`練習場景：${pronSceneTitle}\n`:'';
  return `請幫我評估這段英文朗讀錄音的發音與語調（目標口音：${acc}）。\n${scene}原文逐字稿：\n"""\n${String(text||'').trim()}\n"""\n\n請依序給我具體且友善的繁體中文建議：\n1. 發音清晰度：哪些母音、子音或字尾收音需要調整（請標出具體單字）？\n2. 單字重音與句子節奏：重音位置是否自然？\n3. 語調起伏與斷句（Intonation & Pausing）：哪裡該升調、降調或稍作停頓？\n4. 連音與弱讀（Connected Speech）：如何讀起來更像自然母語者？\n5. 角色情緒與語氣：這段台詞的語氣表現與改進示範。`;
}
$('pronScriptSelect')?.addEventListener('change',e=>{
  const id=e.target.value;
  const sc=getActingScripts().find(x=>x.id===id);
  if(sc){
    $('pronunciationText').value=sc.text;
    applyPronSceneMeta(sc);
    pronStatus('已載入劇本「'+sc.title+'」，可直接跟讀錄音。');
  } else {
    applyPronSceneMeta({accent:$('pronAccentSelect')?.value||'en-GB'});
  }
});
async function startPronRecording(){
  if(pronPending||pronRecorder?.state==='recording')return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){pronStatus('此瀏覽器不支援錄音。可用手機語音備忘錄錄製後上傳。');return;}
  pronPending=true;$('pronStart').disabled=true;pronStatus('等待麥克風授權…');stopSpeaking();
  try{
    pronStream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!pronModal()?.open){releasePronStream();return;}
    clearPronAudio();pronChunks=[];pronReference=$('pronunciationText').value;
    const formats=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];
    const chosen=formats.find(t=>MediaRecorder.isTypeSupported?.(t));
    pronRecorder=chosen?new MediaRecorder(pronStream,{mimeType:chosen}):new MediaRecorder(pronStream);
    const recorder=pronRecorder;
    recorder.ondataavailable=e=>{if(e.data?.size)pronChunks.push(e.data);};
    recorder.onstop=()=>{releasePronStream();const type=recorder.mimeType||pronChunks[0]?.type||'audio/webm';pronBlob=new Blob(pronChunks,{type});pronChunks=[];
      $('pronStart').disabled=false;$('pronStop').disabled=true;
      if(!pronBlob.size){pronStatus('沒有錄到音訊，請重試。');return;}
      pronUrl=URL.createObjectURL(pronBlob);const player=$('pronPlayback');player.src=pronUrl;player.hidden=false;$('pronDownload').disabled=false;
      pronStatus('已完成約 '+Math.round((Date.now()-pronStarted)/1000)+' 秒錄音；可立即播放、下載音檔，再按「複製 AI 評分指令＋逐字稿」！');};
    recorder.onerror=()=>{releasePronStream();$('pronStart').disabled=false;$('pronStop').disabled=true;pronStatus('錄音失敗，請重新嘗試。');};
    recorder.start();pronStarted=Date.now();$('pronStop').disabled=false;pronStatus('錄音中…照著上方逐字稿自然朗讀即可！');
  }catch(err){releasePronStream();pronStatus('無法錄音：'+(err.message||'請確認麥克風權限'));}
  finally{pronPending=false;if(pronRecorder?.state!=='recording')$('pronStart').disabled=false;}
}
function stopPronRecording(){if(pronRecorder?.state==='recording'){pronRecorder.stop();$('pronStop').disabled=true;pronStatus('正在處理音檔…');}}
pronModal()?.addEventListener('close',()=>{stopPronRecording();stopSpeaking();});
pronModal()?.addEventListener('cancel',e=>{if(pronRecorder?.state==='recording'||pronPending){e.preventDefault();pronStatus('請先停止錄音，再關閉視窗。');}});
window.addEventListener('pagehide',()=>{stopPronRecording();releasePronStream();});
 
// Event Delegation
// A missing or damaged thumbnail must fall back to the same character's Figma PNG.
document.addEventListener('error',event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement)||!img.dataset.portraitFull)return;
 const full=img.dataset.portraitFull;delete img.dataset.portraitFull;
 img.src=full;
},true);
document.addEventListener('click', async e => {
  if(uiState.backupBusy)return;
  const token=e.target.closest?.('[data-reader-word]');
  if(token&&uiState.view==='novels'&&uiState.activeBookId&&token.closest('[data-tap="true"]')){if(!String(window.getSelection?.()?.toString()||'').trim())await readerLookup(token.dataset.readerWord,token.closest('p')?.textContent||'');return;}
  const pressWord=e.target.closest?.('[data-press-word]');
  if(pressWord&&uiState.view==='university'){if(!String(window.getSelection?.()?.toString()||'').trim())await readerLookup(pressWord.dataset.pressWord,(pressWord.closest('p,td')?.textContent||'').replace(/\s*\[\d+\]|\s*▶$/g,''),document.querySelector('#universityRoot [data-press-title]')?.dataset.pressTitle||'');return;}
  const hit=e.target.closest?.('.word-hit');
  if(hit&&String(window.getSelection?.()?.toString()||'').trim())return; // words being selected are looked up by the selection bar
  const btn = hit||e.target.closest('button');
  if (!btn) {
    const stage = uiState.view === 'home' && uiState.islandDecor ? e.target.closest('.room-stage.decor-editing') : null;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const px = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
        const py = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
        const r = islandAction('decor-place', `${uiState.islandDecor}|${px}|${py}`);
        if (r) {
          const y = window.scrollY;
          render();
          requestAnimationFrame(() => window.scrollTo(0, y));
        }
      }
    }
    return;
  }

  if (['menuBtn','moreMenuBtn','closeDrawerBtn'].includes(btn.id)) return;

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

  let d = btn.dataset;
  if(d.continueShelf!==undefined){
    closeDrawer();
    if(uiState.novelLibraryLoading)await libraryReady;
    const recent=shelfRows((uiState.novelBooks||[]).filter(b=>b.id!==SAMPLE_BOOK.id&&!isNews(b.id)),studioLog(),{sort:'recent'}).rows.find(r=>r.state==='reading');
    if(!recent){enterPage('ereader');return;}
    d={openBook:recent.book.id,readerDevice:''};
  }
  if(d.sceneTalk){if(d.sceneTalk==='Chloe'){showToast('這是目前的你 · '+islandState().outfit);return;}const target=[...document.querySelectorAll('[data-scene-person]')].find(el=>el.dataset.scenePerson===d.sceneTalk);(target||document.getElementById('island-here-talk'))?.scrollIntoView({block:'start',behavior:'smooth'});return;}
  if(d.islandClock){if(uiState.view!=='home')return;const act=d.islandClock;if(['open','sleep','set'].includes(act)){const now=islandState();uiState.islandClock=act;uiState.islandStep=15;uiState.islandSetDay=now.day;uiState.islandSetTime=String(Math.floor(now.minute/60)).padStart(2,'0')+':'+String(now.minute%60).padStart(2,'0');}else if(act==='cancel'){uiState.islandClock=null;}else if(act==='commit'&&uiState.islandClock){const before=islandState(),parts=uiState.islandSetTime.split(':').map(Number),r=islandAction(uiState.islandClock==='sleep'?'sleep':uiState.islandClock==='set'?'set-time':'time',uiState.islandClock==='set'?uiState.islandSetDay+'|'+(parts[0]*60+parts[1]):String(uiState.islandStep));if(!r){showToast('時間未變更');return;}uiState.islandClock=null;if(islandState().day!==before.day)uiState.islandChat='';showToast(r.message);}const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.islandStep!==undefined){if(uiState.view==='home'&&uiState.islandClock==='open'&&[15,30,60].includes(Number(d.islandStep))){uiState.islandStep=Number(d.islandStep);const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));}return;}
  if(d.phoneHome!==undefined){uiState.islandMode='phone';uiState.phoneApp='home';uiState.phoneSub='';uiState.islandChat='';if(uiState.view!=='home')navigate('home');else{const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));}return;}
  if(d.phoneExpand){uiState.phoneFullscreen=!(uiState.phoneFullscreen??islandState().phoneSocial.settings.fullscreen);render();return;}
  if(d.phoneApp){if(d.storySeen)islandAction('social-seen',d.storySeen);if(d.socialNotice)islandAction('social-notice',d.socialNotice);uiState.islandMode='phone';uiState.phoneApp=d.phoneApp;uiState.phoneSub=d.phoneSub??'';if(d.islandChat!==undefined){uiState.islandChat=d.islandChat;if(d.islandChat&&!d.islandChat.startsWith('group')&&!d.islandChat.startsWith('contact'))islandAction('read',d.islandChat);}if(d.islandAction==='gmail-read'&&d.islandValue)islandAction('gmail-read',d.islandValue);if(uiState.view!=='home')navigate('home');else{const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));}return;}
  if(d.islandMode){closeDrawer();clearTimeout(toastTimer);$('toast')?.classList.remove('show');uiState.islandMode=d.islandMode;uiState.islandChat='';if(d.islandMode==='phone'&&!uiState.phoneApp)uiState.phoneApp='home';if(uiState.view!=='home')navigate('home');else{render();window.scrollTo(0,0);}if(d.islandMode==='phone'&&matchMedia('(max-width:700px)').matches)requestAnimationFrame(()=>document.querySelector('.iphone16-stage')?.scrollIntoView());return;}
  if(d.islandChat!==undefined){uiState.islandMode='phone';if(!(uiState.phoneApp==='ig'&&uiState.phoneSub==='dm'))uiState.phoneApp='messages';uiState.islandChat=d.islandChat;if(d.islandChat&&!d.islandChat.startsWith('group')&&!d.islandChat.startsWith('contact'))islandAction('read',d.islandChat);const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.islandAction){if(uiState.view!=='home')return;if(['time','sleep','set-time'].includes(d.islandAction))return;if(d.islandAction==='restart-day1'&&!window.confirm('從 Day 1 09:00 重新開始日常？金錢、對話與島嶼事件將重新開始，但角色原有關係背景不變；目前日常會成為唯一備用存檔，原有英文學習紀錄不受影響。'))return;let islandValue=d.islandValue||'';if(['phone-free-message','social-free-comment','social-text-post'].includes(d.islandAction)){const t=btn.closest('.ip-free-compose')?.querySelector('input,textarea')?.value.trim();if(!t){showToast('請先輸入文字');return;}let payload=d.islandAction==='phone-free-message'?{target:islandValue}:d.islandAction==='social-text-post'?{platform:islandValue}:JSON.parse(islandValue);islandValue=JSON.stringify({...payload,text:t});}if(d.islandAction==='social-publish'){const photo=document.querySelector('input[name="phonePhoto"]:checked')?.value,caption=$('phoneCaption')?.value.trim();if(photo===undefined||!caption){showToast('請選擇照片並填寫貼文');return;}islandValue=JSON.stringify({photo,caption,kind:$('phonePostKind')?.value,audience:$('phoneAudience')?.value,tags:[...new Set([...document.querySelectorAll('[data-phone-tag]:checked,[data-phone-collab]:checked')].map(x=>x.value))],collabs:[...document.querySelectorAll('[data-phone-collab]:checked')].map(x=>x.value)});}if(d.islandAction==='social-settings'){islandValue=JSON.stringify({wallpaper:$('phoneWallpaper')?.value,dnd:$('phoneDnd')?.checked,notify:$('phoneNotify')?.checked,private:$('phonePrivate')?.checked,preview:$('phonePreview')?.checked,fullscreen:$('phoneFullscreen')?.checked,person:$('phoneNickPerson')?.value,nickname:$('phoneNickname')?.value,close:[...document.querySelectorAll('[data-phone-close]:checked')].map(x=>x.value)});}if(d.islandAction==='cat-name'){islandValue=$('islandCatName')?.value.trim();if(!islandValue){showToast('請輸入貓咪的名字');return;}}if(['group-create','group-edit'].includes(d.islandAction)){const name=$('islandGroupName')?.value.trim()||'',members=[...document.querySelectorAll('[data-island-group-member]:checked')].map(x=>x.value);if(!name||members.length<2){showToast('請輸入群組名稱，並選擇至少兩位朋友。');return;}islandValue=JSON.stringify({name,members,id:d.islandValue||''});}if(d.islandAction==='birthday-plan'){const parts=($('birthdayTime')?.value||'').split(':').map(Number);islandValue=JSON.stringify({person:$('birthdayPerson')?.value,place:$('birthdayPlace')?.value,day:Number($('birthdayDay')?.value),minute:parts[0]*60+parts[1],guests:[...document.querySelectorAll('[data-birthday-guest]')].map(x=>x.value).filter(Boolean)});}if(d.islandAction==='personal-invite'){const parts=($('islandInviteTime')?.value||'').split(':').map(Number);islandValue=JSON.stringify({name:d.islandValue,place:$('islandInvitePlace')?.value,day:Number($('islandInviteDay')?.value),minute:parts[0]*60+parts[1]});}const r=islandAction(d.islandAction,islandValue);if(!r||r.ok===false){showToast(r?.message||'操作尚未完成或已完成');return;}if(r.visitAccepted){
    uiState.islandMode='scene';
    render();
    showToast(r.message);
    requestAnimationFrame(()=>$('home-social')?.scrollIntoView({block:'start'}));
    return;
  }
  if(r.groupId){uiState.islandChat='group:'+r.groupId;uiState.islandMode='phone';}if(r.decorId)uiState.islandDecor=r.decorId;if(r.decorDone)uiState.islandDecor=null;if(r.message)showToast(r.message);if(d.islandAction==='social-settings')uiState.phoneFullscreen=undefined;if(d.islandAction==='social-publish'){uiState.phoneApp='ig';uiState.phoneSub='profile:Chloe';}if(d.islandAction==='social-archive'&&uiState.phoneSub.startsWith('post:'))uiState.phoneSub='profile:Chloe';if(d.islandAction==='social-delete'){uiState.phoneApp='ig';uiState.phoneSub='profile:Chloe';}if(d.islandAction==='go'||r.enterHome)uiState.islandMode='scene';if(['undo-time','day1','restart-day1','restore-run'].includes(d.islandAction)){uiState.islandClock=null;uiState.islandChat='';uiState.islandSetDay=null;uiState.islandSetTime='';uiState.islandDecor=null;}const beginning=['day1','restart-day1','restore-run'].includes(d.islandAction);if(beginning)uiState.islandMode='map';const y=beginning?0:window.scrollY;render();if(d.showGift!==undefined)requestAnimationFrame(()=>document.querySelector('.friend-residence .room-stage')?.scrollIntoView({block:'center'}));else if(d.islandAction==='go'||r.enterHome)requestAnimationFrame(()=>(document.querySelector('.friend-residence,.windsor-home')||document.querySelector('.island-location-scene'))?.scrollIntoView({block:'start'}));else if(r.decorId)requestAnimationFrame(()=>document.querySelector('.room-stage')?.scrollIntoView({block:'start'}));else requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.islandWord){const w=islandWord(d.islandWord);if(!w)return;const key=normalizeWordKey(w.word),existing=store.getMasterVocabulary().find(x=>x.key===key);if(existing){openWordModal(key);return;}const r=store.addNovelWord(w);if(r.ok&&store.isStorageOK){showToast('已加入詞庫，可再決定是否加入記憶寶庫');openWordModal(key);}else showToast('詞彙儲存失敗');return;}
  if(d.enrollWord){const key=normalizeWordKey(d.enrollWord),before=store.getWordState(key);if(!before.seen){store.markWordSeen(key);const now=store.getWordState(key);if(store.isStorageOK&&now.seen){uiState.lastEnroll={key,seenAt:now.seenAt};showToast('已加入記憶寶庫 · 可在查詞視窗復原');}}refreshModalIfOpen();render();if($('undoEnrollWord')&&uiState.lastEnroll?.key===key)$('undoEnrollWord').hidden=false;return;}
  if(d.undoWord){const key=normalizeWordKey(d.undoWord),prev=uiState.lastEnroll;if(prev?.key===key&&store.undoNewWord(key,prev.seenAt)){uiState.lastEnroll=null;showToast('已復原剛才加入');refreshModalIfOpen();render();}else showToast('已有新複習紀錄或無法復原');return;}
  if(d.mysteryMode){uiState.mysteryReading=d.mysteryMode==='reading';render();window.scrollTo(0,0);return;}
  if(d.mysteryAction==='unlock') d.mysteryIndex=document.getElementById('case-code').value.trim();
  if(d.mysteryAction){if(d.mysteryAction==='restart'&&!window.confirm('確定清除本集的調查筆記、證據牆和推論進度？原文閱讀與單字紀錄會保留。'))return;const y=window.scrollY;if(mysteryAction(d.mysteryId,d.mysteryAction,d.mysteryIndex)){render();requestAnimationFrame(()=>window.scrollTo(0,y));}else showToast('無法儲存調查紀錄');return;}
  if(d.readingList){uiState.mysteryReading=false;uiState.readingId=null;uiState.readingSearch='';navigate(d.readingList);return;}
  if(d.readingSearch!==undefined||d.readingClear!==undefined){uiState.readingSearch=d.readingClear!==undefined?'':($('readingSearchInput')?.value||'');render();return;}
  if(d.translationScope){const scope=d.translationScope,id=d.translationId,i=Number(d.translationIndex),chapter=Number(d.translationChapter);let original='';
    if(scope==='lesson'){const l=store.getCurriculum().lessons.find(x=>x.id===id);original=l?.article.split(/\n\s*\n/)[i]||'';}
    else if(scope==='novel'){const book=uiState.novelBooks.find(x=>x.id===id)||(id===SAMPLE_BOOK.id?SAMPLE_BOOK:null);original=book?.chapters?.[chapter]?.text.split(/\n+/).map(x=>x.trim()).filter(Boolean)[i]||'';}
    if(!original)return;const old=studioLog()[paragraphKey(scope,id,chapter,i)],value=window.prompt('貼入這一段的繁體中文翻譯（僅本機保存）',old?.original===original?old.zh:'');if(value!==null){const y=window.scrollY;if(saveParagraphTranslation(scope,id,chapter,i,original,value)){render();requestAnimationFrame(()=>window.scrollTo(0,y));showToast('譯文已儲存');}else showToast('儲存失敗');}return;}

  if(d.atlasNode){if(uiState.view!=='game'||uiState.guildTab!=='map')return;const y=window.scrollY;if(!selectAtlasNode(d.atlasNode))showToast('地圖位置保存失敗');render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.atlasEncounter){if(uiState.view!=='game'||uiState.guildTab!=='map')return;const node=NODES.find(n=>n.id===atlasState().node),m=MONSTERS.find(x=>x.id===d.atlasEncounter);if(!m||!node?.monsters.includes(m.id))return;
    if(uiState.battleSession&&!uiState.battleSession.finished&&!window.confirm('目前有未完成的普通戰鬥，確定切換？已提交紀錄保留。'))return;
    uiState.battleSession=null;uiState.campaignId=null;uiState.gameMonster=m.id;uiState.gameDungeon=['slime','wisp','mimic','phoenix'].includes(m.id)?'weak':REGIONS.find(r=>r.id===node.region).dungeon;uiState.gameBookTitle='';uiState.atlasReturn=true;uiState.guildTab='classic';uiState.expeditionOpen=false;navigate('game');requestAnimationFrame(()=>$('campaignSelection')?.scrollIntoView({block:'start'}));return;}
  if(d.atlasBoss){if(uiState.view!=='game'||uiState.guildTab!=='map')return;const node=NODES.find(n=>n.id===atlasState().node);if(!node?.bosses.includes(d.atlasBoss))return;
    const old=expeditionState();if(old?.done&&!settleExpedition()){showToast('戰績保存失敗');return;}if(old&&!old.done&&!window.confirm('開始新遠征？先前已提交的作答保留。'))return;
    if(!startExpedition(d.atlasBoss)){showToast('Boss 尚未解鎖或存檔失敗');return;}uiState.atlasReturn=true;uiState.guildTab='raid';uiState.expeditionOpen=true;navigate('game');return;}

  if(uiState.view==='acting'&&d.stageDone){if(stageDone(d.stageDone)){showToast('已記錄一輪朗讀');render();}else showToast('練習紀錄未保存');return;}
  if(uiState.view==='acting'&&stageAction(d,uiState)){stopSpeaking();const y=window.scrollY;render();if(d.stageOpen||d.stageHome!==undefined||d.stageLibrary!==undefined)window.scrollTo(0,0);else requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.backupJump){
    const target=$(d.backupJump);
    if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'});}
    return;
  }
  if(d.entry){enterPage(d.entry);return;}
  if(d.resumeTimed!==undefined){uiState.timedOpen=true;uiState.examPanels.toeic='timed';navigate('toeic');return;}
  if(d.resumeRaid!==undefined){uiState.expeditionOpen=true;uiState.guildTab='raid';navigate('game');return;}
  if(d.resumeReading!==undefined){const l=store.getActiveLesson();if(l){uiState.readingId=l.id;uiState.mysteryReading=false;navigate(mysteryLesson(l)?'mystery':isPressReading(l)?'press':'cinema');requestAnimationFrame(()=>document.querySelector('.reading-container')?.scrollIntoView({block:'start'}));}return;}
  if(d.guildClaim){const got=claimBounty(d.guildClaim);showToast(got?'領到 '+got.gold+' 金幣和 '+got.xp+' XP':'獎勵沒有領成功');render();return;}
  if(d.starChapter){if(!chapterOpen(d.starChapter)||!selectAtlasNode(d.starChapter)){showToast('這一章還沒開放，或地圖位置沒存成功');return;}stopSpeaking();uiState.guildTab='chapter';uiState.expeditionOpen=false;uiState.atlasReturn=false;navigate('game');return;}
  if(d.guildTab){if(!['home','classic','raid','forge','map','world','dungeon','brawl'].includes(d.guildTab))return;uiState.guildTab=d.guildTab;uiState.atlasReturn=false;uiState.expeditionOpen=false;navigate('game');return;}
  if(d.examPanel){if(!['home','skills','timed','scenarios','output'].includes(d.examPanel))return;uiState.examPanels[uiState.view]=d.examPanel;uiState.scenarioFilter=d.scenarioFilter||'all';delete uiState.scenarioIds[uiState.view];uiState.timedOpen=false;uiState.outputId=null;render();window.scrollTo(0,0);return;}
  if(d.dailyDeck!==undefined){const old=uiState.lexDeck;if(old?.id==='daily'&&old.queue.length){uiState.lexMode='deck';uiState.learningGame=null;navigate('vocab');return;}if(!openSitting('daily'))showToast('詞庫裡還沒有可以練的字');return;}

  if(d.partyConfig!==undefined){uiState.partyReturn={view:uiState.view,tab:uiState.guildTab,mode:uiState.academyMode};uiState.academyMode='cast';uiState.learningGame=null;navigate('grammar');return;}
  if(d.partyBack!==undefined){const prev=uiState.partyReturn;uiState.partyReturn=null;uiState.academyMode=prev?.view==='grammar'?prev.mode:'home';if(prev?.view==='game')uiState.guildTab=prev.tab;navigate(prev?.view||'grammar');return;}
  if(d.travelWorld){if(uiState.view==='game'&&uiState.guildTab==='map')uiState.atlasReturn=true;if(!travelWorld(d.travelWorld,d.travelPlace||'')){showToast('地點未能保存');return;}uiState.guildTab='world';uiState.expeditionOpen=false;uiState.learningGame=null;navigate('game');return;}
  if(d.worldAnswer!==undefined){if(!((uiState.view==='game'&&uiState.guildTab==='world')||(uiState.view==='grammar'&&uiState.academyMode==='world')))return;const r=visitAnswer(d.worldPlace,Number(d.worldAnswer));if(r!==true)showToast(r?'地點已保存，但作答紀錄保存失敗':'作答未能保存');render();return;}
  if(d.companionSupport){if(uiState.view!=='game'||!uiState.expeditionOpen)return;if(!useCompanion(d.companionSupport))showToast('本場已用過、尚未完成一回合或效果無法疊加');render();return;}
  if(d.gearCraft){if(uiState.view!=='game'||uiState.expeditionOpen)return;showToast(craftGear(d.gearCraft)?'合成成功，已裝備':'材料不足、已擁有或存檔失敗');render();return;}
  if(d.gearEquip){if(uiState.view!=='game'||uiState.expeditionOpen)return;showToast(equipGear(d.gearEquip)?'裝備已更新':'裝備更新失敗');render();return;}

  if(d.castSave!==undefined){const names=[0,1,2].map(i=>$('castSlot'+i)?.value);if(saveCast(names)){showToast('隊伍已確認');render();}else showToast('請選擇三位不同隊友，或檢查本機儲存');return;}
  if(d.expeditionStart){const old=expeditionState();if(old?.done&&!settleExpedition()){showToast('戰績尚未保存，請先重試');return;}if(old&&!old.done&&!window.confirm('開始新遠征？先前已提交的作答保留。'))return;if(!startExpedition(d.expeditionStart)){showToast('尚未解鎖或無法存檔');return;}uiState.expeditionOpen=true;uiState.guildTab='raid';render();window.scrollTo(0,0);return;}
  if(d.expeditionResume!==undefined){if(expeditionState()?.done&&!settleExpedition())showToast('戰績保存失敗');uiState.expeditionOpen=true;uiState.guildTab='raid';render();window.scrollTo(0,0);return;}
  if(d.expeditionExit!==undefined){uiState.expeditionOpen=false;uiState.guildTab=uiState.atlasReturn?'map':'raid';uiState.atlasReturn=false;render();window.scrollTo(0,0);return;}
  if(d.expeditionAnswer!==undefined){if(uiState.view!=='game'||!uiState.expeditionOpen)return;const result=expeditionAnswer(Number(d.expeditionIndex),Number(d.expeditionAnswer));if(!result){showToast('作答未能保存');return;}const fought=expeditionState();countDeeds(!!fought?.feedback?.ok,fought?.combo||0,!!fought?.won);if(result!==true)showToast('戰鬥已保存，但部分作答或戰績保存失敗');render();return;}
  if(d.expeditionTactic){if(uiState.view!=='game'||!uiState.expeditionOpen)return;if(!selectTactic(d.expeditionTactic))showToast('戰鬥姿態未能儲存');const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.expeditionSpell){if(uiState.view!=='game'||!uiState.expeditionOpen)return;if(!castSpell(d.expeditionSpell,store))showToast('技能未解鎖、魔力不足或效果已啟用');render();return;}
  if(d.timedStart){const old=timedState();if(old&&!old.done&&Date.now()>=old.deadline)finishTimed();const active=timedState();if(active&&!active.done&&!window.confirm('放棄未交卷的本輪練習？'))return;if(!startTimed(d.timedStart)){showToast('限時練習保存失敗');return;}uiState.timedOpen=true;render();window.scrollTo(0,0);return;}
  if(d.timedResume!==undefined){uiState.timedOpen=true;checkTimedDeadline();render();window.scrollTo(0,0);return;}
  if(d.timedExit!==undefined){uiState.timedOpen=false;uiState.examPanels.toeic='timed';render();window.scrollTo(0,0);return;}
  if(d.timedPick!==undefined){if(!uiState.timedOpen||uiState.view!=='toeic')return;if(!timedPick(Number(d.timedIndex),Number(d.timedPick)))checkTimedDeadline();render();return;}
  if(d.timedMove!==undefined){if(!uiState.timedOpen||uiState.view!=='toeic')return;const to=Number(d.timedMove);if(!timedMove(to))checkTimedDeadline();render();const q=$('timedQ-'+to),first=!q?.previousElementSibling?.classList.contains('timed-q');(first?$('timedTop'):q)?.scrollIntoView({block:'start'});return;}
  if(d.timedFinish!==undefined){if(!uiState.timedOpen||uiState.view!=='toeic')return;if(!window.confirm('確定交卷？交卷後不能更改答案。'))return;const result=finishTimed();if(result!==true)showToast('部分作答或結果保存失敗，請檢查');render();window.scrollTo(0,0);return;}
  if(d.readingReturn!==undefined){if(['cinema','press','studio','novels'].includes(uiState.readingReturn)){if(uiState.focusSession?.selection==='source')uiState.focusSession=null;navigate(uiState.readingReturn);requestAnimationFrame(()=>window.scrollTo(0,uiState.returnScroll||0));}return;}
  if(d.readingFocus!==undefined){
    if(!['cinema','press','studio','novels'].includes(uiState.view))return;
    const ids=focusTopicsForWords(readingWords()),s=startFocus('vocab','source',practiceHistory(),Date.now(),ids);
    if(!s.items.length){showToast('此來源沒有相符的研究室觀念');return;}
    uiState.readingReturn=uiState.view;uiState.returnScroll=window.scrollY;uiState.focusSession=s;uiState.lexMode='focus';uiState.learningGame=null;navigate('vocab');return;
  }
  if(d.readingDeck!==undefined){const words=readingWords(),from=uiState.view,at=window.scrollY;if(!words.length){showToast('此來源尚無已收錄單字');return;}if(openSitting('reading',{words,label:'這篇的單字'})){uiState.readingReturn=from;uiState.returnScroll=at;}else showToast('這篇目前沒有可以練的字');return;}

  if(d.world){enterPage(d.world);return;}
  if(d.vnOpen){const ep=getNovelEpisode(d.vnOpen);if(!ep||!vnAvailable(ep)){showToast('先完成前一集');return;}uiState.vnIds[ep.arc]=ep.id;uiState.learningGame=null;if(ep.arc==='academy')uiState.academyMode='vn';else uiState.lexMode='vn';navigate(ep.arc==='academy'?'grammar':'vocab');return;}
  if(d.vnChoice!==undefined||d.vnAnswer!==undefined){const arc=uiState.view==='grammar'?'academy':uiState.view==='vocab'?'lex':'';if(!arc||uiState.vnIds[arc]!==d.vnId)return;const result=d.vnChoice!==undefined?vnChoose(d.vnId,d.vnNode,Number(d.vnChoice)):vnAnswer(d.vnId,d.vnNode,Number(d.vnAnswer));if(!result){showToast('劇情進度未能保存');return;}if(result==='practice-failed')showToast('劇情已保存，但作答紀錄保存失敗');stopSpeaking();render();window.scrollTo(0,0);return;}
  if(d.vnRestart){const arc=uiState.view==='grammar'?'academy':uiState.view==='vocab'?'lex':'';if(!arc||uiState.vnIds[arc]!==d.vnRestart)return;if(!window.confirm('重玩本集？本集路線將重設，既有通關與作答紀錄保留。'))return;if(vnRestart(d.vnRestart)){stopSpeaking();render();window.scrollTo(0,0);}else showToast('重設失敗');return;}
  if(d.vnWord!==undefined){const ep=getNovelEpisode(d.vnId),arc=uiState.view==='vocab'?'lex':'';if(!ep||ep.arc!==arc||uiState.vnIds[arc]!==ep.id)return;const w=vnWords(ep.id,d.vnNode)[Number(d.vnWord)];if(!w)return;const [word,en,zh,coll]=w,example=ep.nodes[d.vnNode].lines.find(x=>x.line.toLowerCase().includes(word.toLowerCase()))?.line||coll;const k=normalizeWordKey(word);let existing=store.getMasterVocabulary().find(x=>x.key===k);
    if(!existing){const res=store.addNovelWord({word,en,zh,coll,example,bookTitle:ep.title,categories:['學術視覺小說','劇情詞彙']});if(!res.ok||!store.isStorageOK){showToast('詞庫保存失敗');return;}}else store.markWordSeen(k);
    if(!saveStudio('story-word:vn:'+ep.id+':'+d.vnNode+':'+k,{kind:'story-word',word,line:example,clue:en+' · '+zh,source:ep.title}))showToast('詞庫已更新，故事例句未能保存');else showToast('已收藏到詞庫與詞彙足跡');render();openWordModal(k);return;}

  if(d.memoryMap!==undefined){uiState.adaptiveOpen=false;navigate('analytics');return;}
  if(d.adaptiveOpen!==undefined){uiState.adaptiveOpen=true;navigate('analytics');return;}
  if(d.adaptiveExit!==undefined){uiState.adaptiveOpen=false;render();window.scrollTo(0,0);return;}
  if(d.adaptiveStart!==undefined){const current=adaptiveState();if(current.ids.length&&!current.done&&!window.confirm('開始新重測？已提交的作答會保留。'))return;if(!startAdaptive(buildMemory(store),d.adaptiveGroup||'')){showToast('目前沒有可推薦的變化題');return;}uiState.adaptiveOpen=true;navigate('analytics');return;}
  if(d.adaptiveAnswer!==undefined){if(uiState.view!=='analytics'||!uiState.adaptiveOpen)return;const result=gradeAdaptive(Number(d.adaptiveIndex),Number(d.adaptiveAnswer));if(!result){showToast('作答未能保存');return;}if(result==='practice-failed')showToast('本輪已保存，但技能紀錄保存失敗');render();requestAnimationFrame(()=>document.getElementById('adaptiveQuestion')?.scrollIntoView({block:'start'}));return;}
  if(d.storyCollect){const c=CASES.find(x=>x.id===d.storyId&&x.arc==='lex'),ev=c?.evidence.find(x=>x.id===d.storyCollect);if(uiState.view!=='vocab'||uiState.storyIds.lex!==c?.id||!ev?.word)return;
    const saved=saveStudio('story-word:'+c.id+':'+ev.id,{kind:'story-word',word:ev.word,line:ev.line,clue:ev.clue,source:c.title});
    if(!saved){showToast('故事詞彙保存失敗');return;}const entry=store.getMasterVocabulary().find(w=>w.key===normalizeWordKey(ev.word));
    if(entry){store.markWordSeen(entry.key);showToast(store.isStorageOK?'已收藏至詞彙足跡；可在記憶寶庫複習':'例句已保存，但詞庫更新可能失敗');render();openWordModal(entry.key);}else{showToast('例句已保存至詞彙足跡；可做跨情境練習');render();}return;}

  if(d.scenarioOpen){const u=getUnit(d.scenarioOpen);if(!u||u.view!==uiState.view)return;stopSpeaking();uiState.scenarioIds[u.view]=u.id;render();window.scrollTo(0,0);return;}
  if(d.scenarioExit!==undefined){uiState.examPanels[uiState.view]='scenarios';stopSpeaking();delete uiState.scenarioIds[uiState.view];render();window.scrollTo(0,0);return;}
  const viewAccent=(v)=>v==='toefl'?{accent:'en-US',forceAccent:true}:(v==='british'||v==='ielts')?{accent:'en-GB',forceAccent:true}:v==='toeic'?{accent:'mixed',forceAccent:true}:{accent:getAccent(),forceAccent:false};
  if(d.scenarioPlay){const u=getUnit(d.scenarioPlay);if(u?.id!==uiState.scenarioIds[uiState.view]||!u.audio)return;const r=await speakText(u.audio,{...viewAccent(uiState.view),rate:store.getProgress().settings.speechRate,hidden:true,onStarted:()=>{if(u.id!==uiState.scenarioIds[uiState.view])return;if(!notePlay(u.id))showToast('播放紀錄保存失敗');const draft=$('scenarioAnswerInput')?.value;render();if(draft!==undefined&&$('scenarioAnswerInput'))$('scenarioAnswerInput').value=draft;}});if(!r.ok)showToast(r.error);return;}
  if(d.scenarioAnswer!==undefined||d.scenarioFill!==undefined){if(d.scenarioId!==uiState.scenarioIds[uiState.view])return;const r=submitScenario(d.scenarioId,Number(d.scenarioIndex),d.scenarioFill!==undefined?$('scenarioAnswerInput')?.value:d.scenarioAnswer);if(!r){showToast('請先完成作答或確認本機儲存');return;}if(r==='practice-failed')showToast('任務已儲存，但練習紀錄保存失敗');stopSpeaking();render();requestAnimationFrame(()=>document.getElementById('scenarioQuestion')?.scrollIntoView({block:'start'}));return;}
  if(d.scenarioRestart){if(d.scenarioRestart!==uiState.scenarioIds[uiState.view])return;if(!window.confirm('重新挑戰？過去作答紀錄仍保留。'))return;if(!restartScenario(d.scenarioRestart))showToast('重設失敗');else{stopSpeaking();render();window.scrollTo(0,0);}return;}
  if(d.scenarioSave){if(d.scenarioSave!==uiState.scenarioIds[uiState.view])return;const checks=[...document.querySelectorAll('[data-scenario-check]:checked')].map(x=>Number(x.dataset.scenarioCheck)),reviewed=d.scenarioReviewed==='true';if(reviewed&&!($('scenarioDraft')?.value||'').trim()&&!checks.length){showToast('請先寫草稿或完成至少一項自評');return;}if(saveScenarioOutput(d.scenarioSave,$('scenarioDraft')?.value,checks,reviewed)){showToast(reviewed?'已標記自評':'草稿已保存');render();}else showToast('儲存失敗');return;}

  if(d.storyOpen){const c=CASES.find(x=>x.id===d.storyOpen&&x.arc===d.storyArc);if(!c||!caseAvailable(c)){showToast('先完成前一個案件');return;}uiState.storyIds[c.arc]=c.id;uiState.learningGame=null;if(c.arc==='lex')uiState.lexMode='story';else uiState.academyMode='story';navigate(c.arc==='lex'?'vocab':'grammar');return;}
  if(d.storyClue){if(d.storyId!==uiState.storyIds[uiState.view==='vocab'?'lex':'academy'])return;if(!investigate(d.storyId,d.storyClue)){showToast('線索未能儲存');return;}render();return;}
  if(d.storyCite){if(d.storyId!==uiState.storyIds[uiState.view==='vocab'?'lex':'academy'])return;if(!citeCaseEvidence(d.storyId,Number(d.storyQuestion),d.storyCite)){showToast('證據未能儲存');return;}const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(d.storyAnswer!==undefined){if(d.storyId!==uiState.storyIds[uiState.view==='vocab'?'lex':'academy'])return;const result=answerCase(d.storyId,Number(d.storyQuestion),Number(d.storyAnswer));if(!result){showToast('推論未能儲存，請核對線索或重試');return;}if(result==='practice-failed')showToast('案件已儲存，但練習紀錄保存失敗');render();requestAnimationFrame(()=>document.getElementById('storyVerdict')?.scrollIntoView({block:'start'}));return;}
  if(d.storyProfile!==undefined){if(savePlayer($('academyPlayerName')?.value,$('academyPlayerHouse')?.value)){showToast('學生檔案已儲存');render();}else showToast('檔案儲存失敗');return;}


  if(['vocab','grammar'].includes(d.focusOpen)){
    const kind=d.focusOpen;uiState.focusSession=null;uiState.learningGame=null;
    if(kind==='vocab')uiState.lexMode='focus';else uiState.academyMode='focus';
    navigate(kind);return;
  }
  if((uiState.view==='vocab'&&uiState.lexMode==='focus')||(uiState.view==='grammar'&&uiState.academyMode==='focus')){
    const kind=uiState.view;
    if(['daily','due','all'].includes(d.focusStart)){
      const s=startFocus(kind,d.focusStart,practiceHistory());if(!s.items.length){showToast('目前沒有符合條件的題目');return;}
      uiState.focusSession=s;render();return;
    }
    if(uiState.focusSession?.kind===kind){
      if(d.focusAnswer!==undefined){const rec=gradeFocus(uiState.focusSession,Number(d.focusAnswer));if(rec&&!savePractice(rec))showToast('作答未能保存；重測排程未更新');render();return;}
      if(d.focusNext!==undefined){if(advanceFocus(uiState.focusSession))render();return;}
    }
  }
  if(d.lexMode){uiState.lexMode=d.lexMode;uiState.learningGame=null;navigate('vocab');return;}
  if(d.lexDeck){if(!openSitting(d.lexDeck,{words:collectionWords(store,d.lexDeck),label:COLLECTIONS.find(c=>c[0]===d.lexDeck)?.[1]||'全部詞庫'}))showToast('這個收藏還沒有詞彙');return;}
  if(d.academyMode){if(d.academyMode==='cast')uiState.partyReturn=null;uiState.academyMode=d.academyMode;uiState.learningGame=null;navigate('grammar');return;}
  if(d.academyStart||d.academyStudy){const id=d.academyStart||d.academyStudy,study=Boolean(d.academyStudy);if(id!=='diagnostic'&&!study&&!academyStatus().some(c=>c.id===id&&c.available)){showToast('先完成上一章');return;}const session=startClass(id,id==='diagnostic',study);if(!session)return;uiState.academySession=session;uiState.academyMode='class';uiState.learningGame=null;navigate('grammar');return;}
  if(uiState.view==='grammar'&&uiState.academyMode==='class'&&uiState.academySession){
    const s=uiState.academySession;
    if(d.academyAnswer!==undefined){const rec=gradeClass(s,Number(d.academyAnswer));if(rec&&!savePractice(rec))showToast('作答未能保存');render();return;}
    if(d.academyNext!==undefined&&s.result){s.index++;s.result=null;if(s.index===s.items.length&&!finishClass(s))showToast('課程結果保存失敗');render();return;}
  }
  if(d.learningGame){const s=startLearningGame(d.learningGame,Number(d.gameRound)||0);if(!s)return;s.origin=['connections','family','collocation'].includes(s.mode)?'vocab':'grammar';uiState.learningGame=s;if(s.origin==='vocab')uiState.lexMode='home';else uiState.academyMode='home';navigate(s.origin);return;}
  if(uiState.learningGame?.origin===uiState.view){
    const s=uiState.learningGame;
    if(d.puzzleExit!==undefined){uiState.learningGame=null;render();return;}
    if(d.puzzlePick!==undefined){puzzlePick(s,d.puzzlePick);render();return;}
    if(d.puzzleClear!==undefined&&!s.result){s.picked=[];s.feedback='';render();return;}
    if(d.puzzleGrade!==undefined){const rec=gradePuzzle(s,$('puzzleInput')?.value||'');if(!rec){showToast('請完成選取或輸入答案');return;}if(!savePractice(rec))showToast('作答未能保存');render();return;}
    if(d.puzzleNext!==undefined&&s.result){s.index++;s.result=null;s.picked=[];render();return;}
  }
  if(d.matchStart!==undefined){const next=makeMatch(store);if(!next){showToast('可配對詞彙不足。');return;}if(uiState.matchSession&&uiState.matchSession.matched.length<uiState.matchSession.words.length&&!window.confirm('重新開始配對？已作答紀錄保留。'))return;uiState.matchSession=next;navigate('recall');return;}
  if(d.matchExit!==undefined){uiState.matchSession=null;render();return;}
  if(uiState.view==='recall'&&uiState.matchSession){const s=uiState.matchSession;
    if(d.matchWord!==undefined&&!s.matched.includes(d.matchWord)){s.word=d.matchWord;render();return;}
    if(d.matchDefinition!==undefined&&!s.matched.includes(d.matchDefinition)){s.definition=d.matchDefinition;render();return;}
    if(d.matchCheck!==undefined){const record=gradeMatch(s);if(record&&!savePractice(record))showToast('配對結果保存失敗');render();return;}
  }
  if(d.journeyRoute){if(!saveJourney({route:d.journeyRoute}))showToast('路線保存失敗');render();return;}
  if(d.openStudio){uiState.studioLesson=d.openStudio;uiState.studioLevel='original';uiState.studioSentence=0;uiState.studioTimer=null;navigate('studio');return;}
  if(d.studioLevel&&uiState.view==='studio'){uiState.studioLevel=d.studioLevel;uiState.studioSentence=0;uiState.studioTimer=null;render();return;}
  if(d.studioFocus!==undefined&&uiState.view==='studio'){uiState.studioFocus=d.studioFocus==='1';uiState.studioTimer=null;render();return;}
  if(d.studioMove!==undefined&&uiState.view==='studio'){const l=store.getLesson(uiState.studioLesson)||store.getActiveLesson(),lines=studioSentences(studioText(l,uiState.studioLevel));uiState.studioSentence=Math.max(0,Math.min(lines.length-1,uiState.studioSentence+Number(d.studioMove)));stopSpeaking();render();return;}
  if(d.studioTimer&&uiState.view==='studio'){
    const l=store.getLesson(uiState.studioLesson)||store.getActiveLesson(),level=BRIDGES[l.id]?uiState.studioLevel:'original';
    if(d.studioTimer==='start'){if(uiState.studioFocus){showToast('請切換全文閱讀後再計時。');return;}uiState.studioTimer={lesson:l.id,level,started:Date.now()};}
    else if(uiState.studioTimer){const timer=uiState.studioTimer,seconds=Math.round((Date.now()-timer.started)/1000);if(seconds<5){showToast('閱讀時間太短，請讀完再記錄。');return;}const words=(studioText(l,level).trim().match(/\S+/g)||[]).length;if(saveStudio('reading:'+Date.now()+':'+Math.random().toString(36).slice(2,7),{kind:'reading',lessonId:l.id,level,words,seconds})){uiState.studioTimer=null;showToast('已保存本次自選全文閱讀紀錄');}else showToast('無法儲存閱讀紀錄');}render();return;
  }
  if(d.studioRetell){showToast(saveStudio('retell:'+d.studioRetell,{kind:'retell',text:($('studioRetell')?.value||'').slice(0,20000)})?'已保存英文重述':'儲存失敗');return;}
  if(d.outputPick){uiState.outputId=d.outputPick;render();return;}
  if(d.outputListen){const p=OUTPUTS.find(x=>x.id===d.outputListen);if(p){const res=await speakText(p.prompt,{...viewAccent(uiState.view),rate:0.92});if(!res.ok)showToast(res.error);}return;}
  if(d.speakingTimer){
    const tools=$('ieltsSpeakingTools'),id=tools?.dataset.speakingId;if(!id||id!==uiState.outputId)return;
    const saved=studioLog()['output:'+id]||{},next=speakingTransition(id,saved,d.speakingTimer);if(!next)return;
    const ok=saveStudio('output:'+id,{kind:'output',text:($('studioOutput')?.value||'').slice(0,20000),speakingChecks:[...tools.querySelectorAll('[data-speaking-check]:checked')].map(x=>Number(x.dataset.speakingCheck)),...next});showToast(ok?'已保存口說計時與筆記':'儲存失敗');if(ok)render();return;
  }
  if(d.writingTimer){
    const tools=$('ieltsWritingTools'),id=tools?.dataset.writingId;if(!id||id!==uiState.outputId)return;
    const saved=studioLog()['output:'+id]||{},now=Date.now(),started=saved.writingStartedAt;
    const active=Number.isFinite(started)&&started>0;
    if(d.writingTimer==='start'&&active||d.writingTimer==='stop'&&!active)return;
    const data={kind:'output',text:($('studioOutput')?.value||'').slice(0,20000),writingChecks:[...tools.querySelectorAll('[data-writing-check]:checked')].map(x=>Number(x.dataset.writingCheck)),writingStartedAt:d.writingTimer==='start'?now:0,writingSeconds:d.writingTimer==='start'?0:Math.max(0,Math.floor((now-started)/1000))};
    const ok=saveStudio('output:'+id,data);showToast(ok?'已保存寫作計時與草稿':'儲存失敗');if(ok)render();return;
  }
  if(d.outputSave){const tools=$('ieltsWritingTools');const data={kind:'output',text:($('studioOutput')?.value||'').slice(0,20000)};if(tools?.dataset.writingId===d.outputSave)data.writingChecks=[...tools.querySelectorAll('[data-writing-check]:checked')].map(x=>Number(x.dataset.writingCheck));const speaking=$('ieltsSpeakingTools');if(speaking?.dataset.speakingId===d.outputSave)data.speakingChecks=[...speaking.querySelectorAll('[data-speaking-check]:checked')].map(x=>Number(x.dataset.speakingCheck));showToast(saveStudio('output:'+d.outputSave,data)?'已保存英文輸出':'儲存失敗');return;}
  if(d.heroSave!==undefined){const val=$('heroAffiliation')?.value||'',i=val.indexOf('|');const res=updateHero({name:'Chloe Windsor',world:val.slice(0,i),path:val.slice(i+1),pet:$('heroPet')?.value});showToast(res.ok?'角色已保存':res.error);if(res.ok)render();return;}
  if(d.campaign){const chapter=campaignProgress(loadGameProfile()).find(x=>x.id===d.campaign&&x.available);if(!chapter){showToast('先完成上一章。');return;}uiState.campaignId=chapter.id;uiState.gameDungeon=chapter.quest;uiState.gameMonster=chapter.monster;uiState.gameBookTitle='';uiState.battleSession=null;render();$('campaignSelection')?.scrollIntoView({block:'start'});return;}
  if(d.readerStep){stepFocusedReader(Number(d.readerStep));return;}
  if(d.readerJumpPanel){const el=document.querySelector('[data-reader-panel="'+(d.readerJumpPanel==='toc'?'toc':'settings')+'"]');if(el){el.dataset.readerVisible='true';el.open=true;el.scrollIntoView({block:'center'});}return;}
  if(d.novelFocus!==undefined){const p=visibleReaderParagraph(),b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);uiState.novelFocus=!uiState.novelFocus;uiState.readerMenu=false;uiState.readerPanel='';uiState.readerAt='';
    // The e-reader opens at the paragraph that was on the page.
    if(uiState.novelFocus&&b&&p!==null)saveStudio('resume:'+b.id+':'+(b.currentChapter||0),{kind:'resume',paragraph:p});
    render();if(p!==null)restoreReaderPara(p);return;}
  if(d.act==='clearReaderSelection'){clearReaderSelection();return;}
  if(d.act==='noteReaderSelection'||d.act==='bookmarkReaderSelection'){const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId),sel=uiState.readerSelection;if(!b||!sel||sel.bookId!==b.id||sel.ch!==(b.currentChapter||0))return;const i=sel.i;if(d.act==='noteReaderSelection'){const old=novelNote(b.id,sel.ch,i),value=window.prompt('段落筆記',old||sel.text);if(value===null)return;if(!saveStudio('novel-note:'+b.id+':'+sel.ch+':'+i,{kind:'novel-note',text:value.slice(0,10000)})){showToast('儲存失敗');return;}}else{const next={...b,bookmarks:{...b.bookmarks,[sel.ch]:i}};try{await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);}catch(err){showToast('儲存失敗：'+err.message);return;}}clearReaderSelection();render();restoreReaderPara(i);showToast('已儲存');return;}
  if(d.act==='resumeManualNovel'){const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!b)return;const manual=studioLog()['manual-resume:'+b.id];const ch=manual?.ch??b.currentChapter??0,i=manual?.paragraph??novelResume(b.id,ch)??b.bookmarks?.[ch]??0;if(!b.chapters[ch])return;const next={...b,currentChapter:ch};try{await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);clearReaderSelection();if(uiState.novelFocus)uiState.readerEdge=i;render();restoreReaderPara(i);}catch(err){showToast('讀取續讀位置失敗');}return;}
  if(d.bookExport){
    const book=uiState.novelBooks.find(b=>b.id===d.book),status=btn.closest('details').querySelector('[role=status]');if(!book)return;
    btn.disabled=true;status.textContent='正在製作…';
    try{status.textContent=await (await deferredModule('bookExport')).exportBook(book,d.bookExport);}catch(err){status.textContent='匯出沒有成功：'+err.message;}finally{btn.disabled=false;}return;
  }
  if(d.shelfRetry!==undefined){await refreshNovelLibrary();return;}
  if(d.shelfApply!==undefined||d.shelfClear!==undefined){uiState.shelfOptions=d.shelfClear!==undefined?{query:'',format:'all',status:'all',sort:'recent',category:'all',own:''}:{...uiState.shelfOptions,query:($('shelfQuery')?.value||'').slice(0,150)};render();return;}
  if(d.shelfCategory){
    if(d.shelfCategory!=='all'&&!isCategory(d.shelfCategory))return;
    const fromFloor=uiState.view!=='novels';
    uiState.shelfOptions=fromFloor?{query:'',format:'all',status:'all',sort:'recent',category:d.shelfCategory,own:''}:{...uiState.shelfOptions,query:($('shelfQuery')?.value||'').slice(0,150),category:d.shelfCategory};
    if(fromFloor){uiState.activeBookId=null;navigate('novels');$('shelfQuery')?.closest('.card')?.scrollIntoView({block:'start'});}else render();return;
  }
  // 我的分類: the person's own shelves (js/library-shelves.js).
  if(d.shelfOwn!==undefined){
    const fromFloor=uiState.view!=='novels';uiState.shelfNaming='';
    uiState.shelfOptions={query:'',format:'all',status:'all',sort:uiState.shelfOptions.sort||'recent',category:'all',own:ownShelf(d.shelfOwn,studioLog())?d.shelfOwn:''};
    if(fromFloor){uiState.activeBookId=null;navigate('novels');$('ownShelves')?.scrollIntoView({block:'start'});}else render();return;
  }
  if(d.shelfNew!==undefined||d.shelfRename){
    uiState.shelfNaming=d.shelfRename||'new';uiState.shelfNamingBook=d.shelfNew||'';render();
    const field=$('ownShelfName');field?.scrollIntoView({block:'center'});field?.focus({preventScroll:true});return;
  }
  if(d.shelfNamingCancel!==undefined){const book=uiState.shelfNamingBook;uiState.shelfNaming='';uiState.shelfNamingBook='';render();if(book)document.querySelector('[data-shelf-put="'+CSS.escape(book)+'"]')?.scrollIntoView({block:'center'});return;}
  if(d.shelfFill){
    uiState.shelfOptions={...uiState.shelfOptions,own:'',category:'all'};uiState.shelfBatch=true;uiState.shelfPicked=[];uiState.shelfBatchCategory='own:'+d.shelfFill;render();
    $('shelfBatchCategory')?.scrollIntoView({block:'center'});return;
  }
  if(d.shelfDelete){
    const s=ownShelf(d.shelfDelete,studioLog());if(!s||!window.confirm('要刪除「'+s.name+'」這個分類嗎？裡面的書都會留在書架上。'))return;
    try{deleteShelf(s.id);uiState.shelfOptions={...uiState.shelfOptions,own:''};uiState.shelfNaming='';if(uiState.shelfBatchCategory==='own:'+s.id)uiState.shelfBatchCategory='';render();showToast('已刪除分類「'+s.name+'」，書都還在');}catch(err){showToast('分類未能刪除：'+err.message);}return;
  }
  if(d.shelfForget){
    const s=ownShelf(d.shelfForget,studioLog()),here=new Set(uiState.novelBooks.map(b=>b.id));if(!s)return;
    try{const n=removeFromShelf(s.id,Object.keys(s.books).filter(id=>!here.has(id)));render();showToast('已從「'+s.name+'」拿掉 '+n+' 本');}catch(err){showToast('分類未能保存：'+err.message);}return;
  }
  if(d.shelfTake!==undefined){
    const s=ownShelf(uiState.shelfOptions.own,studioLog());if(!s||!uiState.shelfPicked.length)return;
    try{const n=removeFromShelf(s.id,uiState.shelfPicked);uiState.shelfPicked=[];render();showToast('已從「'+s.name+'」拿掉 '+n+' 本');}catch(err){showToast('分類未能保存：'+err.message);}return;
  }
  if(d.shelfBatch!==undefined){uiState.shelfBatch=!uiState.shelfBatch;uiState.shelfPicked=[];render();return;}
  if(d.shelfPickAll!==undefined||d.shelfPickNone!==undefined){uiState.shelfPicked=d.shelfPickNone!==undefined?[]:shelfRows(uiState.novelBooks.filter(b=>b.id!==SAMPLE_BOOK.id),studioLog(),uiState.shelfOptions).rows.map(r=>r.book.id);render();return;}
  if(d.shelfBatchApply!==undefined){
    const to=$('shelfBatchCategory')?.value,known=new Set(uiState.novelBooks.map(b=>b.id)),chosen=uiState.shelfPicked.filter(id=>known.has(id));
    if(to?.startsWith('own:')&&chosen.length){
      try{const s=ownShelf(to.slice(4),studioLog());if(!s)throw Error('找不到這個分類');const n=addToShelf(s.id,chosen.map(shelfEntry));uiState.shelfPicked=[];uiState.shelfBatch=false;uiState.shelfOptions={query:'',format:'all',status:'all',sort:uiState.shelfOptions.sort||'recent',category:'all',own:s.id};render();$('ownShelves')?.scrollIntoView({block:'start'});showToast(n?'已放 '+n+' 本進「'+s.name+'」':'這幾本本來就在「'+s.name+'」');}catch(err){showToast('分類未能保存：'+err.message);}return;
    }
    if(!isCategory(to)||!chosen.length)return;
    try{const n=saveCategories(Object.fromEntries(chosen.map(id=>[id,to])));uiState.shelfPicked=[];render();showToast('已將 '+n+' 本改為「'+categoryLabel(to)+'」');}catch(err){showToast('分類未能保存：'+err.message);}return;
  }
  if(d.shelfAccept!==undefined){
    const log=studioLog(),map={};for(const b of uiState.novelBooks){if(b.id===SAMPLE_BOOK.id)continue;const c=bookCategory(b,log);if(c.suggested)map[b.id]=c.suggested;}
    try{const n=saveCategories(map);render();showToast('已採用 '+n+' 本的建議分類，仍可逐本修改');}catch(err){showToast('分類未能保存：'+err.message);}return;
  }
  if(d.openPack||d.openArticle||d.openPress||d.openNovel){
    // A tap that comes before the shelf has been read waits for it instead of being lost.
    if(uiState.novelLibraryLoading){showToast('正在讀取本機書庫…');await libraryReady;if(uiState.novelLibraryError)showToast('本機書庫讀取失敗，請重新整理');}
    if(uiState.novelLoading||uiState.novelLibraryLoading||uiState.novelLibraryError||!/^[a-z0-9-]*$/.test(d.openPack||d.openPress||d.openNovel||''))return;
    uiState.novelLoading=true;btn.disabled=true;if(d.openPack||d.openNovel)showToast(d.openNovel?'正在打開小說…':'正在下載教科書…');
    try{
      const res=await fetch(d.openPack?'./books/open/'+d.openPack+'.json':d.openNovel?'./books/novels/'+d.openNovel+'.json':d.openPress?'./books/press/'+d.openPress+'.txt':'./data/'+(/[?]feature=[a-z0-9-]+$/.test(d.openArticle)?'ecu-features':'open-articles')+'.json',{cache:'no-cache'});if(!res.ok)throw Error('下載失敗（'+res.status+'）');
      let pack;if(d.openPress){const {parseVolume,volumePack}=await import('./press-format.js?v=20261225-press10');pack=volumePack(d.openPress,parseVolume(await res.text()));}else pack=await res.json();
      if(d.openArticle){let found=null;for(const [name,source] of Object.entries(pack.sources||{})){const item=(source.items||[]).find(i=>i.url===d.openArticle);if(item){found=articlePack(name,source,item);break;}}if(!found)throw Error('文章已更新，請重新整理');pack=found;}
      const {added,duplicates}=planPack(await listBooksStrict(),packBooks(pack),identicalBook),entry=added[0];
      if(entry){await saveBook(entry.book);if(isCategory(entry.category))saveCategories({[entry.book.id]:entry.category});}
      uiState.novelLoading=false;await refreshNovelLibrary();
      // 加入書架 only adds: the page stays, and says that the book is there.
      if(d.openPress){$('universityRoot')?.dispatchEvent(new Event('ecu:shelf'));showToast(entry?'已加入書架':'書架上已經有這本了');return;}
      clearReaderSelection();uiState.novelSearch='';uiState.novelFocus=d.readerDevice!==undefined;uiState.readerMenu=false;uiState.readerPanel='';uiState.readerAt='';openReader((entry?.book||duplicates[0]).id,d.readerFrom);
      showToast(entry?'已加入書架 · '+categoryLabel(entry.category):'書架上已有，接續閱讀');
    }catch(err){showToast('未能加入書架：'+err.message);}finally{uiState.novelLoading=false;btn.disabled=false;}return;
  }
  if(d.libraryTextbook){
    if(uiState.novelLoading||uiState.novelLibraryLoading||uiState.novelLibraryError||!/^[a-z-]+$/.test(d.libraryTextbook))return;
    uiState.novelLoading=true;
    try{
      const res=await fetch('./books/'+d.libraryTextbook+'.txt');if(!res.ok)throw Error('教材下載失敗（'+res.status+'）');
      const title=d.libraryTitle||d.libraryTextbook,parsed=await parseNovelFile(new File([await res.text()],d.libraryTextbook+'.txt',{type:'text/plain'}));
      const book={...parsed,title,author:'ECU University Press',sourceTitle:title,sourceAuthor:'ECU University Press'},existing=identicalBook(await listBooksStrict(),book);
      if(!existing){await saveBook(book);saveCategories({[book.id]:'study'});}
      uiState.novelLoading=false;await refreshNovelLibrary();
      clearReaderSelection();uiState.novelSearch='';uiState.novelFocus=false;openReader((existing||book).id,d.readerFrom);
      showToast(existing?'書架上已有這本，接續閱讀':'已加入書架 · 專業教材');
    }catch(err){showToast('未能加入書架：'+err.message);}finally{uiState.novelLoading=false;}return;
  }
  if(d.shelfFavourite){const b=uiState.novelBooks.find(x=>x.id===d.shelfFavourite);if(!b||uiState.novelLoading)return;try{const next={...b,shelfFavourite:!b.shelfFavourite};await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);render();}catch(err){showToast('最愛未能保存：'+err.message);}return;}
  if(d.novelSearch!==undefined){uiState.novelSearch=($('novelSearchInput')?.value||'').slice(0,150);render();return;}
  if(d.novelJump!==undefined){if(uiState.novelFocus){restoreReaderPara(Number(d.novelJump));return;}document.getElementById('novel-p-'+Number(d.novelJump))?.scrollIntoView({block:'start'});return;}
  if(d.novelResume!==undefined){const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);if(book){const pos=novelResume(book.id,book.currentChapter||0);if(Number.isInteger(pos))document.getElementById('novel-p-'+pos)?.scrollIntoView({block:'start'});}return;}
  if(d.novelNote!==undefined){const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId),i=Number(d.novelNote);if(!book||!Number.isInteger(i)||i<0)return;const ch=book.currentChapter||0,old=novelNote(book.id,ch,i),value=window.prompt('第 '+(i+1)+' 段筆記／喜歡的句子（只保存本機）',old);if(value!==null){if(saveStudio('novel-note:'+book.id+':'+ch+':'+i,{kind:'novel-note',text:value.slice(0,10000)})){render();document.getElementById('novel-p-'+i)?.scrollIntoView({block:'start'});}else showToast('筆記儲存失敗');}return;}
  if(d.skillStart){
    const mode=d.skillStart,view=['part5','part6','part7'].includes(mode)?'toeic':['listening','dictation'].includes(mode)?'listening':['recall','listenWord','collocation'].includes(mode)?'recall':mode==='british'?'british':mode.startsWith('ielts')?'ielts':mode.startsWith('toefl')?'toefl':'';
    if(!view)return;
    const old=uiState.skillSessions[view];if(old&&old.index<old.items.length&&old.index>0&&!window.confirm('重新開始此輪？已提交的作答仍保留。'))return;
    delete uiState.scenarioIds[view];if(view==='toeic')uiState.timedOpen=false;stopSpeaking();const session=makePractice(mode,store);
    if(!session.items.length){showToast('目前沒有可練習的詞彙。');return;}
    if(view==='recall')uiState.matchSession=null;uiState.skillSessions[view]=session;uiState.examPanels[view]='skills';navigate(view);return;
  }
  if(['toeic','listening','recall','british','ielts','toefl'].includes(uiState.view)){
    const s=uiState.skillSessions[uiState.view],q=s?.items[s.index];
    if(d.skillExit!==undefined){stopSpeaking();delete uiState.skillSessions[uiState.view];showToast('已結束本輪（已提交的作答已保留）');render();return;}
    if(d.skillPlay!==undefined&&q){
      const settings=store.getProgress().settings,text=q.transcript||q.expected,va=viewAccent(uiState.view),rate=s.audioRate||settings.speechRate;
      const markPlayed=()=>{if(uiState.skillSessions[uiState.view]===s&&s.items[s.index]===q){s.plays++;const label=$('skillPlays');if(label)label.textContent='本題已播放：'+s.plays+' 次';}};
      const res=await speakText(text,{...va,rate,hidden:true,onStarted:markPlayed});
      if(!res.ok){
        if(typeof window!=='undefined'&&'speechSynthesis'in window&&typeof SpeechSynthesisUtterance!=='undefined'){
          try{
            window.speechSynthesis.cancel();
            const u=new SpeechSynthesisUtterance(text);
            u.lang=va.accent==='en-US'?'en-US':'en-GB';
            u.rate=Math.max(0.6,Math.min(1.4,Number(rate)||0.92));
            markPlayed();
            window.speechSynthesis.speak(u);
            showToast('🔊 本題沒有預錄音檔，這次用裝置內建語音（非真人）');
          }catch{showToast(res.error);}
        } else showToast(res.error);
      }
      return;
    }
    if(d.skillSkip!==undefined&&s&&q&&!s.result){stopSpeaking();s.index++;s.result=null;s.hint=false;s.plays=0;s.draft='';s.rated=null;if(s.index>=s.items.length)s.finishedAt=Date.now();showToast('已跳過本題');render();return;}
    if(d.skillHint!==undefined&&q&&!s.result&&q.kind==='recall'){s.draft=$('skillInput')?.value||'';s.hint=true;render();return;}
    if((d.skillChoice!==undefined||d.skillSubmit!==undefined)&&q){
      const input=d.skillChoice!==undefined?Number(d.skillChoice):$('skillInput')?.value||'';
      if(['listening','dictation','fill'].includes(q.kind)&&s.plays===0){showToast('請先播放音訊再作答（或按「跳過本題」）。');return;}
      const record=gradePractice(s,input);
      if(!record){showToast('請輸入有效答案。');return;}
      if(!savePractice(record))showToast('本輪已批改，但本機紀錄保存失敗。');
      stopSpeaking();render();return;
    }
    if(d.skillRate!==undefined&&s?.result&&q?.kind==='recall'&&s.rated==null){const level=Number(d.skillRate);if(Number.isInteger(level)&&level>=0&&level<=3){store.rateWord(q.word,level);s.rated=level;if(!store.isStorageOK)showToast('熟練度儲存失敗');render();}return;}
    if(d.skillNext!==undefined&&s){stopSpeaking();if(advancePractice(s))render();return;}
  }
  if(d.journeyMode){if(!saveJourney({mode:Number(d.journeyMode)}))showToast('無法保存每日設定');render();return;}
  if(d.journeyToggle){const state=getJourney();if(!saveJourney({done:{[d.journeyToggle]:!state.done[d.journeyToggle]}}))showToast('無法保存每日紀錄');render();return;}
  if(d.journeySpeaking){const unit=getUnit(d.journeySpeaking);if(!unit||unit.view!=='ielts'||!['speak1','speak2','speak3'].includes(unit.id))return;uiState.examPanels.ielts='scenarios';uiState.scenarioFilter='speaking';uiState.scenarioIds.ielts=unit.id;navigate('ielts');return;}
  if(d.journeyExam){const mode=d.journeyExam==='閱讀'?'part7':'part5';const old=uiState.skillSessions.toeic;if(old&&old.index<old.items.length&&old.mode===mode){delete uiState.scenarioIds.toeic;uiState.timedOpen=false;uiState.examPanels.toeic='skills';navigate('toeic');return;}if(old&&old.index<old.items.length&&!window.confirm('切換專項會結束未完成的練習，已提交紀錄保留。'))return;delete uiState.scenarioIds.toeic;uiState.timedOpen=false;uiState.skillSessions.toeic=makePractice(mode,store);uiState.examPanels.toeic='skills';navigate('toeic');return;}
  if(d.vocabQuick){uiState.vocabFilter=d.vocabQuick;uiState.vocabLimit=40;render();return;}
  if(d.examTrack){uiState.examTrack=d.examTrack;uiState.examScope='all';render();return;}
  if(d.examQuick){uiState.examType='文法';uiState.examTrack='all';uiState.examScope='all';uiState.quizSession=null;navigate('exam');return;}
  if (d.nav) {
    enterPage(d.nav);
    return;
  }

  if(d.act==='installBilingual'){await startDictionaryInstall();return;}
  if(d.act==='openGlobalDictionary'){
    closeDrawer();const m=$('novelModal');m.innerHTML='<div class="row between"><h2>The Lexicon · 全站字典</h2><button class="modal-close" data-act="closeNovelModal" aria-label="關閉">×</button></div><p class="small muted">不用離開目前課程。輸入單字或片語即可查詢。</p><div class="row"><input id="globalDictQuery" class="field" type="search" placeholder="英文單字 / 片語" style="flex:1;min-width:120px"><button class="btn primary" data-act="globalDictSearch">查詢</button></div><div id="globalDictResult" class="mt-md" aria-live="polite"></div><section class="callout mt-md"><strong>離線字典</strong><p class="small" id="globalDictCount">正在確認這台裝置的字典…</p><button type="button" class="btn sm" data-act="installFullOffline" '+(uiState.dictInstalling?'disabled':'')+'>下載離線字典</button><p class="small muted" data-dict-status role="status">'+(uiState.dictInstalling?uiState.dictInstallStatus:'')+'</p></section>';if(!m.open)m.showModal();const input=$('globalDictQuery');if(input){const selected=String(window.getSelection?.()?.toString()||'').trim();if(selected&&selected.length<=120)input.value=selected;input.focus();}void showDictCount();return;
  }
  if(d.act==='globalDictSearch'){
    const word=($('globalDictQuery')?.value||'').trim(),out=$('globalDictResult');if(!word||word.length>120||!/[a-z]/i.test(word)||!out){showToast('請輸入英文單字或片語');return;}out.textContent='查詢中…';const request=String(Date.now())+Math.random();out.dataset.request=request;try{const result=await lookupNovelWord(word,store);if(out.dataset.request!==request||!out.isConnected)return;out.innerHTML=result?renderNovelLookupModal(result,'','',true):'<p>未找到詞條</p>';}catch{if(out.dataset.request===request)out.textContent='查詢失敗，請重試。';}return;
  }
  if(d.act==='installFullOffline'){
    if(uiState.dictInstalling)return;if(!window.confirm('完整離線字典約 60 MB，會佔用裝置空間，下載時請留在這個網站。建議接上 Wi-Fi，確定下載？'))return;
    uiState.dictInstalling=true;setDictStatus('準備下載離線字典…');renderDictShelf();if(btn.isConnected)btn.disabled=true;
    try{const n=await installFullOffline(setDictStatus);uiState.bilingualCount=await bilingualCount();setDictStatus('離線字典下載完成：'+n.toLocaleString()+' 筆；本機 '+uiState.bilingualCount.toLocaleString()+' 詞。');showToast('離線字典已下載');}catch(err){setDictStatus('下載未完成：'+err.message);}finally{uiState.dictInstalling=false;renderDictShelf();document.querySelectorAll('#novelModal [data-act="installFullOffline"]').forEach(b=>{b.disabled=false;});void showDictCount();}return;
  }
  if(d.act==='deviceHealth'){
    const el=$('deviceHealthResult');if(!el)return;el.textContent='檢查中…';const lines=[];
    const fmtBytes=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':(n/1024).toFixed(1)+' KiB';
    lines.push('網站版本：V9.0 RC5.4 · 20261217-rc5.4');
    lines.push('主要學習資料：'+(store.isStorageOK?'正常':'異常'));const c=store.getCurriculum();lines.push('內建教材同步：'+(c.seedSyncVersion||'尚未遷移')+' · '+c.lessons.length+' 個單元');lines.push('舊教材衝突保留：'+Object.keys(c.seedRecovery||{}).length+' 個單元（完整備份可取回原內容）');
    try{const t=localStorage.getItem('ecu_last_full_backup_at_v1');const days=t&&Number.isFinite(Date.parse(t))?Math.floor((Date.now()-Date.parse(t))/86400000):null;lines.push('最近裝置 JSON 建立時間：'+(days!==null?new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+(days>=7?'（已超過 '+days+' 天，建議立即備份）':''):'尚無本機紀錄（建議立即匯出）'));let bytes=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);bytes+=new TextEncoder().encode(k+(localStorage.getItem(k)||'')).length;}lines.push('本機文字資料（UTF-8 估計）：'+fmtBytes(bytes)+'；不含 IndexedDB 書籍與音訊');}catch{lines.push('無法讀取本機備份日期或文字資料容量');}
    try{const books=await listBooksStrict();lines.push('本機書庫：可讀取 '+books.length+' 本 / '+books.reduce((n,b)=>n+(b.chapters?.length||0),0)+' 章');const bad=books.filter(b=>!b.id||!b.chapters?.length||b.chapters.some(c=>typeof c.text!=='string')).length;lines.push('書籍結構異常：'+bad+' 本');}catch(err){lines.push('書庫讀取失敗：'+err.message);}
    try{const backup=await makeDeviceBackup(store,localStorage,listBooksStrict);parseDeviceBackup(JSON.stringify(backup));lines.push('裝置備份：JSON 格式驗證通過','島嶼日報：已讀 '+(backup.newsRead?.length||0)+' 篇、收藏 '+(backup.newsSaved?.length||0)+' 篇、筆記 '+Object.keys(backup.newsNotes||{}).length+' 則');}catch(err){lines.push('備份驗證失敗：'+err.message);}
    try{const n=await bilingualCount(),m=await bundledDictionary();lines.push('本機英漢詞條：'+n.toLocaleString());lines.push('內建字典：'+(m?m.wordCount.toLocaleString()+' 詞':'目前無法取得資料清單'));}catch{lines.push('字典讀取失敗');}
    try{const q=await navigator.storage?.estimate?.();if(q)lines.push('網站儲存用量（瀏覽器估計）：'+fmtBytes(q.usage||0)+' / '+fmtBytes(q.quota||0));else lines.push('瀏覽器未提供儲存用量');}catch{lines.push('無法取得容量估計');}
    lines.push('未修改任何書籍或學習紀錄。');if(el.isConnected)el.textContent=lines.join('\n');return;
  }
  if(d.novelGoto!==undefined){const select=$('novelChapterSelect');if(select){select.value=d.novelGoto;select.dispatchEvent(new Event('change',{bubbles:true}));}return;}
  if(d.act==='saveNovelPosition'){const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId),i=visibleReaderParagraph();if(!b||i===null){showToast('請先閱讀正文再記住位置');return;}const ch=b.currentChapter||0;if(saveStudio('manual-resume:'+b.id,{kind:'resume',ch,paragraph:i})){saveStudio('resume:'+b.id+':'+ch,{kind:'resume',paragraph:i});showToast('已記住本章第 '+(i+1)+' 段');}else showToast('儲存失敗');return;}
  if(d.act==='lookupNovelSelection'){const selected=uiState.readerSelection,value=(selected?.text||String(window.getSelection?.()?.toString()||'')).trim();if(!value||value.length>120){showToast('請選取單字或片語（最多120字元）');return;}await readerLookup(value,selected?.context||value);return;}
  if(['setNovelBodyStart','renameNovelChapter'].includes(d.act)){
    const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!b)return;const ch=b.currentChapter||0;const next={...b};if(d.act==='setNovelBodyStart')next.bodyStart=b.bodyStart===ch?null:ch;else{const v=window.prompt('修改目前章節名稱（留空恢復自動辨識）',chapterLabels(b)[ch].label);if(v===null)return;next.chapterNames={...b.chapterNames};if(v.trim())next.chapterNames[ch]=v.trim().slice(0,200);else delete next.chapterNames[ch];}try{await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);const y=window.scrollY;render();window.scrollTo(0,y);showToast('已更新章節資訊');}catch(err){showToast('儲存失敗：'+err.message);}return;
  }
  if(['markNovelRead','addNovelQuestion','saveNovelQuestion','startNovelStudy','nextNovelStudy'].includes(d.act)||d.studyPick!==undefined){
    const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);if(!book)return;const ch=book.currentChapter||0,m=$('novelModal'),log=studioLog();if(chapterKind(book,ch)!=='body'){showToast('非正文區段不列入閱讀測驗');return;}
    if(d.act==='markNovelRead'){if(markRead(book,ch,log,saveStudio)){const y=window.scrollY;render();window.scrollTo(0,y);showToast('已更新本章已讀狀態');}else showToast('儲存失敗');return;}
    if(d.act==='addNovelQuestion'){m.innerHTML=renderQuestionEditor();if(!m.open)m.showModal();return;}
    if(d.act==='saveNovelQuestion'){const q={prompt:$('nsPrompt')?.value||'',options:[0,1,2,3].map(i=>$('nsOption'+i)?.value||''),answer:Number($('nsAnswer')?.value),explanation:$('nsExplanation')?.value||'',type:$('nsType')?.value||'主旨理解',difficulty:Number($('nsDifficulty')?.value||2),evidence:$('nsEvidence')?.value||''};if(addQuestion(book,ch,log,saveStudio,q)){m.close();render();showToast('已保存本章閱讀題');}else showToast('請填寫題目、四個不同選項及正解');return;}
    if(d.act==='startNovelStudy'){const questions=eligibleQuestions(book,ch,log);if(!questions.length){showToast('請先標記本章已讀，並確認有題目');return;}uiState.novelStudy={bookId:book.id,ch,questions,index:0,pick:null,correct:0};m.innerHTML=renderStudyQuiz(uiState.novelStudy);if(!m.open)m.showModal();return;}
    const session=uiState.novelStudy;if(!session||session.bookId!==book.id||session.ch!==ch)return;
    if(d.studyPick!==undefined){const pick=Number(d.studyPick),q=session.questions[session.index];if(!q||session.pick!==null||!Number.isInteger(pick)||pick<0||pick>3)return;if(!recordStudy(book,ch,log,saveStudio,q,pick)){showToast('作答未能保存');return;}session.pick=pick;session.correct+=Number(pick===q.answer);}
    else if(d.act==='nextNovelStudy'&&session.pick!==null){session.index++;session.pick=null;}
    m.innerHTML=renderStudyQuiz(session);return;
  }
  if(d.act==='libraryDictionarySearch'){
    const word=($('libraryDictQuery')?.value||'').trim();
    if(!word||word.length>120||!/[a-z]/i.test(word)){showToast('請輸入英文單字或片語');return;}
    const modal=$('novelModal');modal.innerHTML='<p class="small muted">查詢字典中…</p>';if(!modal.open)modal.showModal();
    try{const result=await lookupNovelWord(word,store);if(modal.open)modal.innerHTML=result?renderNovelLookupModal(result,'','',true):'<p>未找到單字</p><button class="btn" data-act="closeNovelModal">關閉</button>';}catch{modal.innerHTML='<p>查詢失敗，請再試一次。</p><button class="btn" data-act="closeNovelModal">關閉</button>';}return;
  }
  if(d.editBook){
    const b=uiState.novelBooks.find(x=>x.id===d.editBook);if(!b)return;
    const modal=$('novelModal');modal.innerHTML='<div class="row between"><h2>編輯書籍資訊</h2><button class="modal-close" data-act="closeNovelModal" aria-label="關閉">×</button></div><p class="small muted">只調整顯示資訊，保留原始書名、書籤、閱讀紀錄與已收錄詞彙。</p><div class="stack"><label>正式書名<input id="bookEditTitle" class="field" maxlength="300"></label><label>作者<input id="bookEditAuthor" class="field" maxlength="200"></label><p id="bookEditSource" class="small muted"></p><label>更換封面（JPEG、PNG、WebP，1.5 MB 以內）<input type="file" id="bookEditCover" class="field" accept="image/jpeg,image/png,image/webp"></label><label class="small"><input type="checkbox" id="bookRestoreCover"> 恢復匯入時封面</label><button class="btn primary" id="bookEditSave" data-act="saveBookInfo">儲存修改</button></div>';
    const identity=bookIdentity(b);$('bookEditTitle').value=identity.title;$('bookEditAuthor').value=identity.author==='作者未提供'?'':identity.author;$('bookEditSource').textContent='原始書名：'+b.title+' · 原始作者：'+(b.author||'未知')+(b.sourceFileName?' · 檔案：'+b.sourceFileName:'');$('bookEditSave').dataset.bookId=b.id;if(!modal.open)modal.showModal();return;
  }
  if(d.act==='saveBookInfo'){
    const b=uiState.novelBooks.find(x=>x.id===d.bookId);if(!b)return;
    const title=$('bookEditTitle')?.value.trim(),author=$('bookEditAuthor')?.value.trim(),file=$('bookEditCover')?.files?.[0];if(!title){showToast('請填寫正式書名');return;}
    const next={...b,displayTitle:title,displayAuthor:author||null};
    try{
      if(!('sourceCoverData' in next))next.sourceCoverData=b.coverData||'';
      if(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1500000)throw Error('封面須為 JPEG、PNG 或 WebP，且不超過 1.5 MB');next.coverData=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=bad;reader.readAsDataURL(file);});}
      else if($('bookRestoreCover')?.checked)next.coverData=next.sourceCoverData;
      await saveBook(next);$('novelModal')?.close();await refreshNovelLibrary();showToast('書籍資訊已更新，閱讀進度保留');
    }catch(err){showToast(err.message||'書籍資訊儲存失敗');}return;
  }
  if (d.openLesson) {
    store.setActiveLesson(d.openLesson);uiState.readingId=d.openLesson;
    uiState.mysteryReading=false;navigate(mysteryLesson(store.getLesson(d.openLesson))?'mystery':d.targetView || 'cinema');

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
      showToast('已更新延遲回想與複習排程');
    } else {
      showToast('已更新單字熟練度');
    }
    refreshModalIfOpen();
    render();
    return;
  }

  if(d.characterStage){const res=await playCharacterScene(stageLines(d.characterStage),{rate:store.getProgress().settings.speechRate});if(!res.ok)showToast(res.error);return;}
  if (d.speak) {
    const s = store.getProgress().settings;
    const va = (d.speakAccent==='en-US'||d.speakAccent==='en-GB')
      ? {accent:d.speakAccent,forceAccent:true}
      : uiState.view==='toefl'?{accent:'en-US',forceAccent:true}:(uiState.view==='british'||uiState.view==='ielts')?{accent:'en-GB',forceAccent:true}:{accent:getAccent(),forceAccent:false};
    const res = await speakText(d.speak, { ...va, rate: s.speechRate, sense:d.audioSense||'',pos:d.audioPos||'',character:d.speakCharacter||'',cue:d.speakCue||'',inline:d.pressListen!==undefined });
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

  if (d.openBook) {
    if(d.openBook===SAMPLE_BOOK.id&&!uiState.novelBooks.some(x=>x.id===SAMPLE_BOOK.id)){try{await saveBook({...SAMPLE_BOOK,addedAt:new Date().toISOString()});await refreshNovelLibrary();}catch(err){showToast('原創試讀保存失敗');return;}}
    clearReaderSelection();uiState.novelSearch='';uiState.novelFocus=d.readerDevice!==undefined&&!isNews(d.openBook);uiState.readerMenu=false;uiState.readerPanel='';uiState.readerAt='';
    openReader(d.openBook);
    let book=uiState.novelBooks.find(b=>b.id===d.openBook);
    if(book&&!uiState.novelLoading){try{book={...book,lastOpenedAt:new Date().toISOString()};await saveBook(book);uiState.novelBooks=uiState.novelBooks.map(b=>b.id===book.id?book:b);}catch(err){showToast('最近閱讀時間未能保存');}}
    const i=book?(novelResume(book.id,book.currentChapter||0)??book.bookmarks?.[book.currentChapter||0]):undefined;
    if(i!==undefined&&i>0)restoreReaderPara(i);
    return;
  }

  if (d.deleteBook) {
    if (window.confirm('確定要從本機書庫移除這本小說嗎？（已收錄的小說單字與文法會保留）')) {
      await deleteBook(d.deleteBook);
      if (uiState.activeBookId === d.deleteBook) uiState.activeBookId = null;
      await refreshNovelLibrary();
      showToast('已從書庫移除書籍');
    }
    return;
  }

  if (d.novelLookup) {
    const activeBook = uiState.novelBooks.find(b => b.id === uiState.activeBookId);
    const paraText = btn.closest('p')?.textContent?.trim() || '';
    const modal = $('novelModal');
    if (modal) {
      modal.innerHTML = '<div class="empty-box">查詢字典中...</div>';
      if (!modal.open) modal.showModal();
      const result = await lookupNovelWord(d.novelLookup, store);
      uiState.dictCacheCount = await getDictCacheCount();
      if (result) {
        modal.innerHTML = renderNovelLookupModal(result, paraText.slice(0, 260), activeBook?.title || '');
      }
    }
    return;
  }

  if (d.bookmarkParagraph !== undefined) {
    const book = uiState.novelBooks.find(b=>b.id===uiState.activeBookId);
    if (book) {
      const i=Number(d.bookmarkParagraph);
      book.bookmarks={...(book.bookmarks||{}),[book.currentChapter||0]:i};
      try { await saveBook(book); showToast('段落書籤已儲存'); render(); document.getElementById('novel-p-'+i)?.scrollIntoView({block:'start'}); }
      catch(err){showToast('書籤儲存失敗：'+err.message);}
    }
    return;
  }
  if(d.relic){const res=relicAction(d.relic);if(!res.ok)showToast(res.error);else showToast('收藏裝備已更新');render();return;}
  if (d.quest) {
    uiState.campaignId=null;
    uiState.gameDungeon=d.quest;
    uiState.gameMonster=d.questMonster||'slime';
    uiState.gameBookTitle='';
    render();
    return;
  }
  if (d.selectDungeon) {
    uiState.campaignId=null;
    uiState.gameDungeon = d.selectDungeon;
    render();
    return;
  }

  if (d.selectMonster) {
    uiState.campaignId=null;
    uiState.gameMonster = d.selectMonster;
    render();
    return;
  }

  if (d.battleOption !== undefined && uiState.battleSession && !uiState.battleSession.graded) {
    uiState.battleSession.selected = Number(d.battleOption);
    render();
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
    case 'openPronunciation': {
      const lesson=store.getLesson(d.lessonId);
      const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);
      let text=d.shadowText||String(window.getSelection()?.toString()||'').trim();
      let accent=d.shadowAccent||(uiState.view==='toefl'?'en-US':'en-GB');
      let humanAudioId=d.shadowHuman||null;
      let title=d.shadowTitle||'';
      let zh=d.shadowZh||'';
      let character=d.shadowCharacter||'',lines=null,cue='';
      if(d.actingId){openActingStudio({actingId:d.actingId});break;}
      if(d.stageRecord){text=stageText(d.stageRecord,d.stageLine);const stage=stageLines(d.stageRecord);if(d.stageLine!==undefined){character=stage[Number(d.stageLine)]?.[0]||'';cue=stage[Number(d.stageLine)]?.[1]||'';accent=characterVoice(character)?.accent||accent;}else lines=stage;if(!title)title='短篇劇場跟讀';}
      if(d.studioRecord){const l=store.getLesson(uiState.studioLesson)||store.getActiveLesson();const lines=studioSentences(studioText(l,uiState.studioLevel));text=lines[uiState.studioSentence||0]||'';title=l?.title||'閱讀工作室跟讀';}
      if(d.scenarioRecord){text=$('scenarioDraft')?.value||'';title='情境口說草稿';}
      if(d.outputId&&!d.scenarioRecord){const p=OUTPUTS.find(x=>x.id===d.outputId);text=p?.kind==='repeat'?p.prompt:($('studioOutput')?.value||p?.model||'');title=p?.title||'英文輸出跟讀';accent=p?.view==='toefl'?'en-US':'en-GB';}
      if(!text&&d.novelRecord&&book){const paras=(book.chapters[book.currentChapter||0]?.text||'').split(/\n+/).map(p=>p.trim()).filter(Boolean);text=paras[book.bookmarks?.[book.currentChapter||0]??0]||'';title=book.title||'小說朗讀';}
      if(!text&&lesson){text=lesson.article.trim().split(/\n\s*\n/).filter(Boolean)[0]||lesson.article;title=lesson.title||lesson.episode||'教材跟讀';}
      openActingStudio({text,accent,humanAudioId,title,zh,character,lines,cue});
      break;
    }
    case 'pronModel': {
      const text=$('pronunciationText').value;
      const accent=$('pronAccentSelect')?.value||'en-GB';
      const rate=Number($('pronRateSelect')?.value)||store.getProgress().settings.speechRate||1;
      const preset=getActingScripts().find(x=>x.id===$('pronScriptSelect')?.value);
      if(pronHumanId&&(!preset||preset.text.trim()===text.trim())){
        const r=await playHumanId(pronHumanId);
        if(!r.ok)pronStatus(r.error);else pronStatus('播放合法真人原聲中…');
        break;
      }
      if(pronVoiceContext&&text.trim()!==pronVoiceContext.text){pronStatus('原文已變更；請恢復原始台詞或改選自訂稿，避免錯播角色語音。');break;}
      const r=pronVoiceContext?.clipId?await playCharacterClip(pronVoiceContext.clipId,{rate}):pronVoiceContext?.lines?.length?await playCharacterScene(pronVoiceContext.lines,{rate}):await speakText(text,{accent,forceAccent:true,rate,character:pronVoiceContext?.character||'',cue:pronVoiceContext?.cue||''});
      if(!r.ok)pronStatus(r.error);else pronStatus('播放'+(pronVoiceContext?.clipId?'原始選定版本':pronVoiceContext?'角色專屬語音':'示範語音')+'中（'+(pronVoiceContext?.lines?.length?'原角色口音':accent==='en-US'?'美式':'英式')+' · '+rate+'×）…');
      break;
    }
    case 'pronCopyPrompt': {
      const text=pronBlob?pronReference:$('pronunciationText').value;
      if(!String(text||'').trim()){pronStatus('請先選擇或輸入要跟讀的逐字稿。');break;}
      const promptText=buildAiFeedbackPrompt(text);
      try{await navigator.clipboard.writeText(promptText);pronStatus('已複製「AI 發音語調評分指令＋逐字稿」！把剛下載的錄音檔一起貼給 AI 即可獲得講評。');showToast('已複製 AI 發音評分指令＋逐字稿');}
      catch{pronStatus('瀏覽器限制自動複製，請改按「下載逐字稿 (.txt)」取得完整評分指令與原文。');showToast('請改按「下載逐字稿 (.txt)」');}
      break;
    }
    case 'pronCompare': {if(!pronBlob){pronStatus('請先錄音');break;}if(pronReference!==$('pronunciationText').value){pronStatus('目前文字與錄音文字不同，請恢復原文或重新錄音。');break;}$('pronPlayback').pause();if(pronVoiceContext&&pronReference.trim()!==pronVoiceContext.text){pronStatus('原文與角色台詞不符，請恢復原稿再比較。');break;}const r=await playPronComparison(pronReference,pronBlob,{character:pronVoiceContext?.character||'',lines:pronVoiceContext?.lines||null,cue:pronVoiceContext?.cue||'',clipId:pronVoiceContext?.clipId||'',accent:$('pronAccentSelect')?.value||'en-GB'});if(!r.ok)pronStatus(r.error);break;}
    case 'pronSaveLocal': {if(!pronBlob){pronStatus('請先錄音');break;}try{await saveLocalAudio({text:pronReference||$('pronunciationText').value,accent:'unknown',speaker:'本人',credit:'本人錄製',license:'私人練習，不公開',kind:'personal',ownConfirmed:true,filename:pronBlob.type.includes('mp4')?'ecu-recording.m4a':'ecu-recording.webm'},pronBlob);pronStatus('已儲存在本機真人音訊庫，可播放、匯出或刪除。');}catch(err){pronStatus(err.message||'儲存失敗');}break;}
    case 'pronStart': if(pronBlob&&!window.confirm('重新錄製將取代目前音檔，確定嗎？'))break;await startPronRecording();break;
    case 'pronStop': stopPronRecording();break;
    case 'pronDownload': if(pronBlob){const ext=pronBlob.type.includes('mp4')?'m4a':pronBlob.type.includes('ogg')?'ogg':'webm';downloadPronFile(pronBlob,'ecu-acting-recording.'+ext);}break;
    case 'pronText': {const text=pronBlob?pronReference:$('pronunciationText').value;downloadPronFile(new Blob([buildAiFeedbackPrompt(text)+'\n'],{type:'text/plain;charset=utf-8'}),'ecu-acting-transcript-and-ai-prompt.txt');break;}
    case 'pronClose': if(pronRecorder?.state==='recording'||pronPending){pronStatus('請先停止錄音。');break;}pronModal()?.close();break;
    case 'speakArticle': {
      const lesson = store.getLesson(d.lessonId);
      const s = store.getProgress().settings;
      const res = await speakText(lesson.article, { accent: s.accent, rate: s.speechRate });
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
    case 'closeNovelModal':
      $('novelModal')?.close();
      break;
    case 'jumpNovelBookmark': {
      const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);
      const i=book?.bookmarks?.[book.currentChapter||0];
      if(i!==undefined)document.getElementById('novel-p-'+i)?.scrollIntoView({block:'start'});
      break;
    }
    case 'startBookQuest': {
      const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);
      if(!book)break;
      uiState.guildTab='classic';uiState.expeditionOpen=false;uiState.gameDungeon='novel';uiState.gameMonster='slime';uiState.gameBookTitle=book.title;uiState.battleSession=null;uiState.campaignId=null;
      navigate('game');
      break;
    }
    case 'battleHint': {
      const res=useBattleHint(uiState.battleSession);
      if(!res.ok)showToast(res.error);
      render();
      break;
    }
    case 'readerBack': leaveReader();break;
    case 'closeBook':
      uiState.readerFrom=null;
      if(uiState.novelFocus){uiState.activeBookId=null;uiState.novelFocus=false;uiState.novelSearch='';navigate('ereader');break;}
      clearReaderSelection();uiState.activeBookId = null;uiState.novelFocus=false;uiState.novelSearch='';
      render();
      break;
    case 'novelPrevCh':
    case 'novelNextCh':
    case 'novelFontDown':
    case 'novelFontUp': {
      const book = uiState.novelBooks.find(b => b.id === uiState.activeBookId);
      if (!book) break;
      const oldPos=visibleReaderParagraph();clearReaderSelection();
      if (d.act === 'novelPrevCh' && book.currentChapter > 0) book.currentChapter--;
      if (d.act === 'novelNextCh' && book.currentChapter < book.chapters.length - 1) book.currentChapter++;
      if (d.act === 'novelFontDown') book.fontSize = Math.max(14, (book.fontSize || 18) - 2);
      if (d.act === 'novelFontUp') book.fontSize = Math.min(28, (book.fontSize || 18) + 2);
      await saveBook(book);
      render();
      if (d.act === 'novelPrevCh' || d.act === 'novelNextCh') {uiState.novelSearch='';render();restoreReaderPara(novelResume(book.id,book.currentChapter||0)??0);}else if(oldPos!==null)restoreReaderPara(oldPos);
      break;
    }
    case 'saveNovelWord': {
      const word = d.word || '';
      const bookTitle = d.bookTitle || '';
      const pos = $('nwPos')?.value || '';
      const zh = $('nwZh')?.value || '';
      const en = $('nwEn')?.value || '';
      const coll = $('nwColl')?.value || '';
      const example = $('nwExample')?.value || '';
      const categories = [...document.querySelectorAll('input[name="nwCat"]:checked')].map(el => el.value);
      const res = store.addNovelWord({ word, pos, en, zh, coll, example, bookTitle, categories });
      if (res.ok) {
        $('novelModal')?.close();
        showToast(`已將「${word}」加入小說單字並同步至詞庫！`);
        render();
      } else {
        showToast(res.error);
      }
      break;
    }
    case 'openNovelGrammarModal': {
      const activeBook = uiState.novelBooks.find(b => b.id === uiState.activeBookId);
      const selected = ((activeBook&&uiState.view==='novels'?uiState.readerSelection?.text:'')||String(window.getSelection?.()?.toString() || '')).trim();
      const modal = $('novelModal');
      if (modal) {
        modal.innerHTML = renderNovelGrammarModal(selected, activeBook?.title || '');
        if (!modal.open) modal.showModal();
      }
      break;
    }
    case 'saveNovelGrammar': {
      const title = $('ngTitle')?.value || '';
      const rule = $('ngRule')?.value || '';
      const example = $('ngExample')?.value || '';
      const note = $('ngNote')?.value || '';
      const res = store.addNovelGrammar({ title, rule, example, note, bookTitle: d.bookTitle || '' });
      if (res.ok) {
        $('novelModal')?.close();
        showToast('已儲存小說文法並同步至 Grammar Lab！');
        render();
      } else {
        showToast(res.error);
      }
      break;
    }
    case 'startBattle':
    case 'rematchBattle': {
      const res = createBattleSession(store, uiState.gameDungeon, uiState.gameMonster, uiState.gameBookTitle);
      if (!res.ok) {
        showToast(res.error);
      } else {
        uiState.battleSession = res.session;
        uiState.battleSession.campaignId=uiState.campaignId;
        document.activeElement?.blur?.();
        render();
      }
      break;
    }
    case 'battleAttack':
      if (uiState.battleSession) {
        resolveBattleTurn(uiState.battleSession, store);
        countDeeds(uiState.battleSession.selected===uiState.battleSession.questions[uiState.battleSession.index].answer,uiState.battleSession.combo,uiState.battleSession.monsterHp<=0);
        render();
      }
      break;
    case 'battleNext':
      if (uiState.battleSession) {
        advanceBattleTurn(uiState.battleSession);
        document.activeElement?.blur?.();
        render();
      }
      break;
    case 'exitBattle':
      uiState.battleSession = null;
      render();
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
        if(uiState.quizSession.index>=uiState.quizSession.items.length)uiState.quizSession.finishedAt=Date.now();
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
    case 'exportFull': {
      uiState.backupBusy=true;
      try{const backup=await makeDeviceBackup(store,localStorage,listBooksStrict);parseDeviceBackup(JSON.stringify(backup));downloadJson(backup,`ecu-device-backup-${new Date().toISOString().slice(0,10)}.json`);try{localStorage.setItem('ecu_last_full_backup_at_v1',backup.exportedAt);}catch{}showToast('已開始下載裝置 JSON，請確認檔案已儲存');}
      catch(err){showToast('備份失敗：'+err.message);}
      finally{uiState.backupBusy=false;}
      break;
    }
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
        const parsed=JSON.parse(text);
        if(parsed.exportType==='ecu-device-backup'){
          const incoming=parseDeviceBackup(parsed);
          await prepareDevicePreview(incoming);return;
        }
        const older=fromOldBackup(parsed,store);
        if(older){await prepareDevicePreview(older);return;}
        if (!window.confirm('這份舊版備份的格式不完整，沒辦法合併，還原會取代對應的本機資料。建議先匯出裝置 JSON。仍要還原嗎？')) return;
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
    case 'cancelDeviceBackup':
      clearDevicePreview();render();break;
    case 'confirmDeviceBackup': {
      if(!uiState.deviceBackupIncoming)return;
      uiState.backupBusy=true;
      const app=$('app');if(app)app.inert=true;
      try{
        const revision=uiState.deviceBackupRevision,incoming=uiState.deviceBackupIncoming;
        if(!revision||backupExternalChange||revision.stamp!==deviceStorageStamp(localStorage)){
          clearDevicePreview();render();showToast('本機資料已變更，請重新整理並重新預覽。');break;
        }
        const local=await makeDeviceBackup(store,localStorage,listBooksStrict);
        if(backupExternalChange||revision.stamp!==deviceStorageStamp(localStorage)||revision.local!==backupRevision(local)||revision.incoming!==backupRevision(incoming)){
          clearDevicePreview();render();showToast('備份或本機內容已變更，請重新預覽。');break;
        }
        revision.verifyAccount?.();
        const plan=planDeviceMerge(local,incoming);
        await applyDeviceMerge(localStorage,plan,addBackupBooks);
        clearDevicePreview();
        window.location.reload();
      }catch(err){showToast(err.message);}
      finally{uiState.backupBusy=false;if(app)app.inert=false;}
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

let searchRenderTimer;
function scheduleSearchRender(id,pos){clearTimeout(searchRenderTimer);const view=uiState.view;searchRenderTimer=setTimeout(()=>{if(uiState.view!==view)return;render();const el=$(id);if(el){el.focus();el.setSelectionRange(pos,pos);}},160);}
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id==='studioOutput'){const el=$('studioWordCount'),count=(t.value.trim().match(/\S+/g)||[]).length,min=Number($('ieltsWritingTools')?.dataset.writingMin);if(el)el.textContent='字數 '+count+(min?' / 至少 '+min+' · '+(count>=min?'達字數門檻':'尚差 '+(min-count)+' 字'):'');}
  else if (t.id === 'understandingRange') {
    const valEl = $('understandingVal');
    if (valEl) valEl.textContent = `${t.value}%`;
  } else if (t.id === 'vocabSearchInput') {
    const pos = t.selectionStart;
    uiState.vocabSearch = t.value;
    uiState.vocabLimit = 40;
    scheduleSearchRender('vocabSearchInput',pos);
  } else if (t.id === 'grammarSearchInput') {
    const pos = t.selectionStart;
    uiState.grammarSearch = t.value;
    uiState.grammarLimit = 15;
    uiState.phraseLimit = 24;
    scheduleSearchRender('grammarSearchInput',pos);
  } else if (t.id === 'importJsonText') {
    uiState.importText = t.value;
  }
});

document.addEventListener('change', async e => {
  const t = e.target;
  if(uiState.backupBusy)return;
  if(t.id==='islandSetDay'||t.id==='islandSetTime'){if(uiState.islandClock!=='set')return;if(t.id==='islandSetDay')uiState.islandSetDay=Number(t.value);else if(/^\d{2}:\d{2}$/.test(t.value))uiState.islandSetTime=t.value;const y=window.scrollY;render();requestAnimationFrame(()=>window.scrollTo(0,y));return;}
  if(t.id==='islandLanguage'||t.id==='islandMood'){const y=window.scrollY;if(islandAction(t.id==='islandLanguage'?'lang':'mood',t.value)){render();requestAnimationFrame(()=>window.scrollTo(0,y));}else showToast('設定儲存失敗');return;}
  if(/^castSlot[0-2]$/.test(t.id)){const slot=Number(t.id.slice(-1)),y=window.scrollY;const names=changeCast(slot,t.value);if(!names)showToast('隊友更新失敗，保留原配置');else showToast('隊伍已更新');render();requestAnimationFrame(()=>{window.scrollTo(0,y);$('castSlot'+slot)?.focus({preventScroll:true});});return;}
  if(t.id==='studioLessonSelect'){uiState.studioLesson=t.value;uiState.studioLevel='original';uiState.studioSentence=0;uiState.studioTimer=null;stopSpeaking();render();}
  else if(t.id==='skillRateSelect'){const s=uiState.skillSessions[uiState.view];if(s)s.audioRate=Number(t.value);}
  else if (t.id === 'lessonTrackSelect') {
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
    if(setAccent(t.value)){store.updateSettings({accent:t.value});stopSpeaking();showToast('真人錄音口音已更新');}else showToast('口音設定未保存');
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
  } else if(t.id==='examCountSelect'){uiState.examCount=Number(t.value);render();
  } else if (t.id === 'examScopeSelect') {
    uiState.examScope = t.value;
    render();
  } else if (t.id === 'examTypeSelect') {
    uiState.examType = t.value;
    render();
  } else if (t.id === 'gameBookSelect') {
    uiState.gameBookTitle=t.value;
    render();
  } else if(t.id==='novelPaper'||t.id==='novelTapLookup'){
    const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!b)return;const next={...b};if(t.id==='novelPaper'){next.readerPaper=['auto','paper','white','night'].includes(t.value)?t.value:'auto';document.querySelector('.reader-page')?.setAttribute('data-paper',next.readerPaper);}else{next.tapLookup=t.checked;$('novelReaderText')?.setAttribute('data-tap',String(next.tapLookup));}try{await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);}catch(err){showToast('設定保存失敗');render();}
  } else if (t.id === 'novelKind'||t.id==='novelLineHeight') {
    const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!b)return;const ch=b.currentChapter||0,next={...b};if(t.id==='novelKind'){next.chapterKinds={...b.chapterKinds};if(t.value==='auto')delete next.chapterKinds[ch];else if(['body','front','part','back'].includes(t.value))next.chapterKinds[ch]=t.value;}else next.lineHeight=[1.5,1.8,2,2.2].includes(Number(t.value))?Number(t.value):1.8;try{await saveBook(next);uiState.novelBooks=uiState.novelBooks.map(x=>x.id===b.id?next:x);const y=window.scrollY;render();window.scrollTo(0,y);}catch(err){showToast('儲存失敗：'+err.message);}
  } else if (t.id === 'novelChapterSelect') {
    const book = uiState.novelBooks.find(b => b.id === uiState.activeBookId);
    if (book) {
      clearReaderSelection();book.currentChapter = Number(t.value) || 0;uiState.novelSearch='';
      await saveBook(book);
      render();
      restoreReaderPara(novelResume(book.id,book.currentChapter||0)??0);
    }
  } else if (t.dataset.bookCategory) {
    try{saveCategories({[t.dataset.bookCategory]:t.value});render();showToast('已改為「'+categoryLabel(t.value)+'」');}catch(err){render();showToast('分類未能保存：'+err.message);}
  } else if (t.dataset.shelfToggle) {
    const id=t.dataset.book,s=ownShelf(t.dataset.shelfToggle,studioLog()),b=uiState.novelBooks.find(x=>x.id===id);uiState.shelfPutOpen=id;
    try{if(!s||!b)throw Error('找不到這個分類或這本書');if(t.checked)addToShelf(s.id,[shelfEntry(id)]);else removeFromShelf(s.id,[id]);render();document.querySelector('[data-shelf-toggle="'+CSS.escape(s.id)+'"][data-book="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});showToast((t.checked?'已放進「':'已從「')+s.name+(t.checked?'」':'」拿掉'));}catch(err){render();showToast('分類未能保存：'+err.message);}
  } else if (t.dataset.shelfPick) {
    uiState.shelfPicked=t.checked?[...new Set([...uiState.shelfPicked,t.dataset.shelfPick])]:uiState.shelfPicked.filter(id=>id!==t.dataset.shelfPick);
    for(const apply of document.querySelectorAll('[data-shelf-batch-apply]')){apply.disabled=!uiState.shelfPicked.length;apply.textContent='套用到 '+uiState.shelfPicked.length+' 本';}
    const take=document.querySelector('[data-shelf-take]');if(take)take.disabled=!uiState.shelfPicked.length;
  } else if (t.id==='shelfBatchCategory') {
    uiState.shelfBatchCategory=t.value;
  } else if (['shelfFormat','shelfStatus','shelfSort'].includes(t.id)) {
    const key={shelfFormat:'format',shelfStatus:'status',shelfSort:'sort'}[t.id];uiState.shelfOptions={...uiState.shelfOptions,query:($('shelfQuery')?.value||'').slice(0,150),[key]:t.value};render();
  } else if (t.id === 'novelFileInput') {
    const files=Array.from(t.files||[]);
    if(!files.length||uiState.novelLoading||uiState.novelLibraryLoading||uiState.novelLibraryError)return;
    uiState.novelLoading=true;uiState.novelError='';uiState.novelImportSummary='';render();
    let added=0,duplicates=0,first=null;const failures=[];
    try{
      const books=await listBooksStrict();
      for(const file of files){
        try{
          if(/\.json$/i.test(file.name)){
            let data;try{data=JSON.parse(await file.text());}catch{throw Error('JSON 檔案無法讀取');}
            const plan=planPack(books,packBooks(data),identicalBook),cats={};
            for(const e of plan.added){try{await saveBook(e.book);books.push(e.book);added++;if(isCategory(e.category))cats[e.book.id]=e.category;}catch(err){failures.push(e.book.title+'：'+(err.message||'儲存失敗'));}}
            duplicates+=plan.duplicates.length;saveCategories(cats);continue;
          }
          const book=await parseNovelFile(file),existing=identicalBook(books,book),next=mergeBookImport(existing,book);
          await saveBook(next);
          if(existing){duplicates++;books[books.indexOf(existing)]=next;}else{added++;books.push(next);}
          if(!first)first=next.id;
        }catch(err){failures.push(file.name+'：'+(err.message||'匯入失敗'));}
      }
    }catch(err){failures.push('無法讀取本機書庫：'+err.message);}
    finally{
      uiState.novelLoading=false;uiState.novelImportSummary='新增 '+added+' 本 · 重複 '+duplicates+' 本 · 失敗 '+failures.length+' 項';uiState.novelError=failures.join('；');
      if(files.length===1&&first&&uiState.view==='novels'){uiState.activeBookId=first;}
      await refreshNovelLibrary();
      if(uiState.view==='reading')render();
      if(['novels','reading'].includes(uiState.view))showToast(uiState.novelImportSummary);
    }
  } else if(t.id==='ecdictFileInput'){if(t.files?.[0])await startDictionaryInstall(t.files[0]);
  } else if (t.id === 'offlineDictInput') {
    const file = t.files?.[0];
    if (!file) return;
    try {
      const count = await importOfflineDictionaryFile(file);
      uiState.dictCacheCount = await getDictCacheCount();
      render();
      showToast(`已匯入 ${count} 筆離線字典詞條至本機快取！`);
    } catch (err) {
      showToast(err.message || '離線字典匯入失敗');
    }
  } else if(t.id==='zipMusic'){
    const file=t.files?.[0],out=$('zipMusicResult');
    if(!file)return;
    t.disabled=true;out.textContent='正在本機檢查 ZIP…';
    try{
      const {files,ignored}=await readZip(file,true);
      if(!t.isConnected)return;
      if(!confirm('找到 '+files.length+' 個音檔，略過 '+ignored+' 個其他檔案。匯入私人音樂庫？')){out.textContent='已取消。';return;}
      out.textContent='正在比對音樂庫…';
      const n=await privateMusic.importFiles(files);
      out.textContent='已保存 '+n.ok+' 首，暫存 '+n.temp+' 首，重複 '+n.same+' 首，格式或容量限制 '+(n.big+n.kind+n.full)+' 首。';
    }catch(e){out.textContent='音樂 ZIP 讀取失敗，請檢查檔案及網路。'+e.message;}
    finally{t.value='';t.disabled=false;}
  } else if (t.id === 'importFileInput') {
    const file = t.files?.[0];
    if (!file) return;
    try {
      t.disabled=true;
      const archive=/\.zip$/i.test(file.name)?await readZip(file):null;
      const text=archive?archive.text:await file.text();
      if(!t.isConnected)return;
      uiState.importText = text;
      uiState.importPreview = store.previewImport(text);
      render();
      showToast(`已讀取 ${file.name} 並產生匯入預覽`+(archive?`，略過 ${archive.ignored} 個非 JSON 檔`:""));
    } catch (err) {
      showToast(`檔案讀取失敗：${err.message}`);
    } finally {t.disabled=false;t.value="";}
  }
});

// The download can be started from the shelf or from the dictionary window; both show the same progress.
function setDictStatus(message){uiState.dictInstallStatus=message;document.querySelectorAll('[data-dict-status]').forEach(n=>{n.textContent=message;});}
function renderDictShelf(){if(uiState.view==='novels'&&!uiState.activeBookId)render();}
async function showDictCount(){
 const [n,m]=await Promise.all([bilingualCount(),bundledDictionary()]),out=$('globalDictCount');if(!out)return;
 out.textContent=m&&n>=m.wordCount?'已下載完整字典（'+n.toLocaleString()+' 詞），沒有網路也能查。':'有網路時不用下載就能查'+(m?' '+m.wordCount.toLocaleString()+' 個單字與片語':'')+'。想在沒有網路時也能查，再下載到這台裝置'+(m?'':'（現在連不上字典資料）')+'。目前本機有 '+n.toLocaleString()+' 詞。';
}
function shelfEntry(id){const b=uiState.novelBooks.find(x=>x.id===id);return {id,title:b?bookIdentity(b).title:''};}
document.addEventListener('submit',event=>{
 if(!event.target.matches?.('[data-shelf-form]'))return;event.preventDefault();
 const name=$('ownShelfName')?.value||'',naming=uiState.shelfNaming,book=uiState.shelfNamingBook;
 try{
  let id=naming;if(naming==='new'){id=createShelf(name);if(book)addToShelf(id,[shelfEntry(book)]);}else renameShelf(id,name);if(book)uiState.shelfPutOpen=book;
  uiState.shelfNaming='';uiState.shelfNamingBook='';if(!book)uiState.shelfOptions={query:'',format:'all',status:'all',sort:uiState.shelfOptions.sort||'recent',category:'all',own:id};
  render();if(book)document.querySelector('[data-shelf-put="'+CSS.escape(book)+'"]')?.scrollIntoView({block:'center'});showToast(naming!=='new'?'已改名':book?'已建立分類，並放進這本書':'已建立分類，接著挑書放進去');
 }catch(err){showToast(err.message);$('ownShelfName')?.focus();}
});
document.addEventListener('toggle',event=>{const d=event.target.closest?.('[data-shelf-put]');if(!d||d!==event.target||!d.isConnected)return;if(d.open)uiState.shelfPutOpen=d.dataset.shelfPut;else if(uiState.shelfPutOpen===d.dataset.shelfPut)uiState.shelfPutOpen='';},true);
let autoDictionaryStarted=false;
async function prepareBuiltInDictionary(){
 const manifest=await bundledDictionary();
 if(manifest){uiState.bundleCount=manifest.wordCount;uiState.dictInstallStatus='內建繁體字典已就緒，查詢自動載入。';if(uiState.view==='novels'&&!uiState.activeBookId&&!$('novelModal')?.open)render();return;}
 if(autoDictionaryStarted||uiState.dictInstalling)return;
 if((await bilingualCount())>=180000){uiState.dictInstallStatus='本機完整字典已可使用。';if(uiState.view==='novels'&&!uiState.activeBookId)render();return;}
 autoDictionaryStarted=true;await startDictionaryInstall();
}
async function startDictionaryInstall(file){
  if(uiState.dictInstalling)return;
  uiState.dictInstalling=true;uiState.dictInstallStatus='準備自動下載字典…';render();
  const update=message=>{uiState.dictInstallStatus=message;const el=$('dictInstallStatus');if(el)el.textContent=message;};
  try{const count=await installBilingual(file,update);uiState.bilingualCount=await bilingualCount();update('安裝完成，本次處理 '+count.toLocaleString()+' 筆釋義；目前共有 '+uiState.bilingualCount.toLocaleString()+' 個查詢詞條。');showToast('英漢字典已安裝');}
  catch(err){update('安裝失敗：'+(err.message||'請嘗試手動匯入原始 CSV'));}
  finally{uiState.dictInstalling=false;if(uiState.view==='novels'&&!uiState.activeBookId)render();}
}
async function refreshNovelLibrary() {
  try{[uiState.novelBooks,uiState.dictCacheCount,uiState.bilingualCount]=await Promise.all([listBooksStrict(),getDictCacheCount(),bilingualCount()]);uiState.novelLibraryError=false;}
  catch(err){uiState.novelLibraryError=true;console.warn('本機書庫載入失敗',err);}
  uiState.novelLibraryLoading=false;
  if(['novels','ereader'].includes(uiState.view))render(); // the island shows no books, and drawing it again would interrupt a walk
  if(uiState.view==='novels')void prepareBuiltInDictionary();
  if(uiState.view==='reading'&&!uiState.novelLoading&&$('novelFileInput'))$('novelFileInput').disabled=!!uiState.novelLibraryError;
}

function visibleReaderParagraph(){const paged=document.querySelector('#novelReaderText.paper-paginated');if(paged){const hit=paperVisibleAnchor(paged);return hit?.index??null;}const nodes=[...document.querySelectorAll('#novelReaderText .reader-paragraph')];if(!nodes.length)return null;const y=Math.max(80,($('readerTop')?.getBoundingClientRect().bottom||0)+16);const first=nodes[0].getBoundingClientRect(),last=nodes[nodes.length-1].getBoundingClientRect();if(first.top>=window.innerHeight||last.bottom<=y)return null;let i=nodes.findIndex(n=>n.getBoundingClientRect().bottom>y);return i<0?nodes.length-1:i;}
function restoreReaderPara(i){const el=$('novel-p-'+Math.max(0,Number(i)||0));if(el)requestAnimationFrame(()=>{const article=el.closest('.paper-paginated');if(article){if(paperVisibleAnchor(article)?.index===Number(i))return;paperRestoreAnchor(article,{index:Number(i)});}else{el.scrollIntoView({block:'start',behavior:'instant'});/* right under the bar, where visibleReaderParagraph looks */window.scrollBy({top:el.getBoundingClientRect().top-Math.max(80,($('readerTop')?.getBoundingClientRect().bottom||0)+16),behavior:'instant'});}});}
function showReaderSelection(){const sel=uiState.readerSelection,bar=$('readerSelection');if(!sel||!bar)return;const text=$('readerSelectedText');if(text)text.textContent=sel.text;bar.hidden=false;}
function clearReaderSelection(){uiState.readerSelection=null;const bar=$('readerSelection');if(bar)bar.hidden=true;}
document.addEventListener('selectionchange',()=>{if(document.querySelector('.paper-leisure'))return;if(uiState.view!=='novels'||!uiState.activeBookId)return;const sel=window.getSelection?.(),text=String(sel?.toString()||'').trim();if(!text)return;const anchor=sel?.anchorNode?.parentElement,focus=sel?.focusNode?.parentElement;const para=anchor?.closest('#novelReaderText .reader-paragraph');if(!para||!focus?.closest('#novelReaderText'))return;const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId);if(!b)return;uiState.readerSelection={bookId:b.id,ch:b.currentChapter||0,i:Number(para.dataset.readerIndex),text:text.slice(0,2000),context:para.querySelector('p')?.textContent||text};showReaderSelection();});
// Words picked in private threads are looked up in the site's own dictionary only; the other lookup may ask an outside one.
async function lookupHere(word){const w=word.toLowerCase();return await lookupBilingual(w)||{unreachable:!(await dictionaryReachable(w))};}
mountSelectLookup({lookup:(word,local)=>local?lookupHere(word):lookupNovelWord(word,store),onKeep:r=>store.getNovelWords().some(w=>normalizeWordKey(w.word)===normalizeWordKey(r.word))||store.addNovelWord({word:r.word,zh:r.zh,en:r.en||'',pos:r.pos||'',categories:['小說單字']}).ok,onMore:(word,context)=>void readerLookup(word,context,document.querySelector('#universityRoot [data-press-title]')?.dataset.pressTitle||store.getCurriculum().lessons.find(l=>l.id===uiState.readingId&&['cinema','press','mystery'].includes(uiState.view))?.title||''),onSettings:()=>document.querySelector('[data-act="openGlobalDictionary"]')?.click()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.word-hit')){e.preventDefault();e.target.click();}});
let lookupRequest=0;async function readerLookup(word,context,title=''){const m=$('novelModal');if(!m)return;const b=uiState.novelBooks.find(x=>x.id===uiState.activeBookId),id=++lookupRequest;m.innerHTML='<p>查詢中…</p><button class="btn" data-act="closeNovelModal">關閉</button>';if(!m.open)m.showModal();try{const result=await lookupNovelWord(word,store);if(!m.open||id!==lookupRequest)return;m.innerHTML=result?renderNovelLookupModal(result,context.slice(0,600),title||b?.title||''):'<p>未找到詞條</p><button class="btn" data-act="closeNovelModal">關閉</button>';}catch{if(m.open&&id===lookupRequest)m.innerHTML='<p>查詢失敗</p><button class="btn" data-act="closeNovelModal">關閉</button>';}}
let novelScrollTimer=null;
window.addEventListener('scroll', () => {
  if(uiState.view==='novels'&&uiState.activeBookId&&!uiState.backupBusy&&!novelScrollTimer){const id=uiState.activeBookId,chapterAtScroll=uiState.novelBooks.find(b=>b.id===id)?.currentChapter||0;novelScrollTimer=setTimeout(()=>{novelScrollTimer=null;if(uiState.view!=='novels'||uiState.activeBookId!==id||uiState.backupBusy)return;const book=uiState.novelBooks.find(b=>b.id===id),nodes=document.querySelectorAll('.novel-paragraph');if(!book||!nodes.length||(book.currentChapter||0)!==chapterAtScroll)return;const y=Math.max(80,($('readerTop')?.getBoundingClientRect().bottom||0)+16);let lo=0,hi=nodes.length-1;if(document.querySelector('.news-band')){lo=Math.max(0,[...nodes].findIndex(n=>n.getBoundingClientRect().bottom>=y));hi=lo;}while(lo<hi){const mid=(lo+hi)>>1;if(nodes[mid].getBoundingClientRect().bottom<y)lo=mid+1;else hi=mid;}const rect=nodes[lo].getBoundingClientRect();if(rect.bottom>0&&rect.top<window.innerHeight){const ch=book.currentChapter||0;if(novelResume(id,ch)!==lo){saveStudio('resume:'+id+':'+ch,{kind:'resume',paragraph:lo});const progress=readingProgress(book,ch,lo,studioLog());if($('novelLocalProgress'))$('novelLocalProgress').textContent=($('novelLocalProgress').dataset.label||'本章')+' '+progress.local+'%';if($('novelGlobalProgress'))$('novelGlobalProgress').textContent='全書 '+progress.position+'%';}}},650);}
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const y = window.scrollY;
    const bar = $('readProgressBar');
    if (bar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((y / maxScroll) * 100)));
      if (pct !== lastReadPct) {
        lastReadPct = pct;
        bar.style.width = `${pct}%`;
      }
    } else {
      lastReadPct = -1;
    }
    const topBtn = $('backToTopBtn');
    if (topBtn) {
      const hide = y < 450;
      if (hide !== lastTopBtnHidden) {
        lastTopBtnHidden = hide;
        topBtn.hidden = hide;
      }
    }
  });
}, { passive: true });

const HOME_MODES=['map','phone','diary','calendar','homes','career','scene'];
function routeFromHash(initial=false){const hash=location.hash;let view='home',id=null;if(hash==='#world-map'){view='game';uiState.guildTab='map';uiState.expeditionOpen=false;}else if(hash==='#human-audio')view='listening';else if(hash.startsWith('#/')){const parts=hash.slice(2).split('/');try{view=decodeURIComponent(parts[0]);id=parts[1]?decodeURIComponent(parts[1]):null;}catch{return;}if(!['home','learn','slang','reading','ereader','exams','overview','acting','threads','research','unknown','universe','university',...NAV_ITEMS.map(x=>x.id)].includes(view))view='home';}if(view==='home'){uiState.islandMode=HOME_MODES.includes(id)?id:'town';uiState.islandChat='';uiState.islandClock=null;}if(view==='game'&&initial&&hash!=='#world-map'){uiState.guildTab='home';}if(view==='cinema'&&id&&mysteryLesson(store.getLesson(id)))view='mystery';if(['cinema','press','mystery'].includes(view)){const l=store.getCurriculum().lessons.find(x=>x.id===id&&(mysteryLesson(x)?'mystery':isPressReading(x)?'press':'cinema')===view);uiState.mysteryReading=false;uiState.readingId=l?.id||null;if(l)store.setActiveLesson(l.id);}if(!initial&&uiState.view!==view)stopSpeaking();uiState.view=view;if(!['novels','ereader'].includes(view))uiState.readerFrom=null;if(!initial){closeDrawer();render();window.scrollTo(0,0);}}
routeFromHash(true);
render();
bindMusic();
document.addEventListener('click',event=>{
 if(externalMusicMode()&&event.target.closest?.('[data-music-track],[data-music-switch],[data-music]:not([data-music="shuffle"])'))showToast('外部音樂模式已開啟，站內音樂暫停。請先關閉外部音樂模式。');
});
bindHumanAudio({onChange:()=>{if(uiState.view==='listening'&&!uiState.skillSessions.listening)render();else if($('accentSelect'))$('accentSelect').value=getAccent();},onNotify:showToast,onShadow:opts=>openActingStudio(opts),onLessonAnswer:r=>{if(!savePractice({id:'human:'+Date.now()+':'+Math.random().toString(36).slice(2,8),...r,hint:false,plays:1,at:new Date().toISOString()}))showToast('聽力作答紀錄未保存');}});
bindEverydayEnglish(render);
// A new #hash fires popstate and then hashchange. Going there twice would undo whatever was opened in between.
let routedTo='';window.addEventListener('popstate',()=>{routedTo=location.href;routeFromHash();});window.addEventListener('hashchange',()=>{const done=routedTo===location.href;routedTo='';if(!done)routeFromHash();});
setInterval(()=>{const el=$('skillElapsed'),s=uiState.skillSessions[uiState.view];if(el&&s&&!s.finishedAt)el.textContent=Math.max(0,Math.floor((Date.now()-s.started)/1000));const read=$('studioElapsed');if(read&&uiState.studioTimer)read.textContent=Math.max(0,Math.floor((Date.now()-uiState.studioTimer.started)/1000));const writing=$('ieltsWritingTools'),start=Number(writing?.dataset.writingStart);if(writing&&start>0){const elapsed=Math.max(0,Math.floor((Date.now()-start)/1000)),e=$('writingElapsed'),remaining=$('writingRemaining');if(e)e.textContent=elapsed;if(remaining)remaining.textContent=Math.max(0,Number(writing.dataset.writingTarget)-elapsed);}const speaking=$('ieltsSpeakingTools'),ss=Number(speaking?.dataset.speakingStart);if(speaking&&ss>0){const elapsed=Math.max(0,Math.floor((Date.now()-ss)/1000)),e=$('speakingElapsed'),remaining=$('speakingRemaining');if(e)e.textContent=elapsed;if(remaining)remaining.textContent=Math.max(0,Number(speaking.dataset.speakingTarget)-elapsed);}},1000);
window.ecuAppReady=true;window.addEventListener('ecu:paper-open',()=>{clearReaderSelection();stopSpeaking();});window.dispatchEvent(new Event('ecu:ready'));
// open-knowledge.html hands over one book or article to open; it goes through the normal shelf buttons.
function openRequestedReading(){let r=null;try{r=JSON.parse(sessionStorage.getItem('ecu_open_request')||'null');sessionStorage.removeItem('ecu_open_request');}catch{}if(!r||typeof r!=='object')return;const b=document.createElement('button');b.hidden=true;for(const k of ['openPack','openArticle','openNovel','libraryTextbook','libraryTitle'])if(typeof r[k]==='string')b.dataset[k]=r[k];if(/^#\/paper(?:\/[a-z-]+)?$/.test(r.from||''))b.dataset.readerFrom=r.from;document.body.append(b);b.click();b.remove();}
window.addEventListener('ecu:open-request',()=>void libraryReady.then(openRequestedReading));
const libraryReady=refreshNovelLibrary().then(openRequestedReading).catch(err=>{uiState.novelLibraryLoading=false;uiState.novelLibraryError=true;console.warn('本機書庫載入失敗',err);});

document.addEventListener('input',e=>{if(e.target.id==='scenarioDraft'){const el=document.getElementById('scenarioWords'),v=e.target.value.trim();if(el)el.textContent=v?v.split(/\s+/).length:0;}});

document.addEventListener('toggle',e=>{if(e.target.id==='homeLibrary')uiState.homeExpanded=e.target.open;const key=e.target.dataset?.readerPanel;if(key&&e.target.isConnected){uiState.readerPanels[key]=e.target.open;try{localStorage.setItem('ecu_reader_panels_v2',JSON.stringify(uiState.readerPanels));}catch{}}},true);

setInterval(()=>{const t=timedState();if(!t||t.done)return;if(checkTimedDeadline()){if(uiState.view==='toeic'&&uiState.timedOpen)render();return;}if(uiState.view!=='toeic'||!uiState.timedOpen)return;const el=$('timedRemaining');if(el){const n=Math.max(0,Math.ceil((t.deadline-Date.now())/1000));el.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}},1000);

// Refresh schedules at minute boundaries without interrupting edits or open panels.
// Only the clock text changes, so an open app keeps its typed text, scroll position and players.
function refreshPhoneClock(){
 if(!document.querySelector('.iphone16-screen'))return;
 const minute=islandState().minute,text=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 document.querySelectorAll('.iphone16-time,.ip-widget-bigtime,.ip-lock-time').forEach(el=>{if(el.textContent!==text)el.textContent=text;});
}
function refreshIslandClock(){
 if(document.hidden || uiState.view!=='home'||uiState.islandClock)return;
 refreshPhoneClock();
 const map=document.querySelector('.em-world');
 if(!map||map.querySelector('.em-card-layer:not([hidden])'))return;
 const state=islandState();
 if(state.zone!=='manual' && Number(map.dataset.gameMinute)!==state.minute)render();
}
setInterval(refreshIslandClock,10000);
document.addEventListener('visibilitychange',refreshIslandClock);

document.addEventListener('input',event=>{
  if(event.target.matches('.feature-search input'))searchFeatures(event.target);
});

import {readZip,musicDownloads} from './zip-tools.js';
import {mountLocalMusic,library as privateMusic} from './music-player.js?v=20261217-voice2';
import {mountListeningBackup,mountPocketMedia} from './pocket-media.js?v=20261224-zip4';
import {syncMusicCard} from './iphone-os.js?v=20261223-music1';
const mountMedia=()=>document.querySelectorAll('[data-pocket-media]:not([data-ready])').forEach(n=>mountPocketMedia(n,n.dataset.pocketMedia));
new MutationObserver(()=>{mountMedia();syncMusicCard();}).observe(document.body,{childList:true,subtree:true});mountMedia();

function stepFocusedReader(direction){
  const reader=document.querySelector('.reader-library.reader-immersive');
  if(!reader||![-1,1].includes(direction))return;
  if(paperPageTurn(reader,direction))return;
  const top=Math.max(0,reader.querySelector('.reader-top')?.getBoundingClientRect().bottom||0);
  const bottom=Math.min(window.innerHeight,reader.querySelector('.reader-bottom')?.getBoundingClientRect().top||window.innerHeight);
  const distance=Math.max(80,bottom-top-48);
  window.scrollBy({top:direction*distance,behavior:'instant'});
}
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||document.querySelector('dialog[open]')||String(window.getSelection?.()?.toString()||'').trim())return;
  const reader=document.querySelector('.reader-library.reader-immersive');if(!reader)return;
  if(event.key==='Escape'&&uiState.readerMenu){event.preventDefault();paperToggleChrome(reader);return;}
  if(event.target?.closest?.('input,textarea,select,button:not(.er-key),a,[contenteditable],summary'))return;
  const direction=({ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1})[event.key];
  if(direction){event.preventDefault();stepFocusedReader(direction);}
});

/* Paper 7: horizontal touch gestures, without intercepting vertical reading or selection. */
let paperSwipe=null;
document.addEventListener('touchstart',event=>{
  paperSwipe=null;
  if(event.touches.length!==1||document.querySelector('dialog[open]'))return;
  const page=event.target.closest?.('.reader-immersive .reader-page');
  if(!page||event.target.closest('button,a,input,select,textarea'))return;
  const t=event.touches[0];
  paperSwipe={page,x:t.clientX,y:t.clientY,time:Date.now(),id:t.identifier};
},{passive:true});
document.addEventListener('touchcancel',()=>{paperSwipe=null;},{passive:true});
document.addEventListener('touchend',event=>{
  const start=paperSwipe;paperSwipe=null;
  if(!start||!start.page.isConnected||event.touches.length||document.querySelector('dialog[open]')||String(window.getSelection?.()?.toString()||'').trim())return;
  const t=Array.from(event.changedTouches).find(t=>t.identifier===start.id);
  if(!t)return;
  const dx=t.clientX-start.x,dy=t.clientY-start.y;
  if(Date.now()-start.time>700||Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.8)return;
  stepFocusedReader(dx<0?1:-1);
},{passive:true});

/* Paper 7: blank margins are navigation zones; words and selections keep their original behaviour. */
function paperToggleChrome(reader){
  const hidden=reader.classList.toggle('paper-chrome-hidden');
  uiState.readerMenu=!hidden;
  reader.querySelector('.er-key[data-paper-chrome]')?.setAttribute('aria-expanded',String(!hidden));
}
document.addEventListener('click',event=>{
  const reader=event.target.closest?.('.reader-library.reader-immersive');
  if(!reader||document.querySelector('dialog[open]'))return;
  if(event.target.closest('[data-paper-chrome]')){paperToggleChrome(reader);return;}
  const page=event.target.closest('.reader-page');
  if(!page||event.detail===0||event.target.closest('button,a,input,select,textarea'+(reader.querySelector('#novelReaderText').dataset.tap==='true'?',p,h2,[data-reader-word],.reader-paragraph':''))||String(window.getSelection?.()?.toString()||'').trim())return;
  const rect=page.getBoundingClientRect(),ratio=(event.clientX-rect.left)/rect.width;
  if(ratio<0.15)stepFocusedReader(-1);
  else if(ratio>0.85)stepFocusedReader(1);
  else paperToggleChrome(reader);
});
function mountPaperChrome(){
  const reader=document.querySelector('.reader-library.reader-immersive');
  if(!reader||reader.dataset.paperReady)return;
  reader.dataset.paperReady='1';
  mountPaperPagination(reader);
}
new MutationObserver(mountPaperChrome).observe(document.getElementById('app'),{childList:true,subtree:true});
mountPaperChrome();
mountEreader(uiState);

// Turning past the last page opens the next chapter at its first page, and back past the first one at its last page.
function paperChapter(reader,act,edge){
  const button=reader.querySelector('.reader-page-end [data-act="'+act+'"]:not(:disabled)');
  if(!button){showToast(edge==='start'?'這是最後一頁了':'這是第一頁');return;}
  uiState.readerEdge=edge;button.click();
}
// The e-reader keeps the same resume point as ordinary reading.
let pagedSaveTimer=null;
function savePagedPosition(article){
  clearTimeout(pagedSaveTimer);
  const id=uiState.activeBookId;
  pagedSaveTimer=setTimeout(()=>{
    const book=uiState.novelBooks.find(b=>b.id===id),index=article.isConnected?paperVisibleAnchor(article)?.index:null;
    if(!book||index==null||uiState.backupBusy)return;
    const ch=book.currentChapter||0;
    if(novelResume(id,ch)!==index)saveStudio('resume:'+id+':'+ch,{kind:'resume',paragraph:index});
    const progress=readingProgress(book,ch,index,studioLog());
    if($('novelLocalProgress'))$('novelLocalProgress').textContent='本章 '+progress.local+'%';
    if($('novelGlobalProgress'))$('novelGlobalProgress').textContent='全書 '+progress.position+'%';
  },300);
}
function paperPageTurn(reader,direction){
  const article=reader.querySelector('#novelReaderText.paper-paginated');
  if(!article)return false;
  const width=article.clientWidth;
  if(width){
    const max=Math.max(0,article.scrollWidth-width);
    if(direction>0&&article.scrollLeft>=max-2){paperChapter(reader,'novelNextCh','start');return true;}
    if(direction<0&&article.scrollLeft<=2){paperChapter(reader,'novelPrevCh','end');return true;}
    article.scrollLeft=Math.max(0,Math.min(max,article.scrollLeft+direction*width));
    article.classList.remove('er-turned');void article.offsetWidth;article.classList.add('er-turned');
  }
  return true;
}
function mountPaperPagination(reader){
  const article=reader.querySelector('#novelReaderText');
  if(!article)return;
  const key='ecu_paper7_preferences_v2';
  const book=uiState.novelBooks.find(b=>b.id===uiState.activeBookId);
  const positionKey='ecu_paper7_position:'+encodeURIComponent(String(book?.id||''))+':'+(book?.currentChapter||0);
  const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback;}catch{return fallback;}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const prefs={layout:'compact',font:'serif',margin:'normal',leisure:false,...read(key,{}),paged:true};
  const row=document.createElement('div');row.className='paper-options';
  const status=reader.querySelector('.er-count');
  const edge=uiState.readerEdge,resume=book?novelResume(book.id,book.currentChapter||0):undefined;uiState.readerEdge=null;
  let anchor=read(positionKey,null),restoring=false,lastWidth=0,lastHeight=0;
  // Where to open: a place that was asked for, then the exact page if this chapter is only being redrawn, then the shared resume point.
  if(typeof edge==='number')anchor={index:edge};
  else if(edge)anchor={fraction:edge==='end'?1:0};
  else if(uiState.readerAt!==positionKey&&resume!==undefined&&anchor?.index!==resume)anchor={index:resume};
  const update=()=>{
    const w=article.clientWidth;if(!w)return;
    status.textContent='第 '+(Math.round(article.scrollLeft/w)+1)+' / '+Math.max(1,Math.ceil((article.scrollWidth-1)/w))+' 頁';syncSeek();
    if(!restoring){anchor={...paperVisibleAnchor(article),fraction:article.scrollLeft/Math.max(1,article.scrollWidth-w)};write(positionKey,anchor);uiState.readerAt=positionKey;}
  };
  const restore=()=>{
    restoring=true;
    requestAnimationFrame(()=>{
      if(!article.isConnected)return;
      const w=article.clientWidth;
      // Side by side, an odd last page is given a blank partner, so that every turn is one whole spread.
      article.querySelector('.er-blank')?.remove();
      if(w&&prefs.layout==='spread'&&Math.round(article.scrollWidth/w*2)%2){const blank=document.createElement('div');blank.className='er-blank';article.append(blank);}
      if(w&&anchor){
        paperRestoreAnchor(article,anchor);
      }
      lastWidth=w;lastHeight=article.clientHeight;requestAnimationFrame(()=>{restoring=false;update();savePagedPosition(article);});
    });
  };
  const apply=()=>{
    article.classList.add('paper-paginated');
    reader.dataset.paperLayout=['compact','wide','spread'].includes(prefs.layout)?prefs.layout:'compact';
    reader.dataset.paperFont=['serif','sans','mono'].includes(prefs.font)?prefs.font:'serif';
    reader.dataset.paperMargin=['narrow','normal','wide'].includes(prefs.margin)?prefs.margin:'normal';
    reader.classList.toggle('paper-leisure',!!prefs.leisure);
    if(prefs.leisure)article.dataset.tap='false';else article.dataset.tap=String(book?.tapLookup!==false);
    restore();
    write(key,prefs);
  };
  function select(label,field,options){
    const wrap=document.createElement('label');wrap.textContent=label+' ';
    const el=document.createElement('select');el.className='field';el.setAttribute('aria-label',label);
    for(const [value,title] of options){const o=document.createElement('option');o.value=value;o.textContent=title;el.append(o);}
    el.value=prefs[field];el.addEventListener('change',()=>{update();prefs[field]=el.value;apply();});wrap.append(el);row.append(wrap);
  }
  select('機身','layout',[['compact','七吋'],['wide','十吋'],['spread','雙頁（橫放）']]);
  select('字體','font',[['serif','襯線'],['sans','無襯線'],['mono','等寬']]);
  select('頁邊','margin',[['narrow','窄'],['normal','標準'],['wide','寬']]);
  const leisure=document.createElement('button');leisure.type='button';leisure.className='btn sm';
  const leisureLabel=()=>{leisure.textContent=prefs.leisure?'恢復學習工具':'純閱讀';leisure.setAttribute('aria-pressed',String(!!prefs.leisure));};
  leisure.addEventListener('click',()=>{prefs.leisure=!prefs.leisure;leisureLabel();apply();});leisureLabel();row.append(leisure);
  const seek=document.createElement('input');seek.type='range';seek.min='0';seek.max='1000';seek.value='0';seek.setAttribute('aria-label','本章閱讀位置');seek.className='paper-seek';
  const syncSeek=()=>{seek.value=String(Math.round(1000*article.scrollLeft/Math.max(1,article.scrollWidth-article.clientWidth)));};
  seek.addEventListener('input',()=>{const w=article.clientWidth;if(!w)return;article.scrollLeft=Math.min(article.scrollWidth-w,Math.round(Number(seek.value)/1000*(article.scrollWidth-w)/w)*w);});
  const full=document.createElement('button');full.type='button';full.className='btn sm';full.textContent='沉浸全畫面';
  full.addEventListener('click',async()=>{
    const on=reader.classList.toggle('paper-full-view');
    full.textContent=on?'退出全畫面':'沉浸全畫面';full.setAttribute('aria-pressed',String(on));
    if(on&&reader.requestFullscreen){try{await reader.requestFullscreen();}catch{/* iOS or denied: expanded in-page fallback */}}
    else if(!on&&document.fullscreenElement===reader){try{await document.exitFullscreen();}catch{}}
  });
  reader.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){reader.classList.remove('paper-full-view');full.textContent='沉浸全畫面';full.setAttribute('aria-pressed','false');}});
  row.append(full);reader.querySelector('[data-er-body="settings"]')?.prepend(row);reader.querySelector('.er-seek')?.append(seek);
  // Whatever moved the text (find in page, a screen reader), it comes to rest on a whole page.
  let settle=null;
  article.addEventListener('scroll',()=>{
    clearTimeout(settle);settle=setTimeout(()=>{const w=article.clientWidth,page=Math.round(article.scrollLeft/w)*w;if(w&&Math.abs(article.scrollLeft-page)>1)article.scrollLeft=page;},120);
    update();if(!restoring)savePagedPosition(article);
  },{passive:true});
  // A mouse wheel turns one page at a time.
  let wheelAt=0;
  reader.querySelector('.reader-page').addEventListener('wheel',event=>{
    const by=Math.abs(event.deltaY)>Math.abs(event.deltaX)?event.deltaY:event.deltaX,now=Date.now();
    if(event.ctrlKey||Math.abs(by)<8)return;
    if(now-wheelAt>250)stepFocusedReader(by>0?1:-1);
    wheelAt=now;
  },{passive:true});
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(()=>{if(!article.isConnected){observer.disconnect();return;}if((article.clientWidth!==lastWidth||article.clientHeight!==lastHeight)&&!restoring)restore();});
    observer.observe(article);
  }
  apply();
}


/* Preserve a visible text token within long paragraphs rather than only the paragraph start. */
function paperVisibleAnchor(article){
  const box=article.getBoundingClientRect();
  for(const para of article.querySelectorAll('.reader-paragraph')){
    const visible=Array.from(para.getClientRects()).some(r=>r.right>box.left+1&&r.left<box.right-1&&r.bottom>box.top&&r.top<box.bottom);
    if(!visible)continue;
    const tokens=para.querySelectorAll('.reader-token');
    for(let i=0;i<tokens.length;i++){
      if(Array.from(tokens[i].getClientRects()).some(r=>r.right>box.left+1&&r.left<box.right-1&&r.bottom>box.top&&r.top<box.bottom))return {index:Number(para.dataset.readerIndex),token:i};
    }
    return {index:Number(para.dataset.readerIndex)};
  }
  return null;
}
function paperRestoreAnchor(article,anchor){
  const w=article.clientWidth;if(!w)return;
  const para=anchor.index==null?null:article.querySelector('[data-reader-index="'+Number(anchor.index)+'"]');
  const token=anchor.token==null?null:para?.querySelectorAll('.reader-token')[Number(anchor.token)];
  const rect=(token||para)?.getClientRects()[0];
  const offset=rect?rect.left-article.getBoundingClientRect().left+article.scrollLeft:Math.max(0,article.scrollWidth-w)*(Number(anchor.fraction)||0);
  article.scrollLeft=Math.max(0,Math.min(article.scrollWidth-w,Math.floor((offset+1)/w)*w));
}
