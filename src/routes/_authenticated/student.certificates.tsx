import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Download, Lock, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { fetchAssessmentResults, fetchPracticeResults } from "@/lib/data";
import {
  downloadCertificatePdf,
  fetchStudentCertificates,
  issueVerifiedCertificate,
  type CertificateRecord,
} from "@/lib/ecosystem";

export const Route = createFileRoute("/_authenticated/student/certificates")({
  component: StudentCertificatesPage,
});

type CertRule = {
  kind: "zone_completion" | "course_completion" | "achievement";
  title: string;
  learningPath: string;
  description: string;
  requirementLabel: string;
  check: (s: { practiceCount: number; assessmentCount: number; stars: number }) => boolean;
};

const CERTIFICATE_RULES: CertRule[] = [
  {
    kind: "zone_completion",
    title: "Learning Zone Explorer Certificate",
    learningPath: "Inclusive Learning Zones",
    description: "Completed at least 1 interactive practice activity on AbleVerse.",
    requirementLabel: "Complete 1+ practice activity",
    check: (s) => s.practiceCount >= 1,
  },
  {
    kind: "achievement",
    title: "Shining Star Achievement Certificate",
    learningPath: "Guided Practice & Focus",
    description: "Completed 3+ practice activities and earned 20+ stars with Lumi.",
    requirementLabel: "Complete 3+ activities & earn 20+ stars",
    check: (s) => s.practiceCount >= 3 && s.stars >= 20,
  },
  {
    kind: "course_completion",
    title: "AbleVerse Course Completion Certificate",
    learningPath: "Full Inclusive Learning Journey",
    description: "Completed 5+ practice activities and 1+ assessment quiz.",
    requirementLabel: "Complete 5+ activities & 1+ quiz",
    check: (s) => s.practiceCount >= 5 && s.assessmentCount >= 1,
  },
];

function StudentCertificatesPage() {
  const { student, profile } = useAuth();
  const qc = useQueryClient();
  const studentId = student?.user_id ?? "";
  const isDemo = studentId.startsWith("demo-");
  const studentName = profile?.full_name || "AbleVerse Learner";

  const [claiming, setClaiming] = useState<string | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);

  const { data: practice = [] } = useQuery({
    queryKey: ["cert-practice", studentId],
    enabled: Boolean(studentId) && !isDemo,
    queryFn: () => fetchPracticeResults(studentId),
  });

  const { data: assessments = [] } = useQuery({
    queryKey: ["cert-assessments", studentId],
    enabled: Boolean(studentId) && !isDemo,
    queryFn: () => fetchAssessmentResults(studentId),
  });

  const { data: issued = [] } = useQuery({
    queryKey: ["student-certificates", studentId],
    enabled: Boolean(studentId) && !isDemo,
    queryFn: () => fetchStudentCertificates(studentId),
  });

  const stats = {
    practiceCount: isDemo ? 2 : practice.length,
    assessmentCount: isDemo ? 1 : assessments.length,
    stars: student?.stars ?? 0,
  };

  async function handleClaim(rule: CertRule) {
    if (isDemo) {
      const demoCert: CertificateRecord = {
        id: "demo-cert",
        student_id: studentId,
        certificate_code: "AV-DEMO-2026",
        kind: rule.kind,
        title: rule.title,
        learning_path: rule.learningPath,
        description: rule.description,
        issuer_name: "AbleVerse Inclusive Learning Academy (DEMO)",
        issued_at: new Date().toISOString(),
      };
      setPreviewCert(demoCert);
      toast.info("Demo preview generated — create a free account to earn verified certificates!");
      return;
    }

    setClaiming(rule.title);
    try {
      const created = await issueVerifiedCertificate({
        studentId,
        kind: rule.kind,
        title: rule.title,
        learningPath: rule.learningPath,
        description: rule.description,
      });
      if (created) {
        await qc.invalidateQueries({ queryKey: ["student-certificates", studentId] });
        setPreviewCert(created);
        toast.success(`Certificate earned: ${rule.title}! 🎓`);
      } else {
        toast.error("Could not issue certificate right now.");
      }
    } finally {
      setClaiming(null);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🎓"
        title="My Certificates"
        subtitle="Earn verified AbleVerse certificates as you complete real learning milestones"
      />

      <div className="grid gap-4 md:grid-cols-3">
        {CERTIFICATE_RULES.map((rule) => {
          const eligible = rule.check(stats);
          const existing = issued.find((c) => c.title === rule.title);
          return (
            <Panel key={rule.title} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Award className="size-7 text-primary" aria-hidden="true" />
                  {existing ? (
                    <Badge className="bg-mint text-mint-foreground border-0 font-extrabold">Earned</Badge>
                  ) : eligible ? (
                    <Badge className="bg-sky text-primary-foreground border-0 font-extrabold">Ready to Claim</Badge>
                  ) : (
                    <Badge className="bg-muted text-muted-foreground border-0 font-extrabold">
                      <Lock className="mr-1 size-3" aria-hidden="true" /> Locked
                    </Badge>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-extrabold">{rule.title}</h2>
                <p className="mt-1 text-xs font-bold text-grape">{rule.learningPath}</p>
                <p className="mt-2 text-xs font-semibold text-muted-foreground">{rule.description}</p>
                <p className="mt-2 text-xs font-extrabold text-primary">
                  Criteria: {rule.requirementLabel}
                </p>
              </div>

              {existing ? (
                <div className="flex flex-wrap gap-2">
                  <PlayButton tone="sky" onClick={() => setPreviewCert(existing)}>
                    Preview
                  </PlayButton>
                  <PlayButton
                    tone="mint"
                    onClick={() =>
                      downloadCertificatePdf({
                        studentName,
                        title: existing.title,
                        learningPath: existing.learning_path,
                        description: existing.description,
                        certificateCode: existing.certificate_code,
                        issuedAt: existing.issued_at,
                        issuerName: existing.issuer_name,
                      })
                    }
                  >
                    <Download className="size-4" aria-hidden="true" /> Download PDF
                  </PlayButton>
                </div>
              ) : (
                <PlayButton
                  tone={eligible ? "mint" : "glass"}
                  disabled={!eligible || claiming === rule.title}
                  onClick={() => void handleClaim(rule)}
                >
                  {claiming === rule.title
                    ? "Issuing…"
                    : eligible
                      ? "Claim Verified Certificate 🎉"
                      : "Complete Criteria First"}
                </PlayButton>
              )}
            </Panel>
          );
        })}
      </div>

      {/* Certificate Preview Card */}
      {previewCert ? (
        <Panel className="border-4 border-sky/50 bg-card p-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-grape">
            AbleVerse Inclusive Learning
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-foreground">
            {previewCert.title}
          </h2>
          <p className="mt-3 text-sm font-semibold text-muted-foreground">Proudly presented to</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-primary">{studentName}</p>
          <p className="mt-3 text-sm font-bold text-foreground">
            Learning Path: {previewCert.learning_path}
          </p>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">{previewCert.description}</p>

          <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs font-bold text-muted-foreground">
            <span>Issued: {new Date(previewCert.issued_at).toLocaleDateString()}</span>
            <span>Certificate ID: {previewCert.certificate_code}</span>
            <span>Issuer: {previewCert.issuer_name}</span>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <PlayButton
              tone="mint"
              onClick={() =>
                downloadCertificatePdf({
                  studentName,
                  title: previewCert.title,
                  learningPath: previewCert.learning_path,
                  description: previewCert.description,
                  certificateCode: previewCert.certificate_code,
                  issuedAt: previewCert.issued_at,
                  issuerName: previewCert.issuer_name,
                })
              }
            >
              <Download className="size-4" aria-hidden="true" /> Download PDF
            </PlayButton>
            <PlayButton tone="glass" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden="true" /> Print
            </PlayButton>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
