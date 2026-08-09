import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { fetchAssessmentResults } from "@/lib/data";
import { acceptedChildren, fetchLinkedChildren } from "@/lib/family";

export const Route = createFileRoute("/_authenticated/parent/assessments")({
  component: ParentAssessments,
});

function ParentAssessments() {
  const { user } = useAuth();
  const parentId = user?.id;

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);

  const { data: rows = [] } = useQuery({
    queryKey: ["parent-assessments", linked.map((c) => c.student_id).join(",")],
    enabled: linked.length > 0,
    queryFn: async () =>
      Promise.all(
        linked.map(async (child) => ({ child, results: await fetchAssessmentResults(child.student_id) })),
      ),
  });

  return (
    <div className="grid gap-6">
      <PageHeader emoji="📝" title="Assessment results" subtitle="Learning checks, never clinical assessments." />
      {linked.length === 0 ? (
        <Panel>
          <p className="font-bold text-muted-foreground">Connect with your child to see their results.</p>
        </Panel>
      ) : (
        rows.map(({ child, results }) => (
          <Panel key={child.id}>
            <h2 className="font-display text-xl font-extrabold">{child.full_name}</h2>
            {results.length ? (
              <ul className="mt-4 grid gap-2">
                {results.map((r) => (
                  <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold">
                    <span>
                      {r.title} · {r.category}
                    </span>
                    <span>
                      {r.score}/{r.total} · {r.percent}% · {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted-foreground">No assessments completed yet.</p>
            )}
          </Panel>
        ))
      )}
    </div>
  );
}