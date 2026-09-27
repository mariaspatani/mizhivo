import { t as supabase } from "./client-BJcV9zA7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher-CpBzbvgZ.js
/** Students a teacher has already assigned work to (their roster). */
async function fetchTeacherRoster(teacherId) {
	const { data, error } = await supabase.from("assignments").select("student_id, profiles:student_id(full_name)").eq("assigned_by", teacherId);
	if (error) throw error;
	const seen = /* @__PURE__ */ new Map();
	for (const row of data ?? []) {
		const r = row;
		if (!seen.has(r.student_id)) seen.set(r.student_id, {
			student_id: r.student_id,
			full_name: r.profiles?.full_name ?? "Student"
		});
	}
	return [...seen.values()];
}
async function findStudentByCode(code) {
	const { data, error } = await supabase.rpc("find_student_by_code", { _code: code.trim().toUpperCase() });
	if (error) throw error;
	return (data ?? [])[0] ?? null;
}
//#endregion
export { findStudentByCode as n, fetchTeacherRoster as t };
