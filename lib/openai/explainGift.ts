import { createOpenAiJsonCompletion } from "@/lib/openai/client";

export type OpenAiExplanation = {
  reason: string;
  caution: string;
};

export async function explainGiftWithOpenAi(prompt: string): Promise<OpenAiExplanation | null> {
  const raw = await createOpenAiJsonCompletion(prompt);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as OpenAiExplanation;
  } catch {
    return null;
  }
}
