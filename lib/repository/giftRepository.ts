import giftsJson from "@/lib/data/gifts.json";
import trendKeywordMapJson from "@/lib/data/trend-keyword-map.json";
import { giftsSchema, type Gift } from "@/lib/schemas/gift";
import type { TrendKeywordMap } from "@/lib/trends/types";

let cachedGifts: Gift[] | null = null;
let cachedTrendKeywordMap: TrendKeywordMap[] | null = null;

export function getAllGifts(): Gift[] {
  if (!cachedGifts) {
    cachedGifts = giftsSchema.parse(giftsJson);
  }

  return cachedGifts;
}

export function getEnabledGifts(): Gift[] {
  return getAllGifts().filter((gift) => gift.enabled);
}

export function getTrendKeywordMap(): TrendKeywordMap[] {
  if (!cachedTrendKeywordMap) {
    cachedTrendKeywordMap = trendKeywordMapJson as TrendKeywordMap[];
  }

  return cachedTrendKeywordMap;
}
