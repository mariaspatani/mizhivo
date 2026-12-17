import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { generateTeacherResource } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import { fetchTeacherRoster } from "@/lib/teacher";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/teacher/dashboard")({
  component: TeacherDashboard,
});

const teacherCards: {
  to: string;
  emoji: string;
  title: string;
  subtitle: string;
  tone: string;
  soon?: boolean;
}[] = [
  {
    to: "/teacher/students",
    emoji: "🧒",
    title: "Students",
    subtitle: "Your class roster with individual paces",
    tone: "bg-sky/15",
  },
  {
    to: "/teacher/assignments",
    emoji: "📋",
    title: "Assignments",
    subtitle: "Create and share inclusive activities",
    tone: "bg-mint/20",
  },
  {
    to: "/teacher/assessments",
    emoji: "📝",
    title: "Assessments",
    subtitle: "Gentle evaluations with reports",
    tone: "bg-sun/20",
  },
  {
    to: "/teacher/progress",
    emoji: "📊",
    title: "Progress Reports",
    subtitle: "Class and individual insights",
    tone: "bg-grape/15",
  },
  {
    to: "/teacher/messages",
    emoji: "💬",
    title: "Messages",
    subtitle: "Connect with parents and therapists",
    tone: "bg-coral/15",
  },
  {
    to: "/teacher/classes",
    emoji: "👩‍🏫",
    title: "Human Teacher Support",
    subtitle: "Live help from inclusive educators",
    tone: "bg-grape/10",
    soon: true,
  },
];

type ModalType = "lesson" | "worksheet" | "schedule" | null;

const MODAL_CONFIG: Record<
  Exclude<ModalType, null>,
  { title: string; emoji: string; fields: { id: string; label: string; placeholder: string; type?: string }[]; cta: string }
> = {
  lesson: {
    title: "Create Lesson Plan",
    emoji: "📚",
    fields: [
      { id: "subject", label: "Subject", placeholder: "e.g. Phonics, Maths, Science" },
      { id: "grade", label: "Grade / Age group", placeholder: "e.g. Grade 2, Ages 6-8" },
      { id: "duration", label: "Lesson duration", placeholder: "e.g. 30 minutes" },
      { id: "needs", label: "Special support needs in class", placeholder: "e.g. Autism, ADHD, Dyslexia" },
      { id: "notes", label: "Any extra notes for Lumi", placeholder: "e.g. Focus on visual aids, low-sensory" },
    ],
    cta: "Generate Lesson Plan ✨",
  },
  worksheet: {
    title: "Generate Worksheet",
    emoji: "📝",
    fields: [
      { id: "topic", label: "Topic", placeholder: "e.g. Addition, Letter A, Animals" },
      { id: "difficulty", label: "Difficulty level", placeholder: "e.g. Beginner, Intermediate" },
      { id: "style", label: "Worksheet style", placeholder: "e.g. Picture matching, Fill in blanks, Colouring" },
      { id: "accessibility", label: "Accessibility requirements", placeholder: "e.g. Large print, dyslexia font" },
    ],
    cta: "Generate Worksheet ✨",
  },
  schedule: {
    title: "Visual Schedule Builder",
    emoji: "🗓️",
    fields: [
      { id: "student", label: "Student name (optional)", placeholder: "e.g. Aiden" },
      { id: "day", label: "Day / Routine", placeholder: "e.g. Monday, Morning routine" },
      { id: "activities", label: "Activities (comma separated)", placeholder: "e.g. Circle time, Snack, Reading, Art" },
      { id: "symbols", label: "Symbol style preference", placeholder: "e.g. Emojis, Simple pictures, PCS symbols" },
    ],
    cta: "Build Schedule ✨",
  },
};

function LumiModal({ type, onClose }: { type: Exclude<ModalType, null>; onClose: () => void }) {
  const config = MODAL_CONFIG[type];
  const generateAi = useServerFn(generateTeacherResource);
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(id: string, value: string) {
    setValues((v) => ({ ...v, [id]: value }));
  }

  async function generate() {
    setLoading(true);
    try {
      const res = await generateAi({ data: { kind: type, values } });
      if (res.ok && res.content) {
        setResult(res.content);
        setLoading(false);
        return;
      }
    } catch {
      /* fall through to structured template fallback */
    }
    const fallbacks: Record<ModalType & string, string> = {
      lesson: `📚 Subject: ${values["subject"] || "Phonics"}\n👥 Grade: ${values["grade"] || "Grade 2"}\n⏱️ Duration: ${values["duration"] || "30 min"}\n\n🌟 Opening (5 min): Warm-up song and visual greeting.\n📖 Core Activity (15 min): Visual flashcards + hands-on matching.\n🎨 Creative Practice (7 min): Draw or match pictures.\n🌈 Closing (3 min): Celebrate effort and recap key words.\n\n♿ Inclusive Notes: Visual timers, quiet corner option, and large-print cards.`,
      worksheet: `📝 Topic: ${values["topic"] || "Letter A"}\n🎯 Difficulty: ${values["difficulty"] || "Beginner"}\n\nSection 1 — Trace & say:\n[A  A  A  A  A]\n\nSection 2 — Circle the matching words:\n🍎 Apple  🐝 Bee  🐜 Ant  🐘 Elephant\n\nSection 3 — Draw your favourite word in the box!`,
      schedule: `🗓️ ${values["day"] || "Daily Routine"} for ${values["student"] || "the class"}\n\n🌅 1. Good Morning Circle — 5 min\n📚 2. Reading Time — 10 min\n🍎 3. Snack Break — 10 min\n🎨 4. Creative Activity — 15 min\n🧘 5. Calm Corner — 5 min`,
    };
    setResult(fallbacks[type] ?? "✅ Ready!");
    setLoading(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        className="glass relative w-full max-w-lg rounded-[2rem] p-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-card hover:bg-accent"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl" aria-hidden="true">{config.emoji}</span>
          <h2 className="font-display text-xl font-extrabold">{config.title}</h2>
          <img src="/lumi.png" alt="" className="ml-auto size-10 drop-shadow" />
        </div>

        {!result ? (
          <div className="grid gap-4">
            {config.fields.map((f) => (
              <label key={f.id} className="block">
                <span className="text-sm font-extrabold text-foreground">{f.label}</span>
                <input
                  type={f.type ?? "text"}
                  value={values[f.id] ?? ""}
                  onChange={(e) => handleChange(f.id, e.target.value)}
                  placeholder={f.placeholder}
                  className="mt-1.5 w-full rounded-2xl bg-card px-4 py-3 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-sky"
                />
              </label>
            ))}
            <PlayButton
              tone="grape"
              size="lg"
              onClick={() => void generate()}
              disabled={loading}
              className="mt-2 w-full justify-center"
            >
              {loading ? "Lumi is creating… ✨" : config.cta}
            </PlayButton>
          </div>
        ) : (
          <div className="grid gap-4">
            <div className="rounded-2xl bg-card p-4 text-sm font-semibold leading-relaxed text-foreground whitespace-pre-wrap">
              {result}
            </div>
            <div className="flex flex-wrap gap-2">
              <PlayButton tone="mint" onClick={() => setResult(null)}>
                ← Try Again
              </PlayButton>
              <PlayButton tone="sky" onClick={onClose}>
                ✅ Done
              </PlayButton>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function TeacherDashboard() {
  const { profile, user } = useAuth();
  const teacherId = user?.id;
  const name = profile?.full_name ?? "Educator";
  const firstName = name.split(" ")[0] ?? name;
  const [modal, setModal] = useState<ModalType>(null);

  const { data: roster = [] } = useQuery({
    queryKey: ["teacher-roster", teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => fetchTeacherRoster(teacherId!),
  });

  const { data: stats } = useQuery({
    queryKey: ["teacher-dashboard-stats", teacherId],
    enabled: Boolean(teacherId),
    queryFn: async () => {
      const [classesRes, assignRes] = await Promise.all([
        supabase.from("classes").select("id", { count: "exact", head: true }).eq("teacher_id", teacherId!),
        supabase.from("assignments").select("id, status").eq("assigned_by", teacherId!),
      ]);
      const rows = assignRes.data ?? [];
      return {
        classes: classesRes.count ?? 0,
        assignments: rows.length,
        completed: rows.filter((r) => r.status === "completed").length,
      };
    },
  });

  return (
    <>
      <div className="grid gap-6">
        <Panel className="relative overflow-hidden bg-grape/10">
          <div className="absolute -top-20 -right-16 size-60 rounded-full bg-sun/30 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-20 -left-10 size-56 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
          <div className="relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary">
                <span aria-hidden="true">🎓</span> Teacher & Therapist Workspace
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl">
                Hello, {firstName} 👋
              </h1>
              <p className="mt-3 max-w-xl text-lg text-muted-foreground">
                Your inclusive classroom command centre. Tools for every child, every ability.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:grid-cols-2">
              <div className="glass rounded-3xl p-4 text-center">
                <p className="font-display text-3xl font-extrabold text-foreground">🧒 {roster.length}</p>
                <p className="mt-1 text-xs font-bold text-muted-foreground">Students</p>
              </div>
              <div className="glass rounded-3xl p-4 text-center">
                <p className="font-display text-3xl font-extrabold text-foreground">🏫 {stats?.classes ?? 0}</p>
                <p className="mt-1 text-xs font-bold text-muted-foreground">Classes</p>
              </div>
              <div className="glass rounded-3xl p-4 text-center">
                <p className="font-display text-3xl font-extrabold text-foreground">📋 {stats?.assignments ?? 0}</p>
                <p className="mt-1 text-xs font-bold text-muted-foreground">Assignments</p>
              </div>
              <div className="glass rounded-3xl p-4 text-center">
                <p className="font-display text-3xl font-extrabold text-foreground">✅ {stats?.completed ?? 0}</p>
                <p className="mt-1 text-xs font-bold text-muted-foreground">Completed</p>
              </div>
            </div>
          </div>
        </Panel>

        {/* Lumi Classroom Assistant — full panel */}
        <Panel className="relative overflow-hidden bg-sun/15">
          <div className="absolute -top-16 -right-10 size-48 rounded-full bg-grape/20 blur-3xl" aria-hidden="true" />
          <div className="relative grid gap-5 lg:grid-cols-[1fr_auto] items-center">
            <div>
              <div className="flex items-center gap-3">
                <img src="/lumi.png" alt="Lumi" className="size-12 drop-shadow" />
                <div>
                  <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-extrabold text-primary">
                    🌈 Lumi Classroom Assistant
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground">
                    Let Lumi do the heavy lifting
                  </h2>
                </div>
              </div>
              <p className="mt-3 max-w-lg text-sm font-semibold text-muted-foreground">
                Instantly create inclusive lesson plans, accessible worksheets, and visual schedules — powered by Lumi AI, designed for every learner.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:flex-col">
              <PlayButton tone="grape" onClick={() => setModal("lesson")}>
                📚 Create Lesson Plan
              </PlayButton>
              <PlayButton tone="sky" onClick={() => setModal("worksheet")}>
                📝 Generate Worksheet
              </PlayButton>
              <PlayButton tone="mint" onClick={() => setModal("schedule")}>
                🗓️ Visual Schedule Builder
              </PlayButton>
            </div>
          </div>
        </Panel>

        <PageHeader
          emoji="🌈"
          title="Your Teacher Dashboard"
          subtitle="All the tools for inclusive teaching, beautifully in one place."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teacherCards.map((card, i) => (
            <motion.div
              key={`${card.to}-${card.title}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 220 }}
            >
              <Link to={card.to} className="block h-full">
                <Panel
                  className={cn(
                    "group relative h-full cursor-pointer transition-all hover:-translate-y-1.5",
                    card.tone,
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-4xl" aria-hidden="true">
                      {card.emoji}
                    </span>
                    {card.soon ? (
                      <Badge className="bg-gradient-to-r from-coral to-grape border-0 font-extrabold text-white">
                        Coming Soon
                      </Badge>
                    ) : null}
                  </div>
                  <h2 className="mt-4 font-display text-xl font-extrabold text-foreground">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-sm font-bold text-muted-foreground">
                    {card.subtitle}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary group-hover:gap-3 transition-all">
                    Open <span aria-hidden="true">→</span>
                  </div>
                </Panel>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal ? <LumiModal key={modal} type={modal} onClose={() => setModal(null)} /> : null}
      </AnimatePresence>
    </>
  );
}
