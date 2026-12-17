import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { fetchPracticeResults } from "@/lib/data";
import { acceptedChildren, fetchChildDetails, fetchLinkedChildren } from "@/lib/family";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/parent/")({
  component: ParentHome,
});

const parentCards: {
  to: string;
  emoji: string;
  title: string;
  subtitle: string;
  tone: string;
}[] = [
  {
    to: "/parent/children",
    emoji: "🧒",
    title: "Connected Child",
    subtitle: "View and manage your linked children",
    tone: "bg-sky/15",
  },
  {
    to: "/parent/progress",
    emoji: "📊",
    title: "Progress",
    subtitle: "Daily snapshots of learning growth",
    tone: "bg-mint/20",
  },
  {
    to: "/parent/assessments",
    emoji: "📝",
    title: "Assessment Reports",
    subtitle: "Friendly summaries, not spreadsheets",
    tone: "bg-sun/20",
  },
  {
    to: "/parent/ai-assistant",
    emoji: "🌼",
    title: "Lumi for Parents",
    subtitle: "Kind guidance for every question",
    tone: "bg-grape/15",
  },
  {
    to: "/parent/reports",
    emoji: "📅",
    title: "Daily Routine",
    subtitle: "Visual schedule you can both follow",
    tone: "bg-coral/15",
  },
  {
    to: "/parent/progress",
    emoji: "🏆",
    title: "Achievements",
    subtitle: "Celebrate every win, big and small",
    tone: "bg-sun/25",
  },
  {
    to: "/parent/reports",
    emoji: "📄",
    title: "Reports",
    subtitle: "Weekly summaries you can download",
    tone: "bg-mint/25",
  },
  {
    to: "/parent/messages",
    emoji: "💬",
    title: "Messages",
    subtitle: "Chat with teachers and therapists",
    tone: "bg-sky/20",
  },
  {
    to: "/parent/progress",
    emoji: "⚙️",
    title: "Settings",
    subtitle: "Preferences, notifications and profile",
    tone: "bg-grape/10",
  },
];

function ParentHome() {
  const { profile, user } = useAuth();
  const parentId = user?.id;
  const name = profile?.full_name ?? "Parent";
  const firstName = name.split(" ")[0] ?? name;

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);

  const { data: stats } = useQuery({
    queryKey: ["parent-home-stats", linked.map((c) => c.student_id).join(",")],
    enabled: linked.length > 0,
    queryFn: async () => {
      const items = await Promise.all(
        linked.map(async (c) => {
          const [details, practice] = await Promise.all([
            fetchChildDetails(c.student_id),
            fetchPracticeResults(c.student_id),
          ]);
          return {
            stars: details?.stars ?? 0,
            streak: details?.streak_days ?? 0,
            activities: practice.length,
          };
        }),
      );
      return items.reduce(
        (acc, x) => ({
          stars: acc.stars + x.stars,
          streak: Math.max(acc.streak, x.streak),
          activities: acc.activities + x.activities,
        }),
        { stars: 0, streak: 0, activities: 0 },
      );
    },
  });

  return (
    <div className="grid gap-6">
      <Panel className="relative overflow-hidden bg-mint/15">
        <div className="absolute -top-20 -right-16 size-60 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-10 size-56 rounded-full bg-sun/30 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary">
              <span aria-hidden="true">👨‍👩‍👧</span> Parents Corner
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl">
              Welcome, {firstName} 💛
            </h1>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">
              A gentle, honest view of your child&apos;s learning journey. Every small step matters.
            </p>
            <p className="mt-4 rounded-2xl bg-card/60 px-4 py-3 text-sm font-bold text-muted-foreground">
              💡 <span className="text-foreground">Heads up:</span> AbleVerse never diagnoses. For medical or therapy questions, please speak with a qualified professional.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🧒</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{linked.length}</p>
              <p className="text-xs font-bold text-muted-foreground">Children linked</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">⭐</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{stats?.stars ?? 0}</p>
              <p className="text-xs font-bold text-muted-foreground">Total stars</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🔥</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{stats?.streak ?? 0}</p>
              <p className="text-xs font-bold text-muted-foreground">Best streak</p>
            </div>
            <div className="glass rounded-3xl p-5 text-center">
              <p className="font-display text-4xl font-extrabold text-foreground">🎯</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{stats?.activities ?? 0}</p>
              <p className="text-xs font-bold text-muted-foreground">Activities done</p>
            </div>
          </div>
        </div>
      </Panel>

      <PageHeader
        emoji="🌱"
        title="Your Parent Dashboard"
        subtitle="Everything you need to guide and celebrate your child in one warm place."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {parentCards.map((card, i) => (
          <motion.div
            key={`${card.to}-${card.title}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 220 }}
          >
            <Link to={card.to} className="block h-full">
              <Panel
                className={cn(
                  "group h-full cursor-pointer transition-all hover:-translate-y-1.5",
                  card.tone,
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl" aria-hidden="true">
                    {card.emoji}
                  </span>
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
