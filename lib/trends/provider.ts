import type { TrendSnapshot } from "@/lib/trends/types";

export interface TrendProvider {
  getTrends(): Promise<TrendSnapshot>;
}
