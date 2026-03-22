import { Suspense } from "react";

import { ResultsClient } from "@/components/ResultsClient";

function ResultsFallback() {
  return (
    <main className="pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="app-shell">
        <section className="card-surface rounded-[28px] p-8">
          <p className="text-lg font-medium">候補を集計しています...</p>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            フィルター、スコアリング、トレンド加点を順に反映しています。
          </p>
        </section>
      </div>
    </main>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<ResultsFallback />}>
      <ResultsClient />
    </Suspense>
  );
}
