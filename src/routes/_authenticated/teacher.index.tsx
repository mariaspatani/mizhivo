import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { fetchTeacherRoster } from "@/lib/teacher";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/teacher/")({
  component: TeacherHome,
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

function TeacherHome() {
  const { profile, user } = useAuth();
  const teacherId = user?.id;
  const name = profile?.full_name ?? "Educator";
  const firstName = name.split(" ")[0] ?? name;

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
  );
}
