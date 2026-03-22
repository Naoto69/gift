# Cursor / Codex セットアップの記録（セッション要約）

このドキュメントは、Cursor 内の Codex・Agent 周りで行った対応の要約です。同じ症状のときの参照用です。

## 要件・仕様のやり取り（プロジェクト内ドキュメント）

- `gift-idea-tool_requirements.md` — 要件
- `gift-idea-tool_codex_prompt.md` — Codex 向けプロンプト
- `gift-idea-tool_spec_and_codex_prompt.md` — 仕様とプロンプト統合

## 実施した主な対応

### 1. Codex「admin sandbox」エラー（Windows）

- `.codex/config.toml` の `[windows] sandbox` を `elevated` から `unelevated` に変更（管理者サンドボックス初期化失敗の回避）。

### 2. Cursor「Set up Agent sandbox」

- Windows では Agent サンドボックスに WSL2 が必要。WSL・Ubuntu 24.04 の導入と仮想マシンプラットフォーム有効化を実施。
- ユーザー向けに `setup-wsl-ubuntu-admin.ps1`（管理者で DISM / WSL 設定用）を同梱。

### 3. Cursor `sandbox.json`

- `~/.cursor/sandbox.json` およびリポジトリ内 `.cursor/sandbox.json` で `type: insecure_none` を検討（環境により）。

### 4. Codex を WSL で動かす（Cursor 設定）

- `settings.json`: `chatgpt.runCodexInWindowsSubsystemForLinux: true`
- これによりログイン・エージェント処理が WSL 側で動く。

### 5. Codex ログイン `token_exchange_failed`（DNS）

- WSL 内で `auth.openai.com` が名前解決できず失敗。
- `/etc/wsl.conf` で `generateResolvConf = false`、静的 `/etc/resolv.conf`（例: 8.8.8.8 等）で解決。

### 6. 承認ダイアログが出続ける問題

- WSL で動く Codex は **`/root/.codex/config.toml`** を読む。Windows の `%USERPROFILE%\.codex\config.toml` だけでは効かない。
- `approval_policy` / `sandbox_mode` は **`[features]` ではなくトップレベル**が正しい。
- 推奨例: `approval_policy = "never"`、`sandbox_mode = "workspace-write"`、`[sandbox_workspace_write] network_access = true`
- 完全無制限が必要な場合のみ `danger-full-access`（高リスク）。

## リポジトリ内の関連ファイル

- `setup-wsl-ubuntu-admin.ps1` — WSL / 仮想マシンプラットフォーム有効化用（管理者 PowerShell）
- `.cursor/sandbox.json` — Cursor Agent サンドボックス設定（参考）
