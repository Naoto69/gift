import { applyBaseFilters, filterByBudget, filterByRecipient, filterEnabledGifts } from "@/lib/recommend/filters";

import { createGift } from "@/tests/helpers";

describe("filters", () => {
  test("enabled filter", () => {
    const gifts = [
      createGift({ id: "enabled_true", enabled: true }),
      createGift({ id: "enabled_false", enabled: false }),
    ];

    expect(filterEnabledGifts(gifts).map((gift) => gift.id)).toEqual(["enabled_true"]);
  });

  test("budget filter", () => {
    const gifts = [
      createGift({ id: "in_budget", priceMin: 3000, priceMax: 4500 }),
      createGift({ id: "out_budget", priceMin: 7000, priceMax: 9000 }),
    ];

    expect(filterByBudget(gifts, 2500, 5000).map((gift) => gift.id)).toEqual(["in_budget"]);
  });

  test("recipient filter", () => {
    const gifts = [
      createGift({ id: "friend_only", recipientTypes: ["friend"] }),
      createGift({ id: "parent_only", recipientTypes: ["parent"] }),
    ];

    expect(filterByRecipient(gifts, "friend").map((gift) => gift.id)).toEqual(["friend_only"]);
  });

  test("base filters are applied in sequence", () => {
    const gifts = [
      createGift({ id: "candidate", enabled: true, recipientTypes: ["friend"], occasions: ["birthday"] }),
      createGift({ id: "disabled", enabled: false }),
      createGift({ id: "wrong_recipient", recipientTypes: ["parent"] }),
      createGift({ id: "wrong_budget", priceMin: 9000, priceMax: 12000 }),
    ];

    const filtered = applyBaseFilters(gifts, {
      budgetMin: 3000,
      budgetMax: 5000,
      recipientType: "friend",
      occasion: "birthday",
      interests: [],
      ngTags: [],
      trendMode: false,
    });

    expect(filtered.map((gift) => gift.id)).toEqual(["candidate"]);
  });
});
