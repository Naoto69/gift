"use client";

import { useCallback, useState, type FormEvent } from "react";

import { trendInsightsResponseSchema, type TrendInsightsResponse } from "@/lib/schemas/trendInsights";

const INITIAL_QUERY = "ハンドクリーム";

const MOMENTUM_LABEL: Record<TrendInsightsResponse["momentum"], string> = {
  up: "上昇中",
  steady: "安定",
  down: "落ち着き",
};

const SENTIMENT_LABEL: Record<TrendInsightsResponse["snippets"][number]["sentiment"], string> = {
  positive: "好意的",
  neutral: "中立",
  mixed: "賛否あり",
};

export function TrendSearchClient() {
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [data, setData] = useState<TrendInsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const runSearch = useCallback(async (nextQuery: string) => {
    const normalized = nextQuery.trim();
    if (!normalized) {
      setError("検索語を入力してください。");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/trend-insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: normalized,
          maxResults: 6,
        }),
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error ?? "口コミトレンドの取得に失敗しました。");
      }

      const parsed = trendInsightsResponseSchema.parse(json);
      setData(parsed);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "予期しないエラーが発生しました。");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query);
  };

  return (
    <section className="space-y-6">
      <form className="card-surface rounded-[28px] p-5 sm:p-7" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">口コミトレンド検索</h2>
          <p className="text-sm leading-7 text-[color:var(--muted)]">
            商品名を入力すると、口コミベースでトレンド・魅力・注意点をまとめて表示します。
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="field sm:flex-1"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="例: 電動歯ブラシ"
              value={query}
            />
            <button className="button-primary min-w-[180px]" disabled={isLoading} type="submit">
              {isLoading ? "分析中..." : "口コミを分析"}
            </button>
          </div>
        </div>
      </form>

      {error ? (
        <section className="card-surface rounded-[24px] border border-red-200 p-6">
          <p className="font-medium text-red-700">分析に失敗しました</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </section>
      ) : null}

      {!error && !isLoading && data ? (
        <section className="space-y-5">
          <article className="card-surface rounded-[28px] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="chip w-fit">検索語: {data.query}</p>
                <p className="text-lg font-semibold">{data.summary}</p>
                <p className="text-xs text-[color:var(--muted)]">
                  更新: {new Date(data.generatedAt).toLocaleString("ja-JP")} / モード:{" "}
                  {data.mode === "live" ? "ライブ検索" : "フォールバック"}
                </p>
              </div>
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/80 px-4 py-3 text-right">
                <p className="text-xs text-[color:var(--muted)]">トレンドスコア</p>
                <p className="text-3xl font-semibold">{data.trendScore}</p>
                <p className="text-xs text-[color:var(--muted)]">{MOMENTUM_LABEL[data.momentum]}</p>
              </div>
            </div>
          </article>

          <div className="grid gap-4 lg:grid-cols-2">
            <article className="card-surface rounded-[24px] p-6">
              <h3 className="text-lg font-semibold">魅力ポイント</h3>
              <ul className="mt-3 space-y-2 text-sm leading-7 text-[color:var(--text)]">
                {data.attractionPoints.map((point) => (
                  <li key={point}>・{point}</li>
                ))}
              </ul>
            </article>

            <article className="card-surface rounded-[24px] p-6">
              <h3 className="text-lg font-semibold">チェックポイント</h3>
              {data.cautionPoints.length ? (
                <ul className="mt-3 space-y-2 text-sm leading-7 text-[color:var(--text)]">
                  {data.cautionPoints.map((point) => (
                    <li key={point}>・{point}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[color:var(--muted)]">大きな懸念は見当たりませんでした。</p>
              )}
            </article>
          </div>

          <article className="card-surface rounded-[24px] p-6">
            <h3 className="text-lg font-semibold">関連キーワード</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.suggestedKeywords.map((keyword) => (
                <button
                  className="chip cursor-pointer hover:border-[color:var(--accent)]"
                  key={keyword}
                  onClick={() => {
                    setQuery(keyword);
                    void runSearch(keyword);
                  }}
                  type="button"
                >
                  {keyword}
                </button>
              ))}
            </div>
          </article>

          <article className="space-y-3">
            <h3 className="text-lg font-semibold">口コミ抜粋</h3>
            {data.snippets.length ? (
              <div className="grid gap-3">
                {data.snippets.map((snippet) => (
                  <div className="card-surface rounded-[20px] p-5" key={`${snippet.source}-${snippet.title}`}>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="chip">{snippet.source}</span>
                      <span className="chip">{SENTIMENT_LABEL[snippet.sentiment]}</span>
                    </div>
                    <p className="font-medium">{snippet.title}</p>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--muted)]">{snippet.snippet}</p>
                    {snippet.url ? (
                      <a
                        className="mt-3 inline-block text-sm font-medium text-[color:var(--accent-deep)] underline decoration-dotted"
                        href={snippet.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        元ソースを見る
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="card-surface rounded-[20px] p-5">
                <p className="text-sm text-[color:var(--muted)]">口コミデータがまだありません。API設定後に表示されます。</p>
              </div>
            )}
          </article>
        </section>
      ) : null}
    </section>
  );
}
