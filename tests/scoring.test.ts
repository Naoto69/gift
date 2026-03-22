import { scoreGift } from "@/lib/recommend/scoring";

import { createGift } from "@/tests/helpers";

describe("scoreGift", () => {
  test("予算一致で加点される", () => {
    const result = scoreGift({
      gift: createGift({
        tags: [],
        recipientTypes: ["other"],
        genders: ["any"],
        ages: ["any"],
        occasions: ["thanks"],
        interests: ["misc"],
      }),
      input: {
        budgetMin: 3000,
        budgetMax: 5000,
        interests: [],
        ngTags: [],
        trendMode: false,
      },
      trendSnapshot: null,
      trendKeywordMap: [],
    });

    expect(result.score).toBe(30);
  });

  test("NGで減点される", () => {
    const result = scoreGift({
      gift: createGift({
        tags: [],
        recipientTypes: ["other"],
        genders: ["any"],
        ages: ["any"],
        occasions: ["thanks"],
        interests: ["misc"],
        riskTags: ["food_ng"],
      }),
      input: {
        interests: [],
        ngTags: ["food_ng"],
        trendMode: false,
      },
      trendSnapshot: null,
      trendKeywordMap: [],
    });

    expect(result.score).toBe(-30);
    expect(result.ngHitCount).toBe(1);
  });

  test("trendMode false で加点されない", () => {
    const result = scoreGift({
      gift: createGift({
        tags: [],
        interests: ["beauty"],
        trendKeywords: ["selfcare"],
      }),
      input: {
        interests: [],
        ngTags: [],
        trendMode: false,
      },
      trendSnapshot: {
        generatedAt: new Date().toISOString(),
        items: [{ keyword: "selfcare", label: "人気", score: 12, source: "manual" }],
      },
      trendKeywordMap: [
        {
          keyword: "selfcare",
          mappedTags: ["実用的"],
          mappedInterests: ["beauty"],
          scoreBoost: 12,
          source: "manual",
        },
      ],
    });

    expect(result.trendBoost).toBe(0);
    expect(result.badges).toEqual([]);
  });
});
