# Firebase cloud backup — optional phase 1

Opt-in manual cloud snapshots, not automatic cross-device sync. Existing local data and JSON import/export unchanged.

1. In https://console.firebase.google.com/ create/select a project and register a Web app. Enable Authentication > Email/Password.
2. Create a Firestore database. Never enable unrestricted test rules for production.
3. Deploy firebase/firestore.rules and firebase/firestore.indexes.json to the intended project (review existing rules before replacing unrelated rules). firebase/firebase.json is a CLI config example. Do not put service-account credentials in the public repository.
4. Copy Web app config as JSON to settings on each device, or put the public config in js/firebase-config.js to share one project. Add the GitHub Pages host to Auth authorized domains if needed. Access depends on Authentication and Security Rules, not hiding public Web config.
5. Sign in with same account, check cloud revision, download existing backup before replacing it, or preview merge using existing import controls.
6. Test disposable accounts/data: upload, download, account isolation, concurrent overwrite rejection, import preview, sign out and restore from JSON. Do not enable automatic sync before conflict handling is verified.

Snapshot cap 4 MiB UTF-8, divided into chunks below 1 MiB. Private studio notes and custom material included; imported book text optional and off by default. Original PDFs, recording/video blobs and keys outside legacy device backup remain local. One latest revision, not unlimited history. Local merge preserves existing conflicting records (including RPG state); not exact cross-device reconciliation. Do not upload another person's local data on a shared device. Actual usage may incur Firebase charges.

Phase 2: per-record merge rules for vocabulary, attempts, book positions, cases and NPC state; conflict review, opt-in automatic sync, account-local isolation, backup version history and optional binary file storage. Test before real personal data.
