import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  totalStudyMinutes,
  weeklySeries,
} from "@/lib/data";
import { acceptedChildren, fetchLinkedChildren } from "@/lib/family";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/parent/progress")({
  component: ParentProgress,
});

function ParentProgress() {
  const { user } = useAuth();
  const parentId = user?.id;
  const [selected, setSelected] = useState<string | null>(null);

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);
  const childId = selected ?? linked[0]?.student_id ?? null;

  const { data } = useQuery({
    queryKey: ["child-progress", childId],
    enabled: Boolean(childId),
    queryFn: async () => {
      const [practice, assessments] = await Promise.all([
        fetchPracticeResults(childId!),
        fetchAssessmentResults(childId!),
      ]);
      return { practice, assessments };
    },
  });

  const practice = data?.practice ?? [];
  const skills = computeSkillScores(practice, data?.assessments ?? []);
  const week = weeklySeries(practice);

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📊" title="Progress" subtitle="Activity, accuracy and skill growth over time." />

      {linked.length === 0 ? (
        <Panel>
          <p className="font-bold text-muted-foreground">Connect with your child first to see their progress.</p>
        </Panel>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            {linked.map((c) => (
              <button
                key={c.student_id}
                type="button"
                onClick={() => setSelected(c.student_id)}
                className={cn(
                  "min-h-12 rounded-full px-5 font-extrabold",
                  c.student_id === childId ? "bg-sky text-primary-foreground" : "glass text-foreground",
                )}
              >
                {c.full_name}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Panel className="text-center">
              <p className="font-display text-3xl font-extrabold">{practice.length}</p>
              <p className="font-bold text-muted-foreground">Activities</p>
            </Panel>
            <Panel className="text-center">
              <p className="font-display text-3xl font-extrabold">{totalStudyMinutes(practice)}</p>
              <p className="font-bold text-muted-foreground">Minutes</p>
            </Panel>
            <Panel className="text-center">
              <p className="font-display text-3xl font-extrabold">
                {practice.length
                  ? Math.round(practice.reduce((s, r) => s + r.accuracy, 0) / practice.length)
                  : 0}
                %
              </p>
              <p className="font-bold text-muted-foreground">Average accuracy</p>
            </Panel>
          </div>

          <Panel>
            <h2 className="font-display text-xl font-extrabold">Skill areas</h2>
            <ul className="mt-4 grid gap-3">
              {skills.map((s) => (
                <li key={s.skill}>
                  <div className="flex justify-between font-bold">
                    <span>{s.skill}</span>
                    <span>{s.samples ? `${s.value}%` : "no data yet"}</span>
                  </div>
                  <div className="mt-1 h-4 overflow-hidden rounded-full bg-card">
                    <div className="h-full rounded-full bg-[image:var(--gradient-cool)]" style={{ width: `${s.value}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h2 className="font-display text-xl font-extrabold">Last 7 days</h2>
            <ul className="mt-4 grid gap-2">
              {week.map((d) => (
                <li key={d.day} className="flex justify-between rounded-2xl bg-card px-4 py-2 font-bold">
                  <span>{d.day}</span>
                  <span>
                    {d.activities} activities · {d.accuracy}%
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h2 className="font-display text-xl font-extrabold">Recent activities</h2>
            <ul className="mt-4 grid gap-2">
              {practice.slice(0, 10).map((r) => (
                <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-2 font-bold">
                  <span>
                    {r.activity_title} · {r.category}
                  </span>
                  <span>
                    {r.accuracy}% · {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
              {practice.length === 0 ? <li className="text-muted-foreground">No activities yet.</li> : null}
            </ul>
          </Panel>
        </>
      )}
    </div>
  );
}