import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
import { CURATED_VIDEO_LESSONS, VideoLessonCard } from "@/components/app/VideoLessonCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  fetchMaterials,
  fetchPracticeResults,
  notifyParents,
  rewardStudent,
  unlockAchievement,
  type StudyMaterial,
} from "@/lib/data";
import {
  adaptLessonForStudent,
  LEARNING_ZONES,
  type InteractiveLesson,
} from "@/lib/learning-content";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/materials")({
  component: Materials,
});

type Tab = "zones" | "articles" | "videos" | "worksheets" | "flashcards" | "audio";

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "zones", label: "Learning Zones (9)", emoji: "🗺️" },
  { id: "articles", label: "Word Lessons", emoji: "📖" },
  { id: "videos", label: "Video Lessons", emoji: "🎬" },
  { id: "worksheets", label: "Worksheets", emoji: "🖨️" },
  { id: "flashcards", label: "Flashcards", emoji: "🃏" },
  { id: "audio", label: "Audio Stories", emoji: "🎧" },
];

const FLASHCARDS = [
  { id: "f1", front: "🍎 Apple", back: "A red fruit. Starts with A.", color: "bg-coral/20" },
  { id: "f2", front: "🐘 Elephant", back: "A big grey animal with a long trunk.", color: "bg-sky/20" },
  { id: "f3", front: "🌙 Moon", back: "We see the moon at night.", color: "bg-grape/15" },
  { id: "f4", front: "🌈 Rainbow", back: "Red, Orange, Yellow, Green, Blue, Indigo, Violet.", color: "bg-sun/20" },
  { id: "f5", front: "🔢 3 + 2 = ?", back: "5 ⭐ Great job!", color: "bg-mint/20" },
  { id: "f6", front: "🐝 Bee", back: "Makes honey and lives in a hive.", color: "bg-sun/15" },
];

const AUDIO_STORIES = [
  {
    id: "a1",
    emoji: "🌙",
    title: "The Sleepy Star",
    desc: "A calming bedtime story.",
    duration: "5 min",
    text: "Once upon a time, a little star was tired after shining all day. She closed her eyes and floated gently to sleep. The moon sang her a soft lullaby.",
  },
  {
    id: "a2",
    emoji: "🦁",
    title: "The Kind Lion",
    desc: "A story about being brave and kind.",
    duration: "4 min",
    text: "Leo the lion had the loudest roar in the jungle. But one day, a small mouse was scared. Leo spoke softly instead: Don't worry, I am your friend.",
  },
  {
    id: "a3",
    emoji: "🌈",
    title: "The Rainbow Garden",
    desc: "Every flower is different — and beautiful!",
    duration: "6 min",
    text: "In the rainbow garden, every flower was a different colour. The red rose danced with the yellow sunflower. Together, they made the most beautiful garden.",
  },
];

function Flashcard({ card }: { card: (typeof FLASHCARDS)[number] }) {
  const [side, setSide] = useState<"front" | "back">("front");
  return (
    <button
      type="button"
      onClick={() => {
        const next = side === "front" ? "back" : "front";
        setSide(next);
        speak(next === "front" ? card.front : card.back, "en");
      }}
      className={cn(
        "w-full rounded-[1.5rem] border-2 border-transparent p-6 text-center transition hover:-translate-y-1",
        card.color,
        side === "back" && "ring-2 ring-sky/40",
      )}
    >
      <p className="font-display text-xl font-extrabold text-foreground">
        {side === "front" ? card.front : card.back}
      </p>
      <p className="mt-2 text-xs font-bold text-muted-foreground">
        {side === "front" ? "Tap to reveal & hear →" : "← Tap to flip back"}
      </p>
    </button>
  );
}

function AudioStoryCard({ story }: { story: (typeof AUDIO_STORIES)[number] }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="glass rounded-[1.5rem] p-5">
      <div className="flex items-start gap-4">
        <span className="text-4xl" aria-hidden="true">
          {story.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-extrabold">{story.title}</h3>
          <p className="text-sm font-semibold text-muted-foreground">
            {story.desc} · {story.duration}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Listen to ${story.title}`}
          onClick={() => speak(story.text, "en")}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground"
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
  const { student, refresh } = useAuth();
  const studentId = student?.user_id;
  const queryClient = useQueryClient();

  const { data: materials = [], isLoading } = useQuery({
    queryKey: ["materials"],
    queryFn: fetchMaterials,
  });

  const { data: history = [] } = useQuery({
    queryKey: ["lesson-progress", studentId],
    enabled: Boolean(studentId),
    queryFn: () => fetchPracticeResults(studentId!),
  });

  const completedSlugs = new Set(
    history
      .filter((r) => r.activity_slug.startsWith("lesson:"))
      .map((r) => r.activity_slug.replace(/^lesson:/, "")),
  );

  const [tab, setTab] = useState<Tab>("zones");
  const [openMaterial, setOpenMaterial] = useState<StudyMaterial | null>(null);
  const [activeZoneIndex, setActiveZoneIndex] = useState<number | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [lessonStartedAt, setLessonStartedAt] = useState(Date.now());
  const [showCelebration, setShowCelebration] = useState(false);

  const activeZone: InteractiveLesson | null =
    activeZoneIndex !== null ? LEARNING_ZONES[activeZoneIndex] ?? null : null;

  function openZone(idx: number) {
    setActiveZoneIndex(idx);
    setSlideIndex(0);
    setPickedOption(null);
    setCorrectCount(0);
    setLessonStartedAt(Date.now());
    setShowCelebration(false);
  }

  async function completeZone(zone: InteractiveLesson, finalCorrect: number, totalSlides: number) {
    setShowCelebration(true);
    const accuracy = Math.round((finalCorrect / Math.max(1, totalSlides)) * 100);
    toast.success(`🎉 Completed ${zone.title}! You earned 3 stars ⭐`);

    if (studentId) {
      await supabase.from("practice_results").insert({
        student_id: studentId,
        activity_slug: `lesson:${zone.slug}`,
        activity_title: zone.title,
        category: zone.category,
        score: finalCorrect,
        total: totalSlides,
        accuracy,
        duration_seconds: Math.max(10, Math.round((Date.now() - lessonStartedAt) / 1000)),
        difficulty: 1,
      });
      await rewardStudent(studentId, 3, 25);
      await unlockAchievement(studentId, "first-activity");
      if (zone.category === "Reading") {
        await unlockAchievement(studentId, "reading-champion");
      }
      await notifyParents(studentId, "Lesson completed 📖", `${zone.title} (${accuracy}%)`);
      void queryClient.invalidateQueries({ queryKey: ["lesson-progress", studentId] });
      await refresh();
    }
  }

  return (
    <div className="grid gap-6">
      <Confetti show={showCelebration} />
      <PageHeader
        emoji="📚"
        title="Learning Zones"
        subtitle="9 calm, interactive lessons with pictures, sound, and gentle activities."
      />

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setOpenMaterial(null);
              setActiveZoneIndex(null);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold transition",
              tab === t.id
                ? "bg-sky text-primary-foreground shadow-md"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            <span aria-hidden="true">{t.emoji}</span> {t.label}
          </button>
        ))}
      </div>

      {/* 9 Interactive Learning Zones */}
      {tab === "zones" ? (
        activeZone !== null && activeZoneIndex !== null ? (
          (() => {
            const { slides, styleHint } = adaptLessonForStudent(activeZone, student);
            const slide = slides[slideIndex]!;
            const isLast = slideIndex + 1 === slides.length;
            const pickedIsCorrect =
              pickedOption !== null && Boolean(slide.activity.options[pickedOption]?.correct);

            return (
              <Panel className="grid gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                      Zone {activeZone.zoneNumber} · Step {slideIndex + 1} of {slides.length}
                    </span>
                    <h2 className="font-display text-2xl font-extrabold">
                      {activeZone.emoji} {activeZone.title}
                    </h2>
                    <p className="font-bold text-grape">{activeZone.titleMl}</p>
                  </div>
                  <PlayButton tone="glass" onClick={() => setActiveZoneIndex(null)}>
                    ← All 9 Zones
                  </PlayButton>
                </div>

                {/* Progress dots */}
                <div className="flex gap-2">
                  {slides.map((s, idx) => (
                    <div
                      key={s.id}
                      className={cn(
                        "h-2.5 flex-1 rounded-full transition-colors",
                        idx <= slideIndex ? "bg-sky" : "bg-muted",
                      )}
                    />
                  ))}
                </div>

                <p className="rounded-2xl bg-sun/15 px-4 py-2 text-xs font-extrabold text-foreground">
                  {styleHint}
                </p>

                {!showCelebration ? (
                  <div className="grid gap-6 lg:grid-cols-2 items-center">
                    <div className="rounded-[1.75rem] bg-card p-6 text-center shadow-[var(--shadow-soft)]">
                      <p className="text-6xl leading-relaxed" aria-hidden="true">
                        {slide.visual}
                      </p>
                      <h3 className="mt-4 font-display text-2xl font-extrabold">{slide.title}</h3>
                      <p className="mt-1 font-bold text-grape">{slide.titleMl}</p>
                      <p className="mt-3 text-base font-semibold text-foreground">{slide.instruction}</p>
                      <p className="mt-2 text-xs font-bold text-muted-foreground">💡 {slide.tip}</p>

                      <div className="mt-5 flex flex-wrap justify-center gap-2">
                        <PlayButton tone="mint" onClick={() => speak(slide.spokenText, "en")}>
                          <Volume2 className="size-4" aria-hidden="true" /> Hear English
                        </PlayButton>
                        <PlayButton tone="grape" onClick={() => speak(slide.spokenMl, "ml")}>
                          <Volume2 className="size-4" aria-hidden="true" /> മലയാളം
                        </PlayButton>
                      </div>
                    </div>

                    <div className="rounded-[1.75rem] bg-sky/10 p-6">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                        Mini Activity
                      </p>
                      <h4 className="mt-1 font-display text-xl font-extrabold">
                        {slide.activity.question}
                      </h4>
                      <div className="mt-4 grid gap-3">
                        {slide.activity.options.map((opt, oi) => {
                          const isSelected = pickedOption === oi;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => {
                                if (pickedIsCorrect) return;
                                setPickedOption(oi);
                                if (opt.correct) {
                                  setCorrectCount((c) => c + 1);
                                  toast.success(slide.activity.encouragement);
                                  speak(slide.activity.encouragement, "en");
                                } else {
                                  toast.info("Good try! Have another gentle look 🌱");
                                }
                              }}
                              className={cn(
                                "flex min-h-14 items-center gap-3 rounded-2xl bg-card px-5 text-left text-base font-extrabold transition hover:-translate-y-0.5",
                                isSelected && opt.correct && "bg-mint text-mint-foreground ring-2 ring-mint",
                                isSelected && !opt.correct && "bg-coral/30 text-foreground",
                              )}
                            >
                              <span className="text-2xl" aria-hidden="true">
                                {opt.emoji}
                              </span>
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[1.75rem] bg-mint/20 p-8 text-center">
                    <p className="text-5xl" aria-hidden="true">
                      🌟
                    </p>
                    <h3 className="mt-3 font-display text-3xl font-extrabold">
                      Amazing job completing {activeZone.title}!
                    </h3>
                    <p className="mt-2 font-bold text-muted-foreground">
                      You got {correctCount} of {slides.length} mini-activities right and earned ⭐ 3 stars!
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      {activeZoneIndex + 1 < LEARNING_ZONES.length ? (
                        <PlayButton tone="sky" onClick={() => openZone(activeZoneIndex + 1)}>
                          Next Zone: {LEARNING_ZONES[activeZoneIndex + 1]!.title} →
                        </PlayButton>
                      ) : null}
                      <PlayButton tone="glass" onClick={() => setActiveZoneIndex(null)}>
                        Back to All Zones
                      </PlayButton>
                    </div>
                  </div>
                )}

                {!showCelebration ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex gap-2">
                      <PlayButton
                        tone="glass"
                        disabled={slideIndex === 0}
                        onClick={() => {
                          setSlideIndex((i) => Math.max(0, i - 1));
                          setPickedOption(null);
                        }}
                      >
                        ← Previous step
                      </PlayButton>
                      {activeZoneIndex > 0 ? (
                        <PlayButton tone="glass" onClick={() => openZone(activeZoneIndex - 1)}>
                          ← Prev Zone
                        </PlayButton>
                      ) : null}
                    </div>
                    <PlayButton
                      tone="sky"
                      onClick={() => {
                        if (!isLast) {
                          setSlideIndex((i) => i + 1);
                          setPickedOption(null);
                        } else {
                          void completeZone(activeZone, correctCount, slides.length);
                        }
                      }}
                    >
                      {isLast ? "Finish Lesson 🎉" : "Next step →"}
                    </PlayButton>
                  </div>
                ) : null}
              </Panel>
            );
          })()
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LEARNING_ZONES.map((z, idx) => {
              const done = completedSlugs.has(z.slug);
              return (
                <button
                  key={z.slug}
                  type="button"
                  onClick={() => openZone(idx)}
                  className={cn(
                    "glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1",
                    z.tone,
                    done && "ring-2 ring-mint",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-4xl" aria-hidden="true">
                      {z.emoji}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-mint px-3 py-1 text-xs font-extrabold text-mint-foreground">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" /> Completed
                      </span>
                    ) : (
                      <span className="rounded-full bg-card/80 px-3 py-1 text-xs font-extrabold text-muted-foreground">
                        Zone {z.zoneNumber}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold">{z.title}</h3>
                  <p className="font-bold text-grape">{z.titleMl}</p>
                  <p className="mt-2 text-sm font-semibold text-muted-foreground">{z.description}</p>
                  <p className="mt-3 text-xs font-extrabold text-primary">
                    {z.category} · {z.slides.length}+ interactive steps →
                  </p>
                </button>
              );
            })}
          </div>
        )
      ) : null}

      {/* Word Lessons tab — uses real Supabase study_materials */}
      {tab === "articles" ? (
        <>
          {isLoading ? <p className="font-bold text-muted-foreground">Loading lessons…</p> : null}

          {openMaterial ? (
            <Panel>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold">
                  {openMaterial.emoji} {openMaterial.title}
                </h2>
                <PlayButton tone="glass" onClick={() => setOpenMaterial(null)}>
                  ← Back to list
                </PlayButton>
              </div>
              <p className="mt-1 font-bold text-grape">{openMaterial.title_ml}</p>
              <p className="mt-2 text-muted-foreground">{openMaterial.description}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {(openMaterial.content ?? []).map((c) => (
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
                      className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground"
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
                  onClick={() => setOpenMaterial(m)}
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

      {/* Video Lessons tab (curated captioned YouTube videos + comprehension checks) */}
      {tab === "videos" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {CURATED_VIDEO_LESSONS.map((v) => (
            <VideoLessonCard key={v.id} video={v} />
          ))}
        </div>
      ) : null}

      {/* Printable Worksheets tab */}
      {tab === "worksheets" ? (
        <Panel className="grid gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold">🖨️ Printable Learning Worksheets</h2>
              <p className="text-sm font-semibold text-muted-foreground">
                Calm, high-contrast worksheets you can print or practise on paper.
              </p>
            </div>
            <PlayButton tone="sky" onClick={() => window.print()}>
              Print Worksheet 🖨️
            </PlayButton>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-card p-5">
              <h3 className="font-display text-lg font-extrabold">🔤 Phonics &amp; Tracing Sheet</h3>
              <p className="mt-2 text-sm font-semibold text-muted-foreground">
                1. Trace the big letters: A   B   C   S   M
              </p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                2. Circle the pictures that start with A: 🍎 Apple   ⚽ Ball   🐜 Ant
              </p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                3. Draw your favourite fruit in a big box!
              </p>
            </div>
            <div className="rounded-2xl bg-card p-5">
              <h3 className="font-display text-lg font-extrabold">🔢 Gentle Counting Sheet</h3>
              <p className="mt-2 text-sm font-semibold text-muted-foreground">
                1. Count and write the number: ⭐ ⭐ ⭐ = [   ]
              </p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                2. Add together: 🍎🍎 + 🍎 = [   ]
              </p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                3. Draw 5 happy suns! ☀️
              </p>
            </div>
          </div>
        </Panel>
      ) : null}

      {/* Flashcards tab */}
      {tab === "flashcards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FLASHCARDS.map((card) => (
            <Flashcard key={card.id} card={card} />
          ))}
        </div>
      ) : null}

      {/* Audio Stories tab */}
      {tab === "audio" ? (
        <div className="grid gap-4">
          {AUDIO_STORIES.map((story) => (
            <AudioStoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
