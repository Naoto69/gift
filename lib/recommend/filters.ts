import type { Gift } from "@/lib/schemas/gift";
import type { UserInput } from "@/lib/schemas/input";

export function filterEnabledGifts(gifts: Gift[]) {
  return gifts.filter((gift) => gift.enabled);
}

export function matchesBudget(gift: Gift, budgetMin?: number, budgetMax?: number) {
  if (budgetMin !== undefined && gift.priceMax < budgetMin) {
    return false;
  }

  if (budgetMax !== undefined && gift.priceMin > budgetMax) {
    return false;
  }

  return true;
}

export function filterByBudget(gifts: Gift[], budgetMin?: number, budgetMax?: number) {
  return gifts.filter((gift) => matchesBudget(gift, budgetMin, budgetMax));
}

export function filterByRecipient(gifts: Gift[], recipientType?: string) {
  if (!recipientType || recipientType === "any") {
    return gifts;
  }

  return gifts.filter((gift) => gift.recipientTypes.includes(recipientType));
}

export function filterByOccasion(gifts: Gift[], occasion?: string) {
  if (!occasion) {
    return gifts;
  }

  return gifts.filter((gift) => gift.occasions.includes(occasion));
}

export function applyBaseFilters(gifts: Gift[], input: UserInput) {
  const enabled = filterEnabledGifts(gifts);
  const budget = filterByBudget(enabled, input.budgetMin, input.budgetMax);
  const recipient = filterByRecipient(budget, input.recipientType);
  return filterByOccasion(recipient, input.occasion);
}
