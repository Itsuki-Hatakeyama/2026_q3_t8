#!/usr/bin/env bash
# ============================================================
# 開発環境セットアップ（macOS）
#
# 使い方（プロジェクトのフォルダで実行）:
#   bash scripts/setup.sh
#
# オプション:
#   --no-vscode   VS Code の拡張機能を入れない（別のエディタを使う人向け）
#
# やること（何回実行しても大丈夫）:
#   1. ディスクの空き容量と Git を確認
#   2. Node.js が無い・古い場合は nvm を使って入れる
#   3. npm のパッケージをインストール
#   4. .env を作る（すでにあれば何もしない）
#   5. DB を操作するコードを生成し、ローカルの DB（dev.db）を作る
#   6. VS Code のおすすめ拡張機能を入れる
# ============================================================
set -eo pipefail

# nvm のバージョン（https://github.com/nvm-sh/nvm/releases）
NVM_VERSION="v0.41.0"

# 必要な空き容量（MB）。node_modules だけで 900MB 近くあるため余裕を持たせている
REQUIRED_FREE_MB=2048

INSTALL_VSCODE_EXTENSIONS=1
for arg in "$@"; do
  case "$arg" in
    --no-vscode) INSTALL_VSCODE_EXTENSIONS=0 ;;
    *)
      echo "不明なオプション: $arg" >&2
      exit 1
      ;;
  esac
done

# プロジェクト直下に移動
cd "$(dirname "$0")/.."

step() { printf '\n\033[36m==> %s\033[0m\n' "$1"; }
ok() { printf '  \033[32mOK\033[0m %s\n' "$1"; }
warn() { printf '  \033[33m注意\033[0m %s\n' "$1"; }
fail() {
  printf '  \033[31mエラー\033[0m %s\n' "$1" >&2
  exit 1
}
has() { command -v "$1" >/dev/null 2>&1; }

# Node.js 24.11 以上（25 は Prisma が非対応なので除く）
node_ok() {
  has node || return 1
  node -e 'const [a, b] = process.versions.node.split(".").map(Number);
    process.exit((a === 24 && b >= 11) || a >= 26 ? 0 : 1);'
}

# nvm を読み込む（nvm は set -e と相性が悪いので一時的に外す）
load_nvm() {
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [ -s "$NVM_DIR/nvm.sh" ] || return 1
  set +e
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh" --no-use
  set -e
}

# ------------------------------------------------------------
step "1/6 ディスクの空き容量と Git を確認"
free_mb=$(($(df -Pk . | awk 'NR == 2 { print $4 }') / 1024))
if [ "$free_mb" -lt "$REQUIRED_FREE_MB" ]; then
  fail "ディスクの空きが足りません（空き ${free_mb}MB / 必要 ${REQUIRED_FREE_MB}MB 以上）。不要なファイルを消してから、もう一度実行してください"
fi
ok "空き容量 ${free_mb}MB"

if has git; then
  ok "$(git --version)"
else
  fail "Git が見つかりません。'xcode-select --install' で入れてから、もう一度実行してください"
fi

# ------------------------------------------------------------
step "2/6 Node.js を確認（24.11 以上が必要）"
NODE_INSTALLED_NOW=0
if node_ok; then
  ok "Node.js $(node -v)"
else
  if has node; then
    warn "Node.js $(node -v) は古いので、Node.js $(cat .nvmrc) を入れます"
  else
    warn "Node.js が見つからないので、Node.js $(cat .nvmrc) を入れます"
  fi

  if ! load_nvm; then
    # zsh の設定ファイルが無いと、nvm が自動で設定を書き込めない
    if [ "$(basename "${SHELL:-}")" = "zsh" ] && [ ! -f "$HOME/.zshrc" ]; then
      touch "$HOME/.zshrc"
    fi
    echo "  nvm（Node.js のバージョン管理ツール）$NVM_VERSION をインストールします"
    curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/$NVM_VERSION/install.sh" | bash
    load_nvm || fail "nvm のインストールに失敗しました"
  fi

  set +e
  # .nvmrc のバージョンを入れる（-b: ダウンロードに失敗したとき、ソースからのビルドに切り替えない）
  nvm install -b
  nvm_status=$?
  # 新しいターミナルでもこのバージョンを使う
  nvm alias default "$(cat .nvmrc)" >/dev/null
  set -e
  [ "$nvm_status" -eq 0 ] || fail "Node.js のインストールに失敗しました"
  node_ok || fail "Node.js を入れましたが、バージョンが合いません: $(node -v)"
  ok "Node.js $(node -v) をインストールしました"
  NODE_INSTALLED_NOW=1
fi
ok "npm $(npm -v)"

# ------------------------------------------------------------
step "3/6 npm のパッケージをインストール"
npm ci
ok "インストールしました"

# ------------------------------------------------------------
step "4/6 .env を確認"
if [ -f .env ]; then
  ok ".env はすでにあります（変更しません）"
else
  cp .env.example .env
  ok ".env.example から .env を作りました"
fi

# ------------------------------------------------------------
step "5/6 DB の準備"
# npm の設定で ignore-scripts が有効だと npm ci のときに自動生成されないため、明示的に実行する
npm run db:generate
if npm run db:push; then
  ok "ローカルの DB（dev.db）を準備しました"
else
  warn "DB への反映に失敗しました。ローカルの DB を作り直してよければ次を実行してください:"
  warn "  npx prisma db push --force-reset"
fi

# ------------------------------------------------------------
step "6/6 VS Code の拡張機能"
CODE_CMD=""
if has code; then
  CODE_CMD="code"
elif [ -x "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" ]; then
  CODE_CMD="/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"
fi

if [ "$INSTALL_VSCODE_EXTENSIONS" -eq 0 ]; then
  ok "スキップしました（--no-vscode）"
elif [ -z "$CODE_CMD" ]; then
  warn "VS Code が見つからないのでスキップしました"
  warn "VS Code でこのフォルダを開くと、おすすめ拡張機能のインストールを提案されます"
else
  installed="$("$CODE_CMD" --list-extensions | tr '[:upper:]' '[:lower:]')"
  for ext in $(node -p 'require("./.vscode/extensions.json").recommendations.join("\n")'); do
    ext_lower="$(printf '%s' "$ext" | tr '[:upper:]' '[:lower:]')"
    if printf '%s\n' "$installed" | grep -qx "$ext_lower"; then
      ok "$ext（インストール済み）"
    elif "$CODE_CMD" --install-extension "$ext" >/dev/null; then
      ok "$ext をインストールしました"
    else
      warn "$ext をインストールできませんでした"
    fi
  done
fi

# ------------------------------------------------------------
printf '\n\033[32mセットアップが完了しました！\033[0m\n\n'
if [ "$NODE_INSTALLED_NOW" -eq 1 ]; then
  echo "Node.js を新しく入れたので、ターミナル（VS Code の場合は VS Code ごと）を一度閉じて開き直してください。"
  echo ""
fi
echo "次のコマンドで開発用サーバーを起動できます:"
echo "  npm run dev"
echo "起動したら http://localhost:3000 をブラウザで開いてください。"
