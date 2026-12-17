import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  strongestSkills,
  totalStudyMinutes,
  weakestSkills,
} from "@/lib/data";
import {
  downloadCertificatePdf,
  fetchStudentCertificates,
  type CollabNote,
} from "@/lib/ecosystem";
import { acceptedChildren, fetchLinkedChildren } from "@/lib/family";

export const Route = createFileRoute("/_authenticated/parent/reports")({
  component: ParentReports,
});

function ParentReports() {
  const { user } = useAuth();
  const parentId = user?.id;

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);

  const { data: reports = [] } = useQuery({
    queryKey: ["parent-reports", linked.map((c) => c.student_id).join(",")],
    enabled: linked.length > 0,
    queryFn: async () =>
      Promise.all(
        linked.map(async (child) => {
          const [practice, assessments, certificates, notesRes] = await Promise.all([
            fetchPracticeResults(child.student_id),
            fetchAssessmentResults(child.student_id),
            fetchStudentCertificates(child.student_id),
            supabase
              .from("collaboration_notes")
              .select("*")
              .eq("student_id", child.student_id)
              .eq("visible_to_parent", true)
              .order("created_at", { ascending: false }),
          ]);
          const skills = computeSkillScores(practice, assessments);
          return {
            child,
            activities: practice.length,
            minutes: totalStudyMinutes(practice),
            average: practice.length
              ? Math.round(practice.reduce((s, r) => s + r.accuracy, 0) / practice.length)
              : 0,
            best: strongestSkills(skills, 2),
            focus: weakestSkills(skills, 2),
            assessments: assessments.length,
            certificates,
            notes: ((notesRes.data ?? []) as CollabNote[]),
          };
        }),
      ),
  });

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="📄"
        title="Learning reports"
        subtitle="A simple summary you can print or share with a teacher or therapist."
        action={
          <PlayButton tone="sky" onClick={() => window.print()}>
            Print report 🖨️
          </PlayButton>
        }
      />

      {linked.length === 0 ? (
        <Panel>
          <p className="font-bold text-muted-foreground">Connect with your child to generate a report.</p>
        </Panel>
      ) : (
        reports.map((r) => (
          <Panel key={r.child.id}>
            <h2 className="font-display text-2xl font-extrabold">{r.child.full_name}</h2>
            <p className="mt-1 text-muted-foreground">Generated {new Date().toLocaleDateString()}</p>
            <ul className="mt-4 grid gap-2 font-bold">
              <li className="rounded-2xl bg-card px-4 py-3">🎯 {r.activities} practice activities completed</li>
              <li className="rounded-2xl bg-card px-4 py-3">📝 {r.assessments} assessments completed</li>
              <li className="rounded-2xl bg-card px-4 py-3">⏱️ {r.minutes} minutes of learning time</li>
              <li className="rounded-2xl bg-card px-4 py-3">✅ {r.average}% average accuracy</li>
              <li className="rounded-2xl bg-mint/25 px-4 py-3">
                💪 Strengths: {r.best.length ? r.best.map((b) => b.skill).join(", ") : "still gathering data"}
              </li>
              <li className="rounded-2xl bg-sun/25 px-4 py-3">
                🌱 Suggested focus: {r.focus.length ? r.focus.map((b) => b.skill).join(", ") : "still gathering data"}
              </li>
            </ul>

            {r.certificates.length > 0 ? (
              <div className="mt-5">
                <h3 className="font-display text-lg font-extrabold">🎓 Verified Certificates</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {r.certificates.map((cert) => (
                    <div key={cert.id} className="flex items-center justify-between gap-3 rounded-2xl bg-card p-3">
                      <div>
                        <p className="font-extrabold text-sm">{cert.title}</p>
                        <p className="text-xs font-semibold text-muted-foreground">
                          {cert.certificate_code} • {new Date(cert.issued_at).toLocaleDateString()}
                        </p>
                      </div>
                      <PlayButton
                        tone="mint"
                        onClick={() =>
                          downloadCertificatePdf({
                            studentName: r.child.full_name,
                            title: cert.title,
                            learningPath: cert.learning_path,
                            description: cert.description,
                            certificateCode: cert.certificate_code,
                            issuedAt: cert.issued_at,
                            issuerName: cert.issuer_name,
                          })
                        }
                      >
                        <Download className="size-4" aria-hidden="true" /> PDF
                      </PlayButton>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {r.notes.length > 0 ? (
              <div className="mt-5">
                <h3 className="font-display text-lg font-extrabold">🤝 Educator &amp; Specialist Updates</h3>
                <div className="mt-2 space-y-2">
                  {r.notes.map((n) => (
                    <div key={n.id} className="rounded-2xl bg-card p-3 text-sm">
                      <p className="text-xs font-extrabold text-primary">
                        {n.author_name} ({n.author_role.replace("_", " ")})
                      </p>
                      <p className="mt-1 font-semibold">{n.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="mt-4 text-sm font-semibold text-muted-foreground">
              This report describes learning activity only. It is not a diagnosis or clinical assessment.
            </p>
          </Panel>
        ))
      )}
    </div>
  );
}