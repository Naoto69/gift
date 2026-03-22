import Link from "next/link";

import { TrendSearchClient } from "@/components/TrendSearchClient";

export default function TrendSearchPage() {
  return (
    <main className="pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="app-shell space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <p className="chip w-fit">口コミトレンド特化モード</p>
            <h1 className="section-title text-3xl font-semibold">トレンドと魅力をひと目で把握</h1>
            <p className="text-sm text-[color:var(--muted)]">
              Web検索由来の口コミを集約し、勢い・魅力・注意点を短時間で確認できます。
            </p>
          </div>
          <Link className="button-secondary" href="/">
            通常のギフト推薦へ戻る
          </Link>
        </div>

        <TrendSearchClient />
      </div>
    </main>
  );
}
