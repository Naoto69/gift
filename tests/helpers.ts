import type { Gift } from "@/lib/schemas/gift";

export function createGift(overrides: Partial<Gift> = {}): Gift {
  return {
    id: "gift_test",
    name: "テスト用ギフト",
    description: "テスト用の説明です。",
    priceMin: 3000,
    priceMax: 5000,
    recipientTypes: ["friend"],
    genders: ["female"],
    ages: ["20s"],
    occasions: ["birthday"],
    interests: ["beauty"],
    tags: ["無難", "実用的"],
    riskTags: [],
    seasonality: ["all"],
    trendKeywords: ["selfcare"],
    reasonTemplate: "テスト理由",
    cautionTemplate: "テスト注意点",
    affiliateUrl: "https://example.com/gifts/gift_test",
    enabled: true,
    ...overrides,
  };
}
