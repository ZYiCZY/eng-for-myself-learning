# English Cinematic Universe 英文學習中心

以「追劇式語境 + 外刊精讀 + 單題即時解析 + 間隔複習」為核心的個人英文學習網站。
採純前端靜態架構部署於 GitHub Pages，**不串接外部 AI API、不需金鑰**，個人學習進度僅保存於使用者瀏覽器本機，不公開於 GitHub 儲存庫。
網頁網址：https://zyiczy.github.io/eng-for-myself-learning/

## 功能模組

- **Cinema 劇集閱讀**：點字查詢（英英解釋優先、繁中、固定搭配、例句）、詞形變化自動高亮、中文摘要開關、Web Speech API 朗讀（英/美口音）、閱讀主觀自評與筆記。
- **Press 外刊閱讀**：支援附原文來源連結 (`sourceUrl`) 的外刊文章與相同點字／測驗體驗。
- **Vocabulary 累計詞庫**：跨集自動以原型（lemma）去重，保留多集來源標籤與統一的間隔複習熟練度，支援遮蔽釋義自測。
- **Grammar Lab**：彙整各集文法主題與固定片語，支援例句朗讀與一鍵進入文法／片語測驗。
- **Exam Centre**：涵蓋詞彙、文法、片語、閱讀理解、同義改寫五大題型；一次一題、答後才顯示正解與解析。
- **Review 間隔複習與錯題本**：不熟（即時）、認得（+1天）、熟悉（+3天）、會使用（+7天），並依延遲回想表現提供每日 30–50 新詞接觸節奏建議。
- **Analytics 學習分析**：嚴格分離「正式可核實測驗紀錄」、「未驗證基準備註（如原對話提及之 `disclose`）」與「主觀閱讀自評（如 EP.01 55%）」。
- **資料與匯入中心**：支援檔案上傳或直接貼上 JSON、匯入前驗證與差異預覽、穩定 ID 去重與無損合併（保留既有進度）、分離匯出教材與個人學習紀錄備份。

## 內建教材（共 5 個單元 · 109 個去重詞彙 · 76 題測驗）

- **EP.01** `THE ROYAL DELUSION — The Man Who Sold Himself`（30 詞、12 片語、4 文法、16 題）
- **EP.02** `THE ROYAL DELUSION — The Taxpayer Who Didn't Consent`（30 詞、10 片語、3 文法、14 題）
- **THE EXPERIMENT EP.01** `The Thirteenth Participant`（30 詞、10 片語、3 文法、14 題）
- **PRESS LAB 001** `The Economic Disaster of a Four-Person Kingdom｜自編仿外刊`（30 詞、15 片語、3 文法、18 題）
- **OECD 外刊** `AI in Education: Better Answers or Better Learning? (adapted reading)`（含原文連結，30 詞、10 片語、3 文法、14 題）

## 後續擴充方式

請參考 [`docs/SCHEMA_v2.md`](./docs/SCHEMA_v2.md) 取得完整 JSON Schema v2.0 規格與範例，並將格式指令貼給你的英文教學聊天室產出新集數、外刊或既有集數增補題目。
