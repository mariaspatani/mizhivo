import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import {
  Accessibility,
  Menu,
  Mic,
  Moon,
  Sparkles,
  Sun,
  Type,
  X,
  Contrast,
  BookA,
} from "lucide-react";
import { PlayButton } from "./PlayButton";
import { cn } from "@/lib/utils";

const links = [
  { label: "Who We Support", href: "#support" },
  { label: "Learning Zones", href: "#zones" },
  { label: "AI Buddy", href: "#buddy" },
  { label: "Parents", href: "#parents" },
  { label: "Educators", href: "#portals" },
  { label: "FAQ", href: "#faq" },
];

type Toggle = { id: string; label: string; icon: typeof Sun; className: string };

const toggles: Toggle[] = [
  { id: "dark", label: "Dark mode", icon: Moon, className: "dark" },
  { id: "contrast", label: "High contrast", icon: Contrast, className: "high-contrast" },
  { id: "dyslexia", label: "Dyslexia-friendly font", icon: BookA, className: "dyslexia-mode" },
];

export function Nav() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [active, setActive] = useState<string[]>([]);
  const [textScale, setTextScale] = useState(100);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    for (const t of toggles) root.classList.toggle(t.className, active.includes(t.id));
    root.style.fontSize = `${textScale}%`;
  }, [active, textScale]);

  const toggle = (id: string) =>
    setActive((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));

  const startVoice = () => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
      | (new () => {
          lang: string;
          start: () => void;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onend: () => void;
        })
      | undefined;
    if (!Ctor) {
      alert("Voice navigation is not supported in this browser yet.");
      return;
    }
    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const said = event.results[0]?.[0]?.transcript?.toLowerCase() ?? "";
      const match = links.find((l) => said.includes(l.label.split(" ")[0]!.toLowerCase()));
      const target = match?.href ?? (said.includes("home") ? "#top" : null);
      if (target) document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 px-4 pt-4">
      <nav
        aria-label="Main navigation"
        className="glass mx-auto flex max-w-6xl items-center gap-4 rounded-[2rem] px-4 py-3 sm:px-6"
      >
        <a href="#top" className="flex items-center gap-2.5 font-display text-xl font-extrabold">
          <span className="grid size-11 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground">
            <Sparkles className="size-6" aria-hidden="true" />
          </span>
          <span className="text-gradient">AbleVerse</span>
        </a>

        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button
            type="button"
            onClick={startVoice}
            aria-label="Start voice navigation"
            className={cn(
              "grid size-11 place-items-center rounded-full bg-mint text-mint-foreground transition-transform hover:scale-105",
              listening && "animate-wiggle",
            )}
          >
            <Mic className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPanel((v) => !v)}
            aria-expanded={panel}
            aria-label="Accessibility settings"
            className="grid size-11 place-items-center rounded-full bg-grape text-primary-foreground transition-transform hover:scale-105"
          >
            <Accessibility className="size-5" aria-hidden="true" />
          </button>
          <PlayButton tone="sun" className="hidden min-h-11 px-6 text-sm sm:inline-flex" onClick={() => void navigate({ to: "/login" })}>
            Start Learning
          </PlayButton>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Open menu"
            className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.ul
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass mx-auto mt-3 grid max-w-6xl gap-1 rounded-[2rem] p-3 lg:hidden"
          >
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-2xl px-4 font-bold text-foreground hover:bg-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {panel ? (
          <motion.section
            aria-label="Accessibility settings"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass mx-auto mt-3 max-w-6xl rounded-[2rem] p-5"
          >
            <h2 className="font-display text-lg font-extrabold">Comfort settings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Make AbleVerse feel just right for you.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {toggles.map((t) => {
                const Icon = t.id === "dark" && active.includes("dark") ? Sun : t.icon;
                const on = active.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggle(t.id)}
                    aria-pressed={on}
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition-colors",
                      on
                        ? "border-transparent bg-sky text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-accent",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t.label}
                  </button>
                );
              })}
              <div className="inline-flex min-h-12 items-center gap-3 rounded-full border-2 border-border bg-card px-5">
                <Type className="size-4" aria-hidden="true" />
                <span className="text-sm font-bold">Text size</span>
                <input
                  type="range"
                  min={90}
                  max={135}
                  step={5}
                  value={textScale}
                  onChange={(e) => setTextScale(Number(e.target.value))}
                  aria-label="Adjust text size"
                  className="w-28 accent-[var(--sky)]"
                />
                <span className="text-sm font-bold text-muted-foreground">{textScale}%</span>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </header>
  );
}