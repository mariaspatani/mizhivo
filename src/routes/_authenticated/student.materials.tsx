import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { fetchMaterials, type StudyMaterial } from "@/lib/data";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/materials")({
  component: Materials,
});

type Tab = "articles" | "videos" | "flashcards" | "audio";

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "articles", label: "Articles", emoji: "📄" },
  { id: "videos", label: "Videos", emoji: "🎬" },
  { id: "flashcards", label: "Flashcards", emoji: "🃏" },
  { id: "audio", label: "Audio Stories", emoji: "🎧" },
];

// Demo content for each tab
const DEMO_VIDEOS = [
  { id: "v1", emoji: "🎬", title: "The Letter A", desc: "Learn the letter A with fun animations!", duration: "3 min", category: "Phonics" },
  { id: "v2", emoji: "🔢", title: "Counting to 10", desc: "Count with Lumi step by step!", duration: "4 min", category: "Maths" },
  { id: "v3", emoji: "🎨", title: "Colours of the Rainbow", desc: "Discover all the colours together.", duration: "2 min", category: "Art" },
  { id: "v4", emoji: "🐾", title: "Animal Sounds", desc: "Moo, Woof, Meow — who says what?", duration: "3 min", category: "Science" },
];

const DEMO_FLASHCARDS = [
  { id: "f1", front: "🍎 Apple", back: "A red fruit. Starts with A.", color: "bg-coral/20" },
  { id: "f2", front: "🐘 Elephant", back: "A big grey animal with a long trunk.", color: "bg-sky/20" },
  { id: "f3", front: "🌙 Moon", back: "We see the moon at night.", color: "bg-grape/15" },
  { id: "f4", front: "🌈 Rainbow", back: "Red, Orange, Yellow, Green, Blue, Indigo, Violet.", color: "bg-sun/20" },
  { id: "f5", front: "🔢 3 + 2 = ?", back: "5 ⭐ Great job!", color: "bg-mint/20" },
  { id: "f6", front: "🐝 Bee", back: "Makes honey and lives in a hive.", color: "bg-sun/15" },
];

const DEMO_AUDIO = [
  { id: "a1", emoji: "🌙", title: "The Sleepy Star", desc: "A calming bedtime story.", duration: "5 min", text: "Once upon a time, a little star was tired after shining all day. She closed her eyes and floated gently to sleep. The moon sang her a soft lullaby. 🌙✨" },
  { id: "a2", emoji: "🦁", title: "The Kind Lion", desc: "A story about being brave and kind.", duration: "4 min", text: "Leo the lion had the loudest roar in the jungle. But one day, a small mouse was scared. Leo spoke softly instead: 'Don't worry, I am your friend.' 🦁💛" },
  { id: "a3", emoji: "🌈", title: "The Rainbow Garden", desc: "Every flower is different — and beautiful!", duration: "6 min", text: "In the rainbow garden, every flower was a different colour. The red rose danced with the yellow sunflower. The purple violet whispered to the blue forget-me-not. Together, they made the most beautiful garden. 🌈🌸" },
];

type FlashcardState = "front" | "back";

function Flashcard({ card }: { card: (typeof DEMO_FLASHCARDS)[number] }) {
  const [side, setSide] = useState<FlashcardState>("front");
  return (
    <button
      type="button"
      onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
      className={cn(
        "rounded-[1.5rem] p-6 text-center transition hover:-translate-y-1 w-full border-2 border-transparent",
        card.color,
        side === "back" && "ring-2 ring-sky/40",
      )}
    >
      <p className="font-display text-xl font-extrabold text-foreground">{side === "front" ? card.front : card.back}</p>
      <p className="mt-2 text-xs font-bold text-muted-foreground">
        {side === "front" ? "Tap to reveal →" : "← Tap to flip back"}
      </p>
    </button>
  );
}

function AudioStoryCard({ story }: { story: (typeof DEMO_AUDIO)[number] }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="glass rounded-[1.5rem] p-5">
      <div className="flex items-start gap-4">
        <span className="text-4xl" aria-hidden="true">{story.emoji}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-lg font-extrabold">{story.title}</h3>
          <p className="text-sm font-semibold text-muted-foreground">{story.desc} · {story.duration}</p>
        </div>
        <button
          type="button"
          aria-label={`Listen to ${story.title}`}
          onClick={() => speak(story.text, "en")}
          className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground shrink-0"
        >
          <Volume2 className="size-5" aria-hidden="true" />
        </button>
      </div>
      {expanded ? (
        <div className="mt-4 rounded-2xl bg-card p-4 text-base font-semibold leading-relaxed text-foreground">
          {story.text}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-3 text-sm font-extrabold text-primary hover:underline"
      >
        {expanded ? "Hide story ▲" : "Read along ▼"}
      </button>
    </div>
  );
}

function Materials() {
  const { data: materials = [], isLoading } = useQuery({ queryKey: ["materials"], queryFn: fetchMaterials });
  const [open, setOpen] = useState<StudyMaterial | null>(null);
  const [tab, setTab] = useState<Tab>("articles");

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📖" title="Study materials" subtitle="Short, gentle lessons with pictures and sound." />

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => { setTab(t.id); setOpen(null); }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-sm transition",
              tab === t.id
                ? "bg-sky text-primary-foreground shadow-md"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            <span aria-hidden="true">{t.emoji}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Articles tab — uses real Supabase data */}
      {tab === "articles" ? (
        <>
          {isLoading ? <p className="font-bold text-muted-foreground">Loading lessons…</p> : null}

          {open ? (
            <Panel>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold">
                  {open.emoji} {open.title}
                </h2>
                <PlayButton tone="glass" onClick={() => setOpen(null)}>
                  ← Back to list
                </PlayButton>
              </div>
              <p className="mt-1 font-bold text-grape">{open.title_ml}</p>
              <p className="mt-2 text-muted-foreground">{open.description}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {(open.content ?? []).map((c) => (
                  <li key={c.word} className="flex items-center gap-4 rounded-[1.25rem] bg-card p-4">
                    <span className="text-4xl" aria-hidden="true">
                      {c.emoji}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-lg font-extrabold">{c.word}</span>
                      <span className="block font-bold text-muted-foreground">{c.ml}</span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Hear ${c.word}`}
                      onClick={() => speak(c.word, "en")}
                      className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground"
                    >
                      <Volume2 className="size-5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {materials.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOpen(m)}
                  className="glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1"
                >
                  <span className="text-4xl" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-extrabold">{m.title}</h3>
                  <p className="font-bold text-grape">{m.title_ml}</p>
                  <p className="mt-2 text-sm font-semibold text-muted-foreground">{m.description}</p>
                  <p className="mt-3 text-sm font-extrabold text-foreground">
                    {m.category} · {m.difficulty} · {m.minutes} min
                  </p>
                </button>
              ))}
            </div>
          )}
        </>
      ) : null}

      {/* Videos tab */}
      {tab === "videos" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {DEMO_VIDEOS.map((v) => (
            <div key={v.id} className="glass rounded-[1.5rem] p-5">
              <div className="flex items-center gap-4">
                <span className="text-4xl" aria-hidden="true">{v.emoji}</span>
                <div>
                  <h3 className="font-display text-lg font-extrabold">{v.title}</h3>
                  <p className="text-sm font-semibold text-muted-foreground">{v.desc}</p>
                  <p className="mt-1 text-xs font-bold text-foreground">{v.category} · {v.duration}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center h-28 rounded-2xl bg-card text-4xl font-extrabold text-muted-foreground select-none">
                ▶️ Coming Soon
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Flashcards tab */}
      {tab === "flashcards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_FLASHCARDS.map((card) => (
            <Flashcard key={card.id} card={card} />
          ))}
        </div>
      ) : null}

      {/* Audio Stories tab */}
      {tab === "audio" ? (
        <div className="grid gap-4">
          {DEMO_AUDIO.map((story) => (
            <AudioStoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
