import { supabase } from "@/integrations/supabase/client";

export type LinkedChild = { id: string; student_id: string; status: string; full_name: string };

/** Children linked to the signed-in parent, with their display names. */
export async function fetchLinkedChildren(parentId: string): Promise<LinkedChild[]> {
  const { data, error } = await supabase
    .from("family_connections")
    .select("id, student_id, status, profiles:student_id(full_name)")
    .eq("parent_id", parentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => {
    const r = row as unknown as {
      id: string;
      student_id: string;
      status: string;
      profiles: { full_name: string } | null;
    };
    return {
      id: r.id,
      student_id: r.student_id,
      status: r.status,
      full_name: r.profiles?.full_name ?? "Child",
    };
  });
}

export function acceptedChildren(children: LinkedChild[]) {
  return children.filter((c) => c.status === "accepted");
}