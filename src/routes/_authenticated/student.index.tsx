import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { Panel, PageHeader } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  weakestSkills,
} from "@/lib/data";

export const Route = createFileRoute("/_authenticated/student/")({
  component: StudentHome,
});

function StudentHome() {
  const { profile, student, refresh } = useAuth();
  const studentId = student?.user_id;

  const { data: results } = useQuery({
    queryKey: ["student-overview", studentId],
    enabled: Boolean(studentId),
    queryFn: async () => {
      const [practice, assessments] = await Promise.all([
        fetchPracticeResults(studentId!),
        fetchAssessmentResults(studentId!),
      ]);
      return { practice, assessments };
    },
  });

  const { data: requests = [], refetch: refetchRequests } = useQuery({
    queryKey: ["connection-requests", studentId],
    enabled: Boolean(studentId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("family_connections")
        .select("id, parent_id, status, profiles:parent_id(full_name)")
        .eq("student_id", studentId!);
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        parent_id: string;
        status: string;
        profiles: { full_name: string } | null;
      }[];
    },
  });

  const pending = requests.filter((r) => r.status === "pending");
  const connected = requests.filter((r) => r.status === "accepted");
  const skills = computeSkillScores(results?.practice ?? [], results?.assessments ?? []);
  const focus = weakestSkills(skills, 2);

  async function respond(id: string, status: "accepted" | "declined") {
    const { error } = await supabase
      .from("family_connections")
      .update({ status, responded_at: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      toast.error("That didn't work. Please try again.");
      return;
    }
    toast.success(status === "accepted" ? "Connected! 🎉" : "Request declined");
    await refetchRequests();
    await refresh();
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🌈"
        title={`Hi ${profile?.full_name ?? "friend"}!`}
        subtitle="Nova is ready whenever you are. What shall we do today?"
      />

      {pending.length > 0 ? (
        <Panel className="bg-sun/25">
          <h2 className="font-display text-xl font-extrabold">A grown-up wants to connect 👋</h2>
          {pending.map((r) => (
            <div key={r.id} className="mt-4 flex flex-wrap items-center gap-3">
              <p className="font-bold">
                {r.profiles?.full_name ?? "A parent"} wants to connect with you as your parent.
              </p>
              <PlayButton tone="mint" onClick={() => void respond(r.id, "accepted")}>
                Accept
              </PlayButton>
              <PlayButton tone="glass" onClick={() => void respond(r.id, "declined")}>
                Decline
              </PlayButton>
            </div>
          ))}
        </Panel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-xl font-extrabold">Your Family Connection Code</h2>
          <p className="mt-1 text-muted-foreground">Share this code with your parent.</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="rounded-2xl bg-card px-6 py-4 font-display text-3xl font-extrabold tracking-[0.3em] text-primary">
              {student?.connection_code ?? "……"}
            </span>
            <PlayButton
              tone="grape"
              onClick={() => {
                void navigator.clipboard.writeText(student?.connection_code ?? "");
                toast.success("Code copied!");
              }}
            >
              <Copy className="size-4" aria-hidden="true" />
              Copy Code
            </PlayButton>
          </div>
          <p className="mt-4 font-bold text-foreground">
            My Parent:{" "}
            {connected.length ? (
              <span className="text-mint-foreground">
                Connected ✓ ({connected.map((c) => c.profiles?.full_name ?? "Parent").join(", ")})
              </span>
            ) : (
              <span className="text-muted-foreground">Not connected yet</span>
            )}
          </p>
        </Panel>

        <Panel>
          <h2 className="font-display text-xl font-extrabold">Today&apos;s plan ✨</h2>
          <ul className="mt-4 grid gap-2">
            <li className="rounded-2xl bg-card px-4 py-3 font-bold">
              ⭐ {student?.stars ?? 0} stars · 🔥 {student?.streak_days ?? 0} day streak
            </li>
            {focus.length ? (
              focus.map((f) => (
                <li key={f.skill} className="rounded-2xl bg-sky/15 px-4 py-3 font-bold">
                  Let&apos;s practise {f.skill} for 5 minutes ({f.value}%)
                </li>
              ))
            ) : (
              <li className="rounded-2xl bg-mint/25 px-4 py-3 font-bold">
                Start with an assessment so Nova can plan for you.
              </li>
            )}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/student/ai-teacher" className={playButtonVariants({ tone: "sky" })}>
              Talk to Nova 🤖
            </Link>
            <Link to="/student/practice" className={playButtonVariants({ tone: "mint" })}>
              Practice 🎯
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}