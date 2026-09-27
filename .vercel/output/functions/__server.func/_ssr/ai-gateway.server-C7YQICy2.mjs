import { t as createOpenAICompatible } from "../_libs/ai-sdk__openai-compatible.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-gateway.server-C7YQICy2.js
/**
* AbleVerse AI Gateway provider (Gemini → Groq → this gateway as final fallback).
* Server-only: the API key is never sent to the browser.
*/
function createAiGatewayProvider(apiKey) {
	return createOpenAICompatible({
		name: "ableverse-ai-gateway",
		baseURL: "https://ai.gateway.lovable.dev/v1",
		headers: { "Lovable-API-Key": apiKey }
	});
}
//#endregion
export { createAiGatewayProvider };
