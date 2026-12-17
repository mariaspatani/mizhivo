import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { computeSkillScores, fetchAssessmentResults, fetchPracticeResults, weakestSkills } from "@/lib/data";
import { fetchTeacherRoster, findStudentByCode } from "@/lib/teacher";

export const Route = createFileRoute("/_authenticated/teacher/students")({
  component: TeacherStudents,
});

function TeacherStudents() {
  const { user } = useAuth();
  const teacherId = user?.id;
  const [code, setCode] = useState("");
  const [found, setFound] = useState<{ student_id: string; full_name: string } | null>(null);

  const { data: roster = [] } = useQuery({
    queryKey: ["teacher-roster", teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => fetchTeacherRoster(teacherId!),
  });

  const { data: summaries = [] } = useQuery({
    queryKey: ["teacher-student-summaries", roster.map((r) => r.student_id).join(",")],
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
            average: practice.length
              ? Math.round(practice.reduce((sum, r) => sum + r.accuracy, 0) / practice.length)
              : 0,
            focus: weakestSkills(computeSkillScores(practice, assessments), 2),
          };
        }),
      ),
  });

  async function lookup() {
    try {
      const match = await findStudentByCode(code);
      if (!match) {
        toast.error("No student found with that code.");
        setFound(null);
        return;
      }
      setFound(match);
      toast.success(`Found ${match.full_name}. Assign work to add them to your roster.`);
    } catch {
      toast.error("Lookup failed. Please try again.");
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🧒" title="Students" subtitle="Look up a learner with their Family Connection Code." />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Find a student</h2>
        <form
          className="mt-4 flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void lookup();
          }}
        >
          <label htmlFor="student-code" className="sr-only">
            Connection code
          </label>
          <input
            id="student-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={12}
            placeholder="ABL-ABC123"
            className="min-h-14 w-56 rounded-full bg-card px-6 font-display text-2xl font-extrabold tracking-[0.2em] outline-none focus-visible:outline-3"
          />
          <PlayButton tone="sky" type="submit">
            Look up
          </PlayButton>
        </form>
        {found ? (
          <p className="mt-4 rounded-2xl bg-mint/25 px-4 py-3 font-bold">
            {found.full_name} — ID {found.student_id}
          </p>
        ) : null}
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">My roster</h2>
        {summaries.length ? (
          <ul className="mt-4 grid gap-3">
            {summaries.map((s) => (
              <li key={s.student.student_id} className="rounded-2xl bg-card px-4 py-3">
                <p className="font-display text-lg font-extrabold">{s.student.full_name}</p>
                <p className="font-bold text-muted-foreground">
                  {s.activities} activities · {s.average}% average ·{" "}
                  {s.focus.length ? `focus: ${s.focus.map((f) => f.skill).join(", ")}` : "no data yet"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">
            Your roster fills up as soon as you assign work to a student.
          </p>
        )}
      </Panel>
    </div>
  );
}