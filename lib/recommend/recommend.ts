import { getEnabledGifts, getTrendKeywordMap } from "@/lib/repository/giftRepository";
import { explainRecommendation } from "@/lib/recommend/explain";
import { applyBaseFilters } from "@/lib/recommend/filters";
import { scoreGift } from "@/lib/recommend/scoring";
import type { UserInput } from "@/lib/schemas/input";
import type { RecommendResponse } from "@/lib/schemas/recommend";
import { MockTrendProvider } from "@/lib/trends/mockProvider";
import type { TrendProvider } from "@/lib/trends/provider";
import { logger } from "@/lib/utils/logger";

type RecommendParams = {
  input: UserInput;
  trendProvider?: TrendProvider;
};

export async function recommendGifts({ input, trendProvider = new MockTrendProvider() }: RecommendParams): Promise<RecommendResponse> {
  const gifts = getEnabledGifts();
  const trendKeywordMap = getTrendKeywordMap();
  const filteredGifts = applyBaseFilters(gifts, input);

  let trendSnapshot = null;

  if (input.trendMode) {
    try {
      trendSnapshot = await trendProvider.getTrends();
      logger.info("trend_fetch_succeeded", {
        count: trendSnapshot.items.length,
      });
    } catch (error) {
      logger.warn("trend_fetch_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const scored = filteredGifts
    .map((gift) => {
      const scoreResult = scoreGift({
        gift,
        input,
        trendSnapshot,
        trendKeywordMap,
      });

      return {
        gift,
        ...scoreResult,
      };
    })
    .sort((left, right) => right.score - left.score || left.gift.priceMin - right.gift.priceMin)
    .slice(0, 10);

  const items = await Promise.all(
    scored.map(async (entry) => {
      const explanation = await explainRecommendation({
        gift: entry.gift,
        input,
        badges: entry.badges,
        matchedTrendKeywords: entry.matchedTrendKeywords,
      });

      return {
        id: entry.gift.id,
        name: entry.gift.name,
        score: entry.score,
        priceMin: entry.gift.priceMin,
        priceMax: entry.gift.priceMax,
        tags: entry.gift.tags,
        badges: entry.badges,
        reason: explanation.reason,
        caution: explanation.caution,
        affiliateUrl: entry.gift.affiliateUrl,
      };
    }),
  );

  logger.info("recommend_completed", {
    total: items.length,
    top3: items.slice(0, 3).map((item) => item.id),
    input,
  });

  return {
    meta: {
      total: items.length,
      trendMode: input.trendMode,
      generatedAt: new Date().toISOString(),
    },
    items,
  };
}
