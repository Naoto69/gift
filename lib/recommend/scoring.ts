import { matchesBudget } from "@/lib/recommend/filters";
import type { Gift } from "@/lib/schemas/gift";
import type { UserInput } from "@/lib/schemas/input";
import { mapTrendBoost } from "@/lib/trends/mapper";
import type { TrendKeywordMap, TrendSnapshot } from "@/lib/trends/types";

export type ScoreResult = {
  score: number;
  badges: string[];
  trendBoost: number;
  matchedTrendKeywords: string[];
  ngHitCount: number;
};

type ScoreGiftParams = {
  gift: Gift;
  input: UserInput;
  trendSnapshot: TrendSnapshot | null;
  trendKeywordMap: TrendKeywordMap[];
};

export function scoreGift({ gift, input, trendSnapshot, trendKeywordMap }: ScoreGiftParams): ScoreResult {
  let score = 0;

  if ((input.budgetMin !== undefined || input.budgetMax !== undefined) && matchesBudget(gift, input.budgetMin, input.budgetMax)) {
    score += 30;
  }

  if (input.recipientType && input.recipientType !== "any" && gift.recipientTypes.includes(input.recipientType)) {
    score += 20;
  }

  if (input.gender && input.gender !== "any" && (gift.genders.includes(input.gender) || gift.genders.includes("any"))) {
    score += 10;
  }

  if (input.age && input.age !== "any" && (gift.ages.includes(input.age) || gift.ages.includes("any"))) {
    score += 10;
  }

  if (input.occasion && gift.occasions.includes(input.occasion)) {
    score += 15;
  }

  const interestMatches = input.interests.filter((interest) => gift.interests.includes(interest));
  if (interestMatches.length > 0) {
    score += Math.min(20, interestMatches.length * 10);
  }

  if (gift.tags.includes("無難")) {
    score += 10;
  }

  if (gift.tags.includes("実用的")) {
    score += 10;
  }

  const ngHitCount = input.ngTags.filter((tag) => gift.riskTags.includes(tag)).length;
  if (ngHitCount > 0) {
    score -= ngHitCount * 30;
  }

  if (gift.riskTags.includes("divisive")) {
    score -= 15;
  }

  const trendMatch = input.trendMode ? mapTrendBoost(gift, trendSnapshot, trendKeywordMap) : { boost: 0, badges: [], matchedKeywords: [] };
  score += trendMatch.boost;

  return {
    score,
    badges: trendMatch.badges,
    trendBoost: trendMatch.boost,
    matchedTrendKeywords: trendMatch.matchedKeywords,
    ngHitCount,
  };
}
