import { supabase } from "@/integrations/supabase/client";

export type LinkedChild = {
  id: string;
  student_id: string;
  family_id: string | null;
  status: string;
  connected_at: string | null;
  full_name: string;
  avatar: string | null;
};

export type Family = {
  id: string;
  family_code: string;
  student_id: string;
  qr_value: string;
  created_at: string;
};

export type ChildDetails = {
  student_id: string;
  full_name: string;
  avatar: string | null;
  stars: number;
  rainbow_points: number;
  xp: number;
  streak_days: number;
  last_active_date: string | null;
  age: number | null;
  preferred_language: string;
};

/** Generate an AbleVerse family code: ABL-XXXXXX (6 chars after prefix) */
export function generateFamilyCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `ABL-${out}`;
}

/** Children linked to the signed-in parent, with their display names. */
export async function fetchLinkedChildren(parentId: string): Promise<LinkedChild[]> {
  const { data, error } = await supabase
    .from("family_connections")
    .select("id, student_id, family_id, status, connected_at, profiles:student_id(full_name, avatar)")
    .eq("parent_id", parentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => {
    const r = row as unknown as {
      id: string;
      student_id: string;
      family_id: string | null;
      status: string;
      connected_at: string | null;
      profiles: { full_name: string; avatar: string | null } | null;
    };
    return {
      id: r.id,
      student_id: r.student_id,
      family_id: r.family_id,
      status: r.status,
      connected_at: r.connected_at,
      full_name: r.profiles?.full_name ?? "Child",
      avatar: r.profiles?.avatar ?? null,
    };
  });
}

export function acceptedChildren(children: LinkedChild[]) {
  return children.filter((c) => c.status === "accepted" || c.status === "pending");
}

/** Fetch family row for a given student (or create one if missing). */
export async function getOrCreateFamily(studentId: string): Promise<Family> {
  const { data: existing, error: findErr } = await supabase
    .from("families")
    .select("*")
    .eq("student_id", studentId)
    .maybeSingle();
  if (findErr) throw findErr;
  if (existing) return existing as Family;

  const code = generateFamilyCode();
  const qrValue = JSON.stringify({ familyCode: code });
  const { data, error } = await supabase
    .from("families")
    .insert({
      family_code: code,
      student_id: studentId,
      qr_value: qrValue,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as Family;
}

/** Look up a family by family code. Returns null if not found. */
export async function findFamilyByCode(code: string): Promise<{ family_id: string; student_id: string; full_name: string } | null> {
  const { data, error } = await supabase.rpc("find_family_by_code", { _code: code });
  if (error) return null;
  const match = (data ?? [])[0] as { family_id: string; student_id: string; full_name: string } | undefined;
  return match ?? null;
}

/** Connect parent to student via family code. Status auto-accepted. */
export async function connectParentToFamily(
  parentId: string,
  familyId: string,
  studentId: string,
): Promise<{ alreadyConnected: boolean; connectionId: string }> {
  const existing = await supabase
    .from("family_connections")
    .select("id, status")
    .eq("parent_id", parentId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (existing.data) {
    if (existing.data.status === "accepted" || existing.data.status === "pending") {
      return { alreadyConnected: true, connectionId: existing.data.id as string };
    }
    const { error } = await supabase
      .from("family_connections")
      .update({ status: "accepted", connected_at: new Date().toISOString(), family_id: familyId })
      .eq("id", existing.data.id);
    if (error) throw error;
    return { alreadyConnected: false, connectionId: existing.data.id as string };
  }

  const { data, error } = await supabase
    .from("family_connections")
    .insert({
      parent_id: parentId,
      student_id: studentId,
      family_id: familyId,
      status: "accepted",
      connected_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") {
      return { alreadyConnected: true, connectionId: "" };
    }
    throw error;
  }
  return { alreadyConnected: false, connectionId: (data as { id: string }).id };
}

/** Disconnect a parent-child connection. */
export async function disconnectConnection(connectionId: string): Promise<void> {
  const { error } = await supabase.from("family_connections").delete().eq("id", connectionId);
  if (error) throw error;
}

/** Fetch rich details about a linked child (for parent dashboard). */
export async function fetchChildDetails(studentId: string): Promise<ChildDetails | null> {
  const [profileQ, studentQ, practiceQ] = await Promise.all([
    supabase.from("profiles").select("full_name, avatar").eq("id", studentId).maybeSingle(),
    supabase
      .from("student_profiles")
      .select("stars, rainbow_points, streak_days, last_active_date, age, preferred_language")
      .eq("user_id", studentId)
      .maybeSingle(),
    supabase
      .from("practice_results")
      .select("score, total, duration_seconds, created_at")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (profileQ.error || studentQ.error || practiceQ.error) return null;

  const p = profileQ.data as { full_name: string; avatar: string | null } | null;
  const s = studentQ.data as {
    stars: number;
    rainbow_points: number;
    streak_days: number;
    last_active_date: string | null;
    age: number | null;
    preferred_language: string;
  } | null;
  const practice = practiceQ.data as { score: number; total: number; duration_seconds: number; created_at: string }[] ?? [];

  const totalScore = practice.reduce((acc, r) => acc + (r.score as number), 0);
  const xp = (s?.stars ?? 0) * 10 + (s?.rainbow_points ?? 0) * 5 + totalScore * 2;

  return {
    student_id: studentId,
    full_name: p?.full_name ?? "Student",
    avatar: p?.avatar ?? null,
    stars: s?.stars ?? 0,
    rainbow_points: s?.rainbow_points ?? 0,
    xp,
    streak_days: s?.streak_days ?? 0,
    last_active_date: s?.last_active_date ?? null,
    age: s?.age ?? null,
    preferred_language: s?.preferred_language ?? "en",
  };
}

/** Compute reading progress percentage from practice results. */
export function computeReadingProgress(practice: { score: number; total: number }[]): number {
  if (!practice.length) return 0;
  const avg = practice.reduce((acc, r) => acc + ((r.score as number) / Math.max(1, r.total as number)), 0) / practice.length;
  return Math.round(avg * 100);
}
