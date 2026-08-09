import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { fetchAssessmentResults, fetchAssessments } from "@/lib/data";
import { fetchTeacherRoster } from "@/lib/teacher";

export const Route = createFileRoute("/_authenticated/teacher/assessments")({
  component: TeacherAssessments,
});

function TeacherAssessments() {
  const { user } = useAuth();
  const teacherId = user?.id;
  const { data: library = [] } = useQuery({ queryKey: ["assessments"], queryFn: fetchAssessments });
  const { data: roster = [] } = useQuery({
    queryKey: ["teacher-roster", teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => fetchTeacherRoster(teacherId!),
  });
  const { data: results = [] } = useQuery({
    queryKey: ["teacher-assessment-results", roster.map((r) => r.student_id).join(",")],
    enabled: roster.length > 0,
    queryFn: async () =>
      Promise.all(roster.map(async (s) => ({ student: s, rows: await fetchAssessmentResults(s.student_id) }))),
  });

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📝" title="Assessments" subtitle="The shared library and your learners' results." />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Library</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {library.map((a) => (
            <li key={a.id} className="rounded-2xl bg-card px-4 py-3 font-bold">
              {a.emoji} {a.title} · {a.category}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Learner results</h2>
        {results.length ? (
          <div className="mt-4 grid gap-4">
            {results.map(({ student, rows }) => (
              <div key={student.student_id}>
                <p className="font-display text-lg font-extrabold">{student.full_name}</p>
                <ul className="mt-2 grid gap-2">
                  {rows.length ? (
                    rows.map((r) => (
                      <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-2 font-bold">
                        <span>{r.title}</span>
                        <span>
                          {r.percent}% · {new Date(r.created_at).toLocaleDateString()}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-muted-foreground">No results yet.</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-muted-foreground">Assign work to a student to start seeing results.</p>
        )}
      </Panel>
    </div>
  );
}