import Link from "next/link";

export function EmptyState() {
  return (
    <section className="card-surface rounded-[28px] p-8 text-center">
      <p className="text-xl font-semibold">条件に合う候補が見つかりませんでした</p>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted)]">
        予算を広げるか、相手との関係やNG条件を少しゆるめると候補が増えやすくなります。
      </p>
      <Link className="button-secondary mt-6" href="/">
        条件を見直す
      </Link>
    </section>
  );
}
