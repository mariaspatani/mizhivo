/** Server-only Gemini AI helper — uses Gemini REST API via fetch.
 *  Rotates through all three configured keys on quota / rate-limit or key errors.
 */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiResult {
  reply: string;
  ok: boolean;
}

const GEMINI_MODEL = "gemini-2.5-flash";

/** Collect all Gemini keys from env (primary + up to 2 extras), deduplicated. */
function getGeminiKeys(): string[] {
  const raw = [
    process.env["GEMINI_API_KEY"],
    process.env["GEMINI_API_KEY_1"],
    process.env["GEMINI_API_KEY_2"],
  ]
    .map((k) => k?.trim())
    .filter((k): k is string => Boolean(k));
  return Array.from(new Set(raw));
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  messages: ChatMessage[],
  maxOutputTokens: number,
): Promise<{ ok: boolean; reply: string; retryNextKey: boolean }> {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          maxOutputTokens,
          temperature: 0.7,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    // Rotate on quota/rate-limit (429), key permission (401/403), or transient server errors (5xx)
    if (
      response.status === 429 ||
      response.status === 401 ||
      response.status === 403 ||
      response.status >= 500
    ) {
      console.warn(`Gemini key returned status ${response.status}, rotating to next key…`);
      return { ok: false, reply: "", retryNextKey: true };
    }

    if (!response.ok) {
      const body = await response.text();
      console.error("Gemini API error", response.status, body);
      return { ok: false, reply: "", retryNextKey: response.status === 404 };
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply =
      json.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";
    return { ok: Boolean(reply), reply, retryNextKey: !reply };
  } catch (err) {
    console.error("chatWithGemini fetch error", err);
    return { ok: false, reply: "", retryNextKey: true };
  }
}

/**
 * Call Gemini 2.5 Flash with a system prompt + message history.
 * Automatically rotates through GEMINI_API_KEY → GEMINI_API_KEY_1 → GEMINI_API_KEY_2
 * on quota, auth, or transient errors. Returns { reply, ok }.
 */
export async function chatWithGemini({
  systemPrompt,
  messages,
  maxOutputTokens = 700,
}: {
  systemPrompt: string;
  messages: ChatMessage[];
  language?: string;
  maxOutputTokens?: number;
}): Promise<AiResult> {
  const keys = getGeminiKeys();

  if (keys.length === 0) {
    console.warn("No Gemini API keys configured.");
    return { ok: false, reply: "" };
  }

  for (const key of keys) {
    const result = await callGemini(key, systemPrompt, messages, maxOutputTokens);
    if (result.ok) return { ok: true, reply: result.reply };
    if (!result.retryNextKey) break;
  }

  return { ok: false, reply: "" };
}
