import type { ReactNode } from "react";

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-[color:var(--green)] px-3 py-1 text-sm font-medium text-white">
      {children}
    </span>
  );
}
