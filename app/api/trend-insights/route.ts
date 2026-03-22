import { NextResponse } from "next/server";

import { trendInsightsRequestSchema } from "@/lib/schemas/trendInsights";
import { createTrendInsights } from "@/lib/trends/reviewInsights";
import { logger } from "@/lib/utils/logger";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trendInsightsRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "入力が不正です。",
          issues: parsed.error.issues.map((issue) => issue.message),
        },
        { status: 400 },
      );
    }

    const result = await createTrendInsights(parsed.data.query, parsed.data.maxResults ?? 6);
    return NextResponse.json(result);
  } catch (error) {
    logger.error("trend_insights_route_failed", {
      error: error instanceof Error ? error.message : String(error),
    });

    return NextResponse.json(
      {
        error: "トレンド分析に失敗しました。",
      },
      { status: 500 },
    );
  }
}
