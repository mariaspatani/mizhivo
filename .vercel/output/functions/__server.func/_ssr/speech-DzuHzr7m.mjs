import { i as createServerFn } from "./server-YFBReizU.mjs";
import { i as stringType, r as objectType } from "../_libs/zod.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Dx_nh3Qq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/speech-DzuHzr7m.js
/** Server-only ElevenLabs TTS helper. */
var TtsInput = objectType({
	text: stringType().min(1).max(2e3),
	language: stringType().max(8).default("en")
});
/**
* Returns a base64-encoded MP3 audio string (data URI ready)
* or null when TTS is unavailable / key is not configured.
*/
var ttsWithElevenLabs = createServerFn({ method: "POST" }).inputValidator((input) => TtsInput.parse(input)).handler(createSsrRpc("c6d97126e0428530e758777f2b242121f9ca230d9ee5f185e77fd21d75a34f9e"));
/** Browser Text-to-Speech and Speech Recognition helpers with graceful fallbacks. */
var LANGS = [{
	code: "en",
	label: "English",
	flag: "🇬🇧",
	bcp47: "en-US"
}, {
	code: "ml",
	label: "മലയാളം (Malayalam)",
	flag: "🇮🇳",
	bcp47: "ml-IN"
}];
function bcp47(lang) {
	return LANGS.find((l) => l.code === lang)?.bcp47 ?? "en-US";
}
function ttsSupported() {
	return typeof window !== "undefined" && "speechSynthesis" in window;
}
function speakBrowser(text, lang = "en") {
	if (!ttsSupported() || !text.trim()) return;
	const synth = window.speechSynthesis;
	synth.cancel();
	const utter = new SpeechSynthesisUtterance(text);
	const target = bcp47(lang);
	utter.lang = target;
	utter.rate = .9;
	utter.pitch = 1.05;
	const voice = synth.getVoices().find((v) => v.lang === target) ?? synth.getVoices().find((v) => v.lang.startsWith(target.slice(0, 2)));
	if (voice) utter.voice = voice;
	synth.speak(utter);
}
/**
* Try ElevenLabs for English; fall back to browser speech synthesis.
* Returns a Promise that resolves when audio starts playing (or immediately
* on fallback).
*/
async function speakWithElevenLabs(text, language) {
	if (!text.trim()) return false;
	try {
		const result = await ttsWithElevenLabs({ data: {
			text,
			language
		} });
		if (result.ok && result.audioDataUri) {
			new Audio(result.audioDataUri).play();
			return true;
		}
	} catch {}
	speakBrowser(text, language);
	return false;
}
/**
* Speaks text using ElevenLabs for English, browser TTS for other languages.
* Fire-and-forget wrapper (does not await).
*/
function speak(text, lang = "en") {
	if (lang === "en") speakWithElevenLabs(text, "en");
	else speakBrowser(text, lang);
}
function recognitionCtor() {
	if (typeof window === "undefined") return void 0;
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
function sttSupported() {
	return Boolean(recognitionCtor());
}
var STT_FALLBACK_MESSAGE = "Voice input isn't available in this browser. You can type instead.";
/** Starts a one-shot recognition. Returns a stop function, or null when unsupported. */
function listenOnce(options) {
	const Ctor = recognitionCtor();
	if (!Ctor) {
		options.onError?.(STT_FALLBACK_MESSAGE);
		options.onEnd?.();
		return null;
	}
	const recognition = new Ctor();
	recognition.lang = bcp47(options.lang);
	recognition.continuous = false;
	recognition.interimResults = false;
	recognition.onresult = (event) => {
		const said = event.results[0]?.[0]?.transcript ?? "";
		if (said) options.onResult(said);
	};
	recognition.onerror = (event) => {
		const code = event.error ?? "unknown";
		options.onError?.(code === "not-allowed" ? "Microphone permission is blocked. You can type instead." : "We couldn't hear that. Please try again or type instead.");
	};
	recognition.onend = () => options.onEnd?.();
	try {
		recognition.start();
	} catch {
		options.onError?.(STT_FALLBACK_MESSAGE);
		options.onEnd?.();
		return null;
	}
	return () => recognition.stop();
}
/** Simple word-level similarity used for the educational pronunciation match score. */
function pronunciationMatch(target, heard) {
	const clean = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();
	const a = clean(target);
	const b = clean(heard);
	if (!a || !b) return 0;
	if (a === b) return 100;
	const rows = a.length + 1;
	const cols = b.length + 1;
	const dist = Array.from({ length: rows }, () => new Array(cols).fill(0));
	for (let i = 0; i < rows; i++) dist[i][0] = i;
	for (let j = 0; j < cols; j++) dist[0][j] = j;
	for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) {
		const cost = a[i - 1] === b[j - 1] ? 0 : 1;
		dist[i][j] = Math.min(dist[i - 1][j] + 1, dist[i][j - 1] + 1, dist[i - 1][j - 1] + cost);
	}
	const distance = dist[a.length][b.length];
	return Math.max(0, Math.round((1 - distance / Math.max(a.length, b.length)) * 100));
}
//#endregion
export { sttSupported as a, speak as i, listenOnce as n, pronunciationMatch as r, LANGS as t };
