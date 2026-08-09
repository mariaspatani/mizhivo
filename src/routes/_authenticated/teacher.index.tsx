import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fetchTeacherRoster } from "@/lib/teacher";

export const Route = createFileRoute("/_authenticated/teacher/")({
  component: TeacherHome,
});

function TeacherHome() {
  const { user, profile } = useAuth();
  const teacherId = user?.id;

  const { data: roster = [] } = useQuery({
    queryKey: ["teacher-roster", teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => fetchTeacherRoster(teacherId!),
  });

  const { data: counts } = useQuery({
    queryKey: ["teacher-counts", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const [classes, assignments] = await Promise.all([
        supabase.from("classes").select("id").eq("teacher_id", teacherId!),
        supabase.from("assignments").select("id, status").eq("assigned_by", teacherId!),
      ]);
      const rows = (assignments.data ?? []) as { id: string; status: string }[];
      return {
        classes: (classes.data ?? []).length,
        assignments: rows.length,
        done: rows.filter((r) => r.status === "done").length,
      };
    },
  });

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🎓"
        title={`Hello, ${profile?.full_name ?? "educator"}`}
        subtitle="Your teacher and therapist workspace."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Students", value: roster.length, emoji: "🧒" },
          { label: "Classes", value: counts?.classes ?? 0, emoji: "🏫" },
          { label: "Assignments", value: counts?.assignments ?? 0, emoji: "📋" },
          { label: "Completed", value: counts?.done ?? 0, emoji: "✅" },
        ].map((s) => (
          <Panel key={s.label} className="text-center">
            <p className="text-3xl" aria-hidden="true">
              {s.emoji}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold">{s.value}</p>
            <p className="font-bold text-muted-foreground">{s.label}</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Getting started</h2>
        <p className="mt-2 text-muted-foreground">
          Add students using their Family Connection Code, group them into classes, then assign activities and
          assessments.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/teacher/students" className={playButtonVariants({ tone: "sky" })}>
            Add students
          </Link>
          <Link to="/teacher/assignments" className={playButtonVariants({ tone: "mint" })}>
            Create an assignment
          </Link>
        </div>
      </Panel>
    </div>
  );
}