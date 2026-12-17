import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ReadingLevel = "beginner" | "developing" | "fluent";
export type LearningPace = "gentle" | "steady" | "challenge";
export type SessionLength = "short" | "standard" | "extended";
export type UiLanguage = "en" | "ml";

export type Prefs = {
  themeMode: ThemeMode;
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
  themeMode: "light",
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
export const GLOBAL_THEME_STORAGE_KEY = "mizhivo.theme";

function storageKeyForScope(scope: string) {
  return `${STORAGE_PREFIX}.${scope}`;
}

function normalizeThemeMode(raw: Partial<Prefs> | null | undefined): ThemeMode {
  if (raw?.themeMode === "light" || raw?.themeMode === "dark" || raw?.themeMode === "system") {
    return raw.themeMode;
  }
  if (raw?.dark === true) return "dark";
  return "light";
}

function readStoredGlobalTheme(): ThemeMode | null {
  try {
    const val = localStorage.getItem(GLOBAL_THEME_STORAGE_KEY);
    if (val === "light" || val === "dark" || val === "system") return val;
  } catch {
    /* ignore */
  }
  return null;
}

function readStoredPrefs(scope: string): Prefs | null {
  try {
    const scoped = localStorage.getItem(storageKeyForScope(scope));
    if (scoped) {
      const parsed = JSON.parse(scoped) as Partial<Prefs>;
      return {
        ...defaultPrefs,
        ...parsed,
        themeMode: normalizeThemeMode(parsed),
      };
    }
    if (scope === "guest") {
      const legacy = localStorage.getItem(STORAGE_PREFIX);
      if (legacy) {
        const parsed = JSON.parse(legacy) as Partial<Prefs>;
        return {
          ...defaultPrefs,
          ...parsed,
          themeMode: normalizeThemeMode(parsed),
        };
      }
    }
  } catch {
    /* ignore unreadable storage */
  }
  return null;
}

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveIsDark(themeMode: ThemeMode, systemDark: boolean): boolean {
  if (themeMode === "dark") return true;
  if (themeMode === "light") return false;
  return systemDark;
}

type PrefsContextValue = {
  prefs: Prefs;
  resolvedTheme: "light" | "dark";
  setThemeMode: (mode: ThemeMode) => void;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  toggle: (key: keyof Prefs) => void;
  hydrate: (partial: Partial<Prefs>, scope?: string) => void;
  switchScope: (scope: string, serverPrefs?: Partial<Prefs> | null) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState("guest");
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);
  const [systemDark, setSystemDark] = useState<boolean>(false);

  // Hydrate initial guest preferences & global theme without SSR mismatch
  useEffect(() => {
    setSystemDark(getSystemPrefersDark());
    const stored = readStoredPrefs("guest");
    const globalTheme = readStoredGlobalTheme();
    if (stored || globalTheme) {
      setPrefs((prev) => ({
        ...prev,
        ...(stored ?? {}),
        themeMode: globalTheme ?? stored?.themeMode ?? "light",
      }));
    }
  }, []);

  // Listen to OS dark/light changes so System mode updates live without overriding manual Light/Dark
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isDark = resolveIsDark(prefs.themeMode, systemDark);
  const resolvedTheme: "light" | "dark" = isDark ? "dark" : "light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.dataset["themeMode"] = prefs.themeMode;
    root.classList.toggle("high-contrast", prefs.contrast);
    root.classList.toggle("dyslexia-mode", prefs.dyslexia);
    root.classList.toggle("reduce-motion", prefs.reduceMotion);
    root.classList.toggle("colorblind", prefs.colorblind);
    root.classList.toggle("keyboard-nav", prefs.keyboardNav);
    root.classList.toggle("large-buttons", prefs.largeButtons);
    root.style.fontSize = `${prefs.textScale}%`;

    try {
      localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, prefs.themeMode);
      localStorage.setItem(
        storageKeyForScope(scope),
        JSON.stringify({ ...prefs, dark: isDark }),
      );
    } catch {
      /* ignore unwritable storage */
    }
  }, [prefs, isDark, scope]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setPrefs((p) => ({
      ...p,
      themeMode: mode,
      dark: mode === "dark" ? true : mode === "light" ? false : getSystemPrefersDark(),
    }));
  }, []);

  const setPref = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    if (key === "dark") {
      const nextMode: ThemeMode = value ? "dark" : "light";
      setPrefs((p) => ({ ...p, dark: Boolean(value), themeMode: nextMode }));
      return;
    }
    if (key === "themeMode") {
      const mode = value as ThemeMode;
      setPrefs((p) => ({
        ...p,
        themeMode: mode,
        dark: resolveIsDark(mode, getSystemPrefersDark()),
      }));
      return;
    }
    setPrefs((p) => ({ ...p, [key]: value }));
  }, []);

  const toggle = useCallback((key: keyof Prefs) => {
    if (key === "dark") {
      setPrefs((p) => {
        const nextDark = !resolveIsDark(p.themeMode, getSystemPrefersDark());
        return { ...p, dark: nextDark, themeMode: nextDark ? "dark" : "light" };
      });
      return;
    }
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const hydrate = useCallback((partial: Partial<Prefs>, nextScope?: string) => {
    if (nextScope) setScope(nextScope);
    setPrefs((p) => {
      const nextMode =
        partial.themeMode ??
        (typeof partial.dark === "boolean" ? (partial.dark ? "dark" : "light") : p.themeMode);
      return { ...p, ...partial, themeMode: nextMode };
    });
  }, []);

  const switchScope = useCallback((nextScope: string, serverPrefs?: Partial<Prefs> | null) => {
    setScope(nextScope);
    const local = readStoredPrefs(nextScope);
    const globalTheme = readStoredGlobalTheme();
    const cleanedServer: Partial<Prefs> = {};
    if (serverPrefs && typeof serverPrefs === "object") {
      for (const k of Object.keys(defaultPrefs) as (keyof Prefs)[]) {
        if (k in serverPrefs && serverPrefs[k] !== undefined) {
          (cleanedServer as Record<string, unknown>)[k] = serverPrefs[k];
        }
      }
    }
    const merged = { ...defaultPrefs, ...(local ?? {}), ...cleanedServer };
    const resolvedMode =
      (cleanedServer.themeMode as ThemeMode | undefined) ??
      local?.themeMode ??
      globalTheme ??
      "light";
    setPrefs({ ...merged, themeMode: resolvedMode });
  }, []);

  const value = useMemo(
    () => ({ prefs, resolvedTheme, setThemeMode, setPref, toggle, hydrate, switchScope }),
    [prefs, resolvedTheme, setThemeMode, setPref, toggle, hydrate, switchScope],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export const ThemeProvider = PrefsProvider;
export const AccessibilityProvider = PrefsProvider;

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}

export const useTheme = usePrefs;
export const useAccessibility = usePrefs;
