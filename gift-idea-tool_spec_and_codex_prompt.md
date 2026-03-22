# ギフトアイデア即時提案ツール 要件定義書 + Codex実装指示書

## 要件定義書

### 1. システム名
ギフトアイデア即時提案ツール

### 2. 目的
ユーザーが入力した条件に応じて、短時間で「外しにくいギフト候補」を提示する。  
初期版では静的JSONデータを用いたフィルター・スコアリングで推薦し、拡張版で「最新」「バズ」「急上昇」要素を加点して提案精度と鮮度を高める。

### 3. 背景
一般ユーザーは以下の課題を持つ。
- 予算内で何を選べばよいか分からない
- 相手との関係性や年齢に合う無難な品を探したい
- 最近人気のものも知りたい
- ECサイトを何個も見比べるのが面倒

本ツールは、まず「選択肢を絞る」ことに価値を置く。

### 4. 想定ユーザー
- 個人ユーザー
  - 誕生日
  - お礼
  - 記念日
  - 手土産
  - 送別
- 将来拡張
  - 法人の手土産選定
  - EC送客
  - アフィリエイト導線

### 5. 提供価値
- 条件入力から数秒で候補提示
- 失敗しにくい候補の優先表示
- 「今っぽさ」を補助情報として提示
- AIに丸投げせず再現性ある推薦

### 6. スコープ

#### 6-1. 初期スコープ（MVP）
- 条件入力フォーム
- 静的JSONからの候補抽出
- スコアリングによる並び替え
- 上位候補一覧表示
- おすすめ理由の表示
- 「最新/バズ」はモックまたは簡易スコアで対応可能

#### 6-2. 拡張スコープ
- Yahoo!ショッピング急上昇キーワード連携
- 楽天ランキング連携
- トレンド辞書による加点
- 管理画面
- アフィリエイトリンク出し分け
- お気に入り保存
- ギフト候補履歴

#### 6-3. 非スコープ
- 決済機能
- 在庫保証
- 発送管理
- ログイン必須の会員基盤
- レコメンドの完全自動学習化

### 7. ユースケース
- 予算 3,000〜5,000 円、相手が女性の友人、用途が誕生日、趣味が美容で入力し、候補一覧を取得する
- 「無難」「実用的」「消耗品」を好む条件で絞り込み、失敗しにくい候補を見る
- 通常候補に加え、「最近人気」のついた候補を見る
- 管理者がギフトJSONデータを更新する
- 管理者がトレンドキーワード辞書を更新する

### 8. 機能要件

#### 8-1. 入力機能
- 予算下限
- 予算上限
- 相手との関係性（恋人 / 友人 / 同僚 / 親 / 子ども / その他）
- 性別（男性 / 女性 / 指定なし）
- 年代（10代 / 20代 / 30代 / 40代 / 50代以上 / 指定なし）
- 用途（誕生日 / お礼 / 記念日 / 手土産 / 送別 / クリスマス / 母の日 / 父の日）
- 趣味・好み（美容 / 食品 / コーヒー / お酒 / 文房具 / 雑貨 / ガジェット / 自宅時間 / 仕事用 / 子育て）
- NG条件（香り物NG / 食べ物NG / 甘いものNG / サイズが必要な物NG / 重い物NG / 好みが分かれるものNG）

#### 8-2. 推薦機能
- 条件に合うギフト候補を抽出すること
- スコア順に並べること
- 上位 10 件を返すこと
- 各候補に理由文を付けること
- 各候補にタグを表示すること

#### 8-3. トレンド補助機能
- 内部で保持する trend score を加味できること
- トレンド加点の有無を切り替えられること
- 「人気」「急上昇」「定番」などのラベルを表示できること

#### 8-4. 管理機能
- ギフトデータ追加
- ギフトデータ編集
- タグ更新
- トレンド辞書更新

#### 8-5. API機能
- 条件入力を受けて候補一覧を返す推薦API
- トレンドデータ取得API
- 管理用更新API（将来）

### 9. 非機能要件
- 1回の推薦結果は 2 秒以内を目標
- JSONベースMVPでは 1 秒以内を理想
- 外部トレンドAPIが失敗しても、静的推薦は継続可能であること
- 推薦ロジック、外部連携、表示ロジックを分離すること
- JSONからDBへ移行しやすい構造であること
- APIキーは環境変数で管理
- サーバー側でのみ外部APIを呼ぶ
- スコアリング関数に単体テストを持つ
- 推薦APIに統合テストを持つ

### 10. 画面要件
- トップ画面: サービス説明、条件入力フォーム、「おすすめを表示」ボタン
- 結果画面: 商品名、想定価格帯、タグ、おすすめ理由、注意点、ラベル、外部リンク
- 管理画面（将来）: ギフト候補一覧、検索、編集、追加、トレンド辞書編集

### 11. データ要件

#### 11-1. ギフトデータ構造
```ts
type Gift = {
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
};
```

#### 11-2. トレンド辞書構造
```ts
type TrendKeywordMap = {
  keyword: string;
  mappedTags: string[];
  mappedInterests: string[];
  scoreBoost: number;
  source: "yahoo" | "rakuten" | "google_trends" | "manual";
};
```

#### 11-3. 入力条件構造
```ts
type UserInput = {
  budgetMin?: number;
  budgetMax?: number;
  recipientType?: string;
  gender?: string;
  age?: string;
  occasion?: string;
  interests?: string[];
  ngTags?: string[];
  trendMode?: boolean;
};
```

### 12. 推薦ロジック要件
1. enabled = true のみ対象
2. 予算条件で絞る
3. 相手条件で絞る
4. 用途条件で絞る
5. NG条件で除外または減点
6. スコアリング
7. スコア順でソート
8. 上位 N 件返却

基本スコア:
- 予算一致: +30
- 関係性一致: +20
- 性別一致: +10
- 年代一致: +10
- 用途一致: +15
- 趣味一致: +20
- 無難タグ: +10
- 実用タグ: +10
- NGリスク: -30
- 好みが分かれる: -15

トレンド加点:
- 外部トレンドキーワードと `trendKeywords` の一致で加点
- 一致タグ数に応じて +5 〜 +25
- トレンドデータ未取得時は 0 点

AI利用方針:
- AIは説明文生成のみに使う
- 候補選定はルールベースにする
- AI返却は JSON Schema 準拠で受ける

### 13. API要件
- `POST /api/recommend`
- `GET /api/trends`
- `GET /api/health`

### 14. バリデーション要件
- 予算下限・上限は 0 以上
- 予算下限 > 予算上限 はエラー
- interests と ngTags は重複除去
- 未入力時は「指定なし」として扱う
- 不正 enum 値は 400 を返す

### 15. ログ・分析要件
- 入力条件
- 推薦件数
- 上位 3 件
- エラー内容
- 外部トレンド取得成否

個人情報は保存しない設計を基本とする。

### 16. 受け入れ条件
- 入力フォームから推薦結果を取得できる
- JSONデータから 100 件以上の候補を扱える
- スコア順で並ぶ
- NG条件が反映される
- trendMode の ON/OFF が動作する
- 外部トレンドなしでも壊れない
- テストが通る
- 本番ビルドできる

---

## Codex実装指示書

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
