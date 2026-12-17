import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ReadingLevel = "beginner" | "developing" | "fluent";
export type LearningPace = "gentle" | "steady" | "challenge";
export type SessionLength = "short" | "standard" | "extended";

export type UiLanguage = "en" | "ml";

export type Prefs = {
  dark: boolean;
  contrast: boolean;
  dyslexia: boolean;
  reduceMotion: boolean;
  colorblind: boolean;
  keyboardNav: boolean;
  largeButtons: boolean;
  tts: boolean;
  voiceInput: boolean;
  captions: boolean;
  visualSupport: boolean;
  textScale: number;
  readingLevel: ReadingLevel;
  learningPace: LearningPace;
  sessionLength: SessionLength;
  difficulty: 1 | 2 | 3;
  uiLanguage: UiLanguage;
};

export const defaultPrefs: Prefs = {
  dark: false,
  contrast: false,
  dyslexia: false,
  reduceMotion: false,
  colorblind: false,
  keyboardNav: false,
  largeButtons: false,
  tts: true,
  voiceInput: true,
  captions: true,
  visualSupport: true,
  textScale: 100,
  readingLevel: "beginner",
  learningPace: "gentle",
  sessionLength: "short",
  difficulty: 1,
  uiLanguage: "en",
};

const STORAGE_PREFIX = "ableverse.prefs";

function storageKeyForScope(scope: string) {
  return `${STORAGE_PREFIX}.${scope}`;
}

function readStoredPrefs(scope: string): Prefs | null {
  try {
    const scoped = localStorage.getItem(storageKeyForScope(scope));
    if (scoped) return { ...defaultPrefs, ...(JSON.parse(scoped) as Partial<Prefs>) };
    // Backward compatibility with legacy global key on first load
    if (scope === "guest") {
      const legacy = localStorage.getItem(STORAGE_PREFIX);
      if (legacy) return { ...defaultPrefs, ...(JSON.parse(legacy) as Partial<Prefs>) };
    }
  } catch {
    /* ignore unreadable storage */
  }
  return null;
}

type PrefsContextValue = {
  prefs: Prefs;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  toggle: (key: keyof Prefs) => void;
  hydrate: (partial: Partial<Prefs>, scope?: string) => void;
  switchScope: (scope: string, serverPrefs?: Partial<Prefs> | null) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState("guest");
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);

  useEffect(() => {
    const stored = readStoredPrefs("guest");
    if (stored) setPrefs(stored);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", prefs.dark);
    root.classList.toggle("high-contrast", prefs.contrast);
    root.classList.toggle("dyslexia-mode", prefs.dyslexia);
    root.classList.toggle("reduce-motion", prefs.reduceMotion);
    root.classList.toggle("colorblind", prefs.colorblind);
    root.classList.toggle("keyboard-nav", prefs.keyboardNav);
    root.classList.toggle("large-buttons", prefs.largeButtons);
    root.style.fontSize = `${prefs.textScale}%`;
    try {
      localStorage.setItem(storageKeyForScope(scope), JSON.stringify(prefs));
    } catch {
      /* ignore unwritable storage */
    }
  }, [prefs, scope]);

  const setPref = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }));
  }, []);

  const toggle = useCallback((key: keyof Prefs) => {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const hydrate = useCallback((partial: Partial<Prefs>, nextScope?: string) => {
    if (nextScope) setScope(nextScope);
    setPrefs((p) => ({ ...p, ...partial }));
  }, []);

  const switchScope = useCallback((nextScope: string, serverPrefs?: Partial<Prefs> | null) => {
    setScope(nextScope);
    const local = readStoredPrefs(nextScope);
    const cleanedServer: Partial<Prefs> = {};
    if (serverPrefs && typeof serverPrefs === "object") {
      for (const k of Object.keys(defaultPrefs) as (keyof Prefs)[]) {
        if (k in serverPrefs && serverPrefs[k] !== undefined) {
          (cleanedServer as Record<string, unknown>)[k] = serverPrefs[k];
        }
      }
    }
    setPrefs({ ...defaultPrefs, ...(local ?? {}), ...cleanedServer });
  }, []);

  const value = useMemo(
    () => ({ prefs, setPref, toggle, hydrate, switchScope }),
    [prefs, setPref, toggle, hydrate, switchScope],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}
