# ドパガキ対策ゲーム

スマホを触らなかった日数に応じて、ガチャで高レアのキャラが出やすくなるWebゲーム。
ガチャ・対戦といった「ドーパミン要素」を、スマホ依存を減らす方向に使います。

## ゲームの流れ（1週間）

1. 自分で決めた時間帯（最低5時間）にスマホを触らない
2. 守れた日数が多いほど、ガチャの高レア排出率が上がる
3. 週1回だけガチャを引き、十二支＋猫のキャラを1体獲得する
4. 獲得したキャラで、同じランクの他ユーザーと対戦する
5. 勝利数がたまるとランクが上がる（ドパガキ → クソガキ → ガキ → セロガキ）
6. 月曜4:00に週がリセットされる

## 主な機能（MVP）

| 機能 | 内容 |
|---|---|
| 計測 | 目標時間帯に開始・終了ボタンを押して、スマホを触らなかったことを記録する |
| ガチャ | 週1回。達成日数（1〜7日）に応じて G / S / A / B / C / D の排出率が変わる |
| 対戦 | 同じランクの他ユーザーと非同期で対戦。合計ポイントが高い方が勝ち |
| ランク | 勝利数で昇格する4段階のランク |

## ドキュメント

- [MVP要件定義書](./requirements)：ルール・画面構成・未決事項

## 進行状況

| 項目 | 状態 |
|---|---|
| MVP要件定義 | 完了（未決事項あり） |
| DB設計 | 進行中 |
| キャラデザ | 進行中 |
| 相性・基礎ポイントなどのバランス調整 | 進行中 |
| 実装 | 着手（土台のみ） |

## メンバー

| 名前 | GitHub | 担当 |
|---|---|---|
|  |  |  |

## 技術スタック

| 用途 | 使うもの |
|---|---|
| 言語 | TypeScript |
| フレームワーク | Next.js 16（App Router）。画面と API を1つのプロジェクトで書く |
| 見た目 | Tailwind CSS v4 |
| DB | Prisma 7 + SQLite（ローカル開発用。本番環境の DB は未定） |
| テスト | Vitest |
| コードチェック・整形 | ESLint / Prettier |

## セットアップ

ターミナルで次を実行する（Mac 用）。

```bash
git clone https://github.com/Itsuki-Hatakeyama/2026_q3_t8.git
cd 2026_q3_t8
bash scripts/setup.sh
```

`scripts/setup.sh` は、Node.js が無い・古い場合に nvm で Node.js 24 を入れてから、npm のパッケージをインストールする。何回実行しても大丈夫なので、`git pull` のあとでパッケージが変わったときも、もう一度実行すればよい。

終わったら `npm run dev` で起動し、http://localhost:3000 を開く。
（Node.js を新しく入れた場合は、先にターミナルを開き直す）

DB を使う作業をするときは、追加で次を実行してローカルの DB を作る。

```bash
cp .env.example .env
npm run db:push   # prisma/schema.prisma の設計で dev.db を作る
npm run db:seed   # キャラマスタ（13体）を入れる
```

`git pull` で `prisma/schema.prisma` が変わったときは、`npm run db:generate` → `npm run db:push` → `npm run db:seed` の順に実行し直す（順番を変えるとエラーになる）。

### よく使うコマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発用サーバーを起動 |
| `npm test` | テストを実行 |
| `npm run lint` | コードのチェック |
| `npm run format` | コードの整形 |
| `npm run typecheck` | 型チェック |
| `npm run build` | 本番用ビルド |
| `npm run db:generate` | `prisma/schema.prisma` から DB の型を作り直す |
| `npm run db:push` | `prisma/schema.prisma` の変更を DB に反映 |
| `npm run db:seed` | キャラマスタ（13体）を DB に入れる（何回実行しても大丈夫） |
| `npm run db:studio` | DB の中身をブラウザで見る |

## フォルダ構成

```
.
├── prisma/
│   ├── schema.prisma       DB の設計（users / characters / weekly_cycles / focus_logs / battle_logs）
│   └── seed.ts             キャラマスタの初期データ（npm run db:seed）
├── public/
│   └── characters/         キャラ画像を置く
├── src/
│   ├── app/                画面と API（フォルダ名がそのまま URL になる）
│   │   ├── page.tsx        index（/）
│   │   ├── signup/ signin/ profile/ home/ measure/ gacha/ battle/
│   │   └── api/            API（各フォルダの route.ts）
│   ├── components/         複数の画面で使う部品
│   ├── lib/
│   │   ├── game/           ゲームのルール（下の表）
│   │   ├── db.ts           DB への接続
│   │   └── auth.ts         ログイン状態の取得（認証方式が決まったら実装）
│   └── generated/          Prisma が自動生成する（コミットしない）
├── requirements            MVP要件定義書
└── package.json など        設定ファイル
```

### 画面と API

| 画面 | URL | API |
|---|---|---|
| index | `/` | |
| signup | `/signup` | `POST /api/auth/signup` |
| signin | `/signin` | `POST /api/auth/signin`、`POST /api/auth/signout` |
| プロフィール | `/profile` | `PUT /api/profile` |
| home | `/home` | |
| 計測 | `/measure` | `POST /api/measurements/start`、`POST /api/measurements/end` |
| ガチャ | `/gacha` | `POST /api/gacha` |
| 対戦 | `/battle` | `POST /api/battle` |

画面は仮表示、API は「未実装（501）」を返すだけの状態。各ファイルのコメントに実装する内容を書いてある。

### ゲームのルール（`src/lib/game/`）

要件定義書のルールを、画面や DB に依存しない関数にまとめている。テストは同じフォルダの `*.test.ts`。

| ファイル | 内容 | 要件定義書 |
|---|---|---|
| `gameTime.ts` | ゲーム日・ゲーム週（4:00 区切り、JST） | 3.1 |
| `measurement.ts` | 目標時間帯のチェック、達成の判定、達成日数 | 3.2 |
| `characters.ts` | キャラとティア | 3.3 表3-1 |
| `gacha.ts` | 排出率、ガチャを引けるか、抽選 | 3.3 表3-2 |
| `rank.ts` | ランクと昇格 | 3.4 |
| `battle.ts` | 勝敗、対戦相手の選び方 | 3.5 |
| `balance.ts` | 基礎ポイント・NPC（**仮の値**。バランス調整で決まったら差し替え） | — |

## 開発の流れ

1. main を最新にする
   ```bash
   git switch main
   git pull
   ```
2. 作業用ブランチを作る
   ```bash
   git switch -c feature/作業内容
   ```
3. 作業してコミットする
   ```bash
   git add .
   git commit -m "feat: ログイン画面を追加"
   ```
   push する前に `npm run lint`・`npm run format`・`npm test` を実行しておくと、CI で落ちにくい
4. push して GitHub で Pull Request を作る
   ```bash
   git push -u origin feature/作業内容
   ```
5. 自動チェック（CI）が通ったら自分でマージしてOK
6. マージ後は main に戻って `git pull`

## ルール

### ブランチ名

| 種類 | 例 |
|---|---|
| 機能追加 | `feature/login-page` |
| バグ修正 | `fix/header-layout` |
| ドキュメント | `docs/readme` |

### コミットメッセージ

`種類: 内容` の形で書く。

- `feat:` 機能追加
- `fix:` バグ修正
- `docs:` ドキュメント
- `style:` 見た目・フォーマットのみ
- `refactor:` 動作を変えない整理
- `chore:` 設定など

### 注意

- main に直接 push しない（設定でブロック済み）
- `.env` やパスワードはコミットしない
- コンフリクトしたら一人で悩まずチームに相談
