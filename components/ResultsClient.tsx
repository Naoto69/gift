"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { GiftCard } from "@/components/GiftCard";
import { safeParseUserInput, type UserInput } from "@/lib/schemas/input";
import { recommendResponseSchema, type RecommendResponse } from "@/lib/schemas/recommend";
import { summarizeInput } from "@/lib/utils/format";

function parseMultiValue(values: string[]) {
  if (values.length === 1 && values[0]?.includes(",")) {
    return values[0]
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return values.filter(Boolean);
}

function searchParamsToPayload(searchParams: URLSearchParams): Record<string, unknown> {
  return {
    budgetMin: searchParams.get("budgetMin") ?? undefined,
    budgetMax: searchParams.get("budgetMax") ?? undefined,
    recipientType: searchParams.get("recipientType") ?? undefined,
    gender: searchParams.get("gender") ?? undefined,
    age: searchParams.get("age") ?? undefined,
    occasion: searchParams.get("occasion") ?? undefined,
    interests: parseMultiValue(searchParams.getAll("interests")),
    ngTags: parseMultiValue(searchParams.getAll("ngTags")),
    trendMode: searchParams.get("trendMode") ?? undefined,
  };
}

export function ResultsClient() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const [data, setData] = useState<RecommendResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const payload = useMemo(() => searchParamsToPayload(new URLSearchParams(queryString)), [queryString]);

  const parsedInput = useMemo(() => {
    const result = safeParseUserInput(payload);
    return result.success ? result.data : null;
  }, [payload]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch("/api/recommend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error ?? "推薦結果の取得に失敗しました。");
        }

        const parsed = recommendResponseSchema.parse(json);
        if (!cancelled) {
          setData(parsed);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError instanceof Error ? requestError.message : "予期しないエラーが発生しました。");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [payload]);

  const summary = parsedInput ? summarizeInput(parsedInput as UserInput) : [];

  return (
    <main className="pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="app-shell space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <p className="chip w-fit">推薦結果</p>
            <h1 className="section-title text-3xl font-semibold">あなた向けのギフト候補</h1>
            <p className="text-sm text-[color:var(--muted)]">条件に合う候補をスコア順で表示しています。</p>
          </div>
          <Link className="button-secondary" href="/">
            条件を入れ直す
          </Link>
        </div>

        {summary.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {summary.map((item) => (
              <span className="chip" key={item}>
                {item}
              </span>
            ))}
          </div>
        ) : null}

        {isLoading ? (
          <section className="card-surface rounded-[28px] p-8">
            <p className="text-lg font-medium">候補を集計しています...</p>
            <p className="mt-2 text-sm text-[color:var(--muted)]">
              フィルター、スコアリング、トレンド加点を順に反映しています。
            </p>
          </section>
        ) : null}

        {!isLoading && error ? (
          <section className="card-surface rounded-[28px] border border-red-200 p-8">
            <p className="text-lg font-medium text-red-700">結果を表示できませんでした</p>
            <p className="mt-2 text-sm text-red-600">{error}</p>
          </section>
        ) : null}

        {!isLoading && !error && data?.items.length === 0 ? <EmptyState /> : null}

        {!isLoading && !error && data?.items.length ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[color:var(--muted)]">
                {data.meta.total} 件表示
                {data.meta.trendMode ? " / トレンド加点オン" : " / トレンド加点オフ"}
              </p>
              <p className="text-sm text-[color:var(--muted)]">
                生成時刻 {new Date(data.meta.generatedAt).toLocaleString("ja-JP")}
              </p>
            </div>
            <div className="grid gap-4">
              {data.items.map((item) => (
                <GiftCard item={item} key={item.id} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
