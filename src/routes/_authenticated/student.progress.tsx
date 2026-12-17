import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { playButtonVariants } from "@/components/ableverse/PlayButton";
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

/** SVG weekly bar chart */
function WeeklyBarChart({ week }: { week: { day: string; activities: number; accuracy: number }[] }) {
  const maxVal = Math.max(...week.map((d) => d.activities), 1);
  const chartH = 120;
  const barW = 32;
  const gap = 12;
  const totalW = week.length * (barW + gap);

  return (
    <svg
      viewBox={`0 0 ${totalW} ${chartH + 30}`}
      aria-label="Weekly activity bar chart"
      role="img"
      className="w-full max-w-sm mx-auto"
    >
      {week.map((d, i) => {
        const x = i * (barW + gap);
        const barH = Math.max(4, Math.round((d.activities / maxVal) * chartH));
        const y = chartH - barH;
        return (
          <g key={d.day}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={8}
              fill="var(--sky)"
              opacity={d.activities ? 1 : 0.25}
            />
            <text
              x={x + barW / 2}
              y={chartH + 14}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="var(--muted-foreground)"
            >
              {d.day}
            </text>
            {d.activities > 0 ? (
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize={9}
                fontWeight={700}
                fill="var(--foreground)"
              >
                {d.activities}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/** SVG ring for a single skill */
function SkillRing({
  value,
  label,
  emoji,
  color,
}: {
  value: number;
  label: string;
  emoji: string;
  color: string;
}) {
  const r = 38;
  const cx = 48;
  const cy = 48;
  const circumference = 2 * Math.PI * r;
  const dash = (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 96 96" className="size-20" aria-hidden="true">
        {/* Track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--muted)" strokeWidth={10} />
        {/* Progress */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--foreground)">
          {emoji}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--foreground)">
          {value}%
        </text>
      </svg>
      <p className="text-xs font-extrabold text-center text-foreground">{label}</p>
    </div>
  );
}

const RING_COLORS = [
  "var(--sky)",
  "var(--mint)",
  "var(--sun)",
  "var(--grape)",
  "var(--coral)",
];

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

      {practice.length === 0 && assessments.length === 0 ? (
        <Panel className="bg-sky/10 text-center">
          <p className="text-4xl" aria-hidden="true">🌱</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold">Your learning journey starts here!</h2>
          <p className="mt-2 text-sm font-bold text-muted-foreground">
            Complete a Learning Zone lesson, Practice game, or Assessment and your real progress will appear right here.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/student/materials" className={playButtonVariants({ tone: "sky" })}>
              📚 Explore Learning Zones
            </Link>
            <Link to="/student/practice" className={playButtonVariants({ tone: "mint" })}>
              🎯 Try a Practice Game
            </Link>
          </div>
        </Panel>
      ) : null}

      {/* Stat cards */}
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

      {/* Skill rings */}
      {skills.length > 0 ? (
        <Panel>
          <h2 className="font-display text-xl font-extrabold mb-5">Skills overview</h2>
          <div className="flex flex-wrap justify-center gap-6">
            {skills.slice(0, 5).map((s, i) => (
              <SkillRing
                key={s.skill}
                value={s.samples ? s.value : 0}
                label={s.skill}
                emoji={["📖", "🔢", "✏️", "🎨", "🎵"][i % 5]!}
                color={RING_COLORS[i % RING_COLORS.length]!}
              />
            ))}
          </div>
        </Panel>
      ) : null}

      {/* Skill bars (detailed) */}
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
                  className="h-full rounded-full bg-[image:var(--gradient-cool)] transition-all duration-700"
                  style={{ width: `${s.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Weekly SVG bar chart */}
      <Panel>
        <h2 className="font-display text-xl font-extrabold mb-4">This week's activity</h2>
        <WeeklyBarChart week={week} />
      </Panel>

      {/* Best / Focus */}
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
            {focus.length ? focus.map((b) => `${b.skill} (${b.value}%)`).join(", ") : "Lumi will suggest something soon."}
          </p>
        </Panel>
      </div>
    </div>
  );
}
