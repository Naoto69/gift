import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { recommendGifts } from "@/lib/recommend/recommend";
import { safeParseUserInput } from "@/lib/schemas/input";
import { logger } from "@/lib/utils/logger";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = safeParseUserInput(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "入力が不正です。",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 },
      );
    }

    const response = await recommendGifts({ input: parsed.data });
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "入力が不正です。",
          issues: error.issues.map((issue) => issue.message),
        },
        { status: 400 },
      );
    }

    logger.error("recommend_route_failed", {
      error: error instanceof Error ? error.message : String(error),
    });

    return NextResponse.json({
      meta: {
        total: 0,
        trendMode: false,
        generatedAt: new Date().toISOString(),
      },
      items: [],
    });
  }
}
