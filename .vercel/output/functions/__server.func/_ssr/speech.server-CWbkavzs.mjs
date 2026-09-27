import { i as createServerFn } from "./server-YFBReizU.mjs";
import { t as createServerRpc } from "./createServerRpc-dgGPVk5L.mjs";
import { i as stringType, r as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/speech.server-CWbkavzs.js
/** Server-only ElevenLabs TTS helper. */
var EN_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";
var TtsInput = objectType({
	text: stringType().min(1).max(2e3),
	language: stringType().max(8).default("en")
});
/**
* Returns a base64-encoded MP3 audio string (data URI ready)
* or null when TTS is unavailable / key is not configured.
*/
var ttsWithElevenLabs_createServerFn_handler = createServerRpc({
	id: "c6d97126e0428530e758777f2b242121f9ca230d9ee5f185e77fd21d75a34f9e",
	name: "ttsWithElevenLabs",
	filename: "src/lib/speech.server.ts"
}, (opts) => ttsWithElevenLabs.__executeServer(opts));
var ttsWithElevenLabs = createServerFn({ method: "POST" }).inputValidator((input) => TtsInput.parse(input)).handler(ttsWithElevenLabs_createServerFn_handler, async ({ data }) => {
	if (data.language !== "en") return {
		ok: false,
		audioDataUri: null
	};
	const apiKey = process.env["ELEVENLABS_API_KEY"];
	if (!apiKey) return {
		ok: false,
		audioDataUri: null
	};
	try {
		const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${EN_VOICE_ID}`, {
			method: "POST",
			headers: {
				"xi-api-key": apiKey,
				"Content-Type": "application/json",
				Accept: "audio/mpeg"
			},
			body: JSON.stringify({
				text: data.text,
				model_id: "eleven_monolingual_v1",
				voice_settings: {
					stability: .5,
					similarity_boost: .75
				}
			})
		});
		if (!response.ok) {
			console.error("ElevenLabs TTS failed", response.status, await response.text());
			return {
				ok: false,
				audioDataUri: null
			};
		}
		const buffer = await response.arrayBuffer();
		return {
			ok: true,
			audioDataUri: `data:audio/mpeg;base64,${Buffer.from(buffer).toString("base64")}`
		};
	} catch (err) {
		console.error("ElevenLabs TTS error", err);
		return {
			ok: false,
			audioDataUri: null
		};
	}
});
//#endregion
export { ttsWithElevenLabs_createServerFn_handler };
