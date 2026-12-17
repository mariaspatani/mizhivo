import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { PlayButton, playButtonVariants } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { FamilyQRCard } from "@/components/app/FamilyQRCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { getOrCreateFamily } from "@/lib/family";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/dashboard")({
  component: StudentDashboard,
});

const studentCards: {
  to: string;
  emoji: string;
  title: string;
  subtitle: string;
  tone: string;
  hoverTone: string;
}[] = [
  {
    to: "/student/materials",
    emoji: "📚",
    title: "Study Materials",
    subtitle: "Read, watch and learn with colourful lessons",
    tone: "bg-sky/15",
    hoverTone: "hover:bg-sky/25",
  },
  {
    to: "/student/practice",
    emoji: "🎮",
    title: "Practice Zone",
    subtitle: "Fun games to master every skill",
    tone: "bg-coral/15",
    hoverTone: "hover:bg-coral/25",
  },
  {
    to: "/student/assessments",
    emoji: "📝",
    title: "Assessments",
    subtitle: "Gentle quizzes that never rush you",
    tone: "bg-sun/20",
    hoverTone: "hover:bg-sun/30",
  },
  {
    to: "/student/ai-teacher",
    emoji: "🌈",
    title: "Lumi",
    subtitle: "Chat, learn and ask anything",
    tone: "bg-grape/15",
    hoverTone: "hover:bg-grape/25",
  },
  {
    to: "/student/achievements",
    emoji: "🏆",
    title: "Rewards",
    subtitle: "Stars, badges and treasure to collect",
    tone: "bg-sun/25",
    hoverTone: "hover:bg-sun/35",
  },
  {
    to: "/student/progress",
    emoji: "📊",
    title: "Progress",
    subtitle: "See how much you've grown",
    tone: "bg-mint/20",
    hoverTone: "hover:bg-mint/30",
  },
  {
    to: "/student/accessibility",
    emoji: "⚙️",
    title: "Accessibility",
    subtitle: "Make AbleVerse feel just right for you",
    tone: "bg-grape/10",
    hoverTone: "hover:bg-grape/20",
  },
];

function StudentDashboard() {
  const { profile, student, user } = useAuth();
  const name = profile?.full_name ?? "Friend";
  const firstName = name.split(" ")[0] ?? name;

  const { data: family } = useQuery({
    queryKey: ["family", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => getOrCreateFamily(user!.id),
    staleTime: Infinity,
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ["student-assignments", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data } = await supabase
        .from("assignments")
        .select("id, kind, ref_slug, title, note, status, created_at")
        .eq("student_id", user!.id)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  return (
    <div className="grid gap-6">
      <Panel className="relative overflow-hidden bg-[image:var(--gradient-fresh)]">
        <div className="absolute -top-20 -right-12 size-56 rounded-full bg-white/40 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-10 size-60 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary">
                <span aria-hidden="true">✨</span> Welcome back!
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl">
                Hi {firstName}! Ready for today&apos;s adventure?
              </h1>
              <p className="mt-3 max-w-xl text-lg text-muted-foreground">
                Lumi has a fun plan ready. Pick a zone below and let&apos;s start exploring!
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="glass rounded-3xl px-5 py-4 text-center">
                <p className="text-2xl font-extrabold text-foreground">
                  ⭐ {student?.stars ?? 0}
                </p>
                <p className="text-xs font-bold text-muted-foreground">Stars</p>
              </div>
              <div className="glass rounded-3xl px-5 py-4 text-center">
                <p className="text-2xl font-extrabold text-foreground">
                  🔥 {student?.streak_days ?? 0}
                </p>
                <p className="text-xs font-bold text-muted-foreground">Day streak</p>
              </div>
              <div className="glass rounded-3xl px-5 py-4 text-center">
                <p className="text-2xl font-extrabold text-foreground">
                  🌈 {student?.rainbow_points ?? 0}
                </p>
                <p className="text-xs font-bold text-muted-foreground">Rainbow pts</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/student/ai-teacher" className={playButtonVariants({ tone: "grape" })}>
              🌈 Chat with Lumi
            </Link>
            <Link to="/student/practice" className={playButtonVariants({ tone: "mint" })}>
              🎯 Start practicing
            </Link>
            <Link to="/student/onboarding" className={playButtonVariants({ tone: "glass" })}>
              ✨ Personalise profile
            </Link>
          </div>
        </div>
      </Panel>

      {student && !student.onboarded ? (
        <Panel className="bg-sun/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold">Let&apos;s personalise AbleVerse for you! 🌈</h2>
              <p className="mt-1 text-sm font-bold text-muted-foreground">
                Tell Lumi your interests, preferred language, and comfort settings in 5 quick steps.
              </p>
            </div>
            <Link to="/student/onboarding" className={playButtonVariants({ tone: "sky" })}>
              Start Onboarding →
            </Link>
          </div>
        </Panel>
      ) : null}

      {assignments.length > 0 ? (
        <Panel className="bg-grape/10">
          <h2 className="font-display text-xl font-extrabold">📋 From Your Teacher</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {assignments.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-display font-extrabold">{a.title}</p>
                  {a.note ? <p className="truncate text-xs font-bold text-muted-foreground">{a.note}</p> : null}
                </div>
                <Link
                  to={a.kind === "assessment" ? "/student/assessments" : "/student/practice"}
                  className={cn(playButtonVariants({ tone: "sky" }), "!h-10 !min-h-10 !px-4 text-xs shrink-0")}
                >
                  Open →
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <PageHeader
        emoji="👨‍👩‍👧"
        title="My Family QR"
        subtitle="Share this rainbow QR with your parents so they can follow your magical journey!"
      />

      {family ? (
        <FamilyQRCard family={family} profile={profile} student={student} />
      ) : (
        <Panel className="bg-sun/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-extrabold">Generating your family code…</p>
              <p className="text-sm font-bold text-muted-foreground">One moment please!</p>
            </div>
            <PlayButton tone="sun" disabled>
              ✨ Loading…
            </PlayButton>
          </div>
        </Panel>
      )}

      <PageHeader
        emoji="🗺️"
        title="Choose your zone"
        subtitle="Tap any card to explore — there's magic everywhere!"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {studentCards.map((card, i) => (
          <motion.div
            key={card.to}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, type: "spring", stiffness: 220 }}
          >
            <Link to={card.to} className="block h-full">
              <Panel
                className={cn(
                  "group h-full transition-all hover:-translate-y-2 cursor-pointer",
                  card.tone,
                  card.hoverTone,
                )}
              >
                <span
                  className="inline-block text-5xl animate-float"
                  style={{ animationDelay: `${i * 0.15}s` }}
                  aria-hidden="true"
                >
                  {card.emoji}
                </span>
                <h2 className="mt-4 font-display text-xl font-extrabold text-foreground">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm font-bold text-muted-foreground">
                  {card.subtitle}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary group-hover:gap-3 transition-all">
                  Explore <span aria-hidden="true">→</span>
                </div>
              </Panel>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
