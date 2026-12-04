#!/usr/bin/env bash
# 開発環境セットアップ（macOS）
# 使い方: プロジェクトのフォルダで `bash scripts/setup.sh`
#
# 1. Node.js が無い・古い場合は nvm で入れる
# 2. npm のパッケージをインストールする
set -eo pipefail
cd "$(dirname "$0")/.."

NVM_VERSION="v0.41.0"

# Node.js 24.11 以上か（25 は Prisma が非対応なので除く）
node_ok() {
  command -v node >/dev/null 2>&1 &&
    node -e 'const [a, b] = process.versions.node.split(".").map(Number);
      process.exit((a === 24 && b >= 11) || a >= 26 ? 0 : 1);'
}

if node_ok; then
  echo "Node.js $(node -v) が入っています"
else
  echo "Node.js $(cat .nvmrc) を入れます"
  export NVM_DIR="$HOME/.nvm"
  if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    # zsh の設定ファイルが無いと、nvm が自動で設定を書き込めない
    [ -f "$HOME/.zshrc" ] || touch "$HOME/.zshrc"
    curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/$NVM_VERSION/install.sh" | bash
  fi
  set +e # nvm は set -e と相性が悪いので一時的に外す
  . "$NVM_DIR/nvm.sh"
  nvm install -b # .nvmrc のバージョンを入れる
  nvm alias default "$(cat .nvmrc)"
  set -e
  node_ok || {
    echo "Node.js のインストールに失敗しました" >&2
    exit 1
  }
  NODE_INSTALLED_NOW=1
fi

npm ci
# DB の型を生成する（TypeScript のチェックとビルドに必要）
# npm の設定によっては npm ci のときに自動で実行されないため、明示的に実行する
npm run db:generate

echo ""
echo "セットアップが完了しました。npm run dev で起動できます（http://localhost:3000）"
if [ -n "$NODE_INSTALLED_NOW" ]; then
  echo "※ Node.js を新しく入れたので、ターミナルを開き直してから実行してください"
fi
