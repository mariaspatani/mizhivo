/** Server-only Groq fallback helper — uses OpenAI-compatible Groq chat completions API. */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiResult {
  reply: string;
  ok: boolean;
}

const GROQ_MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b"] as const;

async function callGroqModel(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatMessage[],
  maxTokens: number,
): Promise<AiResult> {
  const body = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens: maxTokens,
    temperature: 0.7,
  };

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`Groq API error (${model})`, response.status, text);
      return { ok: false, reply: "" };
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = json.choices?.[0]?.message?.content?.trim() ?? "";
    return { ok: Boolean(reply), reply };
  } catch (err) {
    console.error(`chatWithGroq fetch error (${model})`, err);
    return { ok: false, reply: "" };
  }
}

/**
 * Call Groq with a system prompt + message history.
 * Returns { reply, ok }.
 */
export async function chatWithGroq({
  systemPrompt,
  messages,
  maxTokens = 1024,
}: {
  systemPrompt: string;
  messages: ChatMessage[];
  language?: string;
  maxTokens?: number;
}): Promise<AiResult> {
  const apiKey = process.env["GROQ_API_KEY"]?.trim();
  if (!apiKey) {
    return { ok: false, reply: "" };
  }

  for (const model of GROQ_MODELS) {
    const res = await callGroqModel(apiKey, model, systemPrompt, messages, maxTokens);
    if (res.ok && res.reply) return res;
  }

  return { ok: false, reply: "" };
}
