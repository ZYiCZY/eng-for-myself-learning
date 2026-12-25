# ECU 跨裝置同步

1. 使用 Firebase Spark 專案，註冊 Web App。開啟 Authentication 的 Google 登入，在授權網域加入 zyiczy.github.io。可另啟用 Email/Password。
2. 建立預設 Firestore 資料庫，使用正式模式。合併 firebase/firestore.rules 後發布，若專案另有服務，保留其規則並確認沒有全域公開授權。先測試未登入及其他 UID 都不能讀寫自己的文件。
3. 將 Web 公開設定寫入 js/firebase-config.js 的 FIREBASE_CONFIG（不要使用管理員憑證），或於每台裝置的「備份與資料管理」輸入設定 JSON。只在自己的瀏覽器使用。
4. 先在主要裝置下載裝置 JSON，連接 Firebase、Google 登入、開啟自動同步。確認完成，再用第二台裝置同帳號登入並啟用。檢查更新，選擇雲端並重新整理。若兩端都已修改，先下載舊版再選擇版本。帳號切換請使用不同瀏覽器設定檔，登出保留本機資料並暫停同步。
5. 上線前用兩台裝置測試英語島訊息、單字、離線修改後重連、同時修改、登出及原有快照備份。使用 node scripts/live-sync-test.mjs 及 node scripts/island-chat-test.mjs 執行離線測試。

前景每分鐘檢查 6 份文件，回到頁面或恢復連線也會檢查。換裝置前可點立即同步。單項上限 900 KB。雲端變更需確認後重新載入。此版不自動同步教材、私人檔案、書籤、影音、收藏或其他未列出的紀錄。手動快照資料分開保存。請勿同時開多個編輯頁。配對擴充只套用手機自由輸入，原有選項及危機處理優先。
