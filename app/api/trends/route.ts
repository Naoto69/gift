import { NextResponse } from "next/server";

import { MockTrendProvider } from "@/lib/trends/mockProvider";

export async function GET() {
  const provider = new MockTrendProvider();
  const trends = await provider.getTrends();
  return NextResponse.json(trends);
}
