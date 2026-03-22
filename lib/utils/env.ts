function parseBoolean(value: string | undefined, defaultValue = false) {
  if (value === undefined) {
    return defaultValue;
  }

  return value === "true";
}

function parseEnum<T extends string>(value: string | undefined, allowed: readonly T[], defaultValue: T): T {
  if (!value) {
    return defaultValue;
  }

  return (allowed as readonly string[]).includes(value) ? (value as T) : defaultValue;
}

export const env = {
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  enableOpenAiExplain: parseBoolean(process.env.ENABLE_OPENAI_EXPLAIN, false),
  openAiTrendModel: process.env.OPENAI_TREND_MODEL ?? "gpt-4.1-mini",
  serpApiKey: process.env.SERPAPI_KEY ?? "",
  enableLiveTrendInsights: parseBoolean(process.env.ENABLE_LIVE_TREND_INSIGHTS, true),
  trendAiProvider: parseEnum(process.env.TREND_AI_PROVIDER, ["none", "openai", "grok"] as const, "none"),
  xAiApiKey: process.env.XAI_API_KEY ?? "",
  xAiBaseUrl: process.env.XAI_BASE_URL ?? "https://api.x.ai/v1",
  xAiModel: process.env.XAI_MODEL ?? "grok-2-latest",
};
