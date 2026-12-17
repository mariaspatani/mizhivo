import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Mic, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
import { GesturePractice } from "@/components/app/GesturePractice";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchActivities,
  fetchAssessmentResults,
  fetchPracticeResults,
  notifyParents,
  rewardStudent,
  unlockAchievement,
  weakestSkills,
  type Activity,
} from "@/lib/data";
import {
  INTERACTIVE_GAMES,
  type InteractiveGame,
  type MatchPair,
} from "@/lib/learning-content";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/practice")({
  component: Practice,
});

function DragAndTapMatchGame({
  game,
  onComplete,
  onStop,
}: {
  game: InteractiveGame;
  onComplete: (score: number, total: number) => void;
  onStop: () => void;
}) {
  const pairs = useMemo(() => game.pairs ?? [], [game.pairs]);
  const shuffledRight = useMemo(
    () => [...pairs].sort((a, b) => a.right.localeCompare(b.right)),
    [pairs],
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);

  function tryPair(leftId: string, rightPair: MatchPair) {
    if (matchedIds.includes(rightPair.id)) return;
    if (leftId === rightPair.id) {
      const next = [...matchedIds, rightPair.id];
      setMatchedIds(next);
      setSelectedLeft(null);
      toast.success(`Matched ${rightPair.leftEmoji} ${rightPair.left} → ${rightPair.right}! ⭐`);
      if (next.length === pairs.length) {
        const finalScore = Math.max(1, pairs.length - Math.min(mistakes, pairs.length - 1));
        window.setTimeout(() => onComplete(finalScore, pairs.length), 600);
      }
    } else {
      setMistakes((m) => m + 1);
      setSelectedLeft(null);
      toast.info("Almost! Try matching another partner 🌱");
    }
  }

  return (
    <Panel className="grid gap-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold">
          {game.emoji} {game.title}
        </h2>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Drag a card from the left onto its match on the right — or tap one on the left, then tap its match!
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="grid gap-3">
          {pairs.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                draggable={!done}
                disabled={done}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
                onClick={() => setSelectedLeft(active ? null : p.id)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-[1.25rem] bg-card px-5 text-lg font-extrabold transition",
                  done && "bg-mint/40 opacity-60",
                  active && "ring-4 ring-sky bg-sky/15",
                  !done && "hover:-translate-y-0.5 cursor-grab",
                )}
              >
                <span className="text-3xl" aria-hidden="true">
                  {p.leftEmoji}
                </span>
                <span>{p.left}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3">
          {shuffledRight.map((p) => {
            const done = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData("text/plain");
                  if (droppedId) tryPair(droppedId, p);
                }}
                onClick={() => {
                  if (selectedLeft) {
                    tryPair(selectedLeft, p);
                  } else {
                    toast.info("Pick a card on the left first! 👈");
                  }
                }}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-[1.25rem] border-2 border-dashed border-border bg-card px-5 text-lg font-extrabold transition",
                  done ? "border-mint bg-mint text-mint-foreground" : "hover:border-sky hover:bg-sky/10",
                )}
              >
                <span className="text-3xl" aria-hidden="true">
                  {p.rightEmoji}
                </span>
                <span>{p.right}</span>
              </button>
            );
          })}
        </div>
      </div>

      <PlayButton tone="glass" className="justify-self-start" onClick={onStop}>
        Stop for now
      </PlayButton>
    </Panel>
  );
}

function MemoryFlipGame({
  game,
  onComplete,
  onStop,
}: {
  game: InteractiveGame;
  onComplete: (score: number, total: number) => void;
  onStop: () => void;
}) {
  const base = useMemo(() => game.memoryCards ?? [], [game.memoryCards]);
  const deck = useMemo(() => {
    const doubled = [...base, ...base].map((c, idx) => ({ ...c, uid: `${c.id}-${idx}` }));
    return doubled.sort((a, b) => a.uid.localeCompare(b.uid) * (a.label.length % 2 === 0 ? 1 : -1));
  }, [base]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);

  function flip(uid: string, id: string) {
    if (locked || flipped.includes(uid) || matched.includes(id)) return;
    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setLocked(true);
      const first = deck.find((d) => d.uid === nextFlipped[0])!;
      const second = deck.find((d) => d.uid === nextFlipped[1])!;
      if (first.id === second.id) {
        const nextMatched = [...matched, first.id];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);
        toast.success(`Found ${first.label}! 🌟`);
        if (nextMatched.length === base.length) {
          window.setTimeout(() => onComplete(base.length, base.length), 600);
        }
      } else {
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 850);
      }
    }
  }

  return (
    <Panel className="grid gap-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold">
          {game.emoji} {game.title}
        </h2>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Matched {matched.length} of {base.length} pairs. Take your time!
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {deck.map((card) => {
          const shown = flipped.includes(card.uid) || matched.includes(card.id);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => flip(card.uid, card.id)}
              className={cn(
                "grid h-28 place-items-center rounded-[1.5rem] text-center font-display transition",
                shown
                  ? "bg-mint/25 ring-2 ring-mint"
                  : "bg-sky/15 hover:bg-sky/25",
              )}
            >
              {shown ? (
                <div>
                  <span className="text-4xl" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="mt-1 block text-xs font-extrabold">{card.label}</span>
                </div>
              ) : (
                <span className="text-3xl font-extrabold text-primary">❓</span>
              )}
            </button>
          );
        })}
      </div>

      <PlayButton tone="glass" className="justify-self-start" onClick={onStop}>
        Stop for now
      </PlayButton>
    </Panel>
  );
}

function VisualQuizGame({
  game,
  onComplete,
  onStop,
}: {
  game: InteractiveGame;
  onComplete: (score: number, total: number) => void;
  onStop: () => void;
}) {
  const items = game.items ?? [];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const q = items[index]!;

  function choose(optIndex: number) {
    if (picked !== null) return;
    setPicked(optIndex);
    const ok = Boolean(q.options[optIndex]?.correct);
    const nextCorrect = ok ? correct + 1 : correct;
    if (ok) setCorrect(nextCorrect);
    toast[ok ? "success" : "info"](ok ? "Yes! Wonderful job ⭐" : `That's okay! ${q.hint}`);
    window.setTimeout(() => {
      if (index + 1 < items.length) {
        setIndex(index + 1);
        setPicked(null);
      } else {
        onComplete(nextCorrect, items.length);
      }
    }, 1050);
  }

  return (
    <Panel className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
            Question {index + 1} of {items.length}
          </span>
          <h2 className="font-display text-2xl font-extrabold">
            {game.emoji} {q.prompt}
          </h2>
          {q.promptMl ? <p className="mt-1 font-bold text-grape">{q.promptMl}</p> : null}
        </div>
        <PlayButton
          tone="mint"
          onClick={() => speak(q.spokenCue ?? q.prompt, "en")}
          aria-label="Read question aloud"
        >
          <Volume2 className="size-4" aria-hidden="true" /> Play Sound
        </PlayButton>
      </div>

      <div className="rounded-[1.5rem] bg-card p-6 text-center text-4xl font-display font-extrabold">
        {q.visual}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((opt, i) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => choose(i)}
            className={cn(
              "flex min-h-16 items-center justify-center gap-3 rounded-[1.25rem] bg-card px-5 text-lg font-extrabold transition hover:-translate-y-0.5",
              picked !== null && opt.correct && "bg-mint text-mint-foreground",
              picked === i && !opt.correct && "bg-coral text-coral-foreground",
            )}
          >
            <span className="text-3xl" aria-hidden="true">
              {opt.emoji}
            </span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>

      <PlayButton tone="glass" className="justify-self-start" onClick={onStop}>
        Stop for now
      </PlayButton>
    </Panel>
  );
}

function Practice() {
  const { student, refresh } = useAuth();
  const studentId = student?.user_id;
  const queryClient = useQueryClient();

  const { data: activities = [] } = useQuery({ queryKey: ["activities"], queryFn: fetchActivities });
  const { data: history, refetch: refetchHistory } = useQuery({
    queryKey: ["practice-history", studentId],
    enabled: Boolean(studentId),
    queryFn: async () => {
      const [practice, assessments] = await Promise.all([
        fetchPracticeResults(studentId!),
        fetchAssessmentResults(studentId!),
      ]);
      return { practice, assessments };
    },
  });

  const recommended = weakestSkills(
    computeSkillScores(history?.practice ?? [], history?.assessments ?? []),
    2,
  ).map((s) => s.skill);

  const [activeDb, setActiveDb] = useState<Activity | null>(null);
  const [activeGame, setActiveGame] = useState<InteractiveGame | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [finished, setFinished] = useState<{ title: string; score: number; total: number; accuracy: number } | null>(null);

  function beginDb(activity: Activity) {
    setActiveDb(activity);
    setActiveGame(null);
    setCameraActive(false);
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setFinished(null);
    setStartedAt(Date.now());
  }

  function beginGame(game: InteractiveGame) {
    setActiveGame(game);
    setActiveDb(null);
    setCameraActive(false);
    setFinished(null);
    setStartedAt(Date.now());
  }

  async function saveResult(params: {
    slug: string;
    title: string;
    category: string;
    score: number;
    total: number;
    durationSeconds: number;
    difficulty: number;
  }) {
    const accuracy = Math.round((params.score / Math.max(1, params.total)) * 100);
    setFinished({ title: params.title, score: params.score, total: params.total, accuracy });

    if (!studentId) return;
    await supabase.from("practice_results").insert({
      student_id: studentId,
      activity_slug: params.slug,
      activity_title: params.title,
      category: params.category,
      score: params.score,
      total: params.total,
      accuracy,
      duration_seconds: params.durationSeconds,
      difficulty: params.difficulty,
    });

    // Mark matching pending teacher assignments completed
    await supabase
      .from("assignments")
      .update({ status: "completed" })
      .eq("student_id", studentId)
      .eq("ref_slug", params.slug)
      .eq("status", "pending");

    await rewardStudent(studentId, accuracy >= 60 ? 3 : 1, accuracy);
    await unlockAchievement(studentId, "first-activity");
    if (accuracy >= 80) await unlockAchievement(studentId, "practice-star");

    const totalCorrectNow =
      (history?.practice ?? []).reduce((sum, r) => sum + r.score, 0) + params.score;
    if (totalCorrectNow >= 10) {
      await unlockAchievement(studentId, "ten-correct");
    }

    await notifyParents(studentId, "Practice completed 🎯", `${params.title}: ${accuracy}% accuracy`);
    void queryClient.invalidateQueries({ queryKey: ["practice-history", studentId] });
    await refetchHistory();
    await refresh();
  }

  async function finishDb(finalCorrect: number) {
    if (!activeDb) return;
    await saveResult({
      slug: activeDb.slug,
      title: activeDb.title,
      category: activeDb.category,
      score: finalCorrect,
      total: activeDb.questions.length,
      durationSeconds: Math.max(5, Math.round((Date.now() - startedAt) / 1000)),
      difficulty: activeDb.difficulty,
    });
  }

  function answerDb(option: number) {
    if (!activeDb || picked !== null) return;
    setPicked(option);
    const q = activeDb.questions[index]!;
    const isRight = option === q.answer;
    const nextCorrect = isRight ? correct + 1 : correct;
    if (isRight) setCorrect(nextCorrect);
    toast[isRight ? "success" : "info"](
      isRight ? "Yes! Well done ⭐" : `That's okay! ${q.hint ?? "Let's try the next one 🌈"}`,
    );
    window.setTimeout(() => {
      if (index + 1 < activeDb.questions.length) {
        setIndex(index + 1);
        setPicked(null);
      } else {
        void finishDb(nextCorrect);
      }
    }, 1050);
  }

  if (finished) {
    return (
      <div className="grid gap-6">
        <Confetti show />
        <PageHeader emoji="🎉" title="Great work!" subtitle={finished.title} />
        <Panel className="text-center">
          <p className="font-display text-5xl font-extrabold text-foreground">{finished.accuracy}%</p>
          <p className="mt-2 text-lg font-bold text-muted-foreground">
            {finished.score} of {finished.total} completed · ⭐ Stars earned!
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {activeDb ? (
              <PlayButton tone="sky" onClick={() => beginDb(activeDb)}>
                Try again 🔁
              </PlayButton>
            ) : activeGame ? (
              <PlayButton tone="sky" onClick={() => beginGame(activeGame)}>
                Play again 🔁
              </PlayButton>
            ) : null}
            <PlayButton
              tone="glass"
              onClick={() => {
                setActiveDb(null);
                setActiveGame(null);
                setCameraActive(false);
                setFinished(null);
              }}
            >
              Choose another activity
            </PlayButton>
          </div>
        </Panel>
      </div>
    );
  }

  if (cameraActive) {
    return (
      <div className="grid gap-6">
        <PageHeader
          emoji="🤸"
          title="Optional Movement & Gesture Game"
          subtitle="Use hand gestures or camera-off buttons — completely optional!"
        />
        <GesturePractice
          onComplete={(res) => {
            setCameraActive(false);
            void saveResult({
              slug: "optional-gesture-movement",
              title: res.title,
              category: "Attention",
              score: res.score,
              total: res.total,
              durationSeconds: res.durationSeconds,
              difficulty: 1,
            });
          }}
          onExit={() => setCameraActive(false)}
        />
      </div>
    );
  }

  if (activeGame) {
    return (
      <div className="grid gap-6">
        <PageHeader emoji={activeGame.emoji} title={activeGame.title} subtitle={activeGame.description} />
        {activeGame.kind === "drag-match" || activeGame.kind === "word-match" ? (
          <DragAndTapMatchGame
            game={activeGame}
            onComplete={(score, total) =>
              void saveResult({
                slug: activeGame.slug,
                title: activeGame.title,
                category: activeGame.category,
                score,
                total,
                durationSeconds: Math.max(8, Math.round((Date.now() - startedAt) / 1000)),
                difficulty: activeGame.difficulty,
              })
            }
            onStop={() => setActiveGame(null)}
          />
        ) : activeGame.kind === "memory-flip" ? (
          <MemoryFlipGame
            game={activeGame}
            onComplete={(score, total) =>
              void saveResult({
                slug: activeGame.slug,
                title: activeGame.title,
                category: activeGame.category,
                score,
                total,
                durationSeconds: Math.max(8, Math.round((Date.now() - startedAt) / 1000)),
                difficulty: activeGame.difficulty,
              })
            }
            onStop={() => setActiveGame(null)}
          />
        ) : (
          <VisualQuizGame
            game={activeGame}
            onComplete={(score, total) =>
              void saveResult({
                slug: activeGame.slug,
                title: activeGame.title,
                category: activeGame.category,
                score,
                total,
                durationSeconds: Math.max(8, Math.round((Date.now() - startedAt) / 1000)),
                difficulty: activeGame.difficulty,
              })
            }
            onStop={() => setActiveGame(null)}
          />
        )}
      </div>
    );
  }

  if (activeDb) {
    const q = activeDb.questions[index]!;
    return (
      <div className="grid gap-6">
        <PageHeader
          emoji={activeDb.emoji}
          title={activeDb.title}
          subtitle={`Question ${index + 1} of ${activeDb.questions.length}`}
        />
        <Panel>
          <div className="flex items-start gap-3">
            <h2 className="flex-1 font-display text-2xl font-extrabold">{q.q}</h2>
            <button
              type="button"
              aria-label="Read the question aloud"
              onClick={() => speak(q.q, "en")}
              className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground"
            >
              <Volume2 className="size-5" aria-hidden="true" />
            </button>
          </div>
          {q.ml ? <p className="mt-1 font-bold text-grape">{q.ml}</p> : null}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {q.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                onClick={() => answerDb(i)}
                className={cn(
                  "min-h-16 rounded-[1.25rem] bg-card px-5 text-lg font-extrabold text-foreground transition hover:-translate-y-0.5",
                  picked !== null && i === q.answer && "bg-mint text-mint-foreground",
                  picked === i && i !== q.answer && "bg-coral text-coral-foreground",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          <PlayButton tone="glass" className="mt-6" onClick={() => setActiveDb(null)}>
            Stop for now
          </PlayButton>
        </Panel>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🎯"
        title="Practice Zone"
        subtitle="Play matching games, counting puzzles, listening clues, pronunciation, and more!"
      />

      {recommended.length ? (
        <Panel className="bg-sun/25">
          <h2 className="font-display text-xl font-extrabold">Lumi recommends 🌟</h2>
          <p className="mt-1 font-bold">Let&apos;s strengthen: {recommended.join(", ")}</p>
        </Panel>
      ) : null}

      {/* Interactive Practice Games */}
      <div>
        <h2 className="mb-3 font-display text-xl font-extrabold">Interactive Practice Games</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INTERACTIVE_GAMES.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => beginGame(g)}
              className={cn(
                "glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1",
                recommended.includes(g.category) && "ring-4 ring-[var(--sun)]",
              )}
            >
              <span className="text-4xl" aria-hidden="true">
                {g.emoji}
              </span>
              <h3 className="mt-3 font-display text-lg font-extrabold">{g.title}</h3>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">{g.description}</p>
              <p className="mt-3 text-xs font-extrabold text-primary">
                {g.category} · Interactive →
              </p>
            </button>
          ))}

          {/* Pronunciation Practice shortcut */}
          <Link
            to="/student/pronunciation"
            className="glass rounded-[1.5rem] bg-mint/15 p-6 text-left transition hover:-translate-y-1"
          >
            <Mic className="size-9 text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-extrabold">Pronunciation Practice</h3>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              Listen and say words aloud with gentle encouragement.
            </p>
            <p className="mt-3 text-xs font-extrabold text-primary">Speaking · Open →</p>
          </Link>

          {/* Optional Camera Gesture & Movement Game */}
          <button
            type="button"
            onClick={() => setCameraActive(true)}
            className="glass rounded-[1.5rem] bg-grape/10 p-6 text-left transition hover:-translate-y-1"
          >
            <Camera className="size-9 text-grape" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-extrabold">
              Gesture & Movement Break
            </h3>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">
              Optional camera hand-gesture & stretch game (includes camera-off buttons!).
            </p>
            <p className="mt-3 text-xs font-extrabold text-grape">Optional Camera · Start →</p>
          </button>
        </div>
      </div>

      {/* Supabase Quick Skill Quizzes */}
      {activities.length > 0 ? (
        <div>
          <h2 className="mb-3 font-display text-xl font-extrabold">Quick Skill Checks</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => beginDb(a)}
                className={cn(
                  "glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1",
                  recommended.includes(a.category) && "ring-4 ring-[var(--sun)]",
                )}
              >
                <span className="text-4xl" aria-hidden="true">
                  {a.emoji}
                </span>
                <h3 className="mt-3 font-display text-lg font-extrabold">{a.title}</h3>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">{a.description}</p>
                <p className="mt-3 text-sm font-extrabold">
                  {a.category} · {a.questions.length} questions · level {a.difficulty}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
