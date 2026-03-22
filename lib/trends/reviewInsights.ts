import {
  trendInsightsResponseSchema,
  type TrendInsightsResponse,
  type TrendMomentum,
  type TrendSentiment,
  type TrendSnippet,
} from "@/lib/schemas/trendInsights";
import { env } from "@/lib/utils/env";
import { logger } from "@/lib/utils/logger";

type SearchHit = {
  title: string;
  snippet: string;
  link: string;
  source: string;
  publishedAt?: string;
};

type AiInsightPayload = {
  summary: string;
  momentum: TrendMomentum;
  trendScore: number;
  attractionPoints: string[];
  cautionPoints: string[];
  suggestedKeywords: string[];
};

type OpenAiResponse = {
  output_text?: string;
};

type GrokCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

const POSITIVE_WORDS = [
  "高評価",
  "満足",
  "人気",
  "話題",
  "おすすめ",
  "リピート",
  "好評",
  "使いやすい",
  "可愛い",
  "おしゃれ",
];

const NEGATIVE_WORDS = ["不満", "残念", "壊れ", "不便", "高すぎ", "微妙", "届かない", "遅い"];

const DEFAULT_SUGGESTIONS = ["口コミ", "評判", "SNS", "レビュー", "比較"];

function compactText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function dedupe(values: string[]): string[] {
  return Array.from(new Set(values));
}

function hostFromUrl(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "web";
  }
}

function countIncludes(text: string, words: string[]): number {
  const target = text.toLowerCase();
  return words.reduce((count, word) => (target.includes(word.toLowerCase()) ? count + 1 : count), 0);
}

function estimateSentiment(text: string): TrendSentiment {
  const positive = countIncludes(text, POSITIVE_WORDS);
  const negative = countIncludes(text, NEGATIVE_WORDS);

  if (positive > 0 && negative > 0) {
    return "mixed";
  }
  if (positive > 0) {
    return "positive";
  }
  return "neutral";
}

function buildSnippetsFromHits(hits: SearchHit[], maxResults: number): TrendSnippet[] {
  return hits.slice(0, maxResults).map((hit) => {
    const fullText = `${hit.title} ${hit.snippet}`;
    return {
      source: hit.source,
      title: compactText(hit.title),
      snippet: compactText(hit.snippet),
      url: hit.link,
      publishedAt: hit.publishedAt,
      sentiment: estimateSentiment(fullText),
    };
  });
}

function buildFallbackResponse(query: string, generatedAt: string): TrendInsightsResponse {
  return trendInsightsResponseSchema.parse({
    query,
    summary: `${query} の口コミデータはまだ十分に取得できていません。検索APIキー設定後に最新の傾向を反映できます。`,
    momentum: "steady",
    trendScore: 38,
    attractionPoints: [
      "まずは直近1か月のレビュー件数を確認すると失敗しにくいです。",
      "ギフト用途なら「見た目」「実用性」「再購入率」の3軸が有効です。",
    ],
    cautionPoints: ["公式情報と第三者レビューを併読して偏りを減らしてください。"],
    suggestedKeywords: DEFAULT_SUGGESTIONS.map((term) => `${query} ${term}`).slice(0, 5),
    snippets: [],
    generatedAt,
    mode: "fallback",
  });
}

export function buildRuleBasedInsight(query: string, hits: SearchHit[], generatedAt: string): TrendInsightsResponse {
  if (hits.length === 0) {
    return buildFallbackResponse(query, generatedAt);
  }

  const snippets = buildSnippetsFromHits(hits, 6);
  const positiveCount = snippets.filter((item) => item.sentiment === "positive").length;
  const mixedCount = snippets.filter((item) => item.sentiment === "mixed").length;
  const neutralCount = snippets.filter((item) => item.sentiment === "neutral").length;

  const uniqueSources = new Set(snippets.map((item) => item.source)).size;
  const trendScore = clamp(45 + positiveCount * 12 + mixedCount * 4 - Math.max(0, neutralCount - 2) * 2 + uniqueSources * 2, 30, 94);

  const momentum: TrendMomentum = trendScore >= 70 ? "up" : trendScore <= 45 ? "down" : "steady";

  const attractionPoints = dedupe(
    [
      positiveCount >= 2 ? "高評価ワードを含む口コミが複数見つかりました。" : "",
      uniqueSources >= 3 ? "複数媒体で言及があり、単発トレンドではない可能性があります。" : "",
      snippets.some((item) => item.snippet.includes("プレゼント") || item.snippet.includes("ギフト"))
        ? "ギフト文脈での言及が確認でき、贈答用途との相性が見込めます。"
        : "",
      "短時間で比較するなら、価格帯別レビューを先に見ると判断しやすくなります。",
    ].filter(Boolean),
  ).slice(0, 6);

  const cautionPoints = dedupe(
    [
      mixedCount > 0 ? "評価が割れるコメントもあるため、用途との適合確認が必要です。" : "",
      snippets.some((item) => item.snippet.includes("高い") || item.snippet.includes("価格"))
        ? "価格に関する印象差が出やすいので予算帯の絞り込みを推奨します。"
        : "",
      "口コミはサンプル偏りがあるため、購入時期・投稿時期も確認してください。",
    ].filter(Boolean),
  ).slice(0, 4);

  const summary = `${query} は現在、${positiveCount}件の好意的な言及を中心に注目されています。` +
    (mixedCount > 0 ? " 一部で評価が分かれるため、用途別に確認すると精度が上がります。" : "");

  const suggestedKeywords = dedupe(
    [
      `${query} 口コミ`,
      `${query} 評判`,
      `${query} プレゼント`,
      ...DEFAULT_SUGGESTIONS.map((term) => `${query} ${term}`),
    ],
  ).slice(0, 8);

  return trendInsightsResponseSchema.parse({
    query,
    summary,
    momentum,
    trendScore,
    attractionPoints: attractionPoints.length ? attractionPoints : ["口コミ件数は十分ですが、購入シーン別の比較が有効です。"],
    cautionPoints,
    suggestedKeywords,
    snippets,
    generatedAt,
    mode: "live",
  });
}

async function fetchSerpApiHits(query: string, maxResults: number): Promise<SearchHit[]> {
  if (!env.enableLiveTrendInsights || !env.serpApiKey) {
    return [];
  }

  const endpoint = new URL("https://serpapi.com/search.json");
  endpoint.searchParams.set("engine", "google");
  endpoint.searchParams.set("q", `${query} 口コミ レビュー`);
  endpoint.searchParams.set("hl", "ja");
  endpoint.searchParams.set("gl", "jp");
  endpoint.searchParams.set("num", String(maxResults));
  endpoint.searchParams.set("api_key", env.serpApiKey);

  const response = await fetch(endpoint.toString(), {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`serpapi_request_failed:${response.status}`);
  }

  const payload = (await response.json()) as {
    organic_results?: Array<{ title?: string; snippet?: string; link?: string; date?: string }>;
  };

  return (payload.organic_results ?? [])
    .flatMap((item): SearchHit[] => {
      if (!item.title || !item.snippet || !item.link) {
        return [];
      }

      return [
        {
          title: item.title,
          snippet: item.snippet,
          link: item.link,
          source: hostFromUrl(item.link),
          publishedAt: item.date,
        },
      ];
    })
    .slice(0, maxResults);
}

function parseJsonObject<T>(raw: string | undefined): T | null {
  if (!raw) {
    return null;
  }

  const compact = raw.trim();
  const fencedMatch = compact.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const source = fencedMatch?.[1] ?? compact;

  try {
    return JSON.parse(source) as T;
  } catch {
    return null;
  }
}

function normalizeAiPayload(raw: unknown): AiInsightPayload | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const summary = typeof candidate.summary === "string" ? compactText(candidate.summary) : "";
  const momentum = candidate.momentum;
  const trendScore = typeof candidate.trendScore === "number" ? Math.round(candidate.trendScore) : NaN;
  const attractionPoints = Array.isArray(candidate.attractionPoints)
    ? candidate.attractionPoints.filter((item): item is string => typeof item === "string").map(compactText)
    : [];
  const cautionPoints = Array.isArray(candidate.cautionPoints)
    ? candidate.cautionPoints.filter((item): item is string => typeof item === "string").map(compactText)
    : [];
  const suggestedKeywords = Array.isArray(candidate.suggestedKeywords)
    ? candidate.suggestedKeywords.filter((item): item is string => typeof item === "string").map(compactText)
    : [];

  if (!summary || !["up", "steady", "down"].includes(String(momentum)) || Number.isNaN(trendScore) || attractionPoints.length === 0) {
    return null;
  }

  return {
    summary,
    momentum: momentum as TrendMomentum,
    trendScore: clamp(trendScore, 0, 100),
    attractionPoints: attractionPoints.slice(0, 6),
    cautionPoints: cautionPoints.slice(0, 4),
    suggestedKeywords: dedupe(suggestedKeywords).slice(0, 8),
  };
}

function buildAiPrompt(query: string, hits: SearchHit[]) {
  const sourceText = hits
    .map((hit, index) => `${index + 1}. [${hit.source}] ${compactText(hit.title)} | ${compactText(hit.snippet)} | ${hit.link}`)
    .join("\n");

  return [
    "あなたは口コミトレンド分析アシスタントです。",
    "与えられた検索結果だけを根拠に、JSONのみで返してください。",
    "JSON形式:",
    '{"summary":"string","momentum":"up|steady|down","trendScore":0-100,"attractionPoints":["..."],"cautionPoints":["..."],"suggestedKeywords":["..."]}',
    `検索語: ${query}`,
    "検索結果:",
    sourceText,
  ].join("\n");
}

async function summarizeWithOpenAi(query: string, hits: SearchHit[]): Promise<AiInsightPayload | null> {
  if (!env.openAiApiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.openAiApiKey}`,
    },
    body: JSON.stringify({
      model: env.openAiTrendModel,
      input: buildAiPrompt(query, hits),
    }),
  });

  if (!response.ok) {
    throw new Error(`openai_trend_request_failed:${response.status}`);
  }

  const payload = (await response.json()) as OpenAiResponse;
  return normalizeAiPayload(parseJsonObject<unknown>(payload.output_text));
}

async function summarizeWithGrok(query: string, hits: SearchHit[]): Promise<AiInsightPayload | null> {
  if (!env.xAiApiKey) {
    return null;
  }

  const response = await fetch(`${env.xAiBaseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.xAiApiKey}`,
    },
    body: JSON.stringify({
      model: env.xAiModel,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "検索結果に基づき口コミトレンドをJSONで要約してください。",
        },
        {
          role: "user",
          content: buildAiPrompt(query, hits),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`grok_trend_request_failed:${response.status}`);
  }

  const payload = (await response.json()) as GrokCompletionResponse;
  const raw = payload.choices?.[0]?.message?.content;
  return normalizeAiPayload(parseJsonObject<unknown>(raw));
}

async function summarizeWithAi(query: string, hits: SearchHit[]): Promise<AiInsightPayload | null> {
  if (!hits.length || env.trendAiProvider === "none") {
    return null;
  }

  try {
    if (env.trendAiProvider === "openai") {
      return await summarizeWithOpenAi(query, hits);
    }

    if (env.trendAiProvider === "grok") {
      return await summarizeWithGrok(query, hits);
    }

    return null;
  } catch (error) {
    logger.warn("trend_ai_summary_failed", {
      provider: env.trendAiProvider,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function createTrendInsights(query: string, maxResults = 6): Promise<TrendInsightsResponse> {
  const generatedAt = new Date().toISOString();
  const normalizedQuery = compactText(query);

  try {
    const hits = await fetchSerpApiHits(normalizedQuery, maxResults);
    const aiPayload = await summarizeWithAi(normalizedQuery, hits);

    if (!aiPayload) {
      return buildRuleBasedInsight(normalizedQuery, hits, generatedAt);
    }

    const snippets = buildSnippetsFromHits(hits, maxResults);
    return trendInsightsResponseSchema.parse({
      query: normalizedQuery,
      summary: aiPayload.summary,
      momentum: aiPayload.momentum,
      trendScore: aiPayload.trendScore,
      attractionPoints: aiPayload.attractionPoints,
      cautionPoints: aiPayload.cautionPoints,
      suggestedKeywords: aiPayload.suggestedKeywords.length
        ? aiPayload.suggestedKeywords
        : [`${normalizedQuery} 口コミ`, `${normalizedQuery} 評判`, `${normalizedQuery} 比較`],
      snippets,
      generatedAt,
      mode: hits.length > 0 ? "live" : "fallback",
    });
  } catch (error) {
    logger.warn("trend_insights_failed", {
      error: error instanceof Error ? error.message : String(error),
      query: normalizedQuery,
    });
    return buildFallbackResponse(normalizedQuery, generatedAt);
  }
}
