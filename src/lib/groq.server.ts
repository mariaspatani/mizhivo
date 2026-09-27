/** Server-only Groq fallback helper — uses llama-3.1-8b-instant via OpenAI-compatible API. */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiResult {
  reply: string;
  ok: boolean;
}

/**
 * Call Groq's llama-3.1-8b-instant with a system prompt + message history.
 * Returns { reply, ok }.
 */
export async function chatWithGroq({
  systemPrompt,
  messages,
}: {
  systemPrompt: string;
  messages: ChatMessage[];
  language?: string;
}): Promise<AiResult> {
  const apiKey = process.env["GROQ_API_KEY"];
  if (!apiKey) {
    return { ok: false, reply: "" };
  }

  const body = {
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens: 512,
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
      console.error("Groq API error", response.status, text);
      return { ok: false, reply: "" };
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = json.choices?.[0]?.message?.content ?? "";
    return { ok: Boolean(reply), reply };
  } catch (err) {
    console.error("chatWithGroq fetch error", err);
    return { ok: false, reply: "" };
  }
}
