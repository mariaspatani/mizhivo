import { supabase } from "@/integrations/supabase/client";

export type TeacherStudent = { student_id: string; full_name: string };

/** Students a teacher has already assigned work to (their roster). */
export async function fetchTeacherRoster(teacherId: string): Promise<TeacherStudent[]> {
  const { data, error } = await supabase
    .from("assignments")
    .select("student_id, profiles:student_id(full_name)")
    .eq("assigned_by", teacherId);
  if (error) throw error;
  const seen = new Map<string, TeacherStudent>();
  for (const row of data ?? []) {
    const r = row as unknown as { student_id: string; profiles: { full_name: string } | null };
    if (!seen.has(r.student_id)) {
      seen.set(r.student_id, { student_id: r.student_id, full_name: r.profiles?.full_name ?? "Student" });
    }
  }
  return [...seen.values()];
}

export async function findStudentByCode(code: string) {
  const { data, error } = await supabase.rpc("find_student_by_code", { _code: code.trim().toUpperCase() });
  if (error) throw error;
  return ((data ?? [])[0] as { student_id: string; full_name: string } | undefined) ?? null;
}