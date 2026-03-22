import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-[color:var(--line)] bg-white/80 px-3 py-1.5 text-sm text-[color:var(--muted)]">
      {children}
    </span>
  );
}
