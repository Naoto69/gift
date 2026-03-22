import type { Gift } from "@/lib/schemas/gift";
import type { TrendKeywordMap, TrendSnapshot } from "@/lib/trends/types";

export type TrendMatchResult = {
  boost: number;
  badges: string[];
  matchedKeywords: string[];
};

export function mapTrendBoost(
  gift: Gift,
  trendSnapshot: TrendSnapshot | null,
  trendKeywordMap: TrendKeywordMap[],
): TrendMatchResult {
  if (!trendSnapshot || trendSnapshot.items.length === 0) {
    return { boost: 0, badges: gift.tags.includes("無難") ? ["定番"] : [], matchedKeywords: [] };
  }

  const activeKeywords = new Set(trendSnapshot.items.map((item) => item.keyword));
  let boost = 0;
  const badges = new Set<string>();
  const matchedKeywords = new Set<string>();

  for (const mapping of trendKeywordMap) {
    if (!activeKeywords.has(mapping.keyword)) {
      continue;
    }

    const interestMatch = mapping.mappedInterests.some((interest) => gift.interests.includes(interest));
    const tagMatch = mapping.mappedTags.some((tag) => gift.tags.includes(tag));
    const keywordMatch = gift.trendKeywords.includes(mapping.keyword);

    if (interestMatch || tagMatch || keywordMatch) {
      boost += mapping.scoreBoost;
      matchedKeywords.add(mapping.keyword);
    }
  }

  if (gift.tags.includes("無難") && gift.tags.includes("実用的")) {
    badges.add("定番");
  }

  if (boost >= 18) {
    badges.add("急上昇");
  } else if (boost >= 8) {
    badges.add("人気");
  }

  return {
    boost: Math.min(boost, 25),
    badges: Array.from(badges),
    matchedKeywords: Array.from(matchedKeywords),
  };
}
