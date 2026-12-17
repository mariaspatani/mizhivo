import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Menu,
  Mic,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { PlayButton } from "./PlayButton";
import { AppearanceAndAccessibility } from "@/components/app/AppearanceAndAccessibility";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const links = [
  { label: "Who We Support", href: "#support" },
  { label: "Learning Zones", href: "#zones" },
  { label: "Lumi", href: "#buddy" },
  { label: "Parents", href: "#parents" },
  { label: "Educators", href: "#portals" },
  { label: "FAQ", href: "#faq" },
];

export function Nav() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [listening, setListening] = useState(false);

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
      toast.info("Voice navigation isn't supported in this browser yet.");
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
          <span className="text-gradient">{BRAND.name}</span>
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
            aria-label="Appearance & Accessibility Settings"
            title="Appearance & Accessibility Settings"
            className="grid size-11 place-items-center rounded-full bg-grape text-primary-foreground transition-transform hover:scale-105"
          >
            <Settings className="size-5" aria-hidden="true" />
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
            className="glass mx-auto mt-3 max-h-[75vh] max-w-4xl overflow-y-auto rounded-[2rem] p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-extrabold">Appearance &amp; Comfort Settings</h2>
                <p className="text-xs font-semibold text-muted-foreground">
                  Make {BRAND.name} feel just right for you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanel(false)}
                aria-label="Close comfort settings"
                className="grid size-9 place-items-center rounded-full bg-accent text-accent-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <AppearanceAndAccessibility compact />
          </motion.section>
        ) : null}
      </AnimatePresence>
    </header>
  );
}