/**
 * Browser Text-to-Speech (Web Speech API) and Speech Recognition helpers.
 * Lumi is a friendly girl learning companion — voice selection strictly prefers
 * female-sounding voices and never silently falls back to a known male voice.
 */

import { useEffect, useState } from "react";

export type Lang = "en" | "ml";

export const LANGS: { code: Lang; label: string; flag: string; bcp47: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧", bcp47: "en-US" },
  { code: "ml", label: "മലയാളം (Malayalam)", flag: "🇮🇳", bcp47: "ml-IN" },
];

export type SpeechStatus = "idle" | "speaking" | "paused";

let currentStatus: SpeechStatus = "idle";
const listeners = new Set<(status: SpeechStatus) => void>();

function setSpeechStatus(next: SpeechStatus) {
  currentStatus = next;
  listeners.forEach((fn) => fn(next));
}

export function getSpeechStatus(): SpeechStatus {
  return currentStatus;
}

export function useSpeechStatus(): SpeechStatus {
  const [status, setStatus] = useState<SpeechStatus>(currentStatus);
  useEffect(() => {
    listeners.add(setStatus);
    return () => {
      listeners.delete(setStatus);
    };
  }, []);
  return status;
}

export function bcp47(lang: Lang | string): string {
  return LANGS.find((l) => l.code === lang)?.bcp47 ?? "en-US";
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Strips `[PICTURE: ...]` cards and markdown formatting before reading aloud. */
export function cleanSpeechText(raw: string): string {
  return raw
    .replace(/\[PICTURE:\s*([^|\]]+)\|([^\]]+)\]/gi, "$2.")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const KNOWN_MALE_VOICE_TOKENS = [
  "male",
  "man",
  "boy",
  "guy",
  "david",
  "mark",
  "george",
  "daniel",
  "alex",
  "fred",
  "rishi",
  "aaron",
  "arthur",
  "oliver",
  "thomas",
  "richard",
  "james",
  "sean",
  "lee",
  "ryan",
  "chris",
  "eric",
  "steffan",
  "andrew",
  "brian",
  "ravi",
  "prabhat",
  "madhur",
  "midhun",
  "hemanth",
  "mohan",
  "suresh",
  "reed",
  "rocko",
  "eddy",
  "grandpa",
  "albert",
  "ralph",
  "bruce",
  "junior",
];

const KNOWN_FEMALE_VOICE_TOKENS = [
  "female",
  "woman",
  "girl",
  "zira",
  "aria",
  "jenny",
  "sara",
  "ava",
  "emma",
  "sonia",
  "libby",
  "hazel",
  "susan",
  "samantha",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "veena",
  "lekha",
  "heera",
  "neerja",
  "priya",
  "sobhana",
  "swara",
  "ananya",
  "maya",
  "google us english",
  "google uk english female",
  "natasha",
  "catherine",
  "fiona",
  "flo",
  "sandy",
  "shelley",
  "kathy",
  "princess",
  "agnes",
];

function voiceMatchesToken(voiceName: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(voiceName);
}

export function isKnownMaleVoice(voice: SpeechSynthesisVoice): boolean {
  const name = voice.name.toLowerCase();
  // Explicit female marker overrides ambiguous tokens
  if (name.includes("female")) return false;
  return KNOWN_MALE_VOICE_TOKENS.some((tok) => voiceMatchesToken(name, tok));
}

function scoreFemaleVoice(voice: SpeechSynthesisVoice, targetLocale: string): number {
  const name = voice.name.toLowerCase();
  const vLang = voice.lang.toLowerCase();
  const target = targetLocale.toLowerCase();
  const prefix = target.slice(0, 2);

  if (!vLang.startsWith(prefix)) return -1;
  if (isKnownMaleVoice(voice)) return -1;

  let score = 10;
  if (vLang === target) score += 20;
  if (KNOWN_FEMALE_VOICE_TOKENS.some((tok) => voiceMatchesToken(name, tok))) {
    score += 50;
  }
  if (name.includes("natural") || name.includes("online")) score += 10;
  if (name.includes("google")) score += 5;
  return score;
}

export function selectLumiFemaleVoice(
  voices: SpeechSynthesisVoice[],
  lang: Lang | string,
): { voice: SpeechSynthesisVoice | null; blockedMaleOnly: boolean } {
  const target = bcp47(lang);
  const prefix = target.slice(0, 2).toLowerCase();
  const localeVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));

  const ranked = localeVoices
    .map((v) => ({ v, score: scoreFemaleVoice(v, target) }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    return { voice: ranked[0]!.v, blockedMaleOnly: false };
  }

  return {
    voice: null,
    blockedMaleOnly: localeVoices.length > 0,
  };
}

export function getLumiVoiceStatus(lang: Lang | string): {
  supported: boolean;
  ready: boolean;
  available: boolean;
  voiceName: string | null;
  blockedMaleOnly: boolean;
} {
  if (!ttsSupported()) {
    return { supported: false, ready: true, available: false, voiceName: null, blockedMaleOnly: false };
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    return { supported: true, ready: false, available: true, voiceName: null, blockedMaleOnly: false };
  }
  const { voice, blockedMaleOnly } = selectLumiFemaleVoice(voices, lang);
  return {
    supported: true,
    ready: true,
    available: Boolean(voice),
    voiceName: voice?.name ?? null,
    blockedMaleOnly,
  };
}

export function stopSpeaking() {
  if (ttsSupported()) {
    window.speechSynthesis.cancel();
  }
  setSpeechStatus("idle");
}

export function pauseSpeaking() {
  if (ttsSupported() && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
    setSpeechStatus("paused");
  }
}

export function resumeSpeaking() {
  if (ttsSupported() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    setSpeechStatus("speaking");
  }
}

export type SpeakOptions = {
  lang?: Lang | string;
  onUnavailableVoice?: (lang: Lang | string, reason: "unsupported" | "missing" | "male-only") => void;
};

function speakWithResolvedVoices(
  cleaned: string,
  lang: Lang | string,
  opts: SpeakOptions,
) {
  const synth = window.speechSynthesis;
  const target = bcp47(lang);
  const voices = synth.getVoices();
  const { voice, blockedMaleOnly } = selectLumiFemaleVoice(voices, lang);

  if (voices.length > 0 && !voice) {
    setSpeechStatus("idle");
    opts.onUnavailableVoice?.(lang, blockedMaleOnly ? "male-only" : "missing");
    return;
  }

  const utter = new SpeechSynthesisUtterance(cleaned);
  utter.lang = target;
  utter.rate = 0.94;
  utter.pitch = 1.12;
  if (voice) utter.voice = voice;

  utter.onstart = () => setSpeechStatus("speaking");
  utter.onpause = () => setSpeechStatus("paused");
  utter.onresume = () => setSpeechStatus("speaking");
  utter.onend = () => setSpeechStatus("idle");
  utter.onerror = () => setSpeechStatus("idle");

  setSpeechStatus("speaking");
  synth.speak(utter);
}

/**
 * Primary TTS for Lumi: uses the browser's built-in Web Speech API.
 * Always stops previous speech before starting new speech, and strictly
 * prefers female voices (never silently falling back to a known male voice).
 */
export function speak(text: string, langOrOpts: Lang | string | SpeakOptions = "en") {
  const opts: SpeakOptions =
    typeof langOrOpts === "string" ? { lang: langOrOpts } : langOrOpts;
  const lang = opts.lang ?? "en";
  const cleaned = cleanSpeechText(text);
  if (!cleaned) return;

  stopSpeaking();

  if (!ttsSupported()) {
    opts.onUnavailableVoice?.(lang, "unsupported");
    return;
  }

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();

  if (voices.length > 0) {
    speakWithResolvedVoices(cleaned, lang, opts);
    return;
  }

  // Voices load asynchronously in Chromium/Edge on first page load
  let handled = false;
  const handleVoicesReady = () => {
    if (handled) return;
    handled = true;
    synth.removeEventListener?.("voiceschanged", handleVoicesReady);
    speakWithResolvedVoices(cleaned, lang, opts);
  };
  synth.addEventListener?.("voiceschanged", handleVoicesReady);
  window.setTimeout(handleVoicesReady, 350);
}

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionCtor(): (new () => RecognitionLike) | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function sttSupported(): boolean {
  return Boolean(recognitionCtor());
}

export const STT_FALLBACK_MESSAGE =
  "Voice input isn't available in this browser. You can type instead.";

/** Starts a one-shot recognition. Returns a stop function, or null when unsupported. */
export function listenOnce(options: {
  lang: Lang | string;
  onResult: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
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
    options.onError?.(
      code === "not-allowed"
        ? "Microphone permission is blocked. You can type instead."
        : "We couldn't hear that. Please try again or type instead.",
    );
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
export function pronunciationMatch(target: string, heard: string): number {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .trim();
  const a = clean(target);
  const b = clean(heard);
  if (!a || !b) return 0;
  if (a === b) return 100;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dist: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) dist[i]![0] = i;
  for (let j = 0; j < cols; j++) dist[0]![j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dist[i]![j] = Math.min(dist[i - 1]![j]! + 1, dist[i]![j - 1]! + 1, dist[i - 1]![j - 1]! + cost);
    }
  }
  const distance = dist[a.length]![b.length]!;
  return Math.max(0, Math.round((1 - distance / Math.max(a.length, b.length)) * 100));
}
