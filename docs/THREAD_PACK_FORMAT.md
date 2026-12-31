# ECU 串文內容包格式（ecu.thread-pack，第 1 版）

這份說明給人看，也可以整份貼給任何 AI，請它照格式產生內容包。產生的檔案在 ECU 網站的 Threads Library →「私人」→「匯入內容包」選取即可，內容只存在使用者自己的瀏覽器。

## 目前支援的版本

- 內容包只支援 `schemaVersion` 1（純文字）。第 2 版的 `assets`、`attachments`、`mediaSlots` 和 ZIP 圖片包還不能匯入，請先不要產生。
- `ecu.interaction-request` 和 `ecu.interaction-response` 互動回覆還不能匯入。

## 給 AI 的要求

1. 只輸出一個 JSON 物件，存成 UTF-8 的 `.json` 檔。前後不要加說明文字，也不要加 ``` 標記。
2. 用半形雙引號 `"`；字串裡的換行寫成 `\n`；最後一項後面不要加逗號；不要寫註解。
3. 所有文字都是純文字。HTML、Markdown 和網址都不會被執行或變成連結。
4. 討論內容用英文；只有 `meaningZh` 和 `explanationZh` 用繁體中文。
5. 內容是虛構的，`fictional` 就填 `true`。
6. `visibility` 一律填 `"private"`。
7. 修改已經匯入過的包：`packId` 不變，`revision` 加 1，沒刪掉的討論串和留言沿用原本的 `id`，使用者的筆記和回覆才接得上。

## 完整範例

```json
{
  "format": "ecu.thread-pack",
  "schemaVersion": 1,
  "packId": "village-garden-001",
  "revision": 1,
  "title": "The Village Garden Forum",
  "language": "en",
  "visibility": "private",
  "fictional": true,
  "collection": "Village Life",
  "threads": [
    {
      "id": "t001",
      "title": "Who keeps moving the garden gnome?",
      "category": "Local Mysteries",
      "level": "B1",
      "author": "muddy_boots",
      "body": "Every morning it is somewhere else.\n\nHas anyone seen who does it?",
      "score": 42,
      "comments": [
        { "id": "t001-c1", "parentId": null, "author": "early_riser", "body": "I suspect the postman, but I have no proof.", "score": 12 },
        { "id": "t001-c2", "parentId": "t001-c1", "author": "postie_pete", "body": "I beg your pardon?", "score": 30 },
        { "id": "t001-c3", "parentId": null, "author": "quiet_neighbour", "body": "Perhaps it simply likes the sun." }
      ],
      "learning": {
        "vocabulary": [
          { "term": "I beg your pardon?", "meaningZh": "你說什麼？（表示驚訝或不滿）", "synonym": "Excuse me?" }
        ],
        "discussionPrompt": "Who do you think moves the gnome? Give one reason.",
        "quiz": [
          {
            "question": "How sure is early_riser about the postman?",
            "options": ["Completely sure", "Only suspicious", "Not interested"],
            "answerIndex": 1,
            "explanationZh": "suspect 和 no proof 表示只是懷疑，沒有證據。"
          }
        ]
      }
    }
  ]
}
```

## 欄位

「必填」的欄位不能省略、不能是 `null`，文字也不能空白。選填的欄位可以省略或填 `null`。

### 最外層

| 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `format` | 是 | 文字 | 固定 `"ecu.thread-pack"` |
| `schemaVersion` | 是 | 整數 | 固定 `1` |
| `packId` | 是 | ID | 這一包的固定編號，換版也不變 |
| `revision` | 是 | 整數 | 從 1 開始，每改一次加 1 |
| `title` | 是 | 文字 | 包名 |
| `language` | 是 | 文字 | 內容的語言代碼，例如 `en`、`en-GB` |
| `visibility` | 是 | 文字 | 固定 `"private"` |
| `fictional` | 是 | 布林 | 虛構內容填 `true`；不要加引號 |
| `collection` | 是 | 文字 | 系列名稱，由內容決定 |
| `threads` | 是 | 陣列 | 1 到 500 篇討論串 |

### 討論串 `threads[]`

| 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `id` | 是 | ID | 同一包內不能重複 |
| `title` | 是 | 文字 | 標題 |
| `category` | 是 | 文字 | 分類，自由取名；同一類請寫得完全一樣 |
| `level` | 是 | 文字 | `A1`、`A2`、`B1`、`B2`、`C1`、`C2` 其中一個 |
| `author` | 是 | 文字 | 發文的帳號名稱 |
| `body` | 是 | 文字 | 內文，可用 `\n` 換行 |
| `score` | 否 | 數字 | 票數，只是顯示用 |
| `comments` | 是 | 陣列 | 0 到 1000 則留言；沒有留言填 `[]` |
| `learning` | 否 | 物件 | 學習內容，見下方 |

### 留言 `comments[]`

所有留言放在同一個陣列，用 `parentId` 表示誰回誰，不要把回覆包在留言裡面。

| 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `id` | 是 | ID | 同一篇內不能重複 |
| `parentId` | 是 | ID 或 `null` | 直接回主文填 `null`；回別人的留言填那則留言的 `id`，要在同一篇裡 |
| `author` | 是 | 文字 | 留言的帳號名稱 |
| `body` | 是 | 文字 | 留言內容 |
| `score` | 否 | 數字 | 票數 |

回覆最多疊 20 層（直接回主文算第 1 層），不能互相繞成一圈。

### 學習內容 `learning`

| 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `vocabulary` | 否 | 陣列 | 單字，每項 `term`（必填）、`meaningZh`（必填）、`synonym`（選填，英文同義說法） |
| `discussionPrompt` | 否 | 文字 | 英文回覆練習的題目 |
| `quiz` | 否 | 陣列 | 閱讀測驗，每題見下表 |

| `quiz[]` 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `question` | 是 | 文字 | 題目 |
| `options` | 是 | 文字陣列 | 至少兩個選項 |
| `answerIndex` | 是 | 整數 | 正確選項的位置，**從 0 開始算** |
| `explanationZh` | 否 | 文字 | 中文解釋，作答後才看得到 |

### ID 規則

1 到 200 個字，前後不能有空白，不能有換行。建議只用英文、數字和 `-`。

## 限制與匯入規則

- 檔案最大 10 MB、500 篇、每篇 1000 則留言、回覆 20 層。
- 有任何一項不對，整包都不會存，畫面會寫出位置，例如 `threads[2].comments[4].parentId`（陣列從 0 開始數）。
- 同一個 `packId`：`revision` 一樣就略過；比較大會先問再更新；比較小會拒絕。
- 這裡沒寫到的欄位會忽略，但匯出原包時會原樣保留。
- 格式不會載入圖片、影片或連結。

## 個人進度備份（ecu.thread-progress，第 1 版）

這是網站自己匯出的另一個檔案，和內容包分開，不需要由 AI 產生。最外層是 `format`、`schemaVersion`、`packId`、`revision`、`exportedAt`、`threads`；每篇有 `threadId`、`read`、`favorite`、`note`、`replies`（`id`、`parentId`、`text`、`at`）和 `quiz`（`key`、`picked`）。先匯入同一個 `packId` 的內容包，再匯入進度；還原時只補上沒有的，不會蓋掉現在的筆記。
