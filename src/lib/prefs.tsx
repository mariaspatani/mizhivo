import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Prefs = {
  dark: boolean;
  contrast: boolean;
  dyslexia: boolean;
  reduceMotion: boolean;
  colorblind: boolean;
  keyboardNav: boolean;
  tts: boolean;
  voiceInput: boolean;
  textScale: number;
};

export const defaultPrefs: Prefs = {
  dark: false,
  contrast: false,
  dyslexia: false,
  reduceMotion: false,
  colorblind: false,
  keyboardNav: false,
  tts: true,
  voiceInput: true,
  textScale: 100,
};

const STORAGE_KEY = "ableverse.prefs";

type PrefsContextValue = {
  prefs: Prefs;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  toggle: (key: keyof Prefs) => void;
  hydrate: (partial: Partial<Prefs>) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs((p) => ({ ...p, ...(JSON.parse(raw) as Partial<Prefs>) }));
    } catch {
      /* ignore unreadable storage */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", prefs.dark);
    root.classList.toggle("high-contrast", prefs.contrast);
    root.classList.toggle("dyslexia-mode", prefs.dyslexia);
    root.classList.toggle("reduce-motion", prefs.reduceMotion);
    root.classList.toggle("colorblind", prefs.colorblind);
    root.classList.toggle("keyboard-nav", prefs.keyboardNav);
    root.style.fontSize = `${prefs.textScale}%`;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore unwritable storage */
    }
  }, [prefs]);

  const setPref = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }));
  }, []);

  const toggle = useCallback((key: keyof Prefs) => {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const hydrate = useCallback((partial: Partial<Prefs>) => {
    setPrefs((p) => ({ ...p, ...partial }));
  }, []);

  const value = useMemo(() => ({ prefs, setPref, toggle, hydrate }), [prefs, setPref, toggle, hydrate]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}