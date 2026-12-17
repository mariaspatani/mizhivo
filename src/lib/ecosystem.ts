import { supabase } from "@/integrations/supabase/client";

export type JourneyLevel = {
  level: number;
  title: string;
  subtitle: string;
  emoji: string;
  minActivities: number;
  minAssessments: number;
  minStars: number;
  recommendedRoutes: { to: string; label: string; emoji: string }[];
};

export const JOURNEY_LEVELS: JourneyLevel[] = [
  {
    level: 1,
    title: "Getting Started",
    subtitle: "Complete onboarding & explore your first learning zone",
    emoji: "🌱",
    minActivities: 0,
    minAssessments: 0,
    minStars: 0,
    recommendedRoutes: [
      { to: "/student/onboarding", label: "My Learning Profile", emoji: "✨" },
      { to: "/student/modules", label: "Support Modules", emoji: "🌟" },
    ],
  },
  {
    level: 2,
    title: "Basic Learning",
    subtitle: "Complete 1 study or practice activity",
    emoji: "📖",
    minActivities: 1,
    minAssessments: 0,
    minStars: 5,
    recommendedRoutes: [
      { to: "/student/materials", label: "Study Materials", emoji: "📚" },
      { to: "/student/ai-teacher", label: "Ask Lumi", emoji: "🌈" },
    ],
  },
  {
    level: 3,
    title: "Guided Practice",
    subtitle: "Complete 3 practice activities",
    emoji: "🎮",
    minActivities: 3,
    minAssessments: 0,
    minStars: 15,
    recommendedRoutes: [
      { to: "/student/practice", label: "Practice Zone", emoji: "🎮" },
      { to: "/student/sign-language", label: "Sign Language Zone", emoji: "🤟" },
    ],
  },
  {
    level: 4,
    title: "Interactive Challenges",
    subtitle: "Complete 5 activities & 1 quiz",
    emoji: "🧩",
    minActivities: 5,
    minAssessments: 1,
    minStars: 30,
    recommendedRoutes: [
      { to: "/student/assessments", label: "Quizzes", emoji: "📝" },
      { to: "/student/practice", label: "Practice Zone", emoji: "🎮" },
    ],
  },
  {
    level: 5,
    title: "Advanced Activities",
    subtitle: "Complete 8 activities & 2 quizzes",
    emoji: "🚀",
    minActivities: 8,
    minAssessments: 2,
    minStars: 50,
    recommendedRoutes: [
      { to: "/student/materials", label: "Video Lessons", emoji: "🎬" },
      { to: "/student/modules", label: "Support Modules", emoji: "🌟" },
    ],
  },
  {
    level: 6,
    title: "Mastery & Certificate",
    subtitle: "Complete 10 activities & 3 quizzes to unlock your Course Certificate",
    emoji: "🎓",
    minActivities: 10,
    minAssessments: 3,
    minStars: 75,
    recommendedRoutes: [
      { to: "/student/certificates", label: "My Certificates", emoji: "🎓" },
      { to: "/student/achievements", label: "Rewards Island", emoji: "🏆" },
    ],
  },
];

export function computeJourneyProgress(stats: {
  practiceCount: number;
  assessmentCount: number;
  stars: number;
}) {
  let unlockedLevel = 1;
  for (const lvl of JOURNEY_LEVELS) {
    if (
      stats.practiceCount >= lvl.minActivities &&
      stats.assessmentCount >= lvl.minAssessments &&
      stats.stars >= lvl.minStars
    ) {
      unlockedLevel = lvl.level;
    }
  }
  const percent = Math.min(100, Math.round((unlockedLevel / JOURNEY_LEVELS.length) * 100));
  return { unlockedLevel, percent };
}

export type CertificateRecord = {
  id: string;
  student_id: string;
  certificate_code: string;
  kind: string;
  title: string;
  learning_path: string;
  description: string;
  issuer_name: string;
  issued_at: string;
};

export function makeCertificateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "AV-CERT-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function fetchStudentCertificates(studentId: string): Promise<CertificateRecord[]> {
  if (!studentId || studentId.startsWith("demo-")) return [];
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("student_id", studentId)
    .order("issued_at", { ascending: false });
  if (error) {
    console.warn("[Certificates] fetch error:", error.message);
    return [];
  }
  return (data ?? []) as CertificateRecord[];
}

export async function issueVerifiedCertificate(input: {
  studentId: string;
  kind: "zone_completion" | "course_completion" | "achievement";
  title: string;
  learningPath: string;
  description: string;
}): Promise<CertificateRecord | null> {
  if (!input.studentId || input.studentId.startsWith("demo-")) return null;
  const { data: existing } = await supabase
    .from("certificates")
    .select("*")
    .eq("student_id", input.studentId)
    .eq("title", input.title)
    .maybeSingle();
  if (existing) return existing as CertificateRecord;

  const { data, error } = await supabase
    .from("certificates")
    .insert({
      student_id: input.studentId,
      certificate_code: makeCertificateCode(),
      kind: input.kind,
      title: input.title,
      learning_path: input.learningPath,
      description: input.description,
      issuer_name: "AbleVerse Inclusive Learning Academy",
    })
    .select("*")
    .single();
  if (error) {
    console.warn("[Certificates] insert error:", error.message);
    return null;
  }
  return data as CertificateRecord;
}

/**
 * Generates a real downloadable single-page PDF file (standard PDF 1.4 vector/text)
 * without requiring any external binary or failing browser print dialogs.
 */
export function downloadCertificatePdf(opts: {
  studentName: string;
  title: string;
  learningPath: string;
  description: string;
  certificateCode: string;
  issuedAt: string;
  issuerName: string;
}) {
  const esc = (s: string) =>
    s.replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

  const formattedDate = new Date(opts.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const streamLines = [
    "q",
    "0.93 0.96 1.0 rg 24 24 744 564 re f",
    "0.35 0.55 0.92 RG 4 w 36 36 720 540 re S",
    "0.62 0.42 0.88 RG 1.5 w 46 46 700 520 re S",
    "0.12 0.16 0.28 rg",
    `BT /F1 26 Tf 175 495 Td (${esc("ABLEVERSE INCLUSIVE LEARNING")}) Tj ET`,
    `BT /F1 18 Tf 255 460 Td (${esc("CERTIFICATE OF ACHIEVEMENT")}) Tj ET`,
    `BT /F2 13 Tf 285 415 Td (${esc("Proudly presented to")}) Tj ET`,
    `BT /F1 30 Tf 200 370 Td (${esc(opts.studentName)}) Tj ET`,
    `BT /F1 18 Tf 165 320 Td (${esc(opts.title)}) Tj ET`,
    `BT /F2 13 Tf 150 285 Td (${esc(`Learning Path: ${opts.learningPath}`)}) Tj ET`,
    `BT /F2 11 Tf 120 245 Td (${esc(opts.description.slice(0, 95))}) Tj ET`,
    `BT /F2 11 Tf 95 110 Td (${esc(`Issued: ${formattedDate}`)}) Tj ET`,
    `BT /F2 11 Tf 470 110 Td (${esc(`Certificate ID: ${opts.certificateCode}`)}) Tj ET`,
    `BT /F1 11 Tf 245 80 Td (${esc(`Issuer: ${opts.issuerName}`)}) Tj ET`,
    "Q",
  ].join("\n");

  const objects: string[] = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj",
    `4 0 obj << /Length ${streamLines.length} >> stream\n${streamLines}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
    "6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${opts.certificateCode}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type CollabNote = {
  id: string;
  student_id: string;
  author_id: string;
  author_role: string;
  author_name: string;
  category: string;
  note: string;
  visible_to_parent: boolean;
  created_at: string;
};

export async function fetchLinkedStudentsForStaff(staffId: string) {
  const { data: links } = await supabase
    .from("educator_student_links")
    .select("student_id, staff_role, notes")
    .eq("educator_id", staffId);

  const { data: assigned } = await supabase
    .from("assignments")
    .select("student_id")
    .eq("assigned_by", staffId);

  const ids = Array.from(
    new Set([
      ...(links ?? []).map((l) => l.student_id),
      ...(assigned ?? []).map((a) => a.student_id),
    ]),
  );
  if (!ids.length) return [];

  const [{ data: profiles }, { data: students }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, avatar").in("id", ids),
    supabase
      .from("student_profiles")
      .select("user_id, age, preferred_language, support_needs, learning_preferences, stars, current_level")
      .in("user_id", ids),
  ]);

  const spMap = new Map((students ?? []).map((s) => [s.user_id, s]));
  return (profiles ?? []).map((p) => ({
    ...p,
    student: spMap.get(p.id) ?? null,
  }));
}

export async function linkStudentByCodeForStaff(staffId: string, staffRole: string, code: string) {
  const clean = code.trim();
  if (!clean) throw new Error("Please enter a student or family code.");
  const { data, error } = await supabase.rpc("find_student_by_code", { _code: clean });
  if (error) throw new Error(error.message);
  const found = (data ?? [])[0];
  if (!found) throw new Error("No student matched that code.");

  const { error: linkErr } = await supabase
    .from("educator_student_links")
    .insert({ educator_id: staffId, student_id: found.student_id, staff_role: staffRole });
  if (linkErr && linkErr.code !== "23505") {
    throw new Error(linkErr.message);
  }
  return found;
}
