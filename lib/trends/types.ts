export type TrendSource = "yahoo" | "rakuten" | "google_trends" | "manual";

export type TrendKeywordMap = {
  keyword: string;
  mappedTags: string[];
  mappedInterests: string[];
  scoreBoost: number;
  source: TrendSource;
};

export type TrendItem = {
  keyword: string;
  label: "人気" | "急上昇" | "定番";
  score: number;
  source: TrendSource;
};

export type TrendSnapshot = {
  generatedAt: string;
  items: TrendItem[];
};
