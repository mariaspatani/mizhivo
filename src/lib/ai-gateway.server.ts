import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/**
 * AbleVerse AI Gateway provider (Gemini → Groq → this gateway as final fallback).
 * Server-only: the API key is never sent to the browser.
 */
export function createAiGatewayProvider(apiKey: string) {
  return createOpenAICompatible({
    name: "ableverse-ai-gateway",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: { "Lovable-API-Key": apiKey },
  });
}

/** @deprecated use createAiGatewayProvider */
export const createLovableAiGatewayProvider = createAiGatewayProvider;
