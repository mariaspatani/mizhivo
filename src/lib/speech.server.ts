/** Server-only ElevenLabs TTS helper. */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Rachel voice – works well for English narration
const EN_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

const TtsInput = z.object({
  text: z.string().min(1).max(2000),
  language: z.string().max(8).default("en"),
});

/**
 * Returns a base64-encoded MP3 audio string (data URI ready)
 * or null when TTS is unavailable / key is not configured.
 */
export const ttsWithElevenLabs = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => TtsInput.parse(input))
  .handler(async ({ data }) => {
    // Only support English via ElevenLabs – other languages fall back to browser TTS
    if (data.language !== "en") {
      return { ok: false as const, audioDataUri: null };
    }

    const apiKey = process.env["ELEVENLABS_API_KEY"];
    if (!apiKey) {
      return { ok: false as const, audioDataUri: null };
    }

    try {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${EN_VOICE_ID}`,
        {
          method: "POST",
          headers: {
            "xi-api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          body: JSON.stringify({
            text: data.text,
            model_id: "eleven_monolingual_v1",
            voice_settings: { stability: 0.5, similarity_boost: 0.75 },
          }),
        },
      );

      if (!response.ok) {
        console.error("ElevenLabs TTS failed", response.status, await response.text());
        return { ok: false as const, audioDataUri: null };
      }

      const buffer = await response.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      return { ok: true as const, audioDataUri: `data:audio/mpeg;base64,${base64}` };
    } catch (err) {
      console.error("ElevenLabs TTS error", err);
      return { ok: false as const, audioDataUri: null };
    }
  });
