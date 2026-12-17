import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  fetchAssessmentResults,
  fetchAssessments,
  notifyParents,
  rewardStudent,
  unlockAchievement,
  type Assessment,
} from "@/lib/data";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/assessments")({
  component: Assessments,
});

function Assessments() {
  const { student, refresh } = useAuth();
  const studentId = student?.user_id;
  const { data: assessments = [] } = useQuery({ queryKey: ["assessments"], queryFn: fetchAssessments });
  const { data: results = [], refetch } = useQuery({
    queryKey: ["assessment-results", studentId],
    enabled: Boolean(studentId),
    queryFn: () => fetchAssessmentResults(studentId!),
  });

  const [active, setActive] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [percent, setPercent] = useState<number | null>(null);
  const [stepMode, setStepMode] = useState(true);
  const [qIndex, setQIndex] = useState(0);

  const builtInQuizzes: Assessment[] = [
    {
      id: "builtin-true-false",
      slug: "true-false-kindness",
      category: "Communication",
      title: "True or False: Kindness & Safety",
      description: "Gentle one-tap True or False questions with explanations.",
      emoji: "💛",
      questions: [
        { q: "True or False: Asking for help when something feels hard is brave.", options: ["True ✅", "False ❌"], answer: 0 },
        { q: "True or False: Red traffic light means cars must Stop.", options: ["True ✅", "False ❌"], answer: 0 },
        { q: "True or False: Everyone learns at the exact same speed.", options: ["True ✅", "False ❌"], answer: 1 },
      ],
    },
    {
      id: "builtin-isl-id",
      slug: "isl-identification-quiz",
      category: "Communication",
      title: "Sign Language Identification",
      description: "Identify ISL hand shapes and everyday signs.",
      emoji: "🤟",
      questions: [
        { q: "Which letter uses an index finger up and thumb out in an L shape?", options: ["Letter L", "Letter A", "Letter I"], answer: 0 },
        { q: "Which finger stands straight up for the ISL letter I?", options: ["Thumb", "Pinky finger", "Middle finger"], answer: 1 },
        { q: "How do you sign 'Thank You'?", options: ["Fingertips from chin forward", "Closed fist on table"], answer: 0 },
      ],
    },
  ];

  const allAssessments = [...assessments, ...builtInQuizzes];

  async function submit() {
    if (!active) return;
    const total = active.questions.length;
    const answeredCount = active.questions.filter((_, i) => answers[i] !== undefined).length;
    if (answeredCount < total) {
      toast.info("Please answer all questions before finishing 🌱");
      return;
    }
    const score = active.questions.reduce((sum, q, i) => (answers[i] === q.answer ? sum + 1 : sum), 0);
    const pct = Math.round((score / Math.max(1, total)) * 100);
    setPercent(pct);
    if (!studentId) return;
    await supabase.from("assessment_results").insert({
      student_id: studentId,
      assessment_slug: active.slug,
      category: active.category,
      title: active.title,
      score,
      total,
      percent: pct,
      details: { answers },
    });
    await supabase
      .from("assignments")
      .update({ status: "completed" })
      .eq("student_id", studentId)
      .eq("ref_slug", active.slug)
      .eq("status", "pending");
    await rewardStudent(studentId, 4, 20);
    await unlockAchievement(studentId, "assessment-explorer");
    await notifyParents(studentId, "Assessment completed 📝", `${active.title}: ${pct}%`);
    await refresh();
    await refetch();
  }

  if (active) {
    return (
      <div className="grid gap-6">
        <Confetti show={percent !== null} />
        <PageHeader emoji={active.emoji} title={active.title} subtitle={active.description} />
        <Panel>
          {percent === null ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                  {stepMode ? `Question ${qIndex + 1} of ${active.questions.length}` : `${active.questions.length} Questions`}
                </span>
                <button
                  type="button"
                  onClick={() => setStepMode((v) => !v)}
                  className="rounded-full bg-card px-3 py-1 text-xs font-extrabold text-muted-foreground hover:bg-accent"
                >
                  {stepMode ? "Show all questions" : "One question at a time"}
                </button>
              </div>
              <ol className="grid gap-6">
                {(stepMode ? [active.questions[qIndex]!] : active.questions).map((q, idx) => {
                  const qi = stepMode ? qIndex : idx;
                  return (
                    <li key={q.q}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-lg font-extrabold">
                          {qi + 1}. {q.q}
                        </p>
                        <button
                          type="button"
                          aria-label={`Read question ${qi + 1} aloud`}
                          onClick={() => speak(q.q, "en")}
                          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground"
                        >
                          <Volume2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((a) => {
                                const next = [...a];
                                next[qi] = oi;
                                return next;
                              })
                            }
                            className={cn(
                              "min-h-14 rounded-[1.25rem] bg-card px-4 font-bold",
                              answers[qi] === oi && "bg-sky text-primary-foreground",
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-6 flex flex-wrap gap-3">
                {stepMode && qIndex > 0 ? (
                  <PlayButton tone="glass" onClick={() => setQIndex((i) => i - 1)}>
                    ← Previous
                  </PlayButton>
                ) : null}
                {stepMode && qIndex + 1 < active.questions.length ? (
                  <PlayButton
                    tone="sky"
                    onClick={() => {
                      if (answers[qIndex] === undefined) {
                        toast.info("Pick an option first, then tap Next 🌱");
                        return;
                      }
                      setQIndex((i) => i + 1);
                    }}
                  >
                    Next Question →
                  </PlayButton>
                ) : (
                  <PlayButton tone="mint" onClick={() => void submit()}>
                    Finish quiz ✅
                  </PlayButton>
                )}
                <PlayButton tone="glass" onClick={() => setActive(null)}>
                  Back
                </PlayButton>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="font-display text-5xl font-extrabold">{percent}%</p>
              <p className="mt-3 text-lg font-bold text-muted-foreground">
                Great effort! Lumi will use this to plan gentle practice for you. 🌈
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <PlayButton
                  tone="mint"
                  onClick={() => {
                    setAnswers([]);
                    setPercent(null);
                    setQIndex(0);
                  }}
                >
                  Try Again 🔁
                </PlayButton>
                <PlayButton
                  tone="sky"
                  onClick={() => {
                    setActive(null);
                    setAnswers([]);
                    setPercent(null);
                    setQIndex(0);
                  }}
                >
                  Done
                </PlayButton>
              </div>
            </div>
          )}
        </Panel>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📝" title="Assessments" subtitle="A short check so Lumi knows how to help you." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allAssessments.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              setActive(a);
              setAnswers([]);
              setPercent(null);
              setQIndex(0);
            }}
            className="glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1"
          >
            <span className="text-4xl" aria-hidden="true">
              {a.emoji}
            </span>
            <h3 className="mt-3 font-display text-lg font-extrabold">{a.title}</h3>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">{a.description}</p>
            <p className="mt-3 text-sm font-extrabold">{a.category}</p>
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <Link to="/student/sign-language" className={playButtonVariants({ tone: "glass" })}>
          🤟 Open Sign Language Zone
        </Link>
      </div>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Your past results</h2>
        {results.length ? (
          <ul className="mt-4 grid gap-2">
            {results.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold">
                <span>
                  {r.title} · {r.category}
                </span>
                <span>
                  {r.percent}% · {new Date(r.created_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">No assessments yet — try one above!</p>
        )}
      </Panel>
    </div>
  );
}