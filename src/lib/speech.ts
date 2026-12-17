/** Browser Text-to-Speech and Speech Recognition helpers with graceful fallbacks. */

import { ttsWithElevenLabs } from "./speech.functions";

export type Lang = "en" | "ml";

export const LANGS: { code: Lang; label: string; flag: string; bcp47: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧", bcp47: "en-US" },
  { code: "ml", label: "മലയാളം (Malayalam)", flag: "🇮🇳", bcp47: "ml-IN" },
];

export function bcp47(lang: Lang | string): string {
  return LANGS.find((l) => l.code === lang)?.bcp47 ?? "en-US";
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function speakBrowser(text: string, lang: Lang | string = "en") {
  if (!ttsSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const target = bcp47(lang);
  utter.lang = target;
  utter.rate = 0.9;
  utter.pitch = 1.05;
  const voice = synth.getVoices().find((v) => v.lang === target) ??
    synth.getVoices().find((v) => v.lang.startsWith(target.slice(0, 2)));
  if (voice) utter.voice = voice;
  synth.speak(utter);
}

/**
 * Try ElevenLabs for English; fall back to browser speech synthesis.
 * Returns a Promise that resolves when audio starts playing (or immediately
 * on fallback).
 */
export async function speakWithElevenLabs(text: string, language: string): Promise<boolean> {
  if (!text.trim()) return false;
  try {
    const result = await ttsWithElevenLabs({ data: { text, language } });
    if (result.ok && result.audioDataUri) {
      const audio = new Audio(result.audioDataUri);
      audio.play();
      return true;
    }
  } catch {
    // fall through to browser TTS
  }
  speakBrowser(text, language);
  return false;
}

/**
 * Speaks text using ElevenLabs for English, browser TTS for other languages.
 * Fire-and-forget wrapper (does not await).
 */
export function speak(text: string, lang: Lang | string = "en") {
  if (lang === "en") {
    void speakWithElevenLabs(text, "en");
  } else {
    speakBrowser(text, lang);
  }
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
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