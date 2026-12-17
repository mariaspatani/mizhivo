/** Browser Text-to-Speech (SpeechSynthesis primary, ElevenLabs optional) and Speech Recognition helpers. */

import { useEffect, useState } from "react";
import { ttsWithElevenLabs } from "./speech.functions";

export type Lang = "en" | "ml";

export const LANGS: { code: Lang; label: string; flag: string; bcp47: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧", bcp47: "en-US" },
  { code: "ml", label: "മലയാളം (Malayalam)", flag: "🇮🇳", bcp47: "ml-IN" },
];

export type SpeechStatus = "idle" | "speaking" | "paused";

let currentStatus: SpeechStatus = "idle";
let currentAudio: HTMLAudioElement | null = null;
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

function findMatchingVoice(synth: SpeechSynthesis, target: string): SpeechSynthesisVoice | undefined {
  const voices = synth.getVoices();
  const prefix = target.slice(0, 2).toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === target.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  );
}

export function hasVoiceForLang(lang: Lang | string): boolean {
  if (!ttsSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return true; // voices may still be loading asynchronously
  return Boolean(findMatchingVoice(window.speechSynthesis, bcp47(lang)));
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (ttsSupported()) {
    window.speechSynthesis.cancel();
  }
  setSpeechStatus("idle");
}

export function pauseSpeaking() {
  if (currentAudio && !currentAudio.paused) {
    currentAudio.pause();
    setSpeechStatus("paused");
    return;
  }
  if (ttsSupported() && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
    setSpeechStatus("paused");
  }
}

export function resumeSpeaking() {
  if (currentAudio && currentAudio.paused) {
    void currentAudio.play();
    setSpeechStatus("speaking");
    return;
  }
  if (ttsSupported() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    setSpeechStatus("speaking");
  }
}

export type SpeakOptions = {
  lang?: Lang | string;
  onUnavailableVoice?: (lang: Lang | string) => void;
  useElevenLabsFallback?: boolean;
};

/**
 * Primary TTS: uses the browser's built-in SpeechSynthesis API.
 * Always stops previous speech before starting new speech.
 * Gracefully handles unavailable Malayalam voices.
 */
export function speak(text: string, langOrOpts: Lang | string | SpeakOptions = "en") {
  const opts: SpeakOptions =
    typeof langOrOpts === "string" ? { lang: langOrOpts } : langOrOpts;
  const lang = opts.lang ?? "en";
  const cleaned = cleanSpeechText(text);
  if (!cleaned) return;

  stopSpeaking();

  if (!ttsSupported()) {
    if (opts.useElevenLabsFallback && lang === "en") {
      void speakWithElevenLabs(cleaned, "en");
    } else {
      opts.onUnavailableVoice?.(lang);
    }
    return;
  }

  const synth = window.speechSynthesis;
  const target = bcp47(lang);
  const voices = synth.getVoices();
  const voice = findMatchingVoice(synth, target);

  if (lang === "ml" && voices.length > 0 && !voice) {
    opts.onUnavailableVoice?.(lang);
    return;
  }

  const utter = new SpeechSynthesisUtterance(cleaned);
  utter.lang = target;
  utter.rate = 0.92;
  utter.pitch = 1.05;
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
 * Optional ElevenLabs TTS helper for English narration (never mandatory).
 */
export async function speakWithElevenLabs(text: string, language: string): Promise<boolean> {
  const cleaned = cleanSpeechText(text);
  if (!cleaned) return false;
  stopSpeaking();
  try {
    const result = await ttsWithElevenLabs({ data: { text: cleaned, language } });
    if (result.ok && result.audioDataUri) {
      const audio = new Audio(result.audioDataUri);
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        setSpeechStatus("idle");
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        setSpeechStatus("idle");
      };
      setSpeechStatus("speaking");
      await audio.play();
      return true;
    }
  } catch {
    // fall through to browser TTS
  }
  speak(cleaned, language);
  return false;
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
