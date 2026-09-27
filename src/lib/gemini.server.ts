/** Server-only Gemini AI helper — uses Gemini REST API via fetch.
 *  Rotates through all three configured keys on quota / rate-limit errors.
 */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiResult {
  reply: string;
  ok: boolean;
}

/** Collect all Gemini keys from env (primary + up to 2 extras). */
function getGeminiKeys(): string[] {
  const keys = [
    process.env["GEMINI_API_KEY"],
    process.env["GEMINI_API_KEY_1"],
    process.env["GEMINI_API_KEY_2"],
  ].filter((k): k is string => Boolean(k));
  return keys;
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  messages: ChatMessage[],
): Promise<{ ok: boolean; reply: string; quota: boolean }> {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 512, temperature: 0.7 },
      }),
    });

    // 429 = quota / rate limit — try next key
    if (response.status === 429) {
      console.warn(`Gemini key quota hit (${response.status}), rotating…`);
      return { ok: false, reply: "", quota: true };
    }

    if (!response.ok) {
      const body = await response.text();
      console.error("Gemini API error", response.status, body);
      return { ok: false, reply: "", quota: false };
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return { ok: Boolean(reply), reply, quota: false };
  } catch (err) {
    console.error("chatWithGemini fetch error", err);
    return { ok: false, reply: "", quota: false };
  }
}

/**
 * Call Gemini 1.5 Flash with a system prompt + message history.
 * Automatically rotates through GEMINI_API_KEY → GEMINI_API_KEY_1 → GEMINI_API_KEY_2
 * on 429 quota errors. Returns { reply, ok }.
 */
export async function chatWithGemini({
  systemPrompt,
  messages,
}: {
  systemPrompt: string;
  messages: ChatMessage[];
  language?: string;
}): Promise<AiResult> {
  const keys = getGeminiKeys();

  if (keys.length === 0) {
    console.warn("No Gemini API keys configured.");
    return { ok: false, reply: "" };
  }

  for (const key of keys) {
    const result = await callGemini(key, systemPrompt, messages);
    if (result.ok) return { ok: true, reply: result.reply };
    if (!result.quota) break; // non-quota error — no point trying other keys
    // quota error → try next key
  }

  return { ok: false, reply: "" };
}
