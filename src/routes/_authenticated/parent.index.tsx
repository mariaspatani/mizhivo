import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  totalStudyMinutes,
  weakestSkills,
} from "@/lib/data";
import { acceptedChildren, fetchLinkedChildren } from "@/lib/family";

export const Route = createFileRoute("/_authenticated/parent/")({
  component: ParentHome,
});

function ParentHome() {
  const { user, profile } = useAuth();
  const parentId = user?.id;

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);

  const { data: summaries = [] } = useQuery({
    queryKey: ["parent-summaries", linked.map((c) => c.student_id).join(",")],
    enabled: linked.length > 0,
    queryFn: async () =>
      Promise.all(
        linked.map(async (child) => {
          const [practice, assessments] = await Promise.all([
            fetchPracticeResults(child.student_id),
            fetchAssessmentResults(child.student_id),
          ]);
          const skills = computeSkillScores(practice, assessments);
          return {
            child,
            activities: practice.length,
            minutes: totalStudyMinutes(practice),
            focus: weakestSkills(skills, 2),
          };
        }),
      ),
  });

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="👨‍👩‍👧"
        title={`Welcome, ${profile?.full_name ?? "parent"}`}
        subtitle="A gentle, honest view of your child's learning journey."
      />

      {linked.length === 0 ? (
        <Panel className="bg-sun/25">
          <h2 className="font-display text-xl font-extrabold">Connect with your child 🔗</h2>
          <p className="mt-2 text-muted-foreground">
            Ask your child for their 6-character Family Connection Code, then send a request. They accept it from
            their own dashboard.
          </p>
          <Link to="/parent/children" className={`${playButtonVariants({ tone: "sky" })} mt-5`}>
            Add my child
          </Link>
        </Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {summaries.map((s) => (
            <Panel key={s.child.id}>
              <h2 className="font-display text-xl font-extrabold">{s.child.full_name}</h2>
              <ul className="mt-3 grid gap-2 font-bold">
                <li className="rounded-2xl bg-card px-4 py-3">🎯 {s.activities} activities completed</li>
                <li className="rounded-2xl bg-card px-4 py-3">⏱️ {s.minutes} minutes of learning</li>
                <li className="rounded-2xl bg-sky/15 px-4 py-3">
                  🌱 Focus next:{" "}
                  {s.focus.length ? s.focus.map((f) => `${f.skill} (${f.value}%)`).join(", ") : "gathering data"}
                </li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/parent/progress" className={playButtonVariants({ tone: "sky" })}>
                  See progress
                </Link>
                <Link to="/parent/ai-assistant" className={playButtonVariants({ tone: "mint" })}>
                  Ask the AI assistant
                </Link>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <Panel>
        <p className="font-bold text-muted-foreground">
          AbleVerse never diagnoses. For medical or therapy questions, please speak with a qualified professional.
        </p>
      </Panel>
    </div>
  );
}