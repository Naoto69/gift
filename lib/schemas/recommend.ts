import { z } from "zod";

export const recommendItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  score: z.number(),
  priceMin: z.number(),
  priceMax: z.number(),
  tags: z.array(z.string()),
  badges: z.array(z.string()),
  reason: z.string(),
  caution: z.string(),
  affiliateUrl: z.string().url().optional(),
});

export const recommendResponseSchema = z.object({
  meta: z.object({
    total: z.number(),
    trendMode: z.boolean(),
    generatedAt: z.string(),
  }),
  items: z.array(recommendItemSchema),
});

export type RecommendItem = z.infer<typeof recommendItemSchema>;
export type RecommendResponse = z.infer<typeof recommendResponseSchema>;
