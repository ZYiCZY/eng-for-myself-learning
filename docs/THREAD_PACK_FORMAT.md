# ECU 串文內容包格式（ecu.thread-pack，第 1 版和第 2 版）

這份說明給人看，也可以整份貼給任何 AI，請它照格式產生內容包。產生的檔案在 ECU 網站的 Threads Library →「私人」→「匯入內容包」選取即可，內容只存在使用者自己的瀏覽器。

## 目前支援的版本

- `schemaVersion` 1：純文字，交付一個 `.json`。沒有圖片就用這個，最簡單。
- `schemaVersion` 2：多了 `assets`、`attachments`、`mediaSlots`。只有空位、沒有圖片檔時仍然交付 `.json`；真的附上圖片檔時交付 ZIP。
- 沒有拿到圖片檔就不要寫 `assets`，也不要編造圖片或網址；想建議放圖的地方請用 `mediaSlots`。
- 互動回覆用另一種檔案 `ecu.interaction-response`（第 1 版），不要放進內容包。見最後一段。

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
| `schemaVersion` | 是 | 整數 | `1` 或 `2` |
| `packId` | 是 | ID | 這一包的固定編號，換版也不變；`ecu.local` 保留給網站 |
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

### 圖片（只有第 2 版，全部選填，不填等於 `[]`）

最外層 `assets[]`，最多 500 張：

| 欄位 | 必填 | 型別 | 說明 |
| --- | --- | --- | --- |
| `id` | 是 | ID | 同一包內不能重複 |
| `path` | 是 | 文字 | `assets/檔名.webp`；檔名只用英文、數字、空格、`-`、`_`，不能是網址或其他資料夾 |
| `mimeType` | 是 | 文字 | `image/jpeg`、`image/png`、`image/webp`，要和副檔名、實際內容一致 |
| `aiGenerated` | 否 | 布林 | AI 生成的圖填 `true`，畫面會標示 |

討論串和留言都可以有 `attachments[]`，每處最多 30 張：`assetId`（必填，要在 `assets` 裡）、`caption`（英文圖說）、`alt`（英文圖片說明）、`slotId`（選填，要在同一篇的 `mediaSlots` 裡）。

討論串可以有 `mediaSlots[]`，表示建議放圖的空位：`id`、`label` 必填，`status` 填 `"empty"`。空位平常不顯示，使用者按「加照片」才看得到；有沒有放圖以 `attachments` 和使用者加的照片為準。

```text
"assets": [{ "id": "photo-01", "path": "assets/photo-01.webp", "mimeType": "image/webp" }]
"attachments": [{ "assetId": "photo-01", "caption": "The garden at dawn.", "alt": "A gnome beside a shed.", "slotId": "t001-s1" }]
"mediaSlots": [{ "id": "t001-s1", "label": "Photo of the gnome", "status": "empty" }]
```

### ZIP 圖片包

檔案放在 ZIP 最外層，不要多包一層資料夾：

- `manifest.json`：`{"format":"ecu.thread-bundle","schemaVersion":2,"threadsFile":"threads.json"}`
- `threads.json`：完整的第 2 版內容包
- `assets/`：剛好是 `assets[]` 列出的檔案，不能少也不能多

ZIP 最大 30 MB，解開最大 100 MB；每張圖最大 10 MB、4000 萬像素。也可以不壓縮，匯入時把 JSON 和圖片一起選取。更新同一包時，沒變的圖片可以只給 JSON，網站會沿用原本的圖。

### ID 規則

1 到 200 個字，前後不能有空白，不能有換行。建議只用英文、數字和 `-`。

## 限制與匯入規則

- JSON 最大 10 MB、500 篇、每篇 1000 則留言、回覆 20 層。
- 有任何一項不對，整包都不會存，畫面會寫出位置，例如 `threads[2].comments[4].parentId`（陣列從 0 開始數）。
- 同一個 `packId`：`revision` 一樣就略過；比較大會先問再更新；比較小會拒絕。
- 這裡沒寫到的欄位會忽略，但匯出原包時會原樣保留。
- 不會載入網址上的圖片、影片或連結；SVG、HTML 和其他檔案類型會拒絕。
- 使用者自己加的照片、留言和筆記另外存，更新內容包不會動到。

## 個人進度備份（ecu.thread-progress，第 1 版）

這是網站自己匯出的另一個檔案，和內容包分開，不需要由 AI 產生。最外層是 `format`、`schemaVersion`、`packId`、`revision`、`exportedAt`、`threads`；每篇有 `threadId`、`read`、`favorite`、`note`、`replies`（`id`、`parentId`、`text`、`at`）、`quiz`（`key`、`picked`）和 `photos`（圖片描述練習：`key`、`text`、`words`）。先匯入同一個 `packId` 的內容包，再匯入進度；還原時只補上沒有的，不會蓋掉現在的筆記。

## 互動回覆（ecu.interaction-request／response，第 1 版）

使用者在私人論壇發文後，可以把選好的幾則帶去給外部 AI，再把回覆匯入。網站不會自動送出，也不呼叫 AI。

請求檔由網站產生：`format`、`schemaVersion`、`requestId`、`collection`、`allowedAuthors`（可以出場的角色）、`items[]`。每項有 `packId`、`threadId`、`targetCommentId`（主文是 `null`）、`targetType`（`thread` 或 `comment`）、`author`、`body`、`context`（`threadTitle`、`threadBody`、`comments[]`）。

AI 只回一個 JSON：

```text
{"format":"ecu.interaction-response","schemaVersion":1,"requestId":"照抄","replies":[
  {"id":"r1","packId":"照抄","threadId":"照抄","parentId":"照抄 targetCommentId","author":"角色名","body":"英文回覆","score":0}
],"reactions":[
  {"packId":"照抄","threadId":"照抄","targetCommentId":"照抄 targetCommentId","likeCount":7}
]}
```

- `parentId` 是請求裡的 `targetCommentId`（主文填 `null`），或同一個檔案裡另一則回覆的 `id`。
- 一次最多 200 則，`id` 不能重複；`author` 最多 60 個字、`body` 最多 10000 個字；`score` 選填。
- `reactions` 選填：使用者選中的那幾則各收到多少模擬愛心。`targetCommentId` 一定是請求裡的 `targetCommentId`（主文填 `null`），不能指向 AI 新寫的回覆或其他留言；同一則只寫一次。
- `likeCount` 是那一則的總數，0 以上的整數，不是增加量。重匯不會累加；數字不同會換成新的總數；比較舊的請求不會蓋掉比較新的。有 `reactions` 時 `replies` 可以是空的。
- 愛心數要自然、有高有低：多數只有幾個，偶爾一則特別受歡迎，不要每則都爆紅。`score` 是 ▲ 分數，和愛心無關。
- 不能用使用者自己的帳號當 `author`；`allowedAuthors` 以外的角色要使用者同意。
- 有一項不對就整份不存。同一則再匯入一次會略過；`id` 相同但內容不同會拒絕；要回覆的那一則已經刪除就不會匯入，也不會改掛到別處。

## 完整備份（ecu.private-backup，第 1 版）

網站自己匯出的 ZIP，不需要由 AI 產生：`manifest.json`、`data.json`（內容包、進度、照片資料、身分、貼文、草稿、回覆、通知、愛心 `likes`、模擬愛心 `simulatedLikes`；舊備份沒有這兩項也能還原）和 `media/<SHA-256>.<副檔名>`。最大 300 MB。沒有加密。還原前會先列出新增和衝突的數量。
