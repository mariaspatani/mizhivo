import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Pause, Play, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { usePrefs } from "@/lib/prefs";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/modules")({
  component: LearningModulesPage,
});

type ModuleId =
  | "autism"
  | "adhd"
  | "dyslexia"
  | "vision"
  | "hearing"
  | "speech"
  | "down"
  | "physical";

const MODULES: { id: ModuleId; title: string; emoji: string; subtitle: string; tone: string }[] = [
  { id: "autism", title: "Autism Support", emoji: "🧩", subtitle: "Visual schedules, sorting, emotions & calm corner", tone: "bg-sky/15" },
  { id: "adhd", title: "ADHD Support", emoji: "⚡", subtitle: "Short focus timer, micro-tasks & break reminders", tone: "bg-sun/20" },
  { id: "dyslexia", title: "Dyslexia Support", emoji: "📖", subtitle: "Phonics, syllables, highlighted reading & OpenDyslexic", tone: "bg-mint/20" },
  { id: "vision", title: "Visual Impairment", emoji: "👁️", subtitle: "Audio-first lessons, ARIA cues & keyboard quiz", tone: "bg-grape/15" },
  { id: "hearing", title: "Deaf & Sign Language", emoji: "🤟", subtitle: "ISL A–Z, captioned videos & hand landmark practice", tone: "bg-coral/15" },
  { id: "speech", title: "Speech Delay", emoji: "💬", subtitle: "Picture AAC board, sound cues & optional voice", tone: "bg-sky/15" },
  { id: "down", title: "Down Syndrome", emoji: "🌼", subtitle: "Repetition vocabulary, counting & daily life skills", tone: "bg-sun/15" },
  { id: "physical", title: "Cerebral Palsy", emoji: "🦿", subtitle: "Extra-large buttons & switch-friendly scanning", tone: "bg-mint/15" },
];

/* ─── A. Autism Support: Visual Schedule, Sorting, Calm Corner ──────────────── */
function AutismModule() {
  const [schedule, setSchedule] = useState([
    { id: "1", emoji: "🌅", label: "Morning Greeting", done: true },
    { id: "2", emoji: "📖", label: "1 Short Story", done: false },
    { id: "3", emoji: "🧩", label: "Matching Game", done: false },
    { id: "4", emoji: "🌸", label: "Calm Breathing", done: false },
  ]);
  const [calmOpen, setCalmOpen] = useState(false);
  const [sortedItems, setSortedItems] = useState<string[]>([]);
  const sortPrompts = [
    { name: "Apple", emoji: "🍎", group: "Food" },
    { name: "Bus", emoji: "🚌", group: "Travel" },
    { name: "Banana", emoji: "🍌", group: "Food" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel>
        <h3 className="font-display text-xl font-extrabold">🗓️ Predictable Visual Schedule</h3>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Tap each step when finished so you always know what comes next.
        </p>
        <ul className="mt-4 grid gap-2">
          {schedule.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() =>
                  setSchedule((s) =>
                    s.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)),
                  )
                }
                className={cn(
                  "flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 font-extrabold transition",
                  item.done ? "bg-mint/30" : "bg-card hover:bg-accent",
                )}
              >
                <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                <span className={cn("flex-1 text-left", item.done && "line-through opacity-70")}>
                  {item.label}
                </span>
                {item.done ? <Check className="size-5 text-mint-foreground" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h3 className="font-display text-xl font-extrabold">🌸 Calm-Down Corner &amp; Sorting</h3>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Need a quiet sensory break? Breathe slowly with the circle below.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <PlayButton tone="mint" onClick={() => setCalmOpen((v) => !v)}>
            {calmOpen ? "Close Calm Circle" : "Open 4-4-4 Breathing Circle 🌸"}
          </PlayButton>
        </div>
        {calmOpen ? (
          <div className="mt-4 rounded-2xl bg-sky/10 p-6 text-center">
            <div className="mx-auto grid size-24 animate-pulse place-items-center rounded-full bg-mint/40 text-3xl">
              🌬️
            </div>
            <p className="mt-3 font-display text-lg font-extrabold">
              Breathe in 4s · Hold 4s · Breathe out 4s
            </p>
          </div>
        ) : null}

        <div className="mt-5">
          <p className="text-sm font-extrabold">Quick Sorting: Tap the FOOD items 🍎🍌</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sortPrompts.map((p) => {
              const picked = sortedItems.includes(p.name);
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    if (p.group === "Food") {
                      if (!picked) setSortedItems((s) => [...s, p.name]);
                      toast.success(`Yes! ${p.emoji} ${p.name} is Food!`);
                    } else {
                      toast.info(`${p.emoji} ${p.name} is for Travel — try finding Food!`);
                    }
                  }}
                  className={cn(
                    "min-h-12 rounded-2xl px-4 font-extrabold",
                    picked ? "bg-mint text-mint-foreground" : "bg-card hover:bg-accent",
                  )}
                >
                  {p.emoji} {p.name}
                </button>
              );
            })}
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ─── B. ADHD Support: Focus Timer & Micro-Tasks ────────────────────────────── */
function AdhdModule() {
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState([
    { id: "t1", label: "Read 1 short card (1 min)", done: false },
    { id: "t2", label: "Answer 2 quick questions", done: false },
    { id: "t3", label: "Stretch & drink water 💧", done: false },
  ]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          toast.success("Focus sprint complete! Time for a happy break 🎉");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel className="text-center">
        <h3 className="font-display text-xl font-extrabold">⏱️ 3-Minute Focus Timer</h3>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Short, achievable bursts with guilt-free breaks!
        </p>
        <p className="mt-5 font-display text-5xl font-extrabold text-primary">
          {mins}:{secs}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <PlayButton tone="sky" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause className="size-4" /> : <Play className="size-4" />}
            {running ? "Pause" : "Start Focus"}
          </PlayButton>
          <PlayButton
            tone="glass"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(180);
            }}
          >
            <RotateCcw className="size-4" /> Reset
          </PlayButton>
        </div>
      </Panel>

      <Panel>
        <h3 className="font-display text-xl font-extrabold">⚡ Tiny Achievable Steps</h3>
        <ul className="mt-4 grid gap-2">
          {tasks.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  setTasks((prev) =>
                    prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)),
                  );
                  if (!t.done) toast.success("Tiny win unlocked! 🌟");
                }}
                className={cn(
                  "flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 font-extrabold",
                  t.done ? "bg-mint/30" : "bg-card hover:bg-accent",
                )}
              >
                <span className="flex-1 text-left">{t.label}</span>
                {t.done ? <Check className="size-5 text-mint-foreground" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ─── C. Dyslexia Support: Syllables, Highlighted Reading & OpenDyslexic ───── */
function DyslexiaModule() {
  const { prefs, toggle } = usePrefs();
  const words = ["Ap-ple", "But-ter-fly", "Rain-bow", "El-e-phant"];
  const sentenceWords = ["The", "happy", "cat", "sat", "on", "a", "warm", "mat."];
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);

  function readHighlighted() {
    speak(sentenceWords.join(" "), "en");
    sentenceWords.forEach((_, idx) => {
      window.setTimeout(() => setActiveWordIdx(idx), idx * 420);
    });
    window.setTimeout(() => setActiveWordIdx(-1), sentenceWords.length * 420 + 300);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel>
        <h3 className="font-display text-xl font-extrabold">📖 Syllable Splitter &amp; Font</h3>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Tap any word to hear it broken into calm chunks.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {words.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => speak(w.replace(/-/g, " "), "en")}
              className="min-h-14 rounded-2xl bg-card px-5 font-display text-xl font-extrabold hover:bg-sky/15"
            >
              {w}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <PlayButton tone={prefs.dyslexia ? "mint" : "sky"} onClick={() => toggle("dyslexia")}>
            {prefs.dyslexia ? "OpenDyslexic Font: ON ✓" : "Turn On OpenDyslexic Font"}
          </PlayButton>
        </div>
      </Panel>

      <Panel>
        <h3 className="font-display text-xl font-extrabold">✨ Word-by-Word Highlighted Reading</h3>
        <p className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-card p-5 text-2xl font-extrabold leading-relaxed">
          {sentenceWords.map((w, i) => (
            <span
              key={`${w}-${i}`}
              className={cn(
                "rounded-lg px-2 py-0.5 transition",
                activeWordIdx === i && "bg-sun text-sun-foreground scale-105",
              )}
            >
              {w}
            </span>
          ))}
        </p>
        <PlayButton tone="mint" className="mt-4" onClick={readHighlighted}>
          <Volume2 className="size-4" aria-hidden="true" /> Read with Highlights
        </PlayButton>
      </Panel>
    </div>
  );
}

/* ─── D. Visual Impairment Support: Audio-First & Keyboard Quiz ─────────────── */
function VisionModule() {
  const { prefs, toggle } = usePrefs();
  const [announcement, setAnnouncement] = useState("Ready. Press 1, 2, or 3 or tap any button to hear it.");
  const choices = [
    { key: "1", label: "Apple (a crunchy red fruit)", correct: true },
    { key: "2", label: "Bus (a big vehicle with wheels)", correct: false },
    { key: "3", label: "Moon (shines softly at night)", correct: false },
  ];

  function pick(c: (typeof choices)[number]) {
    const msg = c.correct
      ? "Correct! Apple is a sweet, crunchy red fruit."
      : `${c.label}. Let's listen for the fruit!`;
    setAnnouncement(msg);
    speak(msg, "en");
  }

  return (
    <Panel className="grid gap-4">
      <h3 className="font-display text-xl font-extrabold">👁️ Audio-First &amp; Keyboard Accessible Quiz</h3>
      <p className="text-sm font-semibold text-muted-foreground">
        Full ARIA descriptions, high-contrast toggle, and zero camera requirement.
      </p>
      <div className="flex flex-wrap gap-2">
        <PlayButton tone="sky" onClick={() => speak("Audio question: Which one is a fruit you can eat? Option 1 Apple, Option 2 Bus, Option 3 Moon.", "en")}>
          <Volume2 className="size-4" aria-hidden="true" /> Hear Question &amp; Options
        </PlayButton>
        <PlayButton tone={prefs.contrast ? "mint" : "glass"} onClick={() => toggle("contrast")}>
          {prefs.contrast ? "High Contrast: ON ✓" : "Enable High Contrast"}
        </PlayButton>
      </div>
      <div className="grid gap-2">
        {choices.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-label={`Option ${c.key}: ${c.label}`}
            onClick={() => pick(c)}
            className="min-h-14 rounded-2xl bg-card px-5 text-left text-base font-extrabold hover:bg-sky/15 focus-visible:ring-4"
          >
            {c.key}. {c.label}
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="rounded-2xl bg-sky/10 px-4 py-3 text-sm font-extrabold">
        {announcement}
      </p>
    </Panel>
  );
}

/* ─── F. Speech Delay Support: AAC Communication Board ───────────────────────── */
function SpeechDelayModule() {
  const aacCards = [
    { emoji: "💧", word: "I want water" },
    { emoji: "🍎", word: "I want a snack" },
    { emoji: "🙋", word: "Please help me" },
    { emoji: "🌸", word: "I need a quiet break" },
    { emoji: "😊", word: "I am happy" },
    { emoji: "🚽", word: "Bathroom please" },
  ];

  return (
    <Panel className="grid gap-4">
      <h3 className="font-display text-xl font-extrabold">💬 Visual Communication &amp; Picture Naming</h3>
      <p className="text-sm font-semibold text-muted-foreground">
        Tap any picture card for Lumi to speak it aloud — voice input is never forced!
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {aacCards.map((c) => (
          <button
            key={c.word}
            type="button"
            onClick={() => speak(c.word, "en")}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-[1.5rem] bg-card p-4 text-center font-extrabold shadow-sm hover:-translate-y-0.5 hover:bg-sky/15"
          >
            <span className="text-4xl" aria-hidden="true">{c.emoji}</span>
            <span className="text-sm">{c.word}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

/* ─── G. Down Syndrome Support: Repetition & Everyday Vocabulary ────────────── */
function DownSyndromeModule() {
  const items = [
    { emoji: "🥛", word: "Cup", repeat: "Cup. I drink from a cup." },
    { emoji: "👟", word: "Shoes", repeat: "Shoes. I put on my shoes." },
    { emoji: "🪥", word: "Brush", repeat: "Brush. I brush my teeth." },
  ];
  return (
    <Panel className="grid gap-4">
      <h3 className="font-display text-xl font-extrabold">🌼 Everyday Repetition Cards</h3>
      <p className="text-sm font-semibold text-muted-foreground">
        Calm, clear everyday words you can repeat at your own pace.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((it) => (
          <button
            key={it.word}
            type="button"
            onClick={() => speak(it.repeat, "en")}
            className="rounded-[1.5rem] bg-card p-5 text-center font-extrabold hover:bg-sun/20"
          >
            <span className="text-5xl" aria-hidden="true">{it.emoji}</span>
            <p className="mt-2 font-display text-xl">{it.word}</p>
            <p className="mt-1 text-xs text-muted-foreground">Tap to repeat</p>
          </button>
        ))}
      </div>
    </Panel>
  );
}

/* ─── H. Cerebral Palsy Support: Large Switch-Friendly Targets ─────────────── */
function CerebralPalsyModule() {
  const { prefs, toggle } = usePrefs();
  const [scanIndex, setScanIndex] = useState(0);
  const options = ["🍎 Apple", "⚽ Ball", "🐶 Dog"];

  return (
    <Panel className="grid gap-5">
      <h3 className="font-display text-xl font-extrabold">🦿 Switch &amp; Large-Button Friendly Mode</h3>
      <p className="text-sm font-semibold text-muted-foreground">
        Extra-large touch targets, keyboard Tab/Space support, and zero complex gestures.
      </p>
      <div className="flex flex-wrap gap-3">
        <PlayButton tone={prefs.largeButtons ? "mint" : "sky"} onClick={() => toggle("largeButtons")}>
          {prefs.largeButtons ? "Large Buttons: ON ✓" : "Enable Extra-Large Buttons"}
        </PlayButton>
        <PlayButton tone="glass" onClick={() => setScanIndex((i) => (i + 1) % options.length)}>
          Step Next Option (Switch) →
        </PlayButton>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              setScanIndex(idx);
              speak(opt, "en");
              toast.success(`Selected ${opt}! 🌟`);
            }}
            className={cn(
              "min-h-28 rounded-[1.75rem] bg-card px-6 text-2xl font-extrabold transition",
              scanIndex === idx && "ring-4 ring-sky bg-sky/15",
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </Panel>
  );
}

function LearningModulesPage() {
  const { student } = useAuth();
  const studentNeeds = student?.support_needs ?? [];
  const defaultMod =
    (MODULES.find((m) => studentNeeds.includes(m.id))?.id as ModuleId | undefined) ?? "autism";
  const [active, setActive] = useState<ModuleId>(defaultMod);

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🌟"
        title="Personalized Learning Modules"
        subtitle="Tools tailored for every ability — pick your highlighted modules or explore any space."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((m) => {
          const recommended = studentNeeds.includes(m.id);
          const isSelected = active === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActive(m.id)}
              className={cn(
                "glass rounded-[1.5rem] p-4 text-left transition hover:-translate-y-0.5",
                m.tone,
                isSelected && "ring-4 ring-sky",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-3xl" aria-hidden="true">{m.emoji}</span>
                {recommended ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-extrabold text-sun-foreground">
                    <Sparkles className="size-3" /> For You
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 font-display text-lg font-extrabold">{m.title}</h2>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">{m.subtitle}</p>
            </button>
          );
        })}
      </div>

      {active === "autism" ? <AutismModule /> : null}
      {active === "adhd" ? <AdhdModule /> : null}
      {active === "dyslexia" ? <DyslexiaModule /> : null}
      {active === "vision" ? <VisionModule /> : null}
      {active === "hearing" ? (
        <Panel className="bg-coral/10 text-center">
          <p className="text-5xl" aria-hidden="true">🤟</p>
          <h3 className="mt-3 font-display text-2xl font-extrabold">
            Indian Sign Language (ISL) Learning Zone
          </h3>
          <p className="mt-2 max-w-xl mx-auto text-sm font-semibold text-muted-foreground">
            Explore A–Z alphabets, everyday signs, numbers 1–10, captioned ISLRTC videos, and live MediaPipe hand landmark camera practice.
          </p>
          <Link to="/student/sign-language" className={cn(playButtonVariants({ tone: "sky", size: "lg" }), "mt-5")}>
            Open Sign Language Zone →
          </Link>
        </Panel>
      ) : null}
      {active === "speech" ? <SpeechDelayModule /> : null}
      {active === "down" ? <DownSyndromeModule /> : null}
      {active === "physical" ? <CerebralPalsyModule /> : null}
    </div>
  );
}

