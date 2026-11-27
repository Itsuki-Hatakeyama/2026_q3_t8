# 2026_q3_t8

<!-- プロジェクトの概要を1〜2行で書く -->

## メンバー

| 名前 | GitHub | 担当 |
|---|---|---|
|  |  |  |

## 技術スタック

- 言語：
- フレームワーク：

## セットアップ

```bash
git clone https://github.com/Itsuki-Hatakeyama/2026_q3_t8.git
cd 2026_q3_t8
# 依存関係のインストール手順をここに書く
```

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
