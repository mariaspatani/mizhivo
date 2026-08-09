import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { ACHIEVEMENT_CATALOG } from "@/lib/catalog";
import { fetchAchievements } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/achievements")({
  component: Achievements,
});

function Achievements() {
  const { student } = useAuth();
  const studentId = student?.user_id;
  const { data: unlocked = [] } = useQuery({
    queryKey: ["achievements", studentId],
    enabled: Boolean(studentId),
    queryFn: () => fetchAchievements(studentId!),
  });
  const codes = new Set(unlocked.map((u) => u.code));

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🏆" title="Reward island" subtitle="Every star you earn makes the island brighter!" />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Stars", value: student?.stars ?? 0, emoji: "⭐" },
          { label: "Rainbow points", value: student?.rainbow_points ?? 0, emoji: "🌈" },
          { label: "Day streak", value: student?.streak_days ?? 0, emoji: "🔥" },
        ].map((s) => (
          <Panel key={s.label} className="text-center">
            <motion.p
              className="text-4xl"
              aria-hidden="true"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              {s.emoji}
            </motion.p>
            <p className="mt-2 font-display text-3xl font-extrabold">{s.value}</p>
            <p className="font-bold text-muted-foreground">{s.label}</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Badges</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {ACHIEVEMENT_CATALOG.map((a) => {
            const has = codes.has(a.code);
            return (
              <div
                key={a.code}
                className={cn(
                  "rounded-[1.5rem] p-5 text-center",
                  has ? "bg-[image:var(--gradient-warm)] text-sun-foreground" : "bg-card opacity-60",
                )}
              >
                <p className="text-4xl" aria-hidden="true">
                  {has ? a.emoji : "🔒"}
                </p>
                <p className="mt-2 font-display font-extrabold">{a.title}</p>
                <p className="text-sm font-bold">{has ? "Unlocked!" : "Keep going"}</p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}