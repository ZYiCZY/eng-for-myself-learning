# 功能現況表

核對日期：2026-12-24（台灣時間）。基準：main [`f8c6bad`](https://github.com/ZYiCZY/eng-for-myself-learning/commit/f8c6bad145f700b4451e8b886aac3b530b917a6e)（PR 42）。

更新方式：每次合併後，改「四種狀態」和有動到的那幾列。沒有重新核對的列，保留原本的 SHA。

## 四種狀態（分開看）

| 狀態 | 版本 | 依據 |
| --- | --- | --- |
| 已提交 | `17fef84` | PR 43、44、45、46 都已合併到 main |
| CI 通過 | `17fef84` **沒有全過** | 成功：[整合](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831430)、[手機 App](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831367)、[素材](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831452)、[語音](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831428)、[Pages](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481829709)。失敗：[小島](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831538) 的 WebKit 兩分頁檢查（原因見下方 AUD-002），以及[三瀏覽器版面](https://github.com/ZYiCZY/eng-for-myself-learning/actions/runs/51481831394) 的 Firefox |
| 已部署 | `17fef84` | Pages 部署成功；之後只有每日新聞的自動更新（`9601f2b`） |
| 實機確認 | 沒有 | 都是模擬手機、平板、電腦；沒有在真的 iPhone／iPad 上驗收 |

沒有觸發、所以不算通過的工作流程：產生字典、各階段角色配音、選角、真人音訊鏡像、雲端編碼、縮圖與場景衍生檔、每日新聞。

## 功能

「測試」欄是檔名，放在 `scripts/`。「已驗證到」是最後一次測試通過的版本。實機一律未驗收，所以不另列一欄。

| ID | 功能 | 入口 | 主要程式 | 資料存在哪裡 | 測試 | 已驗證到 |
| --- | --- | --- | --- | --- | --- | --- |
| HOME | 首頁小島與今日任務列 | `#/home` | `js/town-home.js` | `ecu_town_v1` | town-home-smoke | `f8c6bad` |
| TOWN | 小島生活（住宅、店、打工、旅行、診所） | `town/` | `town/js/main.js` | `ecu_town_v1`；相片在 IndexedDB `ecu_town` | town-smoke、town-living-smoke | `f8c6bad` |
| BANK | 銀行、信用卡、虛構股市、銀行內提款機 | 小島銀行 | `town/js/bank.js` | `ecu_town_v1` 的 `bank` | town-bank-test、town-bank-smoke | `f8c6bad` |
| PURSE | 兩座島共用的錢、好感度、帳本 | 兩座島 | `town/js/shared.js` | `ecu_town_v1`、`ecu_studio_v1` | shared-purse-test、town-shared-smoke | `f8c6bad` |
| MAP1 | 原本的英語島與手機模擬機 | `#/home/map`、`#/home/phone` | `js/island.js`、`js/iphone-os.js` | `ecu_studio_v1` 的 `island:life:v1` | phone-apps-smoke、island-residents-smoke | `f8c6bad` |
| VOCAB | 詞庫、間隔複習、文法筆記 | `#/vocab`、`#/review` | `js/store.js`、`js/word-plan.js`、`js/word-practice.js`、`js/rumble.js` | `ecu_progress_v2`、`ecu_curriculum_v2` | word-review-test、rumble-test、words-smoke、study-store-test、study-workflow-test | 見下方「這次改動」 |
| TOWNREV | 小島與電臺收的字接進複習 | 自動 | `js/town-review.js`、`js/media-words.js` | `ecu_studio_v1`、`ecu_media_words_v1` | town-english-smoke、town-air-smoke | `f8c6bad` |
| EXAM-EN | TOEIC、IELTS、TOEFL 專項 | `#/exams` | `js/skill-lab.js`、`js/toeic-variants.js`、`js/timed-toeic.js`、`js/toeic-reading.js` | `ecu_skill_practice_v1`；限時卷在 `ecu_studio_v1` 的 `timed:toeic` | toeic-variant-test、toeic-reading-test、toeic-reading-smoke、study-workflow-test | `f8c6bad` |
| EXAM-IM | 資管所考試線（195 題選擇、24 題手寫自評） | `#/university/exam` | `js/exam-line.js` | `ecu_studio_v1` 的 `press-exam:`、`press-written:` | exam-line-test、university-press-smoke | 見下方「這次改動」 |
| PRESS | ECU 自編教材 15 本 | `#/university` | `js/university-press.js` | `ecu_studio_v1` 的 `press:` | press-books-test、university-press-smoke | `f8c6bad` |
| LIB | 圖書館、私人書架、匯入匯出 | `#/reading`、`#/novels` | `js/novels.js`、`js/book-export.js` | IndexedDB（書、插圖） | book-export-smoke、ecu-integration-smoke | `f8c6bad` |
| THREADS-P | Threads Library 私人串文：JSON 內容包、筆記、回覆練習、測驗 | `#/threads` →「私人」 | `js/thread-private.js`、`js/thread-pack.js`、`js/thread-vault.js` | IndexedDB `ecu_private_threads_v1`（不同步） | thread-pack-test、thread-private-smoke、file-sync-smoke | 隨 PR 的 CI；未實機 |
| THREADS-F | 私人論壇：圖片、照片庫、身分、發文回覆、愛心與熱門排序、草稿、AI 回覆匯入匯出、完整備份 | `#/threads` →「私人」 | `js/thread-forum.js`、`js/thread-forum-ui.js`、`js/thread-media.js`、`js/thread-bundle.js` | 同上（資料庫第 3 版，不同步） | thread-pack-test、thread-forum-smoke | 隨 PR 的 CI；未實機 |
| STUDIO | Content Studio：給外部 AI 的提示產生器 | `#/threads` →「Content Studio」 | `js/content-studio.js`、`data/content-studio-prompt.md` | 不儲存 | content-studio-test、content-studio-smoke | 隨 PR 的 CI；未實機 |
| NEWS | 報紙版外刊與開放授權新聞 | `#/press` | `js/newspaper.js`、`js/open-library.js` | 內建資料 | ecu-responsive-smoke | `f8c6bad` |
| MYST | 推理書架與案件 | `#/mystery` | `js/mystery-shelf.js`、`js/advanced-mystery.js` | `ecu_studio_v1` | mystery-shelf-smoke、advanced-mystery-test | `f8c6bad` |
| MUSIC | 播放器與 ECU 原創歌（10 首可播、3 首規劃中） | 手機音樂、唱片行 | `js/music-player.js`、`js/ecu-originals.js` | `ecu_music_v1` 等；私人音檔在 IndexedDB | ecu-originals-test、phone-apps-smoke | `f8c6bad` |
| RADIO | ECU 電臺、電視循環畫面 | 手機電臺、小島 | `js/ecu-radio.js`、`town/js/airwaves.js` | `ecu_media_words_v1` | ecu-radio-test、town-air-smoke | `f8c6bad` |
| FILM | 七部公版／CC 電影 | 小島電影院、家中 | `js/film-library.js`、`js/film-player.js` | `ecu_films_v1` | films-test；來源另用 films-live | `f8c6bad` |
| BACKUP | 裝置備份、預覽合併、私人 ZIP | `#/data` | `js/device-backup.js`、`js/astral-vault.js` | 下載檔 | device-backup-test、study-store-test | 見下方「這次改動」 |
| OFFLINE | 離線下載（12 個包）、安裝成 App、搬家檔 | 選單「離線下載」 | `sw.js`、`js/offline-packs.js`、`js/offline-center.js`、`js/move-file.js` | Cache Storage `ecu-pack-*`；進度仍在原本的位置 | offline-smoke | 隨 PR 的 CI；未實機 |
| CLOUD | 帳號自動備份、手動快照 | `#/data` | `js/live-sync.js`、`js/sync-merge.mjs`、`js/cloud-backup.js` | 使用者自己的 Firebase | sync-merge-test、live-sync-test、live-sync-smoke、cloud-codec-test（Google 用替身） | 已啟用；合併版未用真帳號測過 |

## 這次改動（依 2026-12-24 稽核）

| 稽核編號 | 核對結果 | 處理 |
| --- | --- | --- |
| AUD-001 | README 停在 RC5.2，屬實 | 建立本表，README 改寫 |
| AUD-002 | **重現一個真的問題**：兩個分頁同時學習，後存的會把先存的單字、作答、筆記整份蓋掉 | 每次寫入前先併入另一頁的存檔；加上兩分頁瀏覽器測試 |
| AUD-002 | 小島本身已有防護：另一頁存過就不再寫，會重新載入。但 Safari 核心（WebKit）要幾毫秒才讓另一頁看到新存檔；兩個小島視窗同時顯示時，沒人碰的那個每 5 秒的自動存檔若剛好落在這幾毫秒內，會蓋掉剛付的一筆 | 只有正在操作的視窗會自動存檔。在 WebKit 量到：同一瞬間兩頁都付款時 6 次丟 4 次，相隔 50 毫秒以上 18 次都沒丟 |
| AUD-002 | 舊版進度備份是整份取代；還原寫入前有一小段時間沒有核對小島 | 舊備份改成預覽合併；寫入前再核對一次 |
| AUD-003 | 未啟用；規則與手動快照已寫好 | 沒有改，等使用者決定 |
| AUD-004 | 風險屬實，但**舊題從上線到現在順序沒變過**，沒有紀錄錯位 | 每題寫入固定題號，等於原本的位置，所以舊紀錄不用搬；題號登記在 `scripts/exam-ids.json` |
| AUD-005 | 今日任務列已有今天的單字（原混合詞卡）、Part 5、Part 7、今日學習 | 留到下一批 |

## 已知、還沒處理

- 音樂收藏與播放清單仍是每個分頁各存一整份，兩頁同時改會以後存的為準（`js/music-player.js`）。
- 自編教材的章末練習與小島學院的錯題仍用題目順序當紀錄鍵；目前只能往後加題。
- 裝置備份不含：音樂收藏與播放清單、電臺收藏、Podcast 進度、短劇練習次數、聲線評分、小島相片（相片有自己的 ZIP）。
- `tests/verify.mjs` 是早期只有五篇教材時的檢查，現在跑不過，也不在任何工作流程裡。
