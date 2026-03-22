import { explainGiftWithOpenAi } from "@/lib/openai/explainGift";
import type { Gift } from "@/lib/schemas/gift";
import type { UserInput } from "@/lib/schemas/input";
import { env } from "@/lib/utils/env";
import { logger } from "@/lib/utils/logger";

export type Explanation = {
  reason: string;
  caution: string;
};

type ExplainParams = {
  gift: Gift;
  input: UserInput;
  badges: string[];
  matchedTrendKeywords: string[];
};

function buildFallbackExplanation({ gift, badges, matchedTrendKeywords }: ExplainParams): Explanation {
  const trendSentence =
    matchedTrendKeywords.length > 0
      ? ` トレンド要素として「${matchedTrendKeywords.join(" / ")}」にも反応しています。`
      : "";
  const badgeSentence = badges.length > 0 ? ` バッジ: ${badges.join(" / ")}。` : "";

  return {
    reason: `${gift.reasonTemplate}${trendSentence}${badgeSentence}`.trim(),
    caution: gift.cautionTemplate ?? "大きな注意点は少ないものの、相手の好みとの相性は確認しておくと安心です。",
  };
}

export async function explainRecommendation(params: ExplainParams): Promise<Explanation> {
  const fallback = buildFallbackExplanation(params);

  if (!env.enableOpenAiExplain || !env.openAiApiKey) {
    return fallback;
  }

  try {
    const aiResult = await explainGiftWithOpenAi(`
あなたはギフト提案アシスタントです。
以下の情報をもとに、自然な日本語で理由文と注意点を1文ずつ返してください。

候補名: ${params.gift.name}
説明: ${params.gift.description}
既存の理由: ${fallback.reason}
既存の注意点: ${fallback.caution}
入力条件: ${JSON.stringify(params.input)}
バッジ: ${params.badges.join(", ")}
トレンドキーワード: ${params.matchedTrendKeywords.join(", ")}
    `);

    return aiResult ?? fallback;
  } catch (error) {
    logger.warn("openai_explain_failed", {
      giftId: params.gift.id,
      error: error instanceof Error ? error.message : String(error),
    });
    return fallback;
  }
}
