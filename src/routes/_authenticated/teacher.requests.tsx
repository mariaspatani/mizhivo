import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { inputClass } from "@/components/app/AuthShell";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/teacher/requests")({
  component: TeacherRequestsAndBuilderPage,
});

const NEED_OPTIONS = [
  { id: "autism", label: "Autism Support" },
  { id: "adhd", label: "ADHD Learning Support" },
  { id: "dyslexia", label: "Dyslexia Support" },
  { id: "hearing", label: "Deaf Education & ISL" },
  { id: "vision", label: "Visual Learning Support" },
  { id: "speech", label: "Speech & Communication" },
  { id: "down", label: "Down Syndrome Support" },
  { id: "physical", label: "Cerebral Palsy / Motor Access" },
  { id: "general", label: "General Academic Support" },
];

const ACTIVITY_TYPES = [
  { id: "reading", label: "Reading Exercise" },
  { id: "letter_recognition", label: "Letter Recognition" },
  { id: "number_recognition", label: "Number Recognition" },
  { id: "vocabulary", label: "Vocabulary Practice" },
  { id: "picture_matching", label: "Picture Matching" },
  { id: "memory", label: "Memory Game" },
  { id: "maths", label: "Basic Mathematics" },
  { id: "sign_language", label: "Sign Language Exercise" },
  { id: "quiz", label: "Quiz" },
  { id: "story", label: "Story-Based Activity" },
  { id: "communication", label: "Communication Exercise" },
];

type QuestionDraft = { q: string; options: [string, string, string]; answer: number };

function TeacherRequestsAndBuilderPage() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const teacherId = user?.id ?? "";

  // Teacher Profile State
  const [displayName, setDisplayName] = useState(profile?.full_name ?? "");
  const [subjectsText, setSubjectsText] = useState("Reading, Mathematics");
  const [supportedNeeds, setSupportedNeeds] = useState<string[]>(["general"]);
  const [ageGroupsText, setAgeGroupsText] = useState("6-12 years");
  const [qualifications, setQualifications] = useState("");
  const [experienceYears, setExperienceYears] = useState("3");
  const [availability, setAvailability] = useState("Mon–Fri, 4 PM – 6 PM");
  const [bio, setBio] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Activity Builder State
  const [targetStudentId, setTargetStudentId] = useState("");
  const [actType, setActType] = useState("reading");
  const [actTitle, setActTitle] = useState("");
  const [actInstructions, setActInstructions] = useState("");
  const [actDifficulty, setActDifficulty] = useState("1");
  const [actDueDate, setActDueDate] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([
    { q: "Which word starts with A?", options: ["Apple 🍎", "Ball ⚽", "Cat 🐱"], answer: 0 },
  ]);
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const { data: tp } = useQuery({
    queryKey: ["teacher-profile-own", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const { data } = await supabase
        .from("teacher_profiles")
        .select("*")
        .eq("user_id", teacherId)
        .maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (!tp) return;
    if (tp.display_name) setDisplayName(tp.display_name);
    if (tp.subjects?.length) setSubjectsText(tp.subjects.join(", "));
    if (tp.supported_needs?.length) setSupportedNeeds(tp.supported_needs);
    if (tp.age_groups?.length) setAgeGroupsText(tp.age_groups.join(", "));
    if (tp.qualifications) setQualifications(tp.qualifications);
    if (tp.experience_years) setExperienceYears(String(tp.experience_years));
    if (tp.availability) setAvailability(tp.availability);
    if (tp.bio) setBio(tp.bio);
    setIsPublic(tp.is_public ?? true);
  }, [tp]);

  const { data: requests = [] } = useQuery({
    queryKey: ["teacher-incoming-requests", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const { data: reqs } = await supabase
        .from("teacher_student_requests")
        .select("*")
        .eq("teacher_id", teacherId)
        .order("created_at", { ascending: false });
      const list = reqs ?? [];
      if (!list.length) return [];
      const studentIds = list.map((r) => r.student_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", studentIds);
      const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));
      return list.map((r) => ({
        ...r,
        studentName: nameMap.get(r.student_id) ?? "Student",
      }));
    },
  });

  const acceptedStudents = requests.filter((r) => r.status === "accepted");

  const { data: customActivities = [] } = useQuery({
    queryKey: ["teacher-custom-activities", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const { data } = await supabase
        .from("custom_activities")
        .select("*")
        .eq("teacher_id", teacherId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  async function saveTeacherProfile() {
    if (!teacherId) return;
    setSavingProfile(true);
    const payload = {
      display_name: displayName.trim() || profile?.full_name || "AbleVerse Educator",
      subjects: subjectsText.split(",").map((s) => s.trim()).filter(Boolean),
      supported_needs: supportedNeeds,
      age_groups: ageGroupsText.split(",").map((s) => s.trim()).filter(Boolean),
      qualifications: qualifications.trim(),
      experience_years: Number(experienceYears) || 0,
      availability: availability.trim(),
      bio: bio.trim(),
      is_public: isPublic,
    };
    const { error } = await supabase
      .from("teacher_profiles")
      .update(payload)
      .eq("user_id", teacherId);
    setSavingProfile(false);
    if (error) {
      toast.error("Could not update teacher profile.");
      return;
    }
    toast.success("Teacher profile & specializations saved! 🌟");
    await qc.invalidateQueries({ queryKey: ["teacher-profile-own", teacherId] });
  }

  async function respondToRequest(reqId: string, status: "accepted" | "declined") {
    const { error } = await supabase
      .from("teacher_student_requests")
      .update({ status, responded_at: new Date().toISOString() })
      .eq("id", reqId);
    if (error) {
      toast.error("Could not update request.");
      return;
    }
    toast.success(status === "accepted" ? "Student request accepted! 🎉" : "Request declined.");
    await qc.invalidateQueries({ queryKey: ["teacher-incoming-requests", teacherId] });
  }

  async function createCustomActivity() {
    const sid = targetStudentId || acceptedStudents[0]?.student_id;
    if (!sid || !actTitle.trim()) {
      toast.error("Select a connected student and enter an activity title.");
      return;
    }
    const { error } = await supabase.from("custom_activities").insert({
      teacher_id: teacherId,
      student_id: sid,
      activity_type: actType,
      title: actTitle.trim(),
      instructions: actInstructions.trim() || "Complete each question calmly and do your best!",
      difficulty: Number(actDifficulty) || 1,
      due_date: actDueDate || null,
      questions,
      status: "assigned",
    });
    if (error) {
      toast.error(`Could not assign activity: ${error.message}`);
      return;
    }
    setActTitle("");
    setActInstructions("");
    toast.success("Personalized activity assigned to student! 📋");
    await qc.invalidateQueries({ queryKey: ["teacher-custom-activities", teacherId] });
  }

  async function sendFeedback(activityId: string) {
    const fb = (feedbackDrafts[activityId] ?? "").trim();
    if (!fb) return;
    const { error } = await supabase
      .from("custom_activities")
      .update({ teacher_feedback: fb, status: "reviewed" })
      .eq("id", activityId);
    if (error) {
      toast.error("Could not save feedback.");
      return;
    }
    toast.success("Feedback sent to student!");
    await qc.invalidateQueries({ queryKey: ["teacher-custom-activities", teacherId] });
  }

  async function cancelActivity(activityId: string) {
    const { error } = await supabase.from("custom_activities").delete().eq("id", activityId);
    if (!error) {
      toast.info("Activity removed.");
      await qc.invalidateQueries({ queryKey: ["teacher-custom-activities", teacherId] });
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🤝"
        title="Student Requests & Activity Creator"
        subtitle="Set your teaching specializations, accept student requests, and build individualized activities"
      />

      {/* 1. Teacher Profile & Specializations */}
      <Panel>
        <h2 className="font-display text-xl font-extrabold">👩‍🏫 My Teacher Profile &amp; Specializations</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-xs font-bold">
            Display Name
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} />
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Subjects Taught (comma-separated)
            <input value={subjectsText} onChange={(e) => setSubjectsText(e.target.value)} className={inputClass} />
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Qualifications
            <input value={qualifications} onChange={(e) => setQualifications(e.target.value)} placeholder="B.Ed, Special Ed Diploma" className={inputClass} />
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Experience (years) &amp; Age Groups
            <div className="flex gap-2">
              <input type="number" min={0} value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className={cn(inputClass, "w-24")} />
              <input value={ageGroupsText} onChange={(e) => setAgeGroupsText(e.target.value)} placeholder="6-12 years" className={cn(inputClass, "flex-1")} />
            </div>
          </label>
          <label className="grid gap-1 text-xs font-bold sm:col-span-2">
            Availability &amp; Short Introduction
            <input value={availability} onChange={(e) => setAvailability(e.target.value)} className={cn(inputClass, "mb-2")} />
            <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Share how you support learners at their own pace…" className={cn(inputClass, "rounded-2xl py-2")} />
          </label>
        </div>

        <p className="mt-4 text-xs font-extrabold text-muted-foreground">Supported Learning Areas:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {NEED_OPTIONS.map((n) => {
            const on = supportedNeeds.includes(n.id);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() =>
                  setSupportedNeeds((prev) => (on ? prev.filter((x) => x !== n.id) : [...prev, n.id]))
                }
                className={cn(
                  "min-h-9 rounded-full px-3 text-xs font-extrabold transition",
                  on ? "bg-grape text-primary-foreground" : "bg-card hover:bg-accent",
                )}
              >
                {n.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Visible to students looking for a teacher
          </label>
          <PlayButton tone="mint" onClick={() => void saveTeacherProfile()} disabled={savingProfile}>
            {savingProfile ? "Saving…" : "Save Teacher Profile"}
          </PlayButton>
        </div>
      </Panel>

      {/* 2. Incoming Student Requests */}
      <Panel>
        <h2 className="font-display text-xl font-extrabold">📩 Incoming Student Connection Requests</h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            No connection requests yet. Once students request you, they will appear here.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {requests.map((r) => (
              <div key={r.id} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-extrabold">🧒 {r.studentName}</p>
                  <Badge className="bg-sky/20 text-foreground border-0 font-extrabold">{r.status}</Badge>
                </div>
                {r.message ? <p className="mt-1 text-xs font-semibold text-muted-foreground">{r.message}</p> : null}
                {r.support_focus?.length ? (
                  <p className="mt-1 text-xs font-bold text-grape">Focus: {r.support_focus.join(", ")}</p>
                ) : null}
                {r.status === "pending" ? (
                  <div className="mt-3 flex gap-2">
                    <PlayButton tone="mint" onClick={() => void respondToRequest(r.id, "accepted")}>
                      <Check className="size-4" aria-hidden="true" /> Accept
                    </PlayButton>
                    <PlayButton tone="coral" onClick={() => void respondToRequest(r.id, "declined")}>
                      <X className="size-4" aria-hidden="true" /> Decline
                    </PlayButton>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* 3. Create Individual Activity for Connected Student */}
      <Panel>
        <h2 className="font-display text-xl font-extrabold">✨ Create Individualized Activity</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-xs font-bold">
            Connected Student
            <select
              value={targetStudentId || acceptedStudents[0]?.student_id || ""}
              onChange={(e) => setTargetStudentId(e.target.value)}
              className={inputClass}
            >
              {acceptedStudents.length === 0 ? (
                <option value="">Accept a student request first</option>
              ) : (
                acceptedStudents.map((s) => (
                  <option key={s.student_id} value={s.student_id}>
                    {s.studentName}
                  </option>
                ))
              )}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Activity Type
            <select value={actType} onChange={(e) => setActType(e.target.value)} className={inputClass}>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-bold">
            Activity Title
            <input value={actTitle} onChange={(e) => setActTitle(e.target.value)} placeholder="e.g., Phonics Sound Practice" className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-xs font-bold">
              Difficulty (1–3)
              <select value={actDifficulty} onChange={(e) => setActDifficulty(e.target.value)} className={inputClass}>
                <option value="1">1 - Gentle</option>
                <option value="2">2 - Standard</option>
                <option value="3">3 - Challenge</option>
              </select>
            </label>
            <label className="grid gap-1 text-xs font-bold">
              Due Date (Optional)
              <input type="date" value={actDueDate} onChange={(e) => setActDueDate(e.target.value)} className={inputClass} />
            </label>
          </div>
          <label className="grid gap-1 text-xs font-bold sm:col-span-2">
            Instructions for Student
            <textarea rows={2} value={actInstructions} onChange={(e) => setActInstructions(e.target.value)} placeholder="Simple, encouraging instructions…" className={cn(inputClass, "rounded-2xl py-2")} />
          </label>
        </div>

        {/* Question Builder */}
        <div className="mt-4 space-y-3">
          {questions.map((q, qi) => (
            <div key={qi} className="rounded-2xl bg-card p-3 space-y-2">
              <input
                value={q.q}
                onChange={(e) =>
                  setQuestions((prev) => prev.map((item, idx) => (idx === qi ? { ...item, q: e.target.value } : item)))
                }
                placeholder={`Question ${qi + 1}`}
                className={cn(inputClass, "min-h-10 text-sm")}
              />
              <div className="grid gap-2 sm:grid-cols-3">
                {q.options.map((opt, oi) => (
                  <input
                    key={oi}
                    value={opt}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((item, idx) => {
                          if (idx !== qi) return item;
                          const nextOpts = [...item.options] as [string, string, string];
                          nextOpts[oi] = e.target.value;
                          return { ...item, options: nextOpts };
                        }),
                      )
                    }
                    placeholder={`Option ${oi + 1}`}
                    className={cn(inputClass, "min-h-10 text-xs")}
                  />
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                Correct Option:
                <select
                  value={q.answer}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, idx) => (idx === qi ? { ...item, answer: Number(e.target.value) } : item)),
                    )
                  }
                  className="rounded-xl bg-accent px-2 py-1"
                >
                  <option value={0}>Option 1</option>
                  <option value={1}>Option 2</option>
                  <option value={2}>Option 3</option>
                </select>
              </label>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <PlayButton
              tone="glass"
              onClick={() =>
                setQuestions((q) => [...q, { q: "", options: ["Option A", "Option B", "Option C"], answer: 0 }])
              }
            >
              <Plus className="size-4" aria-hidden="true" /> Add Question
            </PlayButton>
            <PlayButton tone="sky" onClick={() => void createCustomActivity()}>
              Assign Activity to Student
            </PlayButton>
          </div>
        </div>

        {/* Assigned Custom Activities & Feedback */}
        {customActivities.length > 0 ? (
          <div className="mt-6 space-y-3">
            <h3 className="font-display text-lg font-extrabold">📊 Assigned Activities &amp; Submissions</h3>
            {customActivities.map((act) => (
              <div key={act.id} className="rounded-2xl bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display font-extrabold">{act.title}</p>
                    <p className="text-xs font-semibold text-muted-foreground">
                      Status: {act.status} {act.score !== null ? `• Score: ${act.score}%` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void cancelActivity(act.id)}
                    aria-label="Delete activity"
                    className="rounded-full p-2 text-coral hover:bg-coral/15"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {act.status === "submitted" ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      value={feedbackDrafts[act.id] ?? ""}
                      onChange={(e) => setFeedbackDrafts((d) => ({ ...d, [act.id]: e.target.value }))}
                      placeholder="Write encouraging feedback for the student…"
                      className={cn(inputClass, "min-h-10 flex-1 text-xs")}
                    />
                    <PlayButton tone="mint" onClick={() => void sendFeedback(act.id)}>
                      Send Feedback
                    </PlayButton>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
