# English Cinematic Universe 英文學習中心

**V9.0 RC5.6.5-G3b · Multiple Playlists（開發中）**

把英文學習融入原創劇集、小說、懸疑案件、學術研究及英語島生活。以原文理解、情境練習、主動回想、間隔複習和自主探索為核心；日常生活與學習可各自使用，不強迫打卡。


## 離線使用與安裝成 App

選單的「離線下載」可以選要留在裝置上的內容，下載後沒有網路也能開主站和小島。

- **安裝**：iPhone 用 Safari 按「分享」再選「加入主畫面」；Chrome、Edge 用瀏覽器的「安裝」。iPhone 的 App 和 Safari 各存各的資料，進度、書和音樂要用面板裡的「搬家檔」帶過去。
- **資源包**：清單在 `offline/*.json`，由 `scripts/build-offline-packs.mjs` 產生，`offline-packs.yml` 會在 main 有變動時自動更新。新檔案會自動歸包，規則在該腳本的 `packOf`。每個檔案下載後都核對雜湊，更新只抓有變動的檔案。
- **不會卡在舊版**：有網路時，頁面和程式一律先向網站要最新版，連不上才用下載的包。沒下載過任何包、也沒安裝的訪客不會啟用 Service Worker。
- **一定要有網路**：YouTube、Apple Music、真實電臺、Podcast、最新新聞、電影院影片、Google 登入與雲端同步。
- **測試**：`node scripts/offline-smoke.mjs`（會真的切斷網路、改檔案再更新）。
- **播放順序**：🔀 隨機（整份播過一輪才會重複）、🔁 播完從頭循環、🔂 單曲重播，主站、模擬手機和小島共用同一個設定，測試是 `scripts/music-modes-smoke.mjs`。
- **鎖定畫面播放器**：`js/now-playing.js` 把歌名、封面和上一首／下一首交給手機，測試是 `scripts/now-playing-smoke.mjs`。iPhone 主畫面有好幾個網頁 App 時，點播放器可能開到別的 App，這是 iOS 的問題，網站改不了。

## 正式網站

**[進入 English Cinematic Universe 英文學習中心](https://zyiczy.github.io/eng-for-myself-learning/)**

原始網址：https://zyiczy.github.io/eng-for-myself-learning/

## 主要功能

| 模組 | 內容 |
| --- | --- |
| 每日學習與考試中心 | 每日詞卡、弱點與錯題、TOEIC 計時練習、IELTS、TOEFL、教材綜合測驗；個人目標 TOEIC 870／IELTS 6.5；近七日專項題實際作答、首次／最近正確率與弱點統計。 |
| Cinema & Press Lab | 原創劇集、外刊精讀、字詞查詢、搭配、文法、同義改寫、逐句閱讀與自編測驗；有來源的外刊附原文連結。 |
| 星際圖書館 | 樓層、閱讀長廊、私人書庫、六種座位場景、日夜天氣、勿擾模式、多人陪讀與共同討論。 |
| ECU 自編教材 | ECU University Press：十五本原創全英文教材（心理學、資訊管理、研究方法、鑑識科學、犯罪心理、密碼學、計算機網路、作業系統、資料結構、會計與舞弊偵查、行銷與行為經濟、計算機概論、資料庫、演算法、統計學），含圖解、案例、程式碼、詞彙、練習與參考文獻。 |
| 推理懸疑小說 | 圖書館 2F、我的書架與偵探事務所：原創推理 *The Seventh Cup*，加上十本公版經典全文（福爾摩斯、愛倫坡、布朗神父、《月光石》等），站內閱讀、點字查詞。經典取自 [Standard Ebooks](https://standardebooks.org/)（編輯部分為 CC0），逐本標示來源；封面為公版畫作，原創封面以 Figma AI 繪製。 |
| 小說與 Threads Library | 共用私人書架，支援 EPUB／PDF／TXT 等文件匯入（可擷取文字的文件）、閱讀進度、字典、筆記、收藏與原文閱讀。 |
| Research Lab | 論文閱讀、引用整理、參考資料、研究筆記、Paper Dungeon 與知識圖譜；另有獨立學術英文工作室（18 題客觀題、五種角色答辯情境），不需匯入論文。 |
| The Unknown Project | 六種挑戰模式：Unknown、Debate、Interview、Journalist、Teacher、Professor；英文資料研究、整理、報告、追問與反思，支援本機錄影。RC5.2 題庫達 500 個不同文字的研究問題（54 個領域）；預設跨領域隨機抽題，也可指定領域。 |
| Vocabulary & Grammar | 統一詞庫、文法、固定搭配、詞形與間隔複習，錯題和測驗進度保留。 |
| 偵探事務所 | 3 件沒有固定路線的大案（每件估計約 40 分鐘）：自己選地點搜查、拿證物拆穿謊話、解推理板、最後交報告；另外有 5 件有場景插畫的新案件（含 3 分鐘新手案）和 12 件短案，一關只做一件事：找線索、問證人、聽留言、排時間、抓謊話、解密碼、指認、寫報告。每關有提示和中文開關，破案得星星、單字可加入複習。另有劇集案件與四集長篇《午夜遺產之謎》，附「下一步」提示。場景與人物圖由 Figma AI 生成，故事為虛構。 |
| English Island | 地圖、朋友住宅、角色作息、主動邀約、行事曆、居家活動、生日聚會、節慶及共同回憶。 |
| Windsor House | 六個房間、家具購買與自由佈置、移動／縮放／翻轉／收納、各房間最近十次佈置復原、衣櫃與穿搭紀錄。 |
| 島內手機 | 模擬 Instagram、Threads、X、訊息、群組、相簿、通知與其他日常 App；私人回憶可分類並手動分享。 |
| RPG & Acting | 冒險者公會、情境任務、戰鬥與裝備、短篇劇場、角色台詞與口說練習。 |
| 知識宇宙與學習分析 | 知識卡片、跨場景知識交流、學習回顧與可核實的學習紀錄。 |

教材與題庫總量會隨版本更新，以網站的實際資料及教材總覽為準；不沿用早期 README 的固定統計。

## 使用方式

1. 開啟網站，不登入即可使用本機學習功能。
2. 從英語島、每日學習、圖書館或考試中心進入需要的功能。
3. 原文閱讀、單字複習、考試練習與日常生活可自由切換。
4. 定期前往「資料與備份」匯出個人紀錄；重要私人文件與錄音／錄影請另行備份。

## 資料、隱私與音訊

- 採純前端靜態架構，部署於 GitHub Pages；核心功能不需要外部 AI API 或金鑰。
- 一般學習紀錄及島嶼存檔保存在瀏覽器本機；私人文件、音訊與錄影等使用本機儲存機制。公開儲存庫不應放入私人學習資料或管理員私鑰。
- 原有 JSON 教材匯入、驗證、差異預覽、合併及個人備份功能保留；另有私人素材備份工具。
- 帳號備份（Firebase 免費方案）：登入後自動備份進度、筆記、收藏、匯入教材，以及書、歌曲、播放清單、小島照片和錄音，換裝置登入同一個帳號就會回來。兩台都有新進度時自動合併，換掉前的舊版留在裝置上，可下載或換回。檔案每個帳號上限 600 MB，放不下的可放進自己的 Google 雲端硬碟（要先啟用 Drive API；尚未用真帳號測過）。檔案只進使用者自己的帳號。細節見 `firebase/ECU-sync.md`。
- 島內社群是模擬功能，不會發文到真實 Instagram／Threads／X。共同學習回憶僅使用活動資訊，私人回答與研究筆記不自動分享到社群。
- 語音提供既有音訊資源、口音與相關播放工具；實際真人錄音覆蓋與可用性依音訊資源而定，不宣稱所有內容都已完成真人錄製。
- 原有核准 Figma 美術保留；情境回憶插畫不是活動實拍。營服和晚間禮服已有專屬肖像，其餘服裝美術待補齊。

## 版本與驗收

目前每個功能的狀態、測試和部署版本，請看 **[功能現況表](./docs/FEATURE-STATUS.md)**。

最近核對的正式版本：main `f8c6bad`（PR 42，2026-12-24）。推送後觸發的七個工作流程全部成功：Pages 部署、學習／世界整合、三瀏覽器版面、小島、手機 App、素材、語音。其他工作流程（產生字典、配音、縮圖等）這次沒有觸發，不算在內。iPhone／iPad 實機尚未驗收。

### 早期紀錄：RC5.2（2026-12-17）

- 三種瀏覽器引擎 Chromium、Firefox、WebKit，各完成 583 項 responsive smoke checks，合計 1,749 項，零失敗。
- 涵蓋 320×568、390×844、412×915、768×1024、1024×768、844×390、1440×900 七種尺寸。
- 學習／世界整合、美術素材完整性、既有語音測試均通過。
- 住宅畫面已將文字和快捷操作移出家具操作區，保留原始場景比例。

[RC5.2 相容性測試](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/50045449480) · [所有 GitHub Actions](https://github.com/ZYiCZY/eng-for-myself-learning/actions)

RC5.2 已通過：The Unknown 500 題庫及分類抽題。

RC5.3 更新：18 題自編學術英文客觀題、六種技能分類及五位角色的固定答辯任務；提供答後解析、本機草稿、追問與自評，不提供自動 AI 評分，不涉及真實團體專題。RC5.3 的學習／世界整合、素材及既有語音測試通過；Chromium、Firefox 通過，WebKit 於 320px 發現原生角色選單橫向溢出。

RC5.3.1 修正：縮短原生選項文字、保留完整角色及技能描述於選單下方，新增五角色切換與窄螢幕驗收。RC5.3.1 原溢出檢查未再報錯，但新增角色選單定位測試未通過；其他三組工作流程通過。

RC5.4 更新：角色選單補上明確無障礙名稱，保留五角色切換驗收；每日學習新增近七日 TOEIC Part 5／6／7、IELTS Reading／Listening 作答追蹤，分開計算首次／最近答案、提示次數與弱點。不估算正式考試分數。最新版以 Actions 結果為準。

RC5.4-A 更新：聽力實驗室與 TOEIC／IELTS／TOEFL 大廳新增本機仿真人聽力包匯入，支援 ECU listening-pack ZIP（或解壓後 JSON + MP3）、SHA-256 驗證、正式模擬與精聽、提交後逐字稿及實際作答紀錄。素材並未直接上傳公開儲存庫，需在裝置上匯入一次；不更動既有語音目錄。英語島主地圖新增高載入優先級及非同步解碼，原始 Figma 素材維持不變。完整瀏覽器測試與部署待確認。

RC5.4-B：本機聽力包支援英式、美式、澳洲及美澳混合口音；TOEFL 仿模擬先聽後顯示題目，改善電話格式判定與聽力紀錄分類。18 支／66 題合併包由使用者本機匯入，原音檔未提交公開儲存庫；完整回歸與部署仍待確認。

RC5.4-B 效能：新增原圖保留的 WebP 場景衍生檔產生工作流程；生成完成前仍使用原圖，主地圖、住宅及社群照片路徑支援衍生檔，相簿選圖延遲載入。實際生成結果、網路效能及完整回歸測試、部署仍待確認。

RC5.4.1：Part 5 新增 36 道原創變形題（9 個文法觀念），原 24 題及 ID 不變。依真實錯題安排觀念層級 1／3／7 日重測，必須在到期時答對不同題且無提示才推進；原題重測與觀念重測分開。逐題耗時及平均耗時僅作練習參考。既有 30 題限時題庫同時擴充，無正式分數換算。WebP 工作流程已生成 17 張衍生檔，合計 17,074,674 → 2,194,874 bytes（減少約 87.1%），保留原圖；未測量實際網站速度。

手機 Threads Library 入口修正：桌面第一排獨立書本圖示、完整可讀名稱；一般 Threads 社群內增加串文閱讀快捷入口，閱讀頁可返回手機桌面或 Threads 社群。原有圖書館及閱讀資料保留；新增跨瀏覽器路由回歸測試，待驗收。

### 免費多模型聲線選角試驗
- [Voice Casting Studio 2.0](https://zyiczy.github.io/eng-for-myself-learning/voice-casting.html)：Chloe 四組候選，OmniVoice / Qwen3-TTS；採公開 repo 標準 CPU GitHub Actions，不呼叫付費 API。只有驗證成功的 MP3 才發布，既有聲線完全不變。生成、部署及聽感尚待驗證。

第二輪 Chloe 選角：保留 A/C 音色與 D 語氣的使用者偏好；新增 E/F 提示詞重新設計、G 同方向候選、B2 重新試音。原 B 單獨檢查解碼與 RMS／峰值，新候選做音量正規化及訊號門檻驗證；原 A–D 不覆蓋。候選未通過聽感確認前不替換正式聲線。

第三輪 Chloe：A 原音微升 0.5／1／1.5 半音（Rubber Band 共振峰保留、原語速），B/B2 不再列為可試聽候選；保留所有原音。生成及聽感待確認，不替換正式配音。

第四輪 Chloe：A2/A3 已獲使用者初步認可，進入情境決選。以原 A 合成音檔及原逐字稿作為 OmniVoice 聲線參考；四個新台詞每段只生成一次，再以 +1/+1.5 半音衍生兩個版本。新增獨立決選區與本機投票，未正式替換聲線，音檔生成及跨情境一致性待驗證。

RC5.4.1-B 第一批：Part 7 專項題庫由 12 題／4 組增加至 18 題／6 組，新增兩組原創雙篇閱讀及 6 題答後原文證據、同義改寫、逐選項解析；Part 7 新作答紀錄增加逐題耗時及本輪平均耗時。保留舊題 ID、原有逐題重測及本機紀錄；閱讀觀念變形排程與舊題完整證據解析尚待深化。未更動角色聲線、音樂或美術。完整測試及部署待確認。

RC5.4.1-B 第二批：18 題全部補齊原文證據、同義改寫及選項解析；新增四類閱讀技巧層級 1／3／7 天重測，到期、無提示且不同文章組答對才推進。保留原題重測；題庫若缺足夠文章，技巧重測維持未完成。新增資料完整性與排程自動化斷言，完整 CI 與正式部署待驗收。

RC5.4.1-B 第三批：Part 7 專項題庫擴至 27 題、9 組文章；新增博物館團體參觀、書店會員續約、社區課程三組雙篇閱讀。每類閱讀技巧至少四組獨立文章，足以安排首次錯題及三階段跨文章重測。更新題庫數量與技巧覆蓋率測試。上一批 integration 工作流程已確認成功；本批 CI 與部署待確認。

RC5.4.1-B 第四批：Part 7 擴至 31 題／10 組（3 組三篇閱讀）；新增年度員工訓練情境及四題跨文件判斷。閱讀大廳與結算頁新增四類技巧的實際正確率、平均答題耗時及有效計時筆數；每輪 6–8 題，按題數設定建議時間。耗時含閱讀與作答，非純閱讀速度。上一批整合測試已成功，本批新增斷言及完整部署、裝置驗收待確認。

RC5.4.2 第一批：IELTS Reading T/F/NG 原創專項題庫由 5 題增至 11 題；新六題提供答後證據、同義改寫及三類判斷規則，新增逐題耗時。TOEIC 上一批 integration 工作流程成功；IELTS 新版待完整驗收。

RC5.4.2 第二批：原有 5 題 IELTS Reading 補齊答後證據、同義改寫及 T/F/NG 判斷規則，11 題完整覆蓋；修正 ir-11 解析措辭。使用者新提供的 listening-pack-all-18-with-player.zip 已檢查壓縮完整性，含 18 支 MP3、66 題與獨立 HTML 播放器；未與舊音檔逐一比對雜湊，不重複加入題庫，獨立播放器未部署。維持考試中心為主要作答紀錄入口。

RC5.4.2 第三批：IELTS 筆記填空專項由 4 題增至 10 題；全數提供答後聽力證據與同義替換，新增數字／時間、拼字／單字、字數限制等答案複習分類及逐題耗時。分類僅依答案形式，非對實際錯因的確定診斷。新教材沿用既有音訊播放及備援機制，沒有新增真人錄音；18 支音檔包獨立保留。新增 IELTS Reading／Listening 自動化斷言，待 CI 與部署驗證。

RC5.4.2 第四批：IELTS Academic Writing 工作室由 2 題增至 6 題（Task 1／2 各 3 題），新增交通、圖書館、遠距工作與數位資源情境。提供 20／40 分鐘手動計時、即時字數門檻提示、段落架構及四項評分面向自我檢查；草稿及勾選保存在既有本機紀錄，計時含離頁時間，不強制交卷。參考表達仍為片段示範，未提供正式 Band 評分。新增題庫、計時與存檔回歸斷言，完整 CI、瀏覽器與部署待確認。上一批 IELTS Listening 整合測試已成功。

RC5.4.2 第五批：IELTS Speaking 工作室由 3 組增至 9 組（Part 1／2／3 各 3 組），新增音樂、日常作息、故事、自學技能、圖書館、娛樂教育主題，附自然英式表達片段及延伸追問。Part 2 提供 60 秒準備與 120 秒回答建議計時，手動切換階段；Part 1／3 為單題練習建議時間，非正式考試限時。口說自評、筆記及計時保存在既有本機紀錄；錄音沿用原有錄音室，計時不自動啟動錄音，不提供自動 Band 評分。上一批 Writing 整合測試通過，本批新增口說題庫、階段切換及存檔回歸斷言，待 CI 與部署確認。

RC5.4.3 第一批：新增兩個獨立情境訓練室，6 個財經／合規詞（discrepancy、confidential、liable、verify、beneficiary、transparency）及 6 個高頻文法弱點，每觀念 4 道原創變形題，共 48 題。提供英英／繁中、音標、詞族詞綴、搭配、多義辨析、例句及答後解析；新錯題依 1／3／7 日使用不同題目重測，提前或同題答對不推進。到期優先、新觀念及自由練習可分開使用。沿用既有練習紀錄，不覆蓋原詞庫、詞卡熟練度、主線或既有錯題；舊錯題仍由原模組處理。新增題庫、排程和手機版入口／作答／重載驗收；上一批 Speaking 整合測試全部成功（[Actions](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/50225694803)）。第一批整合、素材、語音 CI 通過；三瀏覽器版面回歸發現社群照片 WebP 路徑變更後的備援測試及處理缺口。

RC5.4.3-B：新增 address、issue、conduct、assess 四個多義／詞族／同義改寫單元及 16 道原創變形題；研究室合計 16 個觀念、64 題。保留既有題目 ID、錯題與 1／3／7 日排程。修正照片載入失敗時由現有 WebP 回到同名原始 PNG，再使用既有 SVG 備援；同步修正回歸測試，未新增或修改任何圖片、音樂或語音素材。上一輪 Chromium／WebKit 手機整合、語音、素材通過，但邏輯驗收仍固定預期每類 6 個觀念，與新增詞彙數不符。

RC5.4.3-C：修正固定題數驗收及入口統計；劇集、外刊、閱讀工作室與私人小說可從既有來源詞條進入對應的原創變形題，作答共用研究室錯題及 1／3／7 日重測，並可返回原閱讀來源。小說僅比對本書已收藏單字，不掃描未讀內容；無相符單元時保留詞卡。新增來源範圍、重測共用及手機返回路徑測試。本批 CI 與正式部署待確認。

## 今天的單字與公會亂鬥（2026-12-29）

原本的混合詞卡是翻開答案再自己評分。現在要先作答，再看答案。

- **間隔**（`js/store.js`）：答對後隔 1、3、7、16、30、60、120 天再考，答錯從頭來。只有到期那天答對才會往下一格；提早練不改日期，用了提示也不加長。
- **新字**：每天預設 10 個，可在「複習」頁改成 1 到 50。原本沒改過（40 個）的會換成 10 個，自己選過的數字保留。到期超過 40 個時先不加新字，練完可以選「還是想學新字」。
- **舊紀錄**：原本的熟練度換算成對應的格子，到期日不動，沒有清掉任何紀錄。
- **題目**（`js/word-plan.js`、`js/word-practice.js`）：看英文選意思、聽音選意思、例句選字、例句填字、看中文寫英文。新字先看一次，再選，最後自己寫；答錯的字隔三題回來。
- **例句**：先找自己書架上讀過的段落，再找閱讀時收下的句子、小島朋友說過的話（`js/word-scenes.js`），最後才用教材例句。書的內容只在瀏覽器裡找，不會存下來或傳出去。
- **公會亂鬥**（`js/rumble-rules.js`、`js/rumble.js`）：冒險者公會裡三分鐘一場，四種玩法、八個角色、三種強度，規則改編自使用者自己的「夜市亂鬥」。先出今天到期的字，結果記進同一份複習日期。看解析時不扣時間，離開頁面會暫停。
- **檢查**：`word-review-test`、`rumble-test`（`SHOW=1` 會列出各玩法的勝率）、`words-smoke`。

## 情境任務 · 重做（2026-12-28）

- 六個任務，共 20 種結局：送錯的咖啡、趕飛機、改兩次的會議、看房殺價、消失的紀錄、四種寫法。原本四個任務擴寫，後兩個（趕飛機、看房）是新的。
- **玩法**：你選的每句話對方都會回應，並改變計量（店員心情、剩餘分鐘、月租…）。還有聽力、對照文件、排程、搜查場景、只能問三題的訪談、拿線索反駁、排時間線。玩完會列出可以說得更好的句子。
- **檔案**：劇本 `js/mission-stories-uk.js`、`js/mission-stories-more.js`（寫法在 `js/mission-kit.js`），規則 `js/mission-run.js`，畫面 `js/mission-play.js`、`missions.css`，人物聲音 `js/missions.js`。
- **紀錄**：仍存在 `ecu_story_missions_v1`，舊版的完成紀錄和寫過的英文都保留。中途離開會自動存檔。第一次完成得 60 XP 和 40 金幣，每個新結局再得 20 XP 和 15 金幣。英文寫作只檢查有沒有用到指定的字，不評文法。
- **配音**：免費的 Edge AI 語音，每個人物一種聲音，標示為 AI。沒有動到站內角色的聲線。改台詞後跑 `scripts/generate-mission-voices.py`。
- 圖是 Figma 做的（`assets/missions/`）。
- 測試：`mission-test.mjs`（會模擬上萬次遊玩，確認每種結局都走得到；`SHOW=1` 列出各程度的結局比例）、`mission-smoke.mjs`。

## 冒險者公會的世界地圖 · 消失的九顆星（2026-12-28）

- **地圖**（`js/world-atlas.js`）：直式手繪地圖，九個地點照故事順序連成一條路，走完一章才開下一章。怪物、Boss 和六個小差事不受故事進度限制。
- **故事**（劇本 `js/map-story.js`、畫面 `js/map-chapter.js`、進度 `js/star-progress.js`）：九章，每章在場景圖上查三個地方，共 54 題。每章找到一顆刻著字的星，八個字拼成一句話。第一次完成一章得 60 XP 和 40 金幣，進度存在 `star-map:<地點>`。
- **配音**：角色台詞用各自已確認的 Kokoro 聲線（`scripts/generate-map-voices.py`，免費、在本機生成，標示為 AI 語音）。已改用 Gemini 錄音的角色（Ron、Draco、Luke 等）沒有新錄音，所以故事裡不派他們出場，舊差事裡他們的台詞也只有文字。Chloe 的台詞留給使用者自己念。
- 加章節或改台詞後：跑 `generate-map-voices.py` 補音檔，再跑 `star-map-test.mjs`、`star-map-smoke.mjs`。
- 圖是 Figma 做的（`assets/guild/map-*.webp`）。舊地圖 `assets/maps/world-atlas.webp` 保留，但畫面不再使用。

## 夜間調查局與冒險者公會 · 重做（2026-12-27）

- **夜間調查局**（`js/night-bureau.js`、劇本 `js/night-cases.js`）：五個案子每件八關：序幕、提燈搜查、兩回合質問、夜間謎題、證據法庭、教授口試、尾聲。每夜的謎題都不同：調時鐘、拼紙條、照規則熬藥、轉密碼輪、把人放回正確地點。五件都破會打開第六夜。答錯加提示的次數決定 S／A／B／C，破案後有挑戰模式。舊的案件紀錄保留，結案時會一併標示完成。
- **公會大廳**（`js/guild-hall.js`）：可以點的大廳場景、等級稱號，每天三張委託（`js/guild-deeds.js`，次數來自真的作答）。
- **無盡階梯**（`js/dungeon.js`、`js/dungeon-data.js`）：三章、路線隨機的地城。六種招式就是六種英文題，有寶物、奇遇、商人、營火和魔王，中途自動存檔。題目在 `js/challenge-bank.js`，加題後跑 `scripts/guild-test.mjs`，它也會模擬上千趟檢查難度。
- **地點任務**（`js/place-quests.js`）：六個地點各一段小劇情；原本的快問快答還在。
- Boss 遠征和自由打怪的規則、紀錄沒變，多了會動的戰鬥畫面（`js/battle-scene.js`）。
- 場景圖是 Figma 做的，在 `assets/night/`、`assets/guild/`。旁白是免費的 Edge AI 語音（`scripts/generate-guild-voices.py`），不是角色聲線。
- 測試：`night-bureau-test.mjs`、`guild-test.mjs`、`night-bureau-smoke.mjs`、`guild-smoke.mjs`。

## 世界生活整合路線（後續規劃）

- RC5.4.2：IELTS Reading、Listening、Writing、Speaking 深化；固定規則與自評不冒充正式 Band 評分。
- RC5.4.3：單字與文法學院；RC5.5：Mystery 2.0；RC5.6：私人閱讀、匯入 EPUB／PDF／TXT 與 Threads Library。
- RC5.6.5 Media：統一合法音樂播放器、收藏與佇列；免費 Apple Music 官方嵌入、YouTube 可見官方播放器、允許第三方播放的全球網路電臺、本機私人音檔。保留外部連結備援，依地區及服務條款限制；不付費加入 Apple Developer Program，不下載受保護音樂、不隱藏 YouTube 播放器。
- 唱片行：以虛擬貨幣購買合法／原創曲目及虛擬專輯，住宅唱片架、黑膠唱盤與旋轉動畫；不可將虛擬購買視為商業歌曲授權。
- RC5.7：Firebase 免費額度、帳號與跨裝置同步；保留本機模式與手動匯出。
- RC5.8：首輪跨裝置與資料安全驗收。
- RC6.0 Island Life：住宅作息、飲食、烹飪、外食、休息、娛樂、日夜與行事曆；不登入不扣生存值、不強制生活任務。
- RC6.1 Island Economy：食材、超市、餐廳、唱片行、虛擬金幣、打工及購物；與職場／購物英文整合。
- RC6.2 Island Society：朋友拜訪、主動邀請、聊天、聚餐、節日、生日、共同回憶；角色聲線選角另列，保留已核准音色，Chloe A3 暫選，未替換正式聲線。
- RC6.3 World Integration：學校連考試及文法學院、圖書館連私人書架、報社連 Press Lab（真實新聞附來源，島內虛構新聞明確標示）、偵探事務所連 Mystery、研究中心連 Research Lab、住宅及電影院連影音。原有網站直接入口全部保留；生活與學習可獨立使用。
- 美術沿用現有 Figma 設計及原圖，採 WebP 衍生檔及按需載入；每批驗證手機、平板、桌面及私人存檔相容性。
- V9.0 正式版以實際功能、測試及部署結果為準，不把規劃項目當作已完成。

## 後續路線

- RC5：持續全站相容性、可操作性、資料安全及效能驗收。
- The Unknown 500 題庫數量目標已達成；持續深化研究任務、學術英文、考試、懸疑與閱讀體驗。
- 完成 Firebase 真實專案驗證及跨裝置同步策略；保留本機模式與手動備份。
- 延續 Figma 場景及角色美術，補足服裝、人物與相容性問題。
- V9.0 正式版以功能、存檔安全、瀏覽器及部署驗收為準。

## 開發與教材格式

核心使用 HTML、CSS、JavaScript ES Modules，無須建置即可由靜態伺服器提供。使用 GitHub Actions 與 Playwright 進行回歸檢查。

```bash
python -m http.server 8765
```

教材 JSON 規格與擴充範例請參考 [Schema v2.0](./docs/SCHEMA_v2.md)。



### RC5.5-A · Mystery 2.0 — Evidence Connections
修正 RC5.4.3-C 詞彙模組多餘引號造成的全站載入錯誤。午夜遺產之謎新增自由證據關聯：從已開啟的紀錄選擇兩份、標記支持／矛盾／補充背景／尚待查證、查看原文並保存英文理由；可更新或移除關聯，重新載入保留，並納入私人調查筆記匯出。舊案件存檔及結案規則保持相容，關聯本身不等於真相或解鎖未讀證據。新增單元與手機端測試；本輪 CI、部署仍待確認。未修改任何圖片、聲音或音樂素材。

### RC5.5-B · Timeline & Contradiction Lab
上一輪 3d85b71 的學習整合、語音、素材及跨瀏覽器回歸均通過。新增午夜遺產之謎的自由時間線（10 份明確時間紀錄、午夜跨日、上下移動、順序核對）及 4 組英語證詞辨析（語境缺漏、推測、觀察範圍、文件互證）。只使用已調查紀錄，未標時間不推測；新紀錄自動加入、原順序及辨析答案本機保存，並納入原調查報告匯出。無需付費 API，未修改任何圖片或聲音；本輪完整 CI、正式部署待確認。

### RC5.5-C · Dossiers & Evidence-led Interviews
上一輪 b4296f8 四組 GitHub Actions 均通過。午夜遺產之謎新增六名人物私人檔案、五組已知人物關係、六題選擇已讀佐證的額外追問；筆記、暫時判斷與成功訪談本機保存並納入報告匯出。額外追問不阻擋原四集進度，不提早暴露後續章節，錯誤佐證可重試。人物關係目前為可點選文字關係，並非可拖曳圖形；追問是預寫內容與固定驗證，非 AI 自由聊天。保留全部原素材及舊存檔；本輪完整 CI、部署待確認。

### RC5.6-A · Private Library
上一輪 109c44a 四組 Actions 均通過。私人原著書庫新增書名／作者／檔名搜尋、格式與閱讀狀態篩選、最愛、最近閱讀／書名／完成度排序，並支援多本 EPUB/PDF/TXT 逐本匯入；重複內容保留原進度，個別失敗不阻擋其他書籍。書庫讀取失敗顯示重試而非假裝沒有藏書。原有 IndexedDB、書籤、筆記及 JSON 備份保留；書籍仍本機解析，EPUB/PDF 首次解析需網路，掃描 PDF/DRM 不支援。新書庫狀態隨書籍本機保存，既有同名備份合併規則未修改。無新增美術或付費 API；完整 CI、部署待確認。

### RC5.6.5-A · Pocket Entertainment
手機官方 YouTube／Apple Music 嵌入、網址驗證、私人本機收藏及外部開啟。無 API key。第三方播放、iPhone 登入、音訊互斥與備份整合尚待驗證或開發。

### RC5.6.5-B · Media discovery
上一輪四組 Actions 通過。新增官方站外關鍵字搜尋入口、自訂收藏名稱及重新命名；舊網址收藏相容。搜尋不是站內 API 搜尋，播放仍需貼分享網址。未改動素材、私人資料或付費服務；新版 CI 待確認。

### RC5.6.5-C · Local music (session)
手機音樂新增本機音訊匯入、移除及共享背景播放器；不傳檔，重新整理後須重匯。官方播放器開啟時暫停背景音樂。完整持久化、第三方播放與音訊互斥待後續實測。

### RC5.6.5-D · Local persistence & radio
上一輪四組 Actions 通過。私人音訊 IndexedDB 保存及重載、刪除，儲存失敗時標示暫存；手機加入官方電臺／Podcast 探索連結及自訂 HTTPS 音訊播放器。未串接電臺目錄 API、RSS 或雲端同步，實際串流與瀏覽器儲存待驗證。

### RC5.6.5-E · Cultural District
現有電影院、市集唱片角落、Windsor House 加入共用影音入口，不更換場景美術、不虛構購買或觀看紀錄。尚非獨立唱片店或可操作黑膠；實際播放、完整互斥與備份仍待驗證。

### RC5.6.5-F1 · Media backup
上一版四組 Actions 通過。新增獨立影音收藏 JSON 匯出與合併匯入（保留本機名稱、去重、最多200筆），背景播放器啟動時關閉官方 iframe。尚未納入全裝置備份、刪除墓碑或音樂檔備份；實際裝置待驗證。

### RC5.6.5-F2 · Audio arbitration
新增 `js/audio-arbiter.js` 統一音訊協調：YouTube／Apple Music 嵌入與電臺串流播放時停止 NPC 語音與背景音樂；語音／聽力播放時降低背景音樂、暫停電臺並以官方 postMessage 暫停 YouTube；離開場景（節點移除）自動移除嵌入播放器並停止串流；嵌入載入逾時與串流失敗顯示原因與官方網站備援。背景音樂開關與獨立音量沿用既有控制。實際裝置（iPhone Safari 等）播放仍待人工驗證。
## RC5.6.5-G · Radio & Podcast（2026-12-18）

- 電臺站內搜尋（Radio Browser 免費 API）：名稱／國家／語言／類型，英國／美國／澳洲英文電臺快捷，收藏與播放狀態，串流失效／地區／CORS 備援說明。
- Podcast 站內搜尋（iTunes 免費搜尋）、RSS 匯入、訂閱／收藏、集數播放、速度調整與進度記憶。
- YouTube／Apple Music 官方播放器白話使用說明：貼分享連結、播放器內登入、訂閱完整播放與約 30 秒試聽差異，網站不需付費。
- 正式網站：https://zyiczy.github.io/eng-for-myself-learning/

### RC5.6.5-G1 · Media Reliability
- 修正官方嵌入登入說明，不保證訂閱權益在 iframe 可用。
- 電臺／Podcast 播放器跨實例互斥，離場清理音訊、監聽器與觀察器。
- Podcast 進度每五秒最多定期保存一次，暫停、結束及離頁另行保存；儲存失敗提示。
- Radio Browser 三個候選節點依序備援，每次請求六秒逾時；實際節點可用性、CI、部署及真實裝置播放待驗證。
- 尚未整合全站影音備份或私人音樂庫進階管理。

### RC5.6.5-G2 · Personal Music Library
- 私人音樂搜尋、排序、歌曲資料編輯、單一自訂播放清單及音檔容量統計。
- 重複檢查使用檔名、大小、修改時間（非內容雜湊）；保留 30 首、單首 100 MB 上限。
- 可下載原始音檔、匯出 metadata JSON；尚未提供 JSON 還原、多清單或全站影音備份。
- 實際瀏覽器播放、持久化及 CI 待驗證。

### RC5.6.5-G3a · Music Library Backup & Recovery
- 本機 SHA-256 音檔去重（同大小候選；雜湊不可用時仍有原本檔案屬性檢查）。
- 瀏覽器網站容量估算、v1 metadata JSON 還原與播放清單合併。
- 還原須先匯入原始音檔，依檔名、大小及備份中可用的修改時間唯一配對；非完整音檔備份，部分寫入可能成功。
- 多清單、全站影音備份、專屬回歸測試仍待完成。

### RC5.6.5-G3b · Multiple Playlists
- 最多 20 個本機命名清單，新增、切換、重新命名、刪除、歌曲上下移動。
- 舊單一清單自動遷移，JSON 擴充多清單還原；原始音檔不因刪除清單而移除。
- 電臺／Podcast 整合備份與專屬回歸測試仍待完成。


### 7-inch inspired novel focus reader (2026-12-22)
- Existing focus mode uses a narrow paper-like reading surface and retains dictionary, bookmarks and chapter navigation.
- Previous/next screen buttons and Left/Right or PageUp/PageDown keys move by the visible reading area with overlap. This is scroll-based navigation, not fixed pagination.
- Existing manual reading position controls remain available. No new paid services or book uploads.
- Horizontal swipe gestures are implemented in focus mode (left advances, right goes back); vertical scrolling, pinch zoom and text selection remain available. True pagination and landscape spreads remain planned; device testing pending.

- Paper 7 focus mode: blank page margins navigate by screen; blank centre or dedicated toggle hides/restores sticky toolbars. Text taps and selections retain existing behaviour. Device validation pending.

- Paper 7 experimental pagination: optional fixed-height CSS text columns, screen navigation and current chapter page counter. Continuous scroll remains default. Page-position restoration, resizing and device validation are not yet complete.

- Paper 7 preferences: local persistence for pagination, compact/wide/experimental landscape spread, serif/sans/monospace and three margin widths. Chapter-specific paragraph anchors support approximate restoration on remount and width changes. Exact intra-paragraph restoration and spread alignment remain unverified. No cloud upload.

- Paper 7: optional leisure reading disables tap lookup and hides study tools without deleting records; chapter seek slider, expanded in-page viewport (not OS fullscreen), and height-change reflow added. Browser and device validation pending.

### Astral Library · Open Knowledge & Entertainment (2026-12-22)
- Official site: https://zyiczy.github.io/eng-for-myself-learning/
- 1F public news entrance; 3F ECU Press full-text TXT shelf (networking, OS, data structures); 2F/B1 still share the private reader. FUNDAY PDFs remain private and require local import.
- Eight RSS sources, first collection 89 entries; local bookmarks, read flags, notes and source filtering. Scheduled publication needs ongoing verification.
- Official visible floating YouTube player, external listening mode, local music up to 100 tracks, multi-source song link backup, radio/podcast and record selection controls. No extra paid services. Browser playback and latest deployment pending validation.

- Paper 7 stability: token-level local anchors, paginated bookmark compatibility, leisure selection guard, chapter boundary navigation, native fullscreen where supported with in-page fallback, and experimental spread alignment. Prior CI: asset inventory, audio smoke and study/world integration passed; responsive workflow cancelled. Latest browser verification pending.

### RC5.6.6-A2/A3/B1：書籍包、開放教科書、多元外刊

- **開放教科書站內全文**：`books/open/` 收錄 10 本 OpenStax 教科書（心理、社會、人類學、哲學、世界史兩冊、天文、商業倫理、行銷、資訊管理），由 `scripts/build-open-books.py` 從 OpenStax 官方 GitHub 原始檔轉換。授權為 CC BY-NC-SA 4.0，閱讀頁固定顯示官方網址與授權。僅文字：圖、表、習題、參考文獻未收錄。
- **每日外刊**：`data/open-news.json` 為 32 個來源、9 個主題的標題與連結；`data/open-articles.json` 只收授權允許自動轉載的全文，並附出處與授權。BBC、Guardian、The Conversation、ProPublica 等不收全文。
- **Open Knowledge 頁面改版**：新聞、站內全文、教材、收藏四個分頁；主題標籤、分批顯示、行內筆記；沿用主站字型、配色與深色模式。原有已讀、收藏與筆記資料不變。
- **ECU 書籍包（.json）**：書架可一次匯入多本並自動分類，重複匯入不會產生副本、不覆蓋進度。私人書籍包只在瀏覽器本機解析，不得提交到此儲存庫。

## RC5.6.6-F3 · B1 改為匯入與備份室

- B1 只負責匯入書籍、下載備份，並連到備份中心。看書統一在 2F「我的書架」；「私人文件」與「未分類」的書改列在 2F，原有書籍、分類與進度不變。
- 驗證：自動測試涵蓋 B1 匯入、下載備份與 2F 顯示；尚未實機驗收。

## RC5.6.6-F2 · 1F 報刊閱覽室插畫

- 1F 補上樓層小圖（`assets/astral-library/floors/reading-room-1f.jpg`，600×400，AI 生成，來源為 ECU Figma 節點 117:20）；原有四格樓層圖集不變。
- 五個樓層在手機、平板與桌面都排成同一排。

### RC5.6.6-B1 · 更深入的新聞：六個授權全文來源

- 站內全文新增 Mongabay（環境，CC BY-ND 4.0）、KFF Health News（健康，CC BY-NC-ND 4.0）、The Hechinger Report（教育，CC BY-NC-ND 4.0）、Eurasianet（中亞・高加索，CC BY-ND 4.0）、African Arguments（非洲，CC BY-NC-SA 4.0）、The Public Domain Review（藝術・文學・文化史，CC BY-SA 4.0）。各家轉載條款於 2026-12-22 讀過，網址列在 `scripts/update-open-news.py`。
- 這六家的文章保留原文文字、作者與原文連結，並依各家要求在文首附上出處；圖片不收錄。ND 授權不可改寫、簡化或翻譯。Mongabay 建議轉載時改寫標題，這裡維持原標題。
- 文章中的原始連結以 ↗ 顯示在連結文字後面；點字查詞不受影響。先前加入書架的文章不會自動補上連結。
- 每篇收錄前會檢查：400 字以上、不是其他媒體的稿件；The Public Domain Review 只收頁面上標明 CC BY-SA 4.0 的文章（書摘不收）。賭博類連結一律移除，因為 African Arguments 的網頁頁尾曾出現這類連結。
- 每家最多保留 8 篇，隨每日排程更新。

## RC5.6.6-F1 · 1F 報刊閱覽室、Threads Library 引導、手機閱讀版面

- 星際圖書館加入「1F · 報刊閱覽室」樓層按鈕；一進門直接顯示今日新聞與站內全文，可依主題切換。Open Knowledge 的新聞、全文、免費教材、我的收藏改由 1F 進入，與 `open-knowledge.html` 共用 `js/knowledge-ui.js`。
- Threads Library：未選書時顯示用法與可直接試讀的授權文章；選書後先顯示正文，其他設定往後排。
- 閱讀器（手機）：標題列壓縮、面板預設收合；逐頁模式隱藏工具列時，空間會讓給正文。樣式放在獨立的 `reading-refinement.css`，未改動 Paper 7 原有規則。
- 手機模擬機：在手機上開啟時自動捲到裝置位置。
- 驗證：Chromium 自動測試涵蓋上述流程；實機驗收尚未進行。

### RC5.6.6-A1 · Shared library categories (2026-12-22)
- 正式網站：https://zyiczy.github.io/eng-for-myself-learning/
- 書架、星際圖書館各樓層與研究室／Threads 共用同一份分類紀錄（沿用既有 `book-meta`，不需遷移，隨裝置 JSON 備份）：1F 雜誌外刊、2F 文學小說、3F 專業教材與研究論文、2F 另收私人文件與未分類（原在 B1）。書籍本身只存一份，閱讀進度與書籤不變。
- 書架可依分類篩選、逐本修改、批次分類。未分類書籍依書名、檔名與開頭文字提供保守建議，按下採用才寫入；無法判斷時維持未分類。
- 三樓三份 ECU 教材可直接加入書架並以共用閱讀器開啟，重複加入時接續原書。未更動 Paper 7 閱讀器程式。
- 驗證：本機 Chromium 學習整合測試與 639 項 responsive 檢查通過。iPhone／iPad 實機、89 份 FUNDAY PDF 實際匯入仍待驗收。

## 手機模擬機 · 逐一 App 檢查（2026-12-23）

- 桌面 17 個圖示、鎖定畫面與通知逐一操作按鈕與流程，並新增自動檢查 `scripts/phone-apps-smoke.mjs`（`.github/workflows/phone-apps.yml`，Chromium＋WebKit，PR 也會執行）。
- 修正：IG 限動看過後順序跳動、無法接著看下一則；在單篇貼文按典藏後變空白頁；音樂換歌後封面、作曲者與授權仍停在上一首；開著手機時時鐘不走；聯絡人暱稱沒有出現在電話；空相簿提示不存在的快門。
- 邀約撞期或時間已過、合照沒有朋友在場、外部音樂模式下點歌、唱片櫃與播放清單的空白操作，現在都會說明原因；取消過的邀約可在同一時間重新安排。
- 依真手機回報調整：音樂 App 一打開就是播放器，黑膠唱片會隨播放轉動，市集唱片角落可直接播放內建曲目；YouTube／音樂的連結、電臺、備份工具收進可展開的區塊；私訊畫面先顯示對話，朋友資料移到下方。
- 使用者資料格式、美術與聲線未變動。電臺與 Podcast 以模擬回應測試；真實串流、麥克風錄音與 iPhone 實機尚未驗收。

## 長按選取查字與字典入口（2026-12-24）

- 在外刊、劇集、教材、報紙首頁等頁面長按選取英文單字或片語（最多六個字），畫面下方會出現中文意思，可再開「完整解釋／加入單字」。小說與新聞閱讀器沿用原本的選取工具列，直接在上面顯示意思；「純閱讀」模式不顯示。程式在 `js/select-lookup.js`。
- iPhone 的系統選單（拷貝、查詢、翻譯）不能接上網站的字典，網站的結果在畫面下方。
- 內建字典（ECDICT，770,238 筆）有網路時不必下載；連不上又沒有離線資料時會明講，不再顯示成「沒有這個字」。單字分檔最大約 2 MB，下載等待時間由 6 秒放寬到 30 秒。
- 字典入口：上方「字典」按鈕、選單最上面的「查字典・下載離線字典」、功能搜尋「字典」。離線下載可直接在字典視窗進行。
- 測試：`scripts/select-lookup-smoke.mjs`（以程式設定選取範圍，並非真的手指長按）。狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## 音樂播放器 · 補回搜尋、收藏、單曲循環與失敗提示（2026-12-23）

- 內容取自從未合併的 PR #2，依現在的播放器重做；地圖的「島上音樂」與手機「音樂」App 共用同一份清單、收藏與循環設定。
- 收藏與循環存在既有的 `ecu_music_v1`（只新增欄位，舊設定照常可用）；歌曲載入失敗時會顯示原因，恢復後可直接再播。
- 驗證：Chromium 模擬手機檢查通過；iPhone 實機尚未驗收。

## 英語島地圖 · 小人走路修正（2026-12-23）

- 小人走路時腳會動，沿用原本的像素角色圖，沒有換掉美術；Chloe 起始位置移到地名旁，居民不再被地名牌擋住。
- 檢查：`node scripts/island-residents-smoke.mjs`（手機與桌面尺寸）。
- 狀態：已提交；模擬手機與桌面檢查通過；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## 小島生活 · Chloe’s Island（2026-12-23）

- 入口：首頁「英語島」（`#/home`）直接就是小島，由 `js/town-home.js` 用一個內嵌頁面開啟；切到其他分頁時小島暫停並保留原狀，打開「設定」頁時會先存檔關閉，避免蓋掉備份還原。`./town/` 是同一份存檔的全螢幕版。
- 原本的英語島沒有刪除：在小島的「選單 → The first English Island」可以進原本的地圖、手機、日記、行事曆、朋友家和職業（`#/home/map`、`#/home/phone` 等），存檔不變。
- 兩座島共用一份資料（`town/js/shared.js`）：錢和十位朋友的好感度以小島的存檔 `ecu_town_v1` 為準，原本的地圖顯示並扣同一個錢包；第一次開啟時把舊地圖的錢和好感度加進來一次，舊存檔的原始數字留在 `ownWallet`，還原較舊的備份也不會重複計算。每筆收支都記在「收支紀錄」（點金額或選單，最多保留 400 筆）。兩邊的訊息都能互看，回覆仍在原來那一邊。測試：`scripts/shared-purse-test.mjs`、`scripts/town-shared-smoke.mjs`。
- 內容：水彩小島自由走動，可進出家、咖啡廳（打工）、美食街、電影院、服飾店、圖書館（短推理）、唱片行、學院與機場（四個城市），十位朋友各有口吻。
- 我的家有客廳、廚房、樓上臥室和花園。30 件家具可以買、拖曳擺放、收進倉庫或半價賣掉，牆壁有 7 種顏色；壁爐、檯燈、書櫃、鋼琴、留聲機、望遠鏡等都能用。英文日記只存在這台裝置（會隨備份匯出）。
- 新地點（寬版場景）：Appleby’s 雜貨店（19 種商品，用英文說出份量）、廚房 8 道食譜（排出步驟，做好可以吃或送人）、火車站（單程／來回票）、海鷗灣（釣魚、賣魚、瓶中信猜謎、摩天輪、拍照）與診所（5 種看診情境、視力檢查；只是英文情境，不是醫療建議）。
- 舊的店也改成寬版：美食街多了咖哩攤和披薩攤；咖啡廳有壁爐和公布欄（6 張英文告示，讀完答一題）；電影院有快照亭（照英文指示選表情，照片收進相簿）和接單字遊戲機；服飾店有試衣間，也能挑禮物送朋友。同時只保留最近 5 張場景圖在記憶體。
- 圖書館、唱片行、機場、學院和四個出國城市也都改成寬版：謎語櫃、開放麥克風（排出整句歌詞）、免稅店、魚缸、電話亭、街角書店、花攤、鳥居、販賣機，以及四個城市的街道地圖（聽英文指路找地點）。咖啡廳、美食街、圖書館、唱片行、機場、學院和城市街上都有桌椅，坐下就能吃東西。
- 鍵盤：WASD 或方向鍵走路，E、空白鍵或 Enter 做最近的事，Esc 關視窗；開著中文輸入法也能用。在首頁不用先點小島，按了就會走。
- 朋友有自己的平日與週末作息，會主動傳訊息約見面；半夜傳訊息要等對方早上回。時鐘預設「故事時間」（離開網頁就停、可快轉），也能改成跟著現實時間。快轉與切換都不會漏掉訊息。
- 朋友的任務：每位朋友 3 個（共 30 個，`town/js/data.js` 的 `MISSIONS`），沒做過的先出現，都做過後同一天不再問；`to` 是東西要交給另一位朋友。
- 見面聊天：同一天不重複同一個話題。答應邀約後朋友會真的跟著走，箭頭帶路，Harry 約看電影會連票和爆米花一起帶來（`town/js/friends.js` 的 `NEXT`）。自己打的字對不上寫好的回答時，會留在原本的話題並列出可以接的回答。新任務裡七位有 Gemini 錄音的人（六位朋友和 Chloe）先只有文字，等補錄。
- Esc：關視窗、結束佈置、站起來；對話裡只會按「先不要、再見」這類選項，不會替妳回答題目。
- 學院有 8 堂短課，每堂三種難度共 96 題，答錯的題目可重做，並連到網站正式課程。小島的分數不計入正式學習紀錄。
- 存檔在 `ecu_town_v1`，會隨裝置 JSON 備份匯出；還原時已有小島存檔的裝置保留自己的。明信片照片放在瀏覽器 IndexedDB `ecu_town`，不佔學習紀錄的空間，也不在這份 JSON 備份內，要從相簿另外備份。
- 相簿最多 300 張（不再自動刪掉第 12 張以後的舊照片），記住同行的人、時間和任務，可在背面寫字。可以單張存檔、整本備份成 ZIP（JPEG＋`album.json`）並在別台裝置還原；還原只補缺的，不會重複也不會覆蓋。照片存不進裝置、相簿滿了、上次備份後又多了照片時會提醒。
- 美術以專案 Figma 檔的 AI 生圖製作；對話、課文與短推理為原創，由 AI 協助編寫。沒有角色配音。
- 英文（`town/js/english.js`）：和十位朋友的對話有簡單、自然、挑戰三種難度；對話、短推理和朋友的訊息裡有底線的字可以點開看意思並收下。可以自己打字回答，程式會和寫好的回答比對並檢查幾種常見錯誤，不是 AI，也不保證整句完全正確。收下的字和改過的句子由 `js/town-review.js` 加進網站的詞庫複習與文法筆記（每筆只加一次），學院錯題可在「複習」頁直接重做，不算正式成績。「純生活模式」會關掉查字標記、點餐問答、改錯提示和首頁的今日任務。
- 音樂（`town/js/records.js`）：唱片行和選單的「Music」用網站原本的播放器與 37 首授權錄音，收藏和手機音樂 App 是同一份，自己匯入的檔案也會出現。載入失敗、外部音樂模式、iPhone 不能由網頁調音量時都會說明。
- Chloe 的手機（`town/js/handset.js`、`town/handset.css`，右上角「Phone」）：有外框、狀態列和主畫面，16 個 App 都是小島原本的功能，在手機螢幕裡打開。時間是小島時間，電量就是精力。圖示和桌布在 Figma 節點 142:20、142:21。測試是 `scripts/town-phone-smoke.mjs`。
- 朋友的聲音（`town/js/voice.js`）：十位朋友寫好的台詞都有錄音（會變動的句子，例如轉述昨天和誰見面，沒有聲音）（AI 語音，不是真人），用的是全站同一組角色聲線。面對面說話會自動播，名字旁的 🔊 可以重聽；手機訊息按 🔊 才播。「Menu → Display」可改成按了才播，或和手機上別的音樂一起播。店員、老師等路人沒有指定聲線，所以沒有聲音。台詞清單由 `scripts/town-voice-lines.mjs` 產生，錄音用 `scripts/generate-town-voices.py`（Kokoro-82M，免費、在本機跑）；改了台詞沒補錄音，`scripts/town-voice-test.mjs` 會擋下來。
- 新聲線（`assets/neural-audio/recorded/`，清單 `town/js/recorded.js`，由 `scripts/list-town-recordings.mjs` 產生）：疊在原本的錄音上面，原本的留著；語音中心關掉「使用新配音」就會切回，新檔載入失敗也會改播原本的。這一層是 Gemini AI 生成的語音（使用者錄製並同意公開），有 Chloe、Draco、Luke、Susie、Eddie、Freddy、Ron；Chloe 的回答會先播，朋友再接話。
- 自己打字時（`town/js/replies.js`、`town/js/replies-more.js`）：會先分辨這句是哪一種（打招呼、想問事情、道別、難過、好消息等），或在聊什麼（吃的、考試、天氣、音樂、電影、睡覺、旅行等），一共 45 種，再用那位朋友的口吻回答。也認得 Oops、Oh no、Haha、表情符號這類短反應。朋友剛在聊某件事時（例如吐司被偷），短反應會接著那件事回（`town/js/replies-reactions.js`）。十位朋友共 1,040 句，同一種話的回答會輪流出現。這是比對字句，不是 AI 聊天，也沒辦法真的回答問題。打的字像是想傷害自己時，朋友會馬上回，並附上 1925 安心專線。Draco、Luke、Susie、Eddie、Freddy、Ron 新加的回答等新錄音，在那之前用新配音時只有文字、沒有 🔊。
- 訊息和見面接得起來（`town/js/carry.js`）：點「New message」通知會直接打開手機裡那個人的聊天，手機主畫面最上面也有新訊息，訊息列表照時間排、最新的在最上面。朋友傳訊息約妳，到了那裡他會坐著等、旁邊留位子，開口就接那則訊息（答應了、沒回就跑來、說不能來又出現，三種說法），「What’s new?」先聊邀約，再聊手機上沒聊完的話題和後續，最後才換新話題。沒有接的話題超過三天就不再提。新句子沒有新錄音的，先顯示文字、不出聲。
- 電臺、Podcast、歌曲試聽和 YouTube（`town/js/airwaves.js`，選單「Radio & TV」、唱片行、家裡的留聲機）：電臺來自 Radio Browser 公開目錄，Podcast 用 Apple 公開目錄找節目、聲音來自節目自己的網站，會記住聽到哪裡；歌曲只有 Apple 提供的約 30 秒官方試聽，不是整首；YouTube 用官方嵌入播放器，走路時留在畫面上。收藏和原站手機共用。能不能播由來源決定，CI 只用模擬回應測過。
- 口說（`town/js/speaking.js`，學院黑板和選單「Say it aloud」）：十位朋友各 6 句跟讀，示範用網站原本的角色聲線（AI 語音，不是真人）；12 題口說題有參考說法。錄音只留在開著的視窗，不打分數。「看看聽得出哪些字」和回答時的「Say it」使用瀏覽器的語音服務（會送到 Apple 或 Google 等），第一次使用前會先說明。
- 難度也會改變點餐、咖啡廳打工和學院的題目（`town/js/service.js`、`town/js/lessons.js`）。
- 海港銀行（`town/js/bank.js`、`bankroom.js`，火車站和學院中間，選單也能開）：儲蓄帳戶每 7 天付 1% 利息；信用卡額度 £100，每 14 天一張帳單、7 天內繳，有最低應繳、利息、滯納金和自動扣款；五家虛構公司加一檔指數基金，每天有股價、英文新聞和 30 天走勢。全部是遊戲的錢，公司、股價、利率都是編的，不是投資建議。跳日期不會賺到或欠到錢；用真實時間玩又離開很多天時，信用卡會等人回來才往前走。 股票漲是綠色▲、跌是紅色▼（和美股一樣，牆上看板也是），每家公司有 30 天的 K 線；公司和股價是編的，不是真實行情。
- 起始金額 £15,000、狀態條全滿（`town/js/shared.js` 的 `PURSE`、`STOCK`）。改版前的存檔第一次打開會補一次差額 £14,940，記在收支紀錄，原本的錢、好感度和紀錄都不動（存檔裡的 `gift` 表示補過了）。
- 哪裡能賺錢：點左上角的錢，或選單的「Ways to earn」，列出咖啡廳打工（一班最多 £400，全對有獎金）、朋友跑腿、海鷗灣釣魚、唱片行唱歌的地點和薪水，並能帶路。
- 家裡的冰箱、兩個廚房櫃、衣櫃和書櫃點了會打開（`town/js/cupboards.js`，開門的圖是 `town/art/opened.webp`，Figma 節點 146:20）。架上是真的有的食材，書櫃裡的每一本都能翻開。
- 日期（`town/js/calendar.js`）：故事時間也有真實的年月日，可以自己選日期；四個城市顯示各自時間並計算夏令時間，小島時區可改。有學期、假期、節日，朋友的生日由使用者自己填。
- 朋友（`town/js/together.js`）：每天傍晚有兩三組朋友相約，遇到時會聽見他們聊天，也能加入。除了好感度，還有信任和默契，會因守約、失約、禮物、任務、電影和合照改變；朋友會提起真的一起做過的事。
- 平板：地圖和小島可以放大縮小，文字有三種大小，有省電模式；重新整理會回到原本的房間、同行的朋友和電影進度（上課答題與打工做到一半不會保留）。
- ECU 原創音樂：使用者用 AI 做的歌放在 `assets/music/originals/`，清單在 `js/ecu-originals.js`，小島唱片行的「ECU Originals」和手機音樂 App 共用同一份曲庫。歌曲由 Google Lyria 3.5 生成，演出者是虛構名稱，頁面上標明 AI 生成。清單裡還沒有音檔的歌只列名稱、不能播放。補歌：放進 mp3 和 webp 封面，在清單填 `made` 與 `duration`，再跑 `node scripts/ecu-originals-test.mjs`。 在唱片行按「買回家」可以先試聽 30 秒再決定；有 `<id>-preview.mp3` 就播它（清單填 `sample` 秒數），沒有就從 `js/preview-starts.js` 記的秒數播 30 秒。兩種都是量過音量後最飽滿的一段。
- 邊讀邊聽（`js/mini-player.js`、`js/air-player.js`）：每一頁上方（寬螢幕在側欄）都有 ♫，可換歌、播收藏的電臺。離開小島後歌曲、電臺和 Podcast 會繼續播；聽單字發音或看影片時電臺會先暫停。選中的電臺、節目和歌有綠框，唱片畫面是會轉的黑膠。小島三首合成曲已於 2026-12-24 下架。
- ECU 電臺與電視（資料 `js/ecu-radio.js`、畫面 `js/ecu-radio-view.js`、素材 `assets/radio/`）：小島「Radio & TV」和 ♫ 小播放器共用。8 個電臺頻道，每臺一張卡、依序播自己的各集；同一段錄音或同一首歌只屬於一個電臺，播完最後一集就停，下次打開接著上次聽。另有一個約 15 分鐘的「從頭聽到尾」，用同一批錄音接成。11 支短片（6 到 36 秒，慢慢移動的海報配旁白）、11 段循環的安靜畫面（壁爐、雨窗、火車、雲海、海鷗灣、營火、學院長廊、首爾夜景；先靜音，可和電臺一起開）。聲音、畫面都是使用者提供的 AI 生成素材，生成工具的浮水印保留。主持人說的話有逐字稿、中文、單字和一題理解題，單字可收進複習；難度是素材包標的，不是使用者的程度。Harbour FM 的新聞標示虛構；真實新聞另外一個節目，標日期和來源，不會當成最新消息。歌曲只引用唱片行的同一份。加節目：放進檔案、在 `js/ecu-radio.js` 的電臺加一集，再跑 `node scripts/ecu-radio-test.mjs`。
- 電影（`js/film-library.js`、`js/film-player.js`、`js/film-log.js`、字幕 `films/subs/`）：7 部可以合法免費看的整部電影，小島電影院（買票入座，沒看完票會留著）和「Radio & TV」的 Films 都能看。影片從維基共享資源串流，不放在這個存放庫；美國公共領域的老片在其他國家的著作權狀態可能不同。中英字幕、單句重聽、速度、省流量、接著看、星星、感想和收藏；真正播過九成才算看完。觀影紀錄在 `ecu_films_v1`，會進裝置備份。加電影：先確認來源頁的授權，加一行資料，再跑 `node scripts/films-test.mjs`。
- 檢查：`node scripts/town-data-test.mjs`、`town-english-test.mjs`、`town-calendar-test.mjs`、`node scripts/town-smoke.mjs`、`town-errands-smoke.mjs`、`town-english-smoke.mjs`、`town-living-smoke.mjs`、`town-friends-smoke.mjs`、`town-carry-test.mjs`、`town-carry-smoke.mjs`、`town-air-smoke.mjs`、`ecu-radio-test.mjs`、`films-test.mjs`、`town-bank-test.mjs`、`town-bank-smoke.mjs`（`.github/workflows/town.yml`，Chromium＋WebKit）。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone／iPad 實機尚未驗收。

## 自編教材加入書架與「上一頁」（2026-12-25）

- 教材頁按「加入書架」會留在原本那頁，顯示「✓ 已加入書架」；想讀再按「打開書架上的這本」。教材清單也會標「✓ 已在書架」。
- 從教材、圖書館或島嶼日報打開書時，閱讀畫面有「上一頁」（回到原本那頁和位置）和「書庫」兩個按鈕。從書庫打開的書只有「書庫」。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone、iPad 實機尚未驗收。

## ECU University Press · 第三十一批：不會累的機器（2026-12-31）

- 《The Machine That Was Never Tired》（B2，人工智慧與護理，8 章）：醫院的預測程式給差點沒命的病人亮綠燈，緊急狀況又老是發生在同一位夜班護理師值班時；要靠機率、機器學習、會算數的馬、生理學、默會知識、自動化偏誤、鋼琴調音和法律，才看得出機器真正在看什麼。12 張圖解、2 段可執行的 Python、17 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 醫院、人物、程式 Heron 和病房統計是虛構的；書中提到的 Lucia de Berk 冤案、聰明漢斯、檢驗時間比結果更準的研究、肺炎與氣喘的例子、放射科醫師的自動化偏誤實驗和歐盟 AI 法第 14 條是真的。內容是英文教材，不能代替醫療建議。
- 引用核對的是摘要或搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第三十批：說了兩個故事的火（2026-12-31）

- 《The Fire That Told Two Stories》（B2，火災科學與司法，8 章）：百年劇院在首演前一晚燒掉，從不出錯的老調查員憑三個跡象斷定縱火；要靠燃燒化學、玻璃材料、閃燃、統計、氣相層析、心理學、劇場史和法律，才知道火到底怎麼來的。10 張圖解、2 段可執行的 Python、14 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 劇院、人物和樣本數字是虛構的，自熱模型的數字是假設；書中提到的 NFPA 921、玻璃細裂紋實驗、53 位調查員的測試、Jacksonville 試燒、1903 年易洛魁劇院大火和 Willingham 案是真的。
- 引用核對的是摘要或搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十九批：沒人領的大衣（2026-12-31）

- 《The Coat Nobody Claimed》（B2，紡織科學與隱私，8 章）：車站撿到一件摺得整整齊齊的手工大衣，怪圍巾其實是火車誤點日記；要靠前瞻性記憶、羊毛與縫線、蛾的生態、提花織機、資料比對、隱私研究、社交工程和法律，最後要決定「找得到」是不是就「該去找」。10 張圖解、2 段可執行的 Python、15 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、車站和誤點資料是虛構的；書中提到的慕尼黑誤點圍巾、Jacquard 織機、四個時空點就能認出人的研究、英格蘭與威爾斯的控制行為罪和歐盟個資規則是真的。比利時織毛線傳情報的細節各家說法不一，書中有註明。
- 引用核對的是摘要或搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十八批：不存在的街（2026-12-31）

- 《The Street That Wasn't There》（B2，地理資訊與城市，8 章）：救護車照導航開進一條不存在的小巷；要靠製圖學、衛星定位、最短路徑演算法、交通資料、急救醫學、噪音與公共衛生、事故心理學和法律，才知道問題出在哪裡。10 張圖解、2 段可執行的 Python、17 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、城鎮和地圖公司是虛構的；書中提到的 Agloe、Sandy Island、柏林 99 支手機、Kibera 地圖和 Feist 案是真的。急救內容是概念介紹，不能代替急救課程。
- 修正：《Why We Buy》的轉盤圖和《Secrets in Plain Sight》的金鑰交換圖因為圖解代號重複，被後來兩本書的圖蓋掉；已改名，並加測試擋住重複代號。
- 引用核對的是摘要或搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十七批：蜜蜂說了什麼（2026-12-31）

- 《What the Bees Said》（B2，食品科學與供應鏈，8 章）：老蜂農的金牌蜂蜜被驗出糖漿，最便宜的超市蜂蜜卻過關；要靠同位素化學、消費心理學、資料分析、蜜蜂的舞蹈、法律、帳目核對和花粉，才知道糖漿從哪裡來。7 張圖解、2 段可執行的 Python、11 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、公司和數字帳目是虛構的；書中提到的藍色蜂蜜、歐盟邊境抽查、麥蘆卡蜂蜜產量落差、美國蜂蜜走私案和酒價實驗是真的。舞蹈換算用的是「一秒約一公里」的粗略規則。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十六批：考得太好的一班（2026-12-31）

- 《The Class That Was Too Good》（B2，教育學與統計，8 章）：十九人的山谷小學班突然考進全國最前面，答案卷滿是擦改痕跡，還有匿名信說老師考前「發了東西」；要靠統計、考試鑑識、記憶心理學、眼科光學和教育倫理，才知道是作弊、運氣還是別的。7 張圖解、2 段可執行的 Python、10 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、學校和考試局是虛構的；書中提到的 1982 年洛杉磯重考、亞特蘭大 2011 年調查、記憶實驗和兩個眼鏡研究是真的。書裡的進步幅度是故事設定，真實研究裡眼鏡的平均效果小很多；視力內容是概念介紹，不能當醫療建議。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十五批：鬧鬼的療養院（2026-12-31）

- 《The House That Held Its Breath》（B2，建築與環境健康，8 章）：老療養院換了新窗戶就開始鬧鬼，出事的房間全在同一直線上；要靠建築物理、流行病學、心理學、毒物學和建築史，再加一把捲尺，才找得到房子藏起來的東西。8 張圖解、2 段可執行的 Python、13 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、療養院和公司是虛構的；書中提到的 Vic Tandy 低頻聲、倫敦圓形房間實驗、Wilmer 1921 年的病例和 Eileen Gray 的別墅是真的。兩段程式是簡化估算；一氧化碳內容是概念介紹，不能當醫療或消防建議。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十四批：跑太遠的選手（2026-12-31）

- 《The Runner Who Went Too Far》（B2，運動科學與遺傳，8 章）：1988 年的馬拉松冠軍因為檢查站沒登記、血又太濃被取消，三十七年後孫女驗出一樣的數字；要靠運動生理、機率、配速資料、路線測量、專家偏見和遺傳學，才知道她不是跑太少，而是跑太多。7 張圖解、2 段可執行的 Python、10 筆參考資料。
- 旁白放在 `voice-books` 分支。
- 人物、協會、比賽和村子是虛構的；書中提到的 1984 年奧運女子馬拉松、Rosie Ruiz、Dror 的指紋研究和 Mäntyranta 家族是真的。機率程式的作弊人數和罕見程度是假設的數字；健康內容是概念介紹，不能當醫療建議。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十三批：太年輕的小麥（2026-12-31）

- 《The Wheat That Was Too Young》（B2，農業與遺傳學，8 章）：1974 年封好的玻璃管裡裝著 1988 年才問世的小麥，封條沒有破；要靠遺傳學、種子老化、統計、印章鑑識、歷史、職場心理學和流行病地圖，才知道真正的種子去了哪裡。8 張圖解、2 段可執行的 Python、15 筆參考資料。
- 旁白 247 段放在 `voice-books` 分支（網站本體有 1 GB 上限），由 `js/book-lines-catalog.js` 指過去。
- 種子庫、村子、人物和 Gold 80、Red Widow 兩種小麥是虛構的；書中提到的 1970 年玉米病害、Beal 種子實驗、列寧格勒種子庫、雲南水稻混種、Enola 豆專利和斯瓦爾巴種子庫是真的。兩段程式是簡化模型。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十二批：冰河裡的相機（2026-12-31）

- 《The Camera in the Ice》（B2，天文與冰河，8 章）：冰河還回失蹤六十一年的登山者，繩子是刀切的，活著的那個人承認是自己切的；要靠冰河流動、石頭、底片化學、氣象紀錄、星星和月亮、醫學和記憶心理學，才知道那一夜發生了什麼事。8 張圖解、2 段可執行的 Python、17 筆參考資料。
- 村子、山和人物是虛構的；書中提到的 1942 年失蹤夫婦、阿萊奇冰河三兄弟、Siula Grande、Andrée 探險隊底片和 Fake Peak 是真的。1964 年 9 月的月落和星星時刻以星曆計算（北緯 46.4 度、山脊高 3 度）；冰河程式是簡化模型。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十一批：兩個人寫的同一首歌（2026-12-31）

- 《The Song That Two People Wrote》（B2，音樂與著作權，8 章）：兩個人都說歌是自己寫的，兩個人都沒說謊；要靠機率、著作權法、聲音指紋、AI、錄音鑑識和記憶心理學，才知道旋律從哪裡來。8 張圖解、2 段可執行的 Python、12 筆參考資料。
- 人物、歌曲和醫院是虛構的；書中提到的 Dark Horse、My Sweet Lord 和 GEMA 對 Suno 的案子是真的。書裡講的法律是概念介紹，各國不同，不能當法律意見。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第二十批：投票繞圈圈的村子（2026-12-31）

- 《The Village That Voted in Circles》（B2，政治與生態，8 章）：九十九票一張都沒算錯，卻沒有人要這個結果；要靠投票理論、湖泊生態、環境 DNA、魚耳石、公有資源、抽樣和資訊隱瞞，才知道湖為什麼變綠、誰早就知道。9 張圖解、2 段可執行的 Python、15 筆參考資料。
- 村子、湖和人物是虛構的；書中提到的康多塞循環、伯靈頓市長選舉、Ostrom 的研究、黃石湖鱒魚和愛爾蘭公民大會是真的。捕魚程式是簡化模型。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第十九批：會唱歌的橋（2026-12-31）

- 《The Bridge That Sang》（B2，工程與聲學，8 章）：調音師發現橋的一個音變低了，要靠弦的物理、失語症、統計、腐蝕化學、工程史、組織心理和決策，才知道橋出了什麼事。9 張圖解、3 段可執行的 Python、14 筆參考資料。
- 城市、人物和這座橋是虛構的；書中提到的南方澳大橋、凱悅飯店空橋、挑戰者號、倫敦千禧橋和福斯公路橋是真的。連鎖斷裂程式是簡化模型，不能拿來評估真的橋。
- 引用核對的是搜尋摘錄，沒有逐篇讀完全文；沒有專家審訂。未做實機驗收。

## ECU University Press · 第十八批：太早出現的白色（2026-12-31）

- 《The White That Came Too Early》（B2，藝術鑑定，8 章）：拍賣公司收到失蹤百年的名畫，要靠藝術史、化學、X 光、放射性碳、經濟和法律，才知道樹底下藏著誰。9 張圖解、2 段可執行的 Python、13 筆參考資料。
- 畫家、拍賣公司和畫作是虛構的；書中提到的 Van Meegeren、Beltracchi、Knoedler 畫廊和華盛頓原則是真的。碳十四程式用的是取整數的簡化數值。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十七批：沒有人記得的晚宴（2026-12-31）

- 《The Supper Nobody Remembered》（B2，流行病學，8 章）：海邊小鎮辦完晚宴，好幾個客人記不住新的事，還有人趁機拿走一塊地。要用流行病學、統計、記憶心理學、化學、海洋生態和法律一起解。9 張圖解、2 段可執行的 Python、16 筆參考資料。
- 小鎮和人物是虛構的；加拿大 1987 年的淡菜中毒、John Snow 的霍亂調查、病人 H.M. 和 1961 年的海鳥事件是真的。內容是英語教材，不能當成醫療或食品安全建議。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十六批：誰關掉了一座城市（2026-12-31）

- 《Eleven Minutes Past Midnight》（B2，電力系統，8 章）：小島國半夜全島停電，部長說是駭客。要把電力工程、資訊安全、電力市場、聲音鑑識、心理學和法律拼起來才解得開。9 張圖解、2 段可執行的 Python、19 筆參考資料。
- 島國、人物和公司是虛構的；書中提到的烏克蘭 2015、英國 2019、北美 2003、德州 2021、伊比利半島 2025 等停電是真的。停電模擬程式是簡化模型，不能拿來計算真實電網。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十五批：從最小的字抓寫信的人（2026-12-31）

- 《Nobody Signed It》（B2，語言學，8 章、30 頁）：小鎮收到六封匿名信。同一個案子要用到方言、統計、程式、心理學、警方筆錄和帳目才解得開。8 張圖解、2 段可執行的 Python、15 筆參考資料。
- 新增「語言」分類。人物、小鎮和信件是虛構的；書中提到的 Littlehampton 匿名信、聯邦黨人文集和 Derek Bentley 案是真的。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十四批：跨領域辦案（2026-12-31）

- 《The Grave with Two Dates》（B2，考古學，8 章、33 頁）：墳墓是青銅時代，金盤上的線頭卻只有兩百多歲。同一個案子要用到地層、碳十四、同位素、古代 DNA、金屬分析、史料和動機才解得開。8 張圖解、15 筆參考資料。
- 新增「歷史」分類。人物、地點和案件是虛構的；書中提到的 Amesbury Archer、皮爾當人和日本舊石器造假是真的。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十三批：用推理故事學經濟和法律（2026-12-30）

- 《The Week the Money Ran Out》（B2，經濟學，8 章）：匿名訊息引發銀行擠兌，每章從一則新聞標題學擠兌、貨幣創造、通膨、利率、失業率、匯率、資訊不對稱。11 筆參考資料。
- 《The Second Signature》（B2，法律學，8 章）：麵包店的兩份遺囑，學遺囑形式、契約、過失、竊盜、證明標準、判例。採英格蘭與威爾斯法律，和臺灣不同，不是法律意見。12 筆參考資料。
- 新增「法律」分類；16 張圖解。國家、人物和案件是虛構的，書中引用的歷史判例和研究是真的。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。

## ECU University Press · 第十二批：一整本推理小說教材（2026-12-30）

- 《The House Beyond the Tide》（B2，推理小說，8 章）：全書是一個連續的莊園懸案，每章用一門基礎知識推翻一個說法，第七章結尾停下來讓讀者先猜兇手。
- 用到的知識：潮汐、屍體降溫與誤差範圍、夜間視覺、紙張與紫外線、知更鳥的作息、散熱與地層順序、記憶互相影響與滿月位置、證據的份量。
- 19 筆參考資料，8 張圖解；人物、案件和信件都是虛構的。降溫曲線用 Henssge 公式算出，外套圖只是示意。
- 沒有專家審訂；一般說明沒有逐句標註來源。未做實機驗收。
- 每段課文有 Hollie 的預錄朗讀（AI 語音），這一本的 184 段放在 `assets/neural-audio/lines/gb/`。

## ECU University Press · 第十一批：三本完整教材（2026-12-25）

- 新增 3 本各 8 章的完整自編教材，共 42 本：The Kitchen Detective（生活，B1）、The Light on the Panel（心理學，C1）、A Perfectly Reasonable Mistake（商管，C1）。
- 每本有一個貫穿八章的虛構故事，附圖解、表格、詞彙、每章 4 題測驗、寫作練習與參考資料。新增 14 張圖解（`js/press-figures.js`）。
- 心理學這本會說明哪些經典研究重做後還站得住、哪些已被質疑。
- 引用的研究主要核對摘要、書目或官方頁面，沒有逐篇讀完全文；沒有標註引用的一般說明，未逐句查證。內容由 AI 協助編寫，尚未經學科專家審訂；食品安全內容不是醫療建議。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## 電腦與平板的選單可以收合（2026-12-29）

- 寬度 1101px 以上（電腦、橫放的大平板）左側選單右上角有「‹ 收起」；收起後按左上角的 ☰ 再打開。這台裝置會記住上次的選擇（`ecu_menu_folded`，只存在本機，不進同步）。
- 較窄的畫面（手機、直放平板）照舊是點 ☰ 滑出的選單。
- 測試：`scripts/menu-fold-smoke.mjs`。實機尚未驗收。

## 選單：偵探事務所與冒險者公會移到上方（2026-12-25）

- 手機的 ☰ 選單與 iPad／電腦側欄一打開就看得到「偵探事務所」（互動推理）和「冒險者公會」（打怪）；「更多功能」裡原本的入口保留。
- 四個捷徑（電子閱讀器、島嶼日報、TOEIC、IELTS）加上「常用功能」標題。功能搜尋打「打怪」「Boss」「破案」也找得到。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone、iPad 實機尚未驗收。

## ECU University Press · 第十批：六本完整教材（2026-12-25）

- 新增 6 本各 8 章的完整自編教材，共 39 本：The Quiet Army（健康，B1）、How Clever Is a Crow?（自然，B1）、Learning to Look（藝術，B2）、The Long Way Round（旅遊，B2）、Who Keeps the Keys?（政治，B2）、What the Feed Wants（時事，C1）。
- 每本有一個貫穿八章的虛構故事，附圖解、表格、詞彙、每章 4 題測驗、寫作練習與參考資料。新增 11 張圖解（`js/press-figures.js`）。
- `scripts/press-books-test.mjs`：完整教材一律要有圖解與案例；只有主分類是資訊、科學的教材才必須附可執行的程式。
- 引用的研究主要核對摘要與書目，沒有逐篇讀完全文；沒有標註引用的一般說明，未逐句查證。內容由 AI 協助編寫，尚未經學科專家審訂；健康內容不是醫療建議。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第九批：A1 到 C2 的分類書架（2026-12-25）

- 新增 18 本自編書（`books/press/`），共 33 本：A1 五本、A2 六本、B1 兩本、B2 兩本、C1 一本、C2 兩本。
- 書架可以依程度（A1 到 C2）和 12 個分類挑書：生活、旅遊、健康、心理學、推理、藝術、自然、科學、資訊、商管、政治、時事。每個分類都有書；沒有符合的組合會停用，不會點進空頁。
- A1、A2 每一段附中文，可以藏起來，選擇會記在本機；字體較大，每章 3 題小測驗。B1 以上全英文，附詞彙、案例與 4 題測驗。新書是 5 到 6 章的短書，不是完整教科書。
- 書封的書名不再斷在單字中間；「計算機科學短讀」改名為「計算機科學精簡版」，和完整教材分開，既有紀錄不受影響。
- 檢查：`scripts/press-books-test.mjs`（章數、中文、題目、分類、參考資料）與 `scripts/university-press-smoke.mjs`（篩選、中文開關、每一章在窄手機上不超出畫面）。
- 內容由 AI 協助編寫，尚未經學科專家審訂；健康內容不是醫療建議。插畫封面尚未製作。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第八批：考試線手寫題（2026-12-24）

- 八科各 3 題、共 24 題手寫題（`js/exam-written-data.js`）：先自己寫（打字或寫在紙上），再看參考步驟，依給分重點勾選、算出 10 分制的分數。8 分以上隔幾天再寫，不到 8 分隔天再寫。
- 答案自動存在本機；「清空重寫」會保留上一次的內容。分數由使用者自己評，網站不會自動批改。
- 計算題的步驟由 `scripts/exam-line-test.mjs` 重算；給分重點是自編的參考，不是任何學校的標準。
- 內容由 AI 協助編寫，尚未經學科專家審訂。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第七批：考試線依常見考點加題（2026-12-24）

- 考試線由 101 題增為 195 題。新題集中在近年資管所題目常見的主題：AVL 樹與堆積的逐步操作、雜湊、子網路計算、分頁與 TLB、死結、排程、ACID 與正規化、鎖定、遞迴式、最小生成樹、可行性分析與電商指標等；七科重點最前面新增「先練這些」。統計沒有取得足夠的題目可分析，只補 5 題基本題。
- 全部題目自行出題，數字、情境與文字都是新寫的；存放庫不含任何學校的考古題或他人整理的解答。
- 舊題順序不變，既有作答紀錄照常對應。計算題由 `scripts/exam-line-test.mjs` 重算。
- 內容由 AI 協助編寫，尚未經學科專家審訂。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第六批：演算法與統計（2026-12-24）

- 新增兩本全英文教材，考試線八科從此各有英文教材：*The Shortest Way Home*（B2 演算法，21 頁：複雜度、分治、排序、貪婪、動態規劃、圖論、最短路徑、NP）與 *What the Numbers Admit*（B2 統計學，20 頁：敘述統計、貝氏、機率分配、抽樣、信賴區間、檢定、卡方與變異數分析、迴歸）。各用一個虛構案件貫穿。
- 新增 17 張圖解；書中 Python 的輸出由 `scripts/press-books-test.mjs` 實際執行比對。
- 修正：書架還沒讀完時就按「開始閱讀」，現在會等書架讀完再打開，不會沒反應（第五批一併修正）。
- 內容由 AI 協助編寫，尚未經學科專家審訂。書目以網頁搜尋核對。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第五批：資管所考試線（2026-12-23）

- 新增「資管所考試線」（`#/university/exam`）：計概、資料結構、MIS、統計、網路、作業系統、資料庫、演算法八科，各有繁中重點、中英名詞和自編練習題，共 101 題。答錯的題目隔天再考，答對依 3／7／16／35 天拉長；提前練習不會推進日期。紀錄只存在本機。
- 新增兩本全英文教材：*The Clockmaker's Computer*（B1 計算機概論，20 頁）與 *The Night Train Database*（B2 資料庫，22 頁），共 16 張圖解與可執行的 Python（資料庫一書實際執行 SQLite）。
- 計算題的答案由 `scripts/exam-line-test.mjs` 重新計算比對。題目、重點與教材由 AI 協助自編，不含任何學校或他人整理的考古題，尚未經學科專家審訂。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第四批：商學類（2026-12-23）

- 新增兩本全英文教材，各八章、約 22 頁，各用一個虛構事件貫穿：*Following the Money*（B2 會計與舞弊偵查：三大報表、比率、班佛定律、內部控制）與 *Why We Buy*（B1 行銷與行為經濟：定錨、損失趨避、預設值、評論、A/B 測試）。
- 新增 23 張圖解與 18 段可執行的 Python，輸出由 `scripts/press-books-test.mjs` 實際執行比對。
- 內容由 AI 協助編寫，尚未經學科專家審訂。書目以網頁搜尋核對；沒有可用連結者只列書目。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第三批：計算機科學完整版（2026-12-23）

- 把三份計算機科學短讀物擴寫成完整教材，各八章、約 20–21 頁，並各用一個虛構事件貫穿：*Inside Computer Networks*（B1）、*Understanding Operating Systems*（B2）、*The Art of Data Structures*（B2）。
- 新增 25 張圖解與 25 段可執行的 Python，輸出由 `scripts/press-books-test.mjs` 實際執行比對。
- 原本的短讀物保留在圖書館 3F，標示為「精簡版」。
- 內容由 AI 協助編寫，尚未經學科專家審訂。書目以 RFC 編號、原始論文或官方文件核對；Williams（1964）未附連結。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 第二批：推理懸疑相關的知識（2026-12-23）

- 新增三本，各八章，用一個虛構案件貫穿全書，最後一章破案：*Reading the Scene*（B1 鑑識科學）、*The Unreliable Witness*（B2 犯罪心理）、*Secrets in Plain Sight*（B2 密碼學，書中 Python 都能執行）。
- 功能、入口與檢查方式和第一批相同；新增 23 張圖解。
- 故事、人物與課文皆為原創，由 AI 協助編寫，尚未經學科專家審訂。研究數字以 PubMed、NIST 或公開書目核對；Loftus & Palmer（1974）、Kassin & Kiechel（1996）與 Kerckhoffs（1883）未附連結。
- 狀態：已提交；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## ECU University Press · 自編專業教材第一批（2026-12-23）

- 三本原創教材，各八章，每本約 23–25 頁（以每頁 300 個英文字估算）：*How Memory Works*（B1 心理學）、*Information Systems in Practice*（B2 資訊管理）、*Designing Research You Can Defend*（C1 研究方法）。
- 入口：選單「ECU 自編教材」、圖書館 3F，以及開放知識頁的「教材」。網址 `#/university/<書>/<章>` 可直接回到同一章。
- 點英文字查字典、逐段朗讀（沿用英式／美式設定）、單字加入單字庫、即時解析的測驗、寫作草稿與完成紀錄。作答存在既有的 `ecu_studio_v1`，會隨裝置備份匯出。也可以加入書架，用原本的閱讀器讀純文字版。
- 內容在 `books/press/*.txt`。`node scripts/press-books-test.mjs` 會檢查格式、正解、圖解、引用編號，並實際執行書中的 Python 比對輸出。
- 由 AI 協助編寫，尚未經學科專家審訂；公司、人物與案例為虛構。參考文獻以 PubMed 或公開書目核對，其中 Loftus & Palmer（1974）未附連結，Saltzer & Schroeder 未列卷期。
- 原有三本計算機科學短讀物保留不變，尚未擴充。
- 狀態：已提交；Chromium 模擬手機與桌面測試通過；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## 報紙與雜誌版面 · The Island Courier（2026-12-23）

- `open-knowledge.html` 的新聞改為報紙首頁：報頭與日期、站內全文頭條、每日輪替的 ECU 外刊插畫、各主題分欄。選主題、搜尋或選來源時顯示完整清單；收藏、筆記、已讀、教材與深色模式不變。
- 外刊研究室（`#/press`）改為雜誌版面 *Island Review*：封面是第一篇尚未完成的來源改寫教材，下方分成真實來源改寫、其他閱讀與自編仿外刊。
- 點進授權文章是一整張報紙：古典字體報頭、日期列、粗體大標、主題版畫、分欄內文。平板與電腦分兩到三欄，每段欄位約一個畫面高，不必整篇來回捲；手機維持單欄。來源與授權在文末，閱讀設定、查字句型與本章練習在文章後面。
- 主題版畫共 10 張（`assets/engravings/`，專案 Figma 檔節點 139:20 到 139:29，AI 繪製），依來源或標題選圖，圖說固定標明不是新聞現場照片。新聞來源的照片沒有授權，不使用。
- 文章與外刊都有「匯出」：可列印或存成 PDF（雙欄），也可下載單一圖文檔（HTML，插圖內嵌）。匯出保留完整原文、連結、來源與授權，程式在 `js/newspaper.js`。
- 書架上的每本書都有「匯出這本書」：電子書（EPUB，可放進 Apple Books）或列印／存成 PDF，含封面、目錄、全文、來源與授權。ECU 自編教材會帶圖解與表格；沒有封面的書會做一張簡單書封。全部在瀏覽器裡製作，不上傳。程式在 `js/book-export.js`，測試在 `scripts/book-export-smoke.mjs`。
- 匯入 EPUB 時會一併保存書裡的點陣插圖（每本最多 20 MB，只存在本機，不進 JSON 備份），目前用在匯出，閱讀器內還不顯示。以前匯入的書重新匯入同一個檔案就會補上插圖，進度不變。
- 書店版 EPUB 常在每一頁放自我關閉的標籤（例如 `<script …/>`），以前會被誤讀成整頁沒有文字而匯入失敗，現在可以正常匯入。真的讀不到時，訊息會分開說明是 DRM 加密、檔案不完整、只有圖片，還是沒有文字。有 DRM 的書不支援，也不會破解。
- 電子閱讀器（Paper 7，舊名「專注閱讀」）沿用書本版面，見下方「電子閱讀器」。
- 點進外刊教材是雜誌專題：滿版封面、大標題、中文導言、作者來源、首字放大；朗讀、停止、單字標記在標題下方，口音、中文摘要、字典、跟讀錄音與沉浸閱讀收在「更多工具」；標籤、完整來源、詞彙、片語與自評移到文章後面。自編仿外刊的標示在標題下方與文末各一次。劇集與推理教材的版面不變。
- 首頁圖片使用站內插畫與主題版畫。樣式集中在 `newspaper.css`。
- 狀態：已提交；Chromium 模擬手機與桌面檢查通過；CI 與部署結果以 GitHub Actions 為準；iPhone 實機尚未驗收。

## 多益閱讀題庫

- 2026-12-24 新增 213 題自編題（`js/toeic-reading-data.js`，AI 協助編寫，不是官方考題）：Part 5 80 題、Part 6 10 篇 40 題、Part 7 25 組 93 題（單篇、雙篇、三篇）。每題有中文解析，Part 7 附原文證據。
- 限時閱讀（`#/toeic`）有 Part 5 30 題、短版 30 題、半份 50 題。沒看過的先出，都看過才從最久沒看的開始；文章和整組題目同一頁。專項練習也用同一份題庫。
- 加題：正確答案寫在第一個選項，畫面上的位置由程式決定；題號可以新增，不能改也不能重用。檢查：`scripts/toeic-reading-test.mjs`、`scripts/toeic-reading-smoke.mjs`。

## 新聞、外刊和書：站內能讀的排前面

- `open-knowledge.html` 首頁和圖書館 1F 只放點開就能在站內讀的文章；BBC、The Guardian 等不能轉載的標題收進「其他報社的標題（要到原網站讀）」，預設收合。書的分頁先列推理小說、ECU 自編教材和 OpenStax，外站資源收在最後；站內已有全文的 10 本 OpenStax 不再重複列外站連結。
- 從站內打開報紙時，報紙蓋在原頁上面（`js/paper-layer.js`，網址 `#/paper`），歌和電臺不會停；報紙上也有 ♫。直接開 `open-knowledge.html` 或分享連結照舊是獨立頁面。小島的全螢幕 ⛶ 也改成留在同一頁。檢查：`scripts/paper-layer-smoke.mjs`。
- 偵探事務所的 110 句和雅思 7 段（聽力 1、口說考官 6）改用使用者以 Gemini 生成並試聽同意的配音（AI 語音，非真人），檔案在 `assets/neural-audio/recorded/`，對照表是 `js/recorded-lines-catalog.js`（鍵值用 `lineKey`，只在錄音的口音播放）。語音中心可以取消勾選，回到舊語音；檔案載入失敗也會自動用舊語音。檢查：`scripts/recorded-voice-test.mjs`、`scripts/recorded-voice-smoke.mjs`。
- Chloe、Ron、Pansy、Eddie、Lucian、Freddy、Draco、Luke、Susie、George、Theodore、Jason、Clarisse 的 647 句角色台詞改用使用者試聽後選定的 Gemini 配音（AI 語音，非真人）。檔案在 `assets/neural-audio/recorded/characters/`，對照表是 `js/character-recordings.js`；`js/human-audio.js` 的 `asRecorded` 在播放前換上新檔，舊聲線的檔案和目錄都保留，載入失敗或在語音中心取消勾選時就播舊聲線並照實標示。Ron 和 Pansy 的六種語氣只有新配音；George、Theodore、Jason、Clarisse 的共用試聽句還是舊聲線。Harry、Adrian、Hermione、Percy、Annabeth、Cassian、Fred 和三位教授不變。《My Beloved》的「九天」改為「七天」，中英台詞、劇情說明和舊聲線的兩個檔案一起更新。檢查：`node scripts/recorded-voice-test.mjs`、`node scripts/recorded-voice-smoke.mjs`。
- 課文逐句、多益與雅思文章、情境任務和 A1 到 B1 自編教材的朗讀都有預錄旁白（Microsoft Edge 神經語音，AI 語音，非真人），不再退回手機內建的朗讀聲。英式是 Hollie，美式是 Ava；檔案在 `assets/neural-audio/lines/`。加了新的可朗讀文字後執行 `python3 scripts/generate-narration.py`，`scripts/narration-test.mjs` 會擋下漏錄的。B2 到 C2 教材的錄音放在同一個 repo 的 `voice-books` 分支（網站有 1 GB 上限），需要網路，對照表是 `js/book-lines-catalog.js`；加錄方式寫在 `scripts/generate-narration.py` 開頭。離線時這幾本改用裝置語音。
- 自己加的單字沒有預錄時，會到 Wikimedia Commons 找志工的真人錄音，播放時顯示錄音者和授權；讀音不只一種的字不猜。找不到或沒網路才用裝置語音，並挑裝置裡最好的英文聲音。檢查：`scripts/narration-smoke.mjs`。
- 聽力題播放時不再跳出播放器蓋住題目，改在下方出現一條小播放列（暫停、從頭聽、打開播放器、停止）；關掉語音播放器後聲音會留在這條播放列繼續播。檢查：`scripts/voice-bar-smoke.mjs`。
- 匯入音樂不用再到手機的音樂 App：每一頁的 ♫ 和小島唱片行的「My music」都能直接匯入、自己分類、建立播放清單、排順序、改歌名（`js/music-library.js`）。三個地方用同一份曲庫，舊的歌和清單照舊；檔案只存在這台裝置的瀏覽器。最多 3000 首（原本 100 首），實際能放多少看瀏覽器給的空間。「選取多首」可以勾選或全選自己匯入的歌，一次刪除。檢查：`scripts/music-library-smoke.mjs`。
- 每一頁的 ♫ 面板分成四頁：真實電臺、ECU 電臺、歌曲、我的音樂。真實電臺（`js/world-radio.js`）有一份實際試播過的推薦清單，也能用 Radio Browser 公開目錄搜尋；收藏和小島、站內手機是同一份。聲音直接來自電臺自己的直播，能不能播由電臺和所在地區決定。檢查：`scripts/world-radio-smoke.mjs`（用模擬回應）、`scripts/radio-live.mjs`（真的播放每一臺，需要網路，在 `radio-live.yml` 執行）。
- 文章依版面分區（國際、生活、文化、科學、科技、商業、健康教育、運動、歷史）。來源與授權連結在每篇文章內頁。
- 新增 ECU 自編專題第一批 10 篇（`books/features/*.md`，AI 協助編寫，頁面註明「不是新聞報導」並附查證資料）。改稿後執行 `python3 scripts/build-ecu-features.py` 產生 `data/ecu-features.json`。
- 新增全文來源 EFF（數位權利與科技，CC BY 4.0，https://www.eff.org/copyright ）。
- 新增 5 張主題版畫（運動、飲食、商店、機器、城市；AI 繪製，Figma 節點 141:20 到 141:24）。
- 小島圖書館可直接開今天的報紙和整本的書。

## 存檔與題庫可靠性（2026-12-24）

- 兩個分頁同時開著時，單字、作答、筆記和匯入的教材會合在一起；以前後存的分頁會蓋掉先存的。程式在 `js/store.js`。
- 讀不出來的學習紀錄會先另存一份（`ecu_progress_v2:damaged`），不會直接被新的空白紀錄蓋掉。
- 同一份備份還原兩次不會重複；相同項目以本機為優先。舊版教材／進度備份也改成先預覽再合併。小島在預覽後又有變動時會停下來，請你重新預覽。
- 資管所考試線的每一題都有固定題號，登記在 `scripts/exam-ids.json`；以後插題、重排、修文案，紀錄都跟著原題。舊紀錄的鍵沒有改，不需要搬移。各科另外顯示「第一次就答對」和「最近一次答對」。
- 測試：`scripts/study-store-test.mjs`、`scripts/exam-line-test.mjs`、`scripts/town-tabs-smoke.mjs`（真的開兩個分頁）。iPhone 實機尚未驗收。

## 電子閱讀器（2026-12-24）

- 「專注閱讀」改名「電子閱讀器」，有自己的網址 `#/ereader`；入口在星際圖書館最上面、2F、小說書架最上面、每本書的「用電子閱讀器看」，也能從功能搜尋找到。
- 畫面是一台實體閱讀器：機身、墨水屏、下方三顆按鍵（上一頁、選單、下一頁）。主畫面列出接著讀的書、書架上的書和站內小說。
- 只放書：新聞和外刊文章（編號 `article-` 開頭）不會出現在閱讀器首頁、「繼續讀書」和閱讀器裡，一律用報紙版面讀；以前讀到的位置、筆記和書籤照舊，文章仍在小說書架上找得到（2026-12-30）。
- 固定逐頁翻：按鍵、左右滑、方向鍵、滑鼠滾輪都能翻；翻過最後一頁進下一章，往回翻到上一章的最後一頁。要連續捲動時按「離開閱讀器」，回到一般閱讀頁。
- 目錄、字體、行距、紙張、七吋／十吋／雙頁、查字、搜尋、章節練習、記住位置都在「選單」。一般閱讀和閱讀器共用同一個續讀位置，原有的位置、書籤、筆記和偏好鍵值沒有改。
- 外觀與選單在 `js/ereader.js`、`ereader.css`；翻頁與定位仍在 `js/app.js`。測試：`scripts/ereader-smoke.mjs`（手機、小手機、橫放、桌面）。iPhone 實機尚未驗收。

## 書架：我的分類（2026-12-30）

- 書架最上面可以自己建分類（例如「我喜歡看的書」）、改名、刪除。一本書可以放進好幾個分類；自己匯入的書和在站內打開過的書都能放。刪除分類不會刪書。
- 三種放法：每本書下面的「放進我的分類」、分類裡的「挑書放進」、「一次選很多本來分類」。原本的六種固定分類改稱「類型」，內容與樓層不變。
- 圖書館 2F 和電子閱讀器的首頁也會照自己的分類排。
- 資料在 `ecu_studio_v1` 的 `shelf:<id>`（名字、書的 id 和書名），所以跟著帳號備份和裝置備份走；書還沒到這台裝置時，分類裡會寫明缺哪幾本。程式在 `js/library-shelves.js`。
- 測試：`node scripts/shelves-test.mjs`、`node scripts/shelves-smoke.mjs`。iPhone 實機尚未驗收。

## Threads Library：私人串文與論壇（2026-12-31）

- Threads Library 分成「公開與書籍」和「私人」兩區，原有的書籍串文不變。私人區可以匯入 JSON 內容包：多篇討論串、多層留言、分類、難度、單字、閱讀測驗、英文回覆練習、私人筆記。
- 格式寫在 [docs/THREAD_PACK_FORMAT.md](docs/THREAD_PACK_FORMAT.md)，任何 AI 都能照著產生。
- **Content Studio**（同一頁的第三個分區）：提供通用提示 `data/content-studio-prompt.md`，可以選四種模式、填興趣和程度，產生自己的提示來複製或下載，貼給任何 AI。網站不呼叫 AI、不用 API Key，填的內容不儲存也不送出。改提示或格式時，`node scripts/content-studio-test.mjs` 會核對範例能不能匯入。
- 內容只存在瀏覽器的 IndexedDB（`ecu_private_threads_v1`），刻意不加進 Firebase、Google 雲端硬碟同步和裝置備份；離線面板的「搬家檔」是使用者自己保管的檔案，會帶上它。換裝置也可以用「匯出原包」和「匯出我的進度」。
- **圖片**：格式第 2 版可以用 ZIP 帶圖片；任何一篇或留言也能自己加照片（JPEG、PNG、WebP），有照片庫、標籤搜尋、放大看和英文描述練習。照片縮到最長 2048 像素存在本機，相同的只存一份，沒有地方用到才刪檔。
- **論壇**：可以建立多個身分，發文、回覆任何一則、修改、刪除（可復原）、草稿自動儲存。自己寫的另外存，不會改到匯入的內容包；更新或刪除內容包後，找不到原位的會留在「我的活動」。
- **AI 回覆**：勾選自己的貼文，預覽和刪減後做成提示，自己貼給外部 AI，再把 JSON 匯入。網站不呼叫 AI；匯入的回覆標示「AI 模擬」。
- **愛心與排序**：主文和每則留言都能按愛心，每個身分各一次、可取消。AI 回覆檔可用 `reactions` 給自己的留言模擬愛心總數，畫面標示「模擬」，和自己按的分開。留言可依熱門（愛心，再看回覆數）、最新、▲ 分數或原順序排，樓中樓跟著原留言。規則在 `js/thread-hearts.js`。
- **完整備份**：一個 ZIP 帶走全部，可在另一個瀏覽器還原；檔案沒有加密。資料庫從第 1 版升到第 3 版只加新的表，舊資料不動。
- 程式：`thread-pack.js` 格式、`thread-bundle.js` 圖片和 ZIP、`thread-vault.js` 存檔、`thread-forum.js` 論壇規則、`thread-media.js` 和 `thread-forum-ui.js` 畫面。這幾個檔案的 `?v=` 要一起改。ZIP 用 `js/vendor/fflate-0.8.4.js`（MIT，來自 npm）。
- 選字查詢只用站內字典；朗讀只用裝置上的語音，只有線上語音時會先問。只有按「加入單字庫」時，單字和意思才會進單字庫並跟著帳號同步。
- **私人內容包不要提交到這個公開的存放庫。** 測試用的內容都是另外編的。
- 測試：`node scripts/thread-pack-test.mjs`、`node scripts/thread-private-smoke.mjs`、`node scripts/thread-forum-smoke.mjs`。iPhone 實機尚未驗收。

## 偵探事務所：大案（2026-12-27）

- 三件原創虛構長案：*Death at Saltmarsh Hall*（英式 B1+）、*The Last Broadcast*（美式 B2）、*The Emerald Hour*（英式 B2）。約 40 分鐘是依字數估的，不是實測。
- 規則和畫面在 `js/detective-big.js`，每件案子一個資料檔 `js/detective-big-*.js`，樣式在 `detective-big.css`。`need` 列出要先查到什麼，新線索、問題和推理題才會出現。
- 兩種難度：一般偵探（會提示哪裡沒查完、提示分三級）和神探模式（沒有提示）。進度存在原本的 `ecu_studio_v1`，不動舊紀錄。
- 167 句由 `scripts/generate-detective-voices.py` 用免費的 Edge 神經語音產生（AI 語音，非真人），每個人物一種聲線。改了英文台詞要重跑。
- 場景與人物圖在專案 Figma 的 `detective / big-*`，AI 生成。
- 測試：`node scripts/detective-big-test.mjs`（每件案子都解得開、證據不會誤判、每句都有聲音）、`node scripts/detective-big-smoke.mjs`（在瀏覽器點完三件案子）。
