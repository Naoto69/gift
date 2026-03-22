import { labelMaps } from "@/lib/constants/options";
import type { UserInput } from "@/lib/schemas/input";

export function formatPriceRange(priceMin: number, priceMax: number) {
  return `${priceMin.toLocaleString("ja-JP")}〜${priceMax.toLocaleString("ja-JP")}円`;
}

export function summarizeInput(input: UserInput) {
  const summary: string[] = [];

  if (input.budgetMin !== undefined || input.budgetMax !== undefined) {
    summary.push(`予算 ${input.budgetMin ?? 0}〜${input.budgetMax ?? "上限なし"}円`);
  }
  if (input.recipientType && input.recipientType !== "any") {
    summary.push(`相手 ${labelMaps.recipientType[input.recipientType]}`);
  }
  if (input.gender && input.gender !== "any") {
    summary.push(`性別 ${labelMaps.gender[input.gender]}`);
  }
  if (input.age && input.age !== "any") {
    summary.push(`年代 ${labelMaps.age[input.age]}`);
  }
  if (input.occasion) {
    summary.push(`用途 ${labelMaps.occasion[input.occasion]}`);
  }
  if (input.interests.length > 0) {
    summary.push(`興味 ${input.interests.map((item) => labelMaps.interest[item]).join(" / ")}`);
  }
  if (input.ngTags.length > 0) {
    summary.push(`NG ${input.ngTags.map((item) => labelMaps.ngTag[item]).join(" / ")}`);
  }
  if (input.trendMode) {
    summary.push("トレンド加点オン");
  }

  return summary;
}
