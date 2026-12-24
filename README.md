# くらしガイド（React + Node.js + Firebase）

外国人留学生向け生活情報 Web アプリ ／ ポートフォリオ制作Ⅱ ／ w250754 ZAY LIN NAUNG

## 使っている技術
| 技術 | 役割 | ファイル |
|---|---|---|
| React | すべての画面（ホーム・検索・市役所・ゴミ・アルバイト・防災） | `src/` |
| Node.js | ビルド、サーバー、API（`/api/search` `/api/jobs`） | `build.mjs` `server/server.js` |
| Firebase | Hosting（公開）、Firestore（お知らせ・ご意見） | `src/lib/firebase.js` `firestore.rules` `firebase.json` |

すべての画面を React で作っています。
画面は API を使わずに動きます（Firebase Hosting は静的ファイルだけを配信するため）。

## 動かし方 / run လုပ်နည်း
- すぐ見る: `dist/index.html` をパソコンのブラウザで開く（npm は不要）
- 開発: Node.js を入れて、このフォルダで
  ```
  npm install
  npm run build
  npm start        # http://localhost:3000
  ```

## Firebase の設定（自分の Google アカウントで）
1. https://console.firebase.google.com でプロジェクトを作る
2. 「ウェブアプリを追加」して、表示される `apiKey` と `projectId` を `src/firebase-config.js` に入れる
3. 「Firestore Database」を作成する
4. ターミナルで
   ```
   npx firebase-tools login
   npx firebase-tools use --add
   npm run deploy
   ```
5. お知らせ: コンソールでコレクション `news` を作り、文字列フィールド `text` を持つドキュメントを追加する
6. ご意見: コレクション `feedback` に入る

注意: `apiKey` はブラウザに公開される値です。安全は `firestore.rules` で守ります。ご意見は誰でも送れるので、いたずら投稿が来る可能性があります。

### မြန်မာလို အကျဉ်း
Firebase console မှာ project ဆောက် → web app ထည့် → `apiKey`, `projectId` ကို `src/firebase-config.js` ထဲထည့် → Firestore Database ဖန်တီး → အပေါ်က command ၃ ကြောင်း run ပါ။

## データ
- 市区町村名: Geolonia 住所データ (CC BY 4.0)
- ゴミ収集日: japan-gomi-data (CC BY 4.0) ほか
