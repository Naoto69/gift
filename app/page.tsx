import Link from "next/link";

import { GiftForm } from "@/components/GiftForm";

export default function HomePage() {
  return (
    <main className="pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="app-shell space-y-8">
        <section className="grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-end">
          <div className="space-y-5">
            <p className="chip w-fit">JSON 120件 / ルールベース推薦 / トレンド加点対応</p>
            <div className="space-y-4">
              <h1 className="section-title max-w-3xl font-semibold">
                条件を入れるだけで、
                <br />
                外しにくいギフト候補をすばやく提案
              </h1>
              <p className="max-w-2xl text-[1.02rem] leading-8 text-[color:var(--muted)]">
                予算、相手との関係、用途、趣味、NG条件から、静的データをフィルターして上位候補を返します。
                トレンド加点をオンにすると、最近人気の傾向も補助情報として反映します。
              </p>
            </div>
          </div>

          <div className="card-surface rounded-[28px] p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-3xl font-semibold">120</p>
                <p className="text-sm text-[color:var(--muted)]">ギフト候補</p>
              </div>
              <div>
                <p className="text-3xl font-semibold">10</p>
                <p className="text-sm text-[color:var(--muted)]">最大表示件数</p>
              </div>
              <div>
                <p className="text-3xl font-semibold">0</p>
                <p className="text-sm text-[color:var(--muted)]">外部API必須数</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card-surface rounded-[32px] p-5 sm:p-7 md:p-8">
          <div className="mb-6 space-y-2">
            <h2 className="text-2xl font-semibold">条件を入力</h2>
            <p className="text-sm leading-7 text-[color:var(--muted)]">
              入力しない項目は「指定なし」として扱います。趣味やNG条件は複数選択できます。
            </p>
          </div>
          <GiftForm />
        </section>

        <section className="card-surface rounded-[28px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold">口コミトレンド特化で調べる</p>
              <p className="mt-2 text-sm text-[color:var(--muted)]">
                商品名を直接検索して、最新の口コミ傾向や魅力ポイントを一画面で確認できます。
              </p>
            </div>
            <Link className="button-secondary" href="/trend-search">
              口コミトレンド検索を開く
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
