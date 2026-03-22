# ギフトアイデア即時提案ツール

条件を入力すると、静的 JSON データからギフト候補をフィルター・スコアリングして上位 10 件を返す Next.js アプリです。  
MVP ではルールベース推薦を採用し、トレンド加点は mock provider で差し替え可能な構成にしています。

## 概要

- Next.js App Router + TypeScript
- Tailwind CSS による日本語 UI
- Zod で入力バリデーション
- Vitest でロジックと API を検証
- ギフトデータは `lib/data/gifts.json`
- OpenAI 連携は任意。未設定でもアプリ全体は動作
- 口コミトレンド特化ページ（`/trend-search`）を追加済み

## セットアップ方法

```bash
npm install
npm run generate:data
```

初回データはすでに生成済みですが、再生成したい場合は `npm run generate:data` を実行してください。

## 環境変数

`.env.local.example` を `.env.local` にコピーして利用します。

```env
OPENAI_API_KEY=
ENABLE_OPENAI_EXPLAIN=false
OPENAI_TREND_MODEL=gpt-4.1-mini
SERPAPI_KEY=
ENABLE_LIVE_TREND_INSIGHTS=true
TREND_AI_PROVIDER=none
XAI_API_KEY=
XAI_BASE_URL=https://api.x.ai/v1
XAI_MODEL=grok-2-latest
```

- `OPENAI_API_KEY`
  OpenAI で理由文を整形したい場合のみ設定します。
- `ENABLE_OPENAI_EXPLAIN`
  `true` にすると OpenAI 呼び出しを有効化します。未設定または `false` の場合はテンプレート文を返します。
- `SERPAPI_KEY`
  口コミトレンド検索で Web の検索結果を取得するための API キーです。未設定時はフォールバック表示になります。
- `TREND_AI_PROVIDER`
  `none | openai | grok` を指定します。`openai` または `grok` を指定すると、検索結果の要約に AI を利用します。
- `XAI_API_KEY`
  `TREND_AI_PROVIDER=grok` のときに利用します。

## 起動方法

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開いてください。

口コミトレンド特化ページは `http://localhost:3000/trend-search` です。

本番ビルド確認:

```bash
npm run build
npm run start
```

## テスト方法

```bash
npm run test
```

対象:

- `tests/scoring.test.ts`
- `tests/filters.test.ts`
- `tests/recommend-api.test.ts`
- `tests/trend-insights-api.test.ts`

## トレンドプロバイダ差し替え方法

`lib/trends/provider.ts` の `TrendProvider` を実装し、`recommendGifts` に注入してください。  
デフォルトでは `MockTrendProvider` を使用しています。

## 将来拡張

- 外部トレンド API との実接続
- 管理画面によるギフトデータ編集
- DB への移行
- お気に入り保存
- アフィリエイト導線の最適化
