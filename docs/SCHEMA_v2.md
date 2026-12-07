# English Cinematic Universe — JSON Schema v2.0 規格書

本規格用於「English Cinematic Universe 英文學習中心」的教材匯入、既有關卡增補（Patch）與學習紀錄備份。
**完全向後相容原始 `EP01_lesson.json`（v1 格式）**，英文教學聊天室可直接依照以下格式產出 JSON。

---

## 1. 核心設計原則

1. **教材與學習紀錄分離**：
   - 教材儲存在 `localStorage["ecu_curriculum_v2"]`
   - 個人進度（單字熟練度、正式測驗作答、閱讀自評與筆記）儲存在 `localStorage["ecu_progress_v2"]`
2. **依穩定 ID 去重與無損合併**：
   - 單元（劇集 / 外刊）以 `id`（例如 `"ep01"`, `"ep02"`, `"press-2026-12-01"`）識別。
   - 單字以原型小寫（`word.toLowerCase().trim()`）跨集去重，保留多集來源與統一熟練度。
   - 測驗題以 `${lessonId}::${quiz.id}` 綁定，增補新題號（例如 `q13`）或微調解析均**不清除**既有作答紀錄。
3. **答案後置顯示**：
   - `quiz[].answer` 為 `0–3` 的選項索引（對應 A–D），前端僅於使用者提交答案後才揭曉正解與 `explain`。

---

## 2. 模式一：新增劇集（Cinema）或外刊（Press）

```json
{
  "schemaVersion": "2.0",
  "kind": "cinema",
  "id": "ep02",
  "series": "THE ROYAL DELUSION",
  "episode": "EP.02",
  "title": "The Taxpayer Who Didn't Consent",
  "tracks": ["TOEIC", "IELTS"],
  "article": "完整英文內文，以雙換行分段，場景分隔線可用 ---。",
  "summary": [
    "中文摘要第一點",
    "中文摘要第二點"
  ],
  "words": [
    {
      "word": "jurisdiction",
      "pos": "n.",
      "en": "the official power to make legal decisions and judgements",
      "zh": "管轄權、司法權",
      "coll": "fall under the jurisdiction of; legal jurisdiction",
      "example": "The tax office insisted the estate remained under British jurisdiction.",
      "forms": ["jurisdictions"]
    }
  ],
  "phrases": [
    ["fall under", "屬於……範圍／管轄", "The property falls under local tax law."]
  ],
  "grammar": [
    {
      "id": "gr:ep02-relative",
      "title": "非限定關係子句（, which ...）",
      "rule": "用逗號隔開的 which 可補充說明前面整個子句或特定名詞，不可用 that 取代。",
      "example": "Freddy declared tax exemption, which alarmed his accountant immediately.",
      "note": "TOEIC Part 5/6 與 IELTS 寫作高頻考點。"
    }
  ],
  "quiz": [
    {
      "id": "q1",
      "type": "詞彙",
      "word": "jurisdiction",
      "q": "Because the dispute occurred abroad, the local court had no ____ over the case.",
      "options": ["compensation", "jurisdiction", "coercion", "premise"],
      "answer": 1,
      "explain": "jurisdiction = 管轄權。"
    }
  ]
}
```

### 外刊（`kind: "press"`）額外欄位

當 `"kind": "press"` 時，須提供以下欄位（`sourceUrl` 必填且須為合法 `http://` 或 `https://` 連結）：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `kind` | `"press"` | 標示為外刊教材 |
| `sourceName` | `string` | 媒體名稱（如 `"The Economist"`, `"BBC"`, `"The Guardian"`） |
| `sourceUrl` | `string` | 原文來源網址（必填） |
| `publishedAt` | `string` | 發表日期（建議 `YYYY-MM-DD`） |
| `tracks` | `string[]` | 適用考試／路線標籤（如 `["IELTS", "TOEFL"]`） |

---

## 3. 模式二：既有集數增補單字／片語／文法／測驗（Patch）

無須重貼整篇 `article`，只要指定 `"mode": "merge"` 與既有 `"id"`，即可無損新增單字與題目，並保留所有學習紀錄：

```json
{
  "schemaVersion": "2.0",
  "mode": "merge",
  "id": "ep01",
  "words": [
    {
      "word": "sovereign",
      "pos": "adj./n.",
      "en": "having supreme power or authority; an independent ruler",
      "zh": "主權獨立的；君主、統治者",
      "coll": "sovereign state; sovereign ruler",
      "example": "The document described Freddy as the sovereign ruler of a newly established state.",
      "forms": ["sovereignty"]
    }
  ],
  "quiz": [
    {
      "id": "q13",
      "type": "詞彙",
      "word": "sovereign",
      "q": "The treaty formally recognised the island as a ____ state with full self-governance.",
      "options": ["reluctant", "sovereign", "preliminary", "confidential"],
      "answer": 1,
      "explain": "sovereign state = 主權國家。"
    }
  ]
}
```

---

## 4. 模式三：一次匯入多集教材包（Bundle）

```json
{
  "schemaVersion": "2.0",
  "lessons": [
    { "id": "ep02", "...": "..." },
    { "id": "press-2026-12-01", "kind": "press", "...": "..." }
  ]
}
```

---

## 5. `quiz[].type` 支援題型

- `"詞彙"`（亦相容 `"單字"`, `"vocab"`, `"vocabulary"`）
- `"文法"`（亦相容 `"grammar"`）
- `"片語"`（亦相容 `"phrase"`）
- `"閱讀"`（亦相容 `"閱讀理解"`, `"reading"`）
- `"同義改寫"`（亦相容 `"paraphrase"`）
