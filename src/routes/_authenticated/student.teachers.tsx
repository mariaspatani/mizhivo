import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Send, UserCheck, Volume2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { inputClass } from "@/components/app/AuthShell";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { usePrefs } from "@/lib/prefs";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/teachers")({
  component: StudentTeachersPage,
});

type TeacherCard = {
  user_id: string;
  display_name: string;
  institution: string;
  specialization: string;
  subjects: string[];
  supported_needs: string[];
  age_groups: string[];
  qualifications: string;
  experience_years: number;
  availability: string;
  bio: string;
};

type RequestRow = {
  id: string;
  teacher_id: string;
  message: string;
  status: string;
  created_at: string;
};

type CustomQuestion = { q: string; options: string[]; answer: number };

type CustomActivityRow = {
  id: string;
  teacher_id: string;
  activity_type: string;
  title: string;
  instructions: string;
  difficulty: number;
  due_date: string | null;
  questions: CustomQuestion[];
  status: string;
  student_answers: number[];
  score: number | null;
  teacher_feedback: string;
};

function StudentTeachersPage() {
  const { student } = useAuth();
  const { prefs } = usePrefs();
  const isMl = prefs.uiLanguage === "ml";
  const qc = useQueryClient();
  const studentId = student?.user_id ?? "";
  const isDemo = studentId.startsWith("demo-");

  const [filterNeed, setFilterNeed] = useState("all");
  const [requestMsg, setRequestMsg] = useState<Record<string, string>>({});
  const [activeActivity, setActiveActivity] = useState<CustomActivityRow | null>(null);
  const [pickedAnswers, setPickedAnswers] = useState<Record<number, number>>({});

  const { data: teachers = [] } = useQuery({
    queryKey: ["public-teachers"],
    enabled: !isDemo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teacher_profiles")
        .select("*")
        .eq("is_public", true);
      if (error) return [];
      return (data ?? []) as TeacherCard[];
    },
  });

  const { data: requests = [] } = useQuery({
    queryKey: ["student-teacher-requests", studentId],
    enabled: Boolean(studentId) && !isDemo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teacher_student_requests")
        .select("id, teacher_id, message, status, created_at")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });
      if (error) return [];
      return (data ?? []) as RequestRow[];
    },
  });

  const { data: activities = [] } = useQuery({
    queryKey: ["student-custom-activities", studentId],
    enabled: Boolean(studentId) && !isDemo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_activities")
        .select("*")
        .eq("student_id", studentId)
        .neq("status", "cancelled")
        .order("created_at", { ascending: false });
      if (error) return [];
      return (data ?? []) as unknown as CustomActivityRow[];
    },
  });

  async function sendRequest(teacherId: string) {
    if (isDemo) {
      toast.info("Create a free student account to connect with real teachers!");
      return;
    }
    const existing = requests.find((r) => r.teacher_id === teacherId);
    if (existing && (existing.status === "pending" || existing.status === "accepted")) {
      toast.info(`Request is already ${existing.status}.`);
      return;
    }

    const msg = (requestMsg[teacherId] ?? "").trim();
    const { error } = existing
      ? await supabase
          .from("teacher_student_requests")
          .update({
            status: "pending",
            message: msg,
            support_focus: student?.support_needs ?? [],
            responded_at: null,
          })
          .eq("id", existing.id)
      : await supabase.from("teacher_student_requests").insert({
          student_id: studentId,
          teacher_id: teacherId,
          message: msg,
          support_focus: student?.support_needs ?? [],
          status: "pending",
        });

    if (error) {
      toast.error("Could not send request. Please try again.");
      return;
    }
    toast.success("Connection request sent to teacher! 🌟");
    await qc.invalidateQueries({ queryKey: ["student-teacher-requests", studentId] });
  }

  async function cancelRequest(requestId: string) {
    const { error } = await supabase
      .from("teacher_student_requests")
      .update({ status: "cancelled" })
      .eq("id", requestId);
    if (error) {
      toast.error("Could not cancel request.");
      return;
    }
    toast.info("Request cancelled.");
    await qc.invalidateQueries({ queryKey: ["student-teacher-requests", studentId] });
  }

  async function submitActivity(act: CustomActivityRow) {
    const qs = Array.isArray(act.questions) ? act.questions : [];
    const answerList = qs.map((_, i) => pickedAnswers[i] ?? -1);
    const correctCount = qs.filter((q, i) => pickedAnswers[i] === q.answer).length;
    const scorePct = qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 100;

    const { error } = await supabase
      .from("custom_activities")
      .update({
        status: "submitted",
        student_answers: answerList,
        score: scorePct,
        submitted_at: new Date().toISOString(),
      })
      .eq("id", act.id);

    if (error) {
      toast.error("Could not submit your answers right now.");
      return;
    }
    toast.success(`Great work! Submitted with ${scorePct}%! 🎉`);
    setActiveActivity(null);
    setPickedAnswers({});
    await qc.invalidateQueries({ queryKey: ["student-custom-activities", studentId] });
  }

  const visibleTeachers =
    filterNeed === "all"
      ? teachers
      : teachers.filter((t) => (t.supported_needs ?? []).includes(filterNeed));

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="👩‍🏫"
        title={isMl ? "എന്റെ അധ്യാപകരും പ്രവർത്തനങ്ങളും" : "Find a Teacher & My Activities"}
        subtitle={
          isMl
            ? "നിങ്ങളുടെ പഠന ശൈലിക്ക് അനുയോജ്യമായ അധ്യാപകരെ തിരഞ്ഞെടുക്കൂ"
            : "Connect with supportive teachers and complete individualized activities assigned for you"
        }
      />

      {/* Teacher-Assigned Individual Activities */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold">
            📋 {isMl ? "അധ്യാപകർ നൽകിയ പ്രവർത്തനങ്ങൾ" : "Teacher-Assigned Activities"}
          </h2>
          <Badge className="bg-sky/20 text-foreground border-0 font-extrabold">
            {activities.length} total
          </Badge>
        </div>

        {activities.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-card p-4 text-sm font-semibold text-muted-foreground">
            {isMl
              ? "ഇതുവരെ അധ്യാപകർ നൽകിയ പ്രവർത്തനങ്ങൾ ഒന്നുമില്ല."
              : "No custom teacher activities yet. Once a teacher accepts your request, their personalized activities will appear here!"}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {activities.map((act) => (
              <div key={act.id} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="bg-grape/15 text-grape border-0 font-extrabold">
                    {act.activity_type.replace("_", " ")}
                  </Badge>
                  <Badge
                    className={cn(
                      "border-0 font-extrabold",
                      act.status === "submitted" || act.status === "reviewed"
                        ? "bg-mint text-mint-foreground"
                        : "bg-sun/30 text-foreground",
                    )}
                  >
                    {act.status}
                  </Badge>
                </div>
                <h3 className="mt-2 font-display text-lg font-extrabold">{act.title}</h3>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">{act.instructions}</p>
                {act.score !== null ? (
                  <p className="mt-2 text-xs font-extrabold text-primary">Score: {act.score}%</p>
                ) : null}
                {act.teacher_feedback ? (
                  <p className="mt-2 rounded-xl bg-mint/20 px-3 py-2 text-xs font-bold">
                    💬 Teacher feedback: {act.teacher_feedback}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <PlayButton
                    tone="glass"
                    onClick={() => speak(`${act.title}. ${act.instructions}`, isMl ? "ml" : "en")}
                  >
                    <Volume2 className="size-4" aria-hidden="true" /> Hear
                  </PlayButton>
                  {act.status === "assigned" ? (
                    <PlayButton
                      tone="sky"
                      onClick={() => {
                        setActiveActivity(act);
                        setPickedAnswers({});
                      }}
                    >
                      Start Activity
                    </PlayButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* Active Activity Runner */}
      {activeActivity ? (
        <Panel className="border-2 border-sky/50">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold">✨ {activeActivity.title}</h2>
            <PlayButton tone="glass" onClick={() => setActiveActivity(null)}>
              Close
            </PlayButton>
          </div>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {activeActivity.instructions}
          </p>

          <div className="mt-4 space-y-4">
            {(activeActivity.questions ?? []).map((q, qIdx) => (
              <div key={qIdx} className="rounded-2xl bg-card p-4">
                <p className="font-display font-extrabold">
                  {qIdx + 1}. {q.q}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setPickedAnswers((p) => ({ ...p, [qIdx]: oIdx }))}
                      className={cn(
                        "min-h-11 rounded-2xl px-4 text-sm font-extrabold transition",
                        pickedAnswers[qIdx] === oIdx
                          ? "bg-sky text-primary-foreground"
                          : "bg-accent hover:bg-sky/20",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <PlayButton tone="mint" size="lg" className="mt-4" onClick={() => void submitActivity(activeActivity)}>
            <CheckCircle2 className="size-4" aria-hidden="true" /> Submit Answers
          </PlayButton>
        </Panel>
      ) : null}

      {/* Browse & Request Teachers */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold">
              🌟 {isMl ? "അധ്യാപകനെ കണ്ടെത്തുക" : "Find & Request a Teacher"}
            </h2>
            <p className="text-xs font-semibold text-muted-foreground">
              Choose a teacher whose specialization matches your learning preferences.
            </p>
          </div>
          <select
            value={filterNeed}
            onChange={(e) => setFilterNeed(e.target.value)}
            className="min-h-10 rounded-full bg-card px-4 text-xs font-extrabold"
          >
            <option value="all">All Specializations</option>
            <option value="autism">Autism Support</option>
            <option value="adhd">ADHD Support</option>
            <option value="dyslexia">Dyslexia Support</option>
            <option value="hearing">Deaf Education &amp; ISL</option>
            <option value="vision">Visual Learning Support</option>
            <option value="speech">Speech &amp; Communication</option>
            <option value="general">General Academic Support</option>
          </select>
        </div>

        {visibleTeachers.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-card p-4 text-sm font-semibold text-muted-foreground">
            No public teacher profiles match that filter yet. Teachers can publish their profile from the Teacher Dashboard!
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {visibleTeachers.map((t) => {
              const req = requests.find((r) => r.teacher_id === t.user_id);
              return (
                <div key={t.user_id} className="flex flex-col justify-between gap-3 rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-extrabold">
                        👩‍🏫 {t.display_name || "AbleVerse Educator"}
                      </h3>
                      {req ? (
                        <Badge className="bg-sky/20 text-foreground border-0 font-extrabold">
                          {req.status === "accepted" ? (
                            <UserCheck className="mr-1 size-3" aria-hidden="true" />
                          ) : req.status === "pending" ? (
                            <Clock className="mr-1 size-3" aria-hidden="true" />
                          ) : (
                            <XCircle className="mr-1 size-3" aria-hidden="true" />
                          )}
                          {req.status}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs font-bold text-grape">
                      {t.specialization.replace("_", " ")} {t.institution ? `• ${t.institution}` : ""}
                    </p>
                    {t.bio ? <p className="mt-2 text-xs font-semibold text-foreground">{t.bio}</p> : null}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(t.supported_needs ?? []).map((n) => (
                        <Badge key={n} className="bg-sky/15 text-foreground border-0 text-[10px] font-bold">
                          {n}
                        </Badge>
                      ))}
                    </div>
                    {t.qualifications || t.availability ? (
                      <p className="mt-2 text-[11px] font-semibold text-muted-foreground">
                        {t.qualifications} {t.availability ? `• ${t.availability}` : ""}
                      </p>
                    ) : null}
                  </div>

                  {req?.status === "pending" ? (
                    <PlayButton tone="coral" onClick={() => void cancelRequest(req.id)}>
                      Cancel Request
                    </PlayButton>
                  ) : req?.status === "accepted" ? (
                    <p className="rounded-xl bg-mint/25 px-3 py-2 text-xs font-extrabold text-mint-foreground">
                      ✅ Connected! You can receive personalized activities from this teacher.
                    </p>
                  ) : (
                    <div className="grid gap-2">
                      <input
                        value={requestMsg[t.user_id] ?? ""}
                        onChange={(e) =>
                          setRequestMsg((m) => ({ ...m, [t.user_id]: e.target.value }))
                        }
                        placeholder="Optional message about your learning goals…"
                        className={cn(inputClass, "min-h-10 text-xs")}
                      />
                      <PlayButton tone="sky" onClick={() => void sendRequest(t.user_id)}>
                        <Send className="size-4" aria-hidden="true" /> Request Teacher
                      </PlayButton>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
