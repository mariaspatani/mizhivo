import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  strongestSkills,
  totalStudyMinutes,
  weakestSkills,
  weeklySeries,
} from "@/lib/data";

export const Route = createFileRoute("/_authenticated/student/progress")({
  component: Progress,
});

function Progress() {
  const { student } = useAuth();
  const studentId = student?.user_id;
  const { data } = useQuery({
    queryKey: ["progress", studentId],
    enabled: Boolean(studentId),
    queryFn: async () => {
      const [practice, assessments] = await Promise.all([
        fetchPracticeResults(studentId!),
        fetchAssessmentResults(studentId!),
      ]);
      return { practice, assessments };
    },
  });

  const practice = data?.practice ?? [];
  const assessments = data?.assessments ?? [];
  const skills = computeSkillScores(practice, assessments);
  const week = weeklySeries(practice);
  const best = strongestSkills(skills, 2);
  const focus = weakestSkills(skills, 2);

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📊" title="My progress" subtitle="Look how much you have grown!" />

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Activities", value: practice.length, emoji: "🎯" },
          { label: "Minutes learned", value: totalStudyMinutes(practice), emoji: "⏱️" },
          { label: "Stars", value: student?.stars ?? 0, emoji: "⭐" },
          { label: "Day streak", value: student?.streak_days ?? 0, emoji: "🔥" },
        ].map((s) => (
          <Panel key={s.label} className="text-center">
            <p className="text-3xl" aria-hidden="true">
              {s.emoji}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold">{s.value}</p>
            <p className="font-bold text-muted-foreground">{s.label}</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Skill areas</h2>
        <ul className="mt-4 grid gap-3">
          {skills.map((s) => (
            <li key={s.skill}>
              <div className="flex justify-between font-bold">
                <span>{s.skill}</span>
                <span>{s.samples ? `${s.value}%` : "not tried yet"}</span>
              </div>
              <div className="mt-1 h-4 overflow-hidden rounded-full bg-card">
                <div
                  className="h-full rounded-full bg-[image:var(--gradient-cool)]"
                  style={{ width: `${s.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">This week</h2>
        <div className="mt-5 flex items-end gap-3">
          {week.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-xl bg-sky"
                style={{ height: `${Math.max(6, d.accuracy)}px` }}
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-muted-foreground">{d.day}</span>
              <span className="text-xs font-bold">{d.activities}</span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="bg-mint/25">
          <h2 className="font-display text-xl font-extrabold">You are strong at 💪</h2>
          <p className="mt-2 font-bold">
            {best.length ? best.map((b) => `${b.skill} (${b.value}%)`).join(", ") : "Try an activity to find out!"}
          </p>
        </Panel>
        <Panel className="bg-sun/25">
          <h2 className="font-display text-xl font-extrabold">Next we practise 🌱</h2>
          <p className="mt-2 font-bold">
            {focus.length ? focus.map((b) => `${b.skill} (${b.value}%)`).join(", ") : "Nova will suggest something soon."}
          </p>
        </Panel>
      </div>
    </div>
  );
}