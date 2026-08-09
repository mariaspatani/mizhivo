import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/teacher/classes")({
  component: TeacherClasses,
});

type ClassRow = { id: string; name: string; subject: string; created_at: string };

function TeacherClasses() {
  const { user } = useAuth();
  const teacherId = user?.id;
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");

  const { data: classes = [], refetch } = useQuery({
    queryKey: ["teacher-classes", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select("*")
        .eq("teacher_id", teacherId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as ClassRow[];
    },
  });

  async function create() {
    if (!name.trim() || !teacherId) {
      toast.error("Please name the class.");
      return;
    }
    const { error } = await supabase
      .from("classes")
      .insert({ teacher_id: teacherId, name: name.trim(), subject: subject.trim() });
    if (error) {
      toast.error("Couldn't create that class.");
      return;
    }
    setName("");
    setSubject("");
    toast.success("Class created!");
    await refetch();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("classes").delete().eq("id", id);
    if (error) toast.error("Couldn't delete that class.");
    else await refetch();
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🏫" title="Classes" subtitle="Group your learners however works best." />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">New class</h2>
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <div className="grid gap-1">
            <label htmlFor="class-name" className="font-bold">
              Name
            </label>
            <input
              id="class-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor="class-subject" className="font-bold">
              Subject
            </label>
            <input
              id="class-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
            />
          </div>
          <PlayButton tone="sky" type="submit">
            Create class
          </PlayButton>
        </form>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">My classes</h2>
        {classes.length ? (
          <ul className="mt-4 grid gap-3">
            {classes.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-card px-4 py-3">
                <span className="font-bold">
                  {c.name} {c.subject ? `· ${c.subject}` : ""}
                </span>
                <PlayButton tone="glass" className="ml-auto" onClick={() => void remove(c.id)}>
                  Delete
                </PlayButton>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">No classes yet.</p>
        )}
      </Panel>
    </div>
  );
}