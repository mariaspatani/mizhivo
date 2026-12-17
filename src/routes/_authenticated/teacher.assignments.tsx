import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fetchActivities, fetchAssessments, notify } from "@/lib/data";
import { findStudentByCode } from "@/lib/teacher";

export const Route = createFileRoute("/_authenticated/teacher/assignments")({
  component: TeacherAssignments,
});

type AssignmentRow = {
  id: string;
  student_id: string;
  kind: string;
  ref_slug: string;
  title: string;
  note: string;
  status: string;
  created_at: string;
};

function TeacherAssignments() {
  const { user, profile } = useAuth();
  const teacherId = user?.id;
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"activity" | "assessment">("activity");
  const [slug, setSlug] = useState("");
  const [note, setNote] = useState("");

  const { data: activities = [] } = useQuery({ queryKey: ["activities"], queryFn: fetchActivities });
  const { data: assessments = [] } = useQuery({ queryKey: ["assessments"], queryFn: fetchAssessments });
  const options = kind === "activity" ? activities : assessments;

  const { data: rows = [], refetch } = useQuery({
    queryKey: ["teacher-assignments", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("assigned_by", teacherId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as AssignmentRow[];
    },
  });

  async function assign() {
    if (!teacherId || !slug) {
      toast.error("Pick something to assign.");
      return;
    }
    const match = await findStudentByCode(code).catch(() => null);
    if (!match) {
      toast.error("No student found with that code.");
      return;
    }
    const title = options.find((o) => o.slug === slug)?.title ?? slug;
    const { error } = await supabase.from("assignments").insert({
      student_id: match.student_id,
      assigned_by: teacherId,
      kind,
      ref_slug: slug,
      title,
      note: note.trim(),
    });
    if (error) {
      toast.error("Couldn't create that assignment.");
      return;
    }
    await notify(
      match.student_id,
      "New assignment 📋",
      `${profile?.full_name ?? "Your teacher"} assigned: ${title}`,
      "assignment",
    );
    setNote("");
    setCode("");
    toast.success(`Assigned to ${match.full_name}!`);
    await refetch();
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📋" title="Assignments" subtitle="Send an activity or assessment to a learner." />

      <Panel>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            void assign();
          }}
        >
          <div className="grid gap-1">
            <label htmlFor="assign-code" className="font-bold">
              Student connection code
            </label>
            <input
              id="assign-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={12}
              placeholder="ABL-ABC123"
              className="min-h-14 rounded-2xl bg-card px-5 font-display text-xl font-extrabold tracking-[0.2em] outline-none focus-visible:outline-3"
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor="assign-kind" className="font-bold">
              Type
            </label>
            <select
              id="assign-kind"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as "activity" | "assessment");
                setSlug("");
              }}
              className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
            >
              <option value="activity">Activity</option>
              <option value="assessment">Assessment</option>
            </select>
          </div>
          <div className="grid gap-1">
            <label htmlFor="assign-slug" className="font-bold">
              What to assign
            </label>
            <select
              id="assign-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
            >
              <option value="">Choose…</option>
              {options.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.emoji} {o.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1">
            <label htmlFor="assign-note" className="font-bold">
              Note for the learner
            </label>
            <input
              id="assign-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
            />
          </div>
          <PlayButton tone="sky" type="submit" className="justify-self-start">
            Assign
          </PlayButton>
        </form>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Sent assignments</h2>
        {rows.length ? (
          <ul className="mt-4 grid gap-2">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold">
                <span>
                  {r.title} · {r.kind}
                </span>
                <span>
                  {r.status} · {new Date(r.created_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">No assignments yet.</p>
        )}
      </Panel>
    </div>
  );
}