import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  totalStudyMinutes,
} from "@/lib/data";
import { fetchTeacherRoster } from "@/lib/teacher";

export const Route = createFileRoute("/_authenticated/teacher/progress")({
  component: TeacherProgress,
});

function TeacherProgress() {
  const { user } = useAuth();
  const teacherId = user?.id;
  const { data: roster = [] } = useQuery({
    queryKey: ["teacher-roster", teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => fetchTeacherRoster(teacherId!),
  });

  const { data: rows = [] } = useQuery({
    queryKey: ["teacher-progress", roster.map((r) => r.student_id).join(",")],
    enabled: roster.length > 0,
    queryFn: async () =>
      Promise.all(
        roster.map(async (s) => {
          const [practice, assessments] = await Promise.all([
            fetchPracticeResults(s.student_id),
            fetchAssessmentResults(s.student_id),
          ]);
          return {
            student: s,
            activities: practice.length,
            minutes: totalStudyMinutes(practice),
            skills: computeSkillScores(practice, assessments),
          };
        }),
      ),
  });

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📊" title="Class progress" subtitle="Skill areas across every learner on your roster." />
      {rows.length === 0 ? (
        <Panel>
          <p className="font-bold text-muted-foreground">Assign work to a student to build your roster.</p>
        </Panel>
      ) : (
        rows.map((r) => (
          <Panel key={r.student.student_id}>
            <h2 className="font-display text-xl font-extrabold">{r.student.full_name}</h2>
            <p className="font-bold text-muted-foreground">
              {r.activities} activities · {r.minutes} minutes
            </p>
            <ul className="mt-4 grid gap-2">
              {r.skills.map((s) => (
                <li key={s.skill}>
                  <div className="flex justify-between font-bold">
                    <span>{s.skill}</span>
                    <span>{s.samples ? `${s.value}%` : "no data"}</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-card">
                    <div className="h-full rounded-full bg-[image:var(--gradient-cool)]" style={{ width: `${s.value}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        ))
      )}
    </div>
  );
}