import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { inputClass } from "@/components/app/AuthShell";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, type Role } from "@/lib/auth";
import { generateTeacherResource } from "@/lib/ai.functions";
import {
  fetchLinkedStudentsForStaff,
  linkStudentByCodeForStaff,
  type CollabNote,
} from "@/lib/ecosystem";
import { cn } from "@/lib/utils";

type StaffResource = {
  id: string;
  title: string;
  category: string;
  emoji: string;
  description: string;
  kind: string;
  refSlug: string;
};

export function StaffPortalWorkspace({
  portalRole,
  emoji,
  title,
  subtitle,
  disclaimer,
  focusLabel,
  resources,
  aiPlaceholder,
}: {
  portalRole: Role;
  emoji: string;
  title: string;
  subtitle: string;
  disclaimer: string;
  focusLabel: string;
  resources: StaffResource[];
  aiPlaceholder: string;
}) {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const staffId = user?.id ?? "";

  const [studentCode, setStudentCode] = useState("");
  const [linking, setLinking] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [goalTitle, setGoalTitle] = useState("");
  const [noteText, setNoteText] = useState("");
  const [visibleToParent, setVisibleToParent] = useState(true);
  const [aiTopic, setAiTopic] = useState("");
  const [aiPlan, setAiPlan] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["staff-students", staffId],
    enabled: Boolean(staffId),
    queryFn: () => fetchLinkedStudentsForStaff(staffId),
  });

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) ?? students[0] ?? null;

  const { data: notes = [] } = useQuery({
    queryKey: ["collab-notes", activeStudent?.id],
    enabled: Boolean(activeStudent?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collaboration_notes")
        .select("*")
        .eq("student_id", activeStudent!.id)
        .order("created_at", { ascending: false });
      if (error) return [];
      return (data ?? []) as CollabNote[];
    },
  });

  async function handleLinkStudent() {
    if (!staffId) return;
    setLinking(true);
    try {
      const found = await linkStudentByCodeForStaff(staffId, portalRole, studentCode);
      setStudentCode("");
      await qc.invalidateQueries({ queryKey: ["staff-students", staffId] });
      setSelectedStudentId(found.student_id);
      toast.success(`Linked ${found.full_name} to your ${title} roster!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not link student.");
    } finally {
      setLinking(false);
    }
  }

  async function handleAssignResource(res: StaffResource) {
    if (!staffId || !activeStudent) {
      toast.info("Link or select an assigned student first.");
      return;
    }
    const { error } = await supabase.from("assignments").insert({
      student_id: activeStudent.id,
      assigned_by: staffId,
      kind: res.kind,
      ref_slug: res.refSlug,
      title: res.title,
      note: `${title}: ${res.description}`,
      status: "pending",
    });
    if (error) {
      toast.error("Could not assign activity right now.");
      return;
    }
    toast.success(`Assigned "${res.title}" to ${activeStudent.full_name} 🎉`);
  }

  async function handleAddGoal() {
    if (!staffId || !activeStudent || !goalTitle.trim()) return;
    const { error } = await supabase.from("learning_goals").insert({
      student_id: activeStudent.id,
      created_by: staffId,
      title: goalTitle.trim(),
      target: focusLabel,
      done: false,
    });
    if (error) {
      toast.error("Could not save learning goal.");
      return;
    }
    setGoalTitle("");
    toast.success("Personalized learning goal saved!");
  }

  async function handleAddNote() {
    if (!staffId || !activeStudent || !noteText.trim()) return;
    const { error } = await supabase.from("collaboration_notes").insert({
      student_id: activeStudent.id,
      author_id: staffId,
      author_role: portalRole,
      author_name: profile?.full_name ?? title,
      category: focusLabel,
      note: noteText.trim(),
      visible_to_parent: visibleToParent,
    });
    if (error) {
      toast.error("Could not save collaboration note.");
      return;
    }
    setNoteText("");
    await qc.invalidateQueries({ queryKey: ["collab-notes", activeStudent.id] });
    toast.success("Observation / adaptation note shared!");
  }

  async function handleGenerateActivity() {
    if (!aiTopic.trim()) return;
    setAiBusy(true);
    try {
      const res = await generateTeacherResource({
        data: {
          kind: "lesson",
          values: {
            role: title,
            focus: focusLabel,
            topic: aiTopic.trim(),
            studentNeeds: activeStudent?.student?.support_needs?.join(", ") || "inclusive support",
          },
        },
      });
      if (res.ok && res.content) {
        setAiPlan(res.content);
      } else {
        toast.info("Lumi Assistant is temporarily unavailable. Please try again.");
      }
    } catch {
      toast.error("Could not generate activity plan.");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji={emoji} title={title} subtitle={subtitle} />

      <div className="rounded-2xl border border-sky/40 bg-sky/10 px-4 py-3 text-xs font-bold text-muted-foreground">
        ℹ️ {disclaimer}
      </div>

      {/* Assigned Students & Link by Code */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold">Assigned Students</h2>
            <p className="text-xs font-semibold text-muted-foreground">
              Connect an existing student using their 6-character code or ABL-XXXXXX family code.
            </p>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void handleLinkStudent();
            }}
          >
            <input
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="Enter ABL-XXXXXX"
              className={cn(inputClass, "min-h-10 w-44 text-sm")}
            />
            <PlayButton type="submit" tone="grape" disabled={linking}>
              {linking ? "Linking…" : "+ Link Student"}
            </PlayButton>
          </form>
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm font-semibold text-muted-foreground">Loading assigned students…</p>
        ) : students.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-card p-4 text-sm font-semibold text-muted-foreground">
            No students linked yet. Ask a parent or general teacher for the student&apos;s connection code to collaborate.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {students.map((s) => {
              const active = activeStudent?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStudentId(s.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-extrabold transition",
                    active ? "border-transparent bg-grape text-primary-foreground" : "border-border bg-card hover:bg-accent",
                  )}
                >
                  <span>{s.avatar || "🧒"}</span>
                  <span>{s.full_name}</span>
                  {s.student?.current_level ? (
                    <Badge className="bg-sky/20 text-foreground border-0 text-[10px]">
                      Lvl {s.student.current_level}
                    </Badge>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        {activeStudent ? (
          <div className="mt-4 grid gap-2 rounded-2xl bg-card p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-bold text-muted-foreground">Student</p>
              <p className="font-display font-extrabold">{activeStudent.full_name}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground">Support Preferences</p>
              <p className="text-sm font-bold">
                {activeStudent.student?.support_needs?.length
                  ? activeStudent.student.support_needs.join(", ")
                  : "General inclusive support"}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground">Progress</p>
              <p className="text-sm font-bold">
                ⭐ {activeStudent.student?.stars ?? 0} stars • Level {activeStudent.student?.current_level ?? 1}
              </p>
            </div>
          </div>
        ) : null}
      </Panel>

      {/* Specialist Curated Resources & Direct Assignment */}
      <Panel>
        <h2 className="font-display text-xl font-extrabold">🎯 {focusLabel} Resources &amp; Assignments</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {resources.map((res) => (
            <div key={res.id} className="flex flex-col justify-between gap-3 rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
              <div>
                <p className="font-display text-lg font-extrabold">
                  {res.emoji} {res.title}
                </p>
                <p className="text-xs font-bold text-primary">{res.category}</p>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">{res.description}</p>
              </div>
              <PlayButton tone="sky" onClick={() => void handleAssignResource(res)}>
                Assign to {activeStudent ? activeStudent.full_name : "Student"}
              </PlayButton>
            </div>
          ))}
        </div>
      </Panel>

      {/* Goals & Teacher/Parent Collaboration Notes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-xl font-extrabold">🌱 Shared Learning Goals</h2>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void handleAddGoal();
            }}
          >
            <input
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder={`Add a ${focusLabel.toLowerCase()} goal…`}
              className={cn(inputClass, "min-h-11 flex-1")}
            />
            <PlayButton type="submit" tone="mint" disabled={!activeStudent}>
              Save Goal
            </PlayButton>
          </form>

          <h3 className="mt-6 font-display text-lg font-extrabold">🤝 Collaboration &amp; Accommodation Notes</h3>
          <textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Record educational observations, learning accommodations, or tips for teachers & parents…"
            className={cn(inputClass, "mt-2 w-full rounded-2xl py-3")}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={visibleToParent}
                onChange={(e) => setVisibleToParent(e.target.checked)}
              />
              Share update with connected parent
            </label>
            <PlayButton tone="grape" onClick={() => void handleAddNote()} disabled={!activeStudent}>
              Post Note
            </PlayButton>
          </div>
          <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
            {notes.map((n) => (
              <div key={n.id} className="rounded-xl bg-card p-3 text-xs">
                <p className="font-extrabold text-primary">
                  {n.author_name} ({n.author_role.replace("_", " ")})
                </p>
                <p className="mt-1 font-semibold text-foreground">{n.note}</p>
              </div>
            ))}
          </div>
        </Panel>

        {/* Lumi Specialist Activity Designer */}
        <Panel>
          <h2 className="font-display text-xl font-extrabold">🌈 Lumi Activity Assistant</h2>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">
            Prepare inclusive learning activities and accommodations (non-diagnostic educational support).
          </p>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void handleGenerateActivity();
            }}
          >
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder={aiPlaceholder}
              className={cn(inputClass, "min-h-11 flex-1")}
            />
            <PlayButton type="submit" tone="sky" disabled={aiBusy}>
              {aiBusy ? "Designing…" : "Generate"}
            </PlayButton>
          </form>
          {aiPlan ? (
            <pre className="mt-4 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-card p-4 text-xs font-semibold leading-relaxed">
              {aiPlan}
            </pre>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}
