import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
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
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/practice")({
  component: Practice,
});

function Practice() {
  const { student, refresh } = useAuth();
  const studentId = student?.user_id;
  const { data: activities = [] } = useQuery({ queryKey: ["activities"], queryFn: fetchActivities });
  const { data: history } = useQuery({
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

  const [active, setActive] = useState<Activity | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [finished, setFinished] = useState<{ score: number; total: number; accuracy: number } | null>(null);

  function begin(activity: Activity) {
    setActive(activity);
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setFinished(null);
    setStartedAt(Date.now());
  }

  async function finish(finalCorrect: number) {
    if (!active) return;
    const total = active.questions.length;
    const accuracy = Math.round((finalCorrect / Math.max(1, total)) * 100);
    setFinished({ score: finalCorrect, total, accuracy });
    if (!studentId) return;
    await supabase.from("practice_results").insert({
      student_id: studentId,
      activity_slug: active.slug,
      activity_title: active.title,
      category: active.category,
      score: finalCorrect,
      total,
      accuracy,
      duration_seconds: Math.round((Date.now() - startedAt) / 1000),
      difficulty: active.difficulty,
    });
    await rewardStudent(studentId, accuracy >= 60 ? 3 : 1, accuracy);
    await unlockAchievement(studentId, "first-activity");
    if (accuracy >= 80) await unlockAchievement(studentId, "practice-star");
    await notifyParents(studentId, "Practice completed 🎯", `${active.title}: ${accuracy}% accuracy`);
    await refresh();
  }

  function answer(option: number) {
    if (!active || picked !== null) return;
    setPicked(option);
    const q = active.questions[index]!;
    const isRight = option === q.answer;
    const nextCorrect = isRight ? correct + 1 : correct;
    if (isRight) setCorrect(nextCorrect);
    toast[isRight ? "success" : "info"](
      isRight ? "Yes! Well done ⭐" : `That's okay! ${q.hint ?? "Let's try the next one 🌈"}`,
    );
    window.setTimeout(() => {
      if (index + 1 < active.questions.length) {
        setIndex(index + 1);
        setPicked(null);
      } else {
        void finish(nextCorrect);
      }
    }, 1100);
  }

  if (active && !finished) {
    const q = active.questions[index]!;
    return (
      <div className="grid gap-6">
        <PageHeader emoji={active.emoji} title={active.title} subtitle={`Question ${index + 1} of ${active.questions.length}`} />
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
                onClick={() => answer(i)}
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
          <PlayButton tone="glass" className="mt-6" onClick={() => setActive(null)}>
            Stop for now
          </PlayButton>
        </Panel>
      </div>
    );
  }

  if (active && finished) {
    return (
      <div className="grid gap-6">
        <Confetti show />
        <PageHeader emoji="🎉" title="Great work!" subtitle={active.title} />
        <Panel className="text-center">
          <p className="font-display text-5xl font-extrabold text-foreground">{finished.accuracy}%</p>
          <p className="mt-2 text-lg font-bold text-muted-foreground">
            {finished.score} of {finished.total} correct
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <PlayButton tone="sky" onClick={() => begin(active)}>
              Try again 🔁
            </PlayButton>
            <PlayButton tone="glass" onClick={() => setActive(null)}>
              Choose another activity
            </PlayButton>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🎯" title="Practice centre" subtitle="Nova picks activities that help you most." />
      {recommended.length ? (
        <Panel className="bg-sun/25">
          <h2 className="font-display text-xl font-extrabold">Nova recommends 🌟</h2>
          <p className="mt-1 font-bold">Let&apos;s strengthen: {recommended.join(", ")}</p>
        </Panel>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activities.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => begin(a)}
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
  );
}