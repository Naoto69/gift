import { z } from "zod";

import {
  ageValues,
  genderValues,
  interestValues,
  ngTagValues,
  occasionValues,
  recipientTypeValues,
} from "@/lib/constants/options";

const optionalNumber = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? undefined : Number(trimmed);
  }

  return value;
}, z.number().min(0).optional());

const optionalStringEnum = <T extends [string, ...string[]]>(values: T) =>
  z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  }, z.enum(values).optional());

const stringArray = <T extends [string, ...string[]]>(values: T) =>
  z.preprocess((value) => {
    if (value === null || value === undefined || value === "") {
      return [];
    }

    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === "string") {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  }, z.array(z.enum(values)).default([])).transform((items) => Array.from(new Set(items)));

export const inputSchema = z
  .object({
    budgetMin: optionalNumber,
    budgetMax: optionalNumber,
    recipientType: optionalStringEnum(recipientTypeValues as unknown as [string, ...string[]]),
    gender: optionalStringEnum(genderValues as unknown as [string, ...string[]]),
    age: optionalStringEnum(ageValues as unknown as [string, ...string[]]),
    occasion: optionalStringEnum(occasionValues as unknown as [string, ...string[]]),
    interests: stringArray(interestValues as unknown as [string, ...string[]]),
    ngTags: stringArray(ngTagValues as unknown as [string, ...string[]]),
    trendMode: z.preprocess((value) => {
      if (typeof value === "string") {
        return value === "true";
      }

      return value ?? false;
    }, z.boolean().default(false)),
  })
  .refine(
    (data) => {
      if (data.budgetMin === undefined || data.budgetMax === undefined) {
        return true;
      }

      return data.budgetMin <= data.budgetMax;
    },
    {
      message: "予算下限は予算上限以下にしてください。",
      path: ["budgetMin"],
    },
  );

export type UserInput = z.infer<typeof inputSchema>;

export function parseUserInput(input: unknown): UserInput {
  return inputSchema.parse(input);
}

export function safeParseUserInput(input: unknown) {
  return inputSchema.safeParse(input);
}
