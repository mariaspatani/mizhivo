import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
import { SignLanguageCamera } from "@/components/app/SignLanguageCamera";
import { CURATED_VIDEO_LESSONS, VideoLessonCard } from "@/components/app/VideoLessonCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { notifyParents, rewardStudent, unlockAchievement } from "@/lib/data";
import {
  ISL_ALPHABET,
  ISL_NUMBERS,
  ISL_QUIZ_ITEMS,
  ISL_VOCABULARY,
  type IslAlphabetItem,
} from "@/lib/sign-language-data";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/sign-language")({
  component: SignLanguageZone,
});

type Tab = "alphabet" | "vocabulary" | "numbers" | "videos" | "camera" | "quiz";

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "alphabet", label: "ISL Alphabet A–Z", emoji: "🤟" },
  { id: "camera", label: "Camera Practice", emoji: "📷" },
  { id: "vocabulary", label: "Vocabulary", emoji: "💬" },
  { id: "numbers", label: "Numbers 1–20", emoji: "🔢" },
  { id: "videos", label: "Captioned Videos", emoji: "🎬" },
  { id: "quiz", label: "Sign Quiz", emoji: "📝" },
];

function SignLanguageZone() {
  const { student, refresh } = useAuth();
  const studentId = student?.user_id;
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<Tab>("alphabet");
  const [selected, setSelected] = useState<IslAlphabetItem>(ISL_ALPHABET[0]!);
  const [practisedLetters, setPractisedLetters] = useState<string[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const islVideos = CURATED_VIDEO_LESSONS.filter((v) => v.category === "Sign Language");

  async function recordCameraSuccess(letter: string, confidence: number) {
    if (!practisedLetters.includes(letter)) {
      setPractisedLetters((p) => [...p, letter]);
    }
    toast.success(`Awesome ISL sign for ${letter}! (${confidence}% match) 🌟`);
    if (!studentId) return;
    await supabase.from("practice_results").insert({
      student_id: studentId,
      activity_slug: `isl-sign-${letter.toLowerCase()}`,
      activity_title: `ISL Sign: Letter ${letter}`,
      category: "Communication",
      score: 1,
      total: 1,
      accuracy: confidence,
      duration_seconds: 15,
      difficulty: 1,
    });
    await rewardStudent(studentId, 2, 15);
    await unlockAchievement(studentId, "first-activity");
    await notifyParents(studentId, "Sign Language practice 🤟", `Practised ISL letter ${letter}`);
    void queryClient.invalidateQueries({ queryKey: ["practice-history", studentId] });
    await refresh();
  }

  async function finishQuiz(finalScore: number) {
    setQuizDone(true);
    const total = ISL_QUIZ_ITEMS.length;
    const pct = Math.round((finalScore / total) * 100);
    toast.success(`Sign Language Quiz complete: ${pct}%! ⭐`);
    if (!studentId) return;
    await supabase.from("assessment_results").insert({
      student_id: studentId,
      assessment_slug: "isl-sign-quiz",
      category: "Communication",
      title: "Indian Sign Language Check",
      score: finalScore,
      total,
      percent: pct,
      details: { mode: "sign-language" },
    });
    await rewardStudent(studentId, 3, 20);
    await unlockAchievement(studentId, "assessment-explorer");
    await notifyParents(studentId, "Sign Language Quiz 🤟", `Completed ISL Quiz with ${pct}%`);
    await refresh();
  }

  function answerQuiz(optIdx: number) {
    if (quizPicked !== null) return;
    setQuizPicked(optIdx);
    const q = ISL_QUIZ_ITEMS[quizIndex]!;
    const ok = optIdx === q.answer;
    const nextScore = ok ? quizScore + 1 : quizScore;
    if (ok) setQuizScore(nextScore);
    toast[ok ? "success" : "info"](ok ? q.explanation : `Good try! ${q.explanation}`);

    window.setTimeout(() => {
      if (quizIndex + 1 < ISL_QUIZ_ITEMS.length) {
        setQuizIndex(quizIndex + 1);
        setQuizPicked(null);
      } else {
        void finishQuiz(nextScore);
      }
    }, 1050);
  }

  return (
    <div className="grid gap-6">
      <Confetti show={quizDone} />
      <PageHeader
        emoji="🤟"
        title="Sign Language Learning Zone"
        subtitle="Indian Sign Language (ISL) A–Z, everyday signs, captioned videos, and optional camera practice."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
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

      {/* 1. ISL Alphabet A–Z */}
      {tab === "alphabet" ? (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Panel>
            <h2 className="font-display text-xl font-extrabold">Tap any letter A–Z</h2>
            <p className="mt-1 text-xs font-bold text-muted-foreground">
              Letters with a 📷 badge support live MediaPipe camera landmark checking.
            </p>
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-7">
              {ISL_ALPHABET.map((item) => {
                const active = selected.letter === item.letter;
                const done = practisedLetters.includes(item.letter);
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => setSelected(item)}
                    className={cn(
                      "relative flex min-h-14 flex-col items-center justify-center rounded-2xl font-display text-xl font-extrabold transition",
                      active
                        ? "bg-sky text-primary-foreground ring-4 ring-sky/30"
                        : done
                          ? "bg-mint/30 text-foreground"
                          : "bg-card hover:bg-accent",
                    )}
                  >
                    <span>{item.letter}</span>
                    {item.cameraSupported ? (
                      <span className="text-[10px]" aria-label="Camera supported">
                        📷
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
              ISL Alphabet Lesson
            </p>
            <p className="mt-4 text-7xl" aria-hidden="true">
              {selected.handEmoji}
            </p>
            <h3 className="mt-3 font-display text-4xl font-extrabold">
              {selected.letter} · {selected.emoji} {selected.word}
            </h3>
            <p className="mt-1 font-bold text-grape">{selected.wordMl}</p>
            <p className="mt-4 rounded-2xl bg-card p-4 text-base font-semibold text-foreground">
              {selected.instruction}
            </p>
            <p className="mt-2 text-xs font-bold text-muted-foreground">
              Hand shape: {selected.fingerCues}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <PlayButton
                tone="glass"
                onClick={() => speak(`Letter ${selected.letter} for ${selected.word}. ${selected.instruction}`, "en")}
              >
                <Volume2 className="size-4" aria-hidden="true" /> Read Aloud
              </PlayButton>
              <PlayButton tone="mint" onClick={() => setTab("camera")}>
                📷 Practise {selected.letter}
              </PlayButton>
            </div>
          </Panel>
        </div>
      ) : null}

      {/* 2. Camera Practice */}
      {tab === "camera" ? (
        <SignLanguageCamera
          selected={selected}
          onSelectLetter={setSelected}
          onVerifiedAttempt={(l, conf) => void recordCameraSuccess(l, conf)}
        />
      ) : null}

      {/* 3. Everyday Vocabulary */}
      {tab === "vocabulary" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ISL_VOCABULARY.map((v) => (
            <Panel key={v.word} className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="text-4xl" aria-hidden="true">
                  {v.emoji}
                </span>
                <span className="rounded-full bg-grape/15 px-3 py-1 text-xs font-extrabold text-grape">
                  {v.category}
                </span>
              </div>
              <h3 className="font-display text-xl font-extrabold">{v.word}</h3>
              <p className="font-bold text-primary">{v.ml}</p>
              <p className="text-sm font-semibold text-muted-foreground">{v.howTo}</p>
              <button
                type="button"
                onClick={() => speak(`${v.word}. ${v.howTo}`, "en")}
                className="mt-1 inline-flex items-center gap-1.5 justify-self-start rounded-full bg-accent px-3 py-1.5 text-xs font-bold"
              >
                <Volume2 className="size-3.5" aria-hidden="true" /> Hear sign guide
              </button>
            </Panel>
          ))}
        </div>
      ) : null}

      {/* 4. Numbers 1–20 */}
      {tab === "numbers" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ISL_NUMBERS.map((n) => (
            <Panel key={n.num} className="flex flex-col justify-between text-center">
              <div>
                <p className="text-4xl" aria-hidden="true">
                  {n.emoji} {n.handEmoji}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold">Number {n.num}</h3>
                <p className="mt-1 text-xs font-semibold text-foreground">{n.howTo}</p>
                <p className="mt-1 text-xs font-bold text-grape">{n.howToMl}</p>
              </div>
              <PlayButton
                tone="glass"
                className="mt-3 w-full"
                onClick={() => speak(`Number ${n.num}. ${n.howTo}`, "en")}
              >
                <Volume2 className="size-3.5" aria-hidden="true" /> Hear
              </PlayButton>
            </Panel>
          ))}
        </div>
      ) : null}

      {/* 5. Captioned Educational Videos */}
      {tab === "videos" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {islVideos.map((v) => (
            <VideoLessonCard key={v.id} video={v} />
          ))}
        </div>
      ) : null}

      {/* 6. Sign Language Quiz */}
      {tab === "quiz" ? (
        <Panel>
          {quizDone ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto size-12 text-mint-foreground" aria-hidden="true" />
              <h2 className="mt-3 font-display text-3xl font-extrabold">
                You scored {quizScore} of {ISL_QUIZ_ITEMS.length}! 🌟
              </h2>
              <p className="mt-2 font-bold text-muted-foreground">
                Every sign you learn helps build an inclusive world!
              </p>
              <PlayButton
                tone="sky"
                className="mt-5"
                onClick={() => {
                  setQuizIndex(0);
                  setQuizPicked(null);
                  setQuizScore(0);
                  setQuizDone(false);
                }}
              >
                Try Quiz Again 🔁
              </PlayButton>
            </div>
          ) : (
            (() => {
              const q = ISL_QUIZ_ITEMS[quizIndex]!;
              return (
                <div className="grid gap-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                      Question {quizIndex + 1} of {ISL_QUIZ_ITEMS.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => speak(q.prompt, "en")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold"
                    >
                      <Volume2 className="size-3.5" aria-hidden="true" /> Read question
                    </button>
                  </div>
                  <div className="text-center">
                    <p className="text-6xl" aria-hidden="true">
                      {q.emoji}
                    </p>
                    <h2 className="mt-3 font-display text-2xl font-extrabold">{q.prompt}</h2>
                  </div>
                  <div className="grid gap-3">
                    {q.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => answerQuiz(idx)}
                        className={cn(
                          "min-h-14 rounded-2xl bg-card px-5 text-left text-base font-extrabold transition hover:-translate-y-0.5",
                          quizPicked !== null && idx === q.answer && "bg-mint text-mint-foreground",
                          quizPicked === idx && idx !== q.answer && "bg-coral text-coral-foreground",
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()
          )}
        </Panel>
      ) : null}
    </div>
  );
}

