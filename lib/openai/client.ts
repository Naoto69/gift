import { env } from "@/lib/utils/env";

export async function createOpenAiJsonCompletion(prompt: string) {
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
      model: "gpt-4.1-mini",
      input: prompt,
      text: {
        format: {
          type: "json_schema",
          name: "gift_reason",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              reason: { type: "string" },
              caution: { type: "string" },
            },
            required: ["reason", "caution"],
          },
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const json = (await response.json()) as { output_text?: string };
  return json.output_text ?? null;
}
