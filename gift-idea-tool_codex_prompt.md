# ギフトアイデア即時提案ツール Codex実装指示書

以下をCodexへそのまま渡してください。

```text
あなたはこのリポジトリの実装担当です。
以下の要件に従って、Next.js App Router + TypeScript で「ギフトアイデア即時提案ツール」のMVPを実装してください。

# ゴール
ユーザーが条件を入力すると、静的JSONデータからギフト候補をフィルター・スコアリングし、上位候補を返すWebアプリを作る。
初期版では静的JSON主導で動かし、トレンド連携は差し替え可能なアダプタ設計にする。
外部APIがなくてもアプリ全体が正常動作すること。

# 技術スタック
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Zod
- Vitest
- 必要に応じて OpenAI API（説明文整形のみ、候補選定には使わない）
- データ保存は最初は local JSON
- 将来の Supabase 移行を見越して repository 層を分離する

# 実装ルール
1. 候補選定ロジックはルールベースで実装すること
2. AIは理由文整形のみに使用し、AIなしでもアプリが成立すること
3. 外部トレンド連携は interface を切り、mock provider をデフォルトにすること
4. 例外時も推薦APIは 500 で落とさず、可能なら静的推薦のみ返すこと
5. APIキーは環境変数から読むこと
6. UIは日本語
7. コードは読みやすさ優先で、責務分離を明確にすること

# 実装対象
1. 入力フォーム画面
2. 推薦結果一覧画面
3. 推薦API
4. ギフトJSON
5. スコアリングロジック
6. トレンドプロバイダ interface
7. mock trend provider
8. OpenAI理由文生成ラッパー（オプション）
9. 単体テスト
10. README

# 想定ディレクトリ構成
app/
  page.tsx
  results/page.tsx
  api/
    recommend/route.ts
    trends/route.ts
    health/route.ts

components/
  GiftForm.tsx
  GiftCard.tsx
  Tag.tsx
  Badge.tsx
  EmptyState.tsx

lib/
  schemas/
    input.ts
    gift.ts
    recommend.ts
  data/
    gifts.json
    trend-keyword-map.json
  repository/
    giftRepository.ts
  recommend/
    filters.ts
    scoring.ts
    recommend.ts
    explain.ts
  trends/
    provider.ts
    mockProvider.ts
    types.ts
    mapper.ts
  openai/
    client.ts
    explainGift.ts
  utils/
    format.ts
    env.ts
    logger.ts

tests/
  scoring.test.ts
  filters.test.ts
  recommend-api.test.ts

# 入力仕様
- budgetMin?: number
- budgetMax?: number
- recipientType?: string
- gender?: string
- age?: string
- occasion?: string
- interests?: string[]
- ngTags?: string[]
- trendMode?: boolean

# ギフトデータ仕様
Gift 型:
{
  id: string;
  name: string;
  description: string;
  priceMin: number;
  priceMax: number;
  recipientTypes: string[];
  genders: string[];
  ages: string[];
  occasions: string[];
  interests: string[];
  tags: string[];
  riskTags: string[];
  seasonality: string[];
  trendKeywords: string[];
  reasonTemplate: string;
  cautionTemplate?: string;
  affiliateUrl?: string;
  imageUrl?: string;
  enabled: boolean;
}

# サンプルデータ
- gifts.json を最低 100 件分用意すること
- ただし最初はプログラム生成でもよい
- カテゴリの偏りを避けること
- 最低でも以下カテゴリを含めること:
  - お菓子
  - 飲み物
  - コスメ
  - 日用品
  - 雑貨
  - 文房具
  - メンズ小物
  - 家電小物
  - 体験ギフト
  - ベビー向け

# 推薦ロジック
フィルター順:
1. enabled=true
2. 予算条件
3. 相手条件
4. 用途条件
5. NG条件による除外または減点
6. スコアリング
7. スコア順ソート
8. 上位10件返却

基本加点:
- 予算一致 +30
- 関係性一致 +20
- 性別一致 +10
- 年代一致 +10
- 用途一致 +15
- 趣味一致 +20
- 無難タグ +10
- 実用タグ +10

減点:
- NG一致 -30
- 好みが分かれる -15

トレンド加点:
- trendMode=true の時のみ適用
- trendKeywords と trend keyword map の一致度に応じて +5〜+25
- 外部トレンド未取得時は 0 点でよい

# AI理由文
- explain.ts で、候補ごとに理由文を整形する関数を実装する
- OpenAI APIキーがない場合は reasonTemplate をそのまま返す
- Structured Output を前提にしたレスポンス設計にする
- 返却形式:
  {
    "reason": string,
    "caution": string
  }

# 画面仕様
トップ画面:
- タイトル
- サブ説明
- 条件入力フォーム
- 推薦ボタン

結果画面:
- 上位候補一覧
- 各カードに以下を表示
  - 商品名
  - 価格帯
  - タグ
  - バッジ
  - 理由
  - 注意点
- 候補なし時の EmptyState

# API仕様
POST /api/recommend
request body:
{
  "budgetMin": 3000,
  "budgetMax": 5000,
  "recipientType": "friend",
  "gender": "female",
  "age": "20s",
  "occasion": "birthday",
  "interests": ["beauty"],
  "ngTags": ["food_ng"],
  "trendMode": true
}

response:
{
  "meta": {
    "total": number,
    "trendMode": boolean,
    "generatedAt": string
  },
  "items": [
    {
      "id": string,
      "name": string,
      "score": number,
      "priceMin": number,
      "priceMax": number,
      "tags": string[],
      "badges": string[],
      "reason": string,
      "caution": string
    }
  ]
}

GET /api/trends
- 現時点では mock provider の結果を返す

GET /api/health
- { ok: true } を返す

# バリデーション
- Zod で request validation
- 不正入力は 400 を返す
- budgetMin > budgetMax はエラー
- interests / ngTags は重複削除

# テスト
最低限以下を実装:
- scoring.test.ts
  - 予算一致で加点される
  - NGで減点される
  - trendMode false で加点されない
- filters.test.ts
  - budget filter
  - recipient filter
  - enabled filter
- recommend-api.test.ts
  - 正常系
  - 入力不正
  - 候補なし

# UI要件
- シンプルで見やすい
- モバイル対応
- Tailwind で実装
- アクセシビリティを最低限担保
- ローディング状態、エラー状態を表示

# READMEに書く内容
- 概要
- セットアップ方法
- 環境変数
- 起動方法
- テスト方法
- 将来拡張
- トレンドプロバイダ差し替え方法

# 環境変数
.env.local.example を作成:
OPENAI_API_KEY=
ENABLE_OPENAI_EXPLAIN=false

# 実装優先順
1. 型定義・Zod schema
2. gifts.json
3. filters / scoring / recommend
4. /api/recommend
5. フォームUI
6. 結果画面
7. tests
8. README
9. trends provider
10. OpenAI explain

# 完了条件
- npm run build が通る
- npm run test が通る
- フォーム入力から推薦結果が表示される
- OpenAI APIキーなしでも動作する
- 外部トレンドなしでも動作する

# 実装後にやること
- 最後に、このリポジトリへ加えた変更内容の要約
- 実装したファイル一覧
- 未実装項目
- 次にやるべき改善3件
を報告すること
```

## 追加メモ

```text
重要:
- まずはMVPを完成させ、外部API実接続は mock provider で置き換えてください
- DBは導入しないでください。local JSON で完結させてください
- デザイン凝りすぎ不要。ロジックと保守性を優先してください
- 破壊的リファクタは避け、小さく動く単位で実装してください
```
