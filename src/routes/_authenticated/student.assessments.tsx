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
              <ol className="grid gap-6">
                {active.questions.map((q, qi) => (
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
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap gap-3">
                <PlayButton tone="mint" onClick={() => void submit()}>
                  Finish assessment ✅
                </PlayButton>
                <PlayButton tone="glass" onClick={() => setActive(null)}>
                  Back
                </PlayButton>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="font-display text-5xl font-extrabold">{percent}%</p>
              <p className="mt-3 text-lg font-bold text-muted-foreground">
                Lumi will use this to plan your practice. 🌈
              </p>
              <PlayButton
                tone="sky"
                className="mt-6"
                onClick={() => {
                  setActive(null);
                  setAnswers([]);
                  setPercent(null);
                }}
              >
                Done
              </PlayButton>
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
        {assessments.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              setActive(a);
              setAnswers([]);
              setPercent(null);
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