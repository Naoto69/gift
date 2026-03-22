import { z } from "zod";

export const trendInsightsRequestSchema = z.object({
  query: z.string().trim().min(2, "検索語は2文字以上で入力してください。").max(80, "検索語は80文字以内で入力してください。"),
  maxResults: z.number().int().min(3).max(8).optional(),
});

export const trendSentimentSchema = z.enum(["positive", "neutral", "mixed"]);
export const trendMomentumSchema = z.enum(["up", "steady", "down"]);
export const trendModeSchema = z.enum(["live", "fallback"]);

export const trendSnippetSchema = z.object({
  source: z.string(),
  title: z.string(),
  snippet: z.string(),
  url: z.string().url().optional(),
  publishedAt: z.string().optional(),
  sentiment: trendSentimentSchema,
});

export const trendInsightsResponseSchema = z.object({
  query: z.string(),
  summary: z.string(),
  momentum: trendMomentumSchema,
  trendScore: z.number().int().min(0).max(100),
  attractionPoints: z.array(z.string()).min(1).max(6),
  cautionPoints: z.array(z.string()).max(4),
  suggestedKeywords: z.array(z.string()).max(8),
  snippets: z.array(trendSnippetSchema).max(8),
  generatedAt: z.string(),
  mode: trendModeSchema,
});

export type TrendInsightsRequest = z.infer<typeof trendInsightsRequestSchema>;
export type TrendInsightsResponse = z.infer<typeof trendInsightsResponseSchema>;
export type TrendSnippet = z.infer<typeof trendSnippetSchema>;
export type TrendSentiment = z.infer<typeof trendSentimentSchema>;
export type TrendMomentum = z.infer<typeof trendMomentumSchema>;
