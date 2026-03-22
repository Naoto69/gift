import type { TrendProvider } from "@/lib/trends/provider";
import type { TrendSnapshot } from "@/lib/trends/types";

export class MockTrendProvider implements TrendProvider {
  async getTrends(): Promise<TrendSnapshot> {
    return {
      generatedAt: new Date().toISOString(),
      items: [
        { keyword: "selfcare", label: "人気", score: 12, source: "manual" },
        { keyword: "desk_setup", label: "急上昇", score: 16, source: "manual" },
        { keyword: "coffee_time", label: "人気", score: 10, source: "manual" },
        { keyword: "local_sweets", label: "定番", score: 8, source: "manual" },
        { keyword: "baby_care", label: "人気", score: 11, source: "manual" },
      ],
    };
  }
}
