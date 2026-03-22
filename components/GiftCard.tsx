import { Badge } from "@/components/Badge";
import { Tag } from "@/components/Tag";
import type { RecommendItem } from "@/lib/schemas/recommend";
import { formatPriceRange } from "@/lib/utils/format";

export function GiftCard({ item }: { item: RecommendItem }) {
  return (
    <article className="card-surface rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {item.badges.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
            <span className="chip">スコア {item.score}</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold">{item.name}</h2>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{formatPriceRange(item.priceMin, item.priceMax)}</p>
          </div>
        </div>

        {item.affiliateUrl ? (
          <a
            className="button-secondary"
            href={item.affiliateUrl}
            rel="noreferrer"
            target="_blank"
          >
            外部リンク
          </a>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {item.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section className="rounded-[22px] bg-white/70 p-4">
          <p className="text-sm font-semibold">おすすめ理由</p>
          <p className="mt-2 text-sm leading-7 text-[color:var(--muted)]">{item.reason}</p>
        </section>
        <section className="rounded-[22px] bg-white/70 p-4">
          <p className="text-sm font-semibold">注意点</p>
          <p className="mt-2 text-sm leading-7 text-[color:var(--muted)]">{item.caution}</p>
        </section>
      </div>
    </article>
  );
}
