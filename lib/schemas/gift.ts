import { z } from "zod";

import {
  ageValues,
  genderValues,
  interestValues,
  occasionValues,
  recipientTypeValues,
} from "@/lib/constants/options";

export const giftSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  priceMin: z.number().int().min(0),
  priceMax: z.number().int().min(0),
  recipientTypes: z.array(z.enum(recipientTypeValues as unknown as [string, ...string[]])).min(1),
  genders: z.array(z.enum(genderValues as unknown as [string, ...string[]])).min(1),
  ages: z.array(z.enum(ageValues as unknown as [string, ...string[]])).min(1),
  occasions: z.array(z.enum(occasionValues as unknown as [string, ...string[]])).min(1),
  interests: z.array(z.enum(interestValues as unknown as [string, ...string[]])).min(1),
  tags: z.array(z.string()),
  riskTags: z.array(z.string()),
  seasonality: z.array(z.string()),
  trendKeywords: z.array(z.string()),
  reasonTemplate: z.string(),
  cautionTemplate: z.string().optional(),
  affiliateUrl: z.string().url().optional(),
  imageUrl: z.string().url().optional(),
  enabled: z.boolean(),
});

export type Gift = z.infer<typeof giftSchema>;

export const giftsSchema = z.array(giftSchema);
