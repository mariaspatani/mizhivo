import { r as __exportAll } from "../_runtime.mjs";
import { n as __exportAll$1 } from "./server-YFBReizU2.mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/family-BUNR9Ahd.js
var family_BUNR9Ahd_exports = /* @__PURE__ */ __exportAll({
	a: () => family_exports,
	c: () => findFamilyByCode,
	i: () => disconnectConnection,
	l: () => getOrCreateFamily,
	n: () => computeReadingProgress,
	o: () => fetchChildDetails,
	r: () => connectParentToFamily,
	s: () => fetchLinkedChildren,
	t: () => acceptedChildren
});
var family_exports = /* @__PURE__ */ __exportAll$1({
	acceptedChildren: () => acceptedChildren,
	computeReadingProgress: () => computeReadingProgress,
	connectParentToFamily: () => connectParentToFamily,
	disconnectConnection: () => disconnectConnection,
	fetchChildDetails: () => fetchChildDetails,
	fetchLinkedChildren: () => fetchLinkedChildren,
	findFamilyByCode: () => findFamilyByCode,
	generateFamilyCode: () => generateFamilyCode,
	getOrCreateFamily: () => getOrCreateFamily
});
/** Generate an AbleVerse family code: ABL-XXXXXX (6 chars after prefix) */
function generateFamilyCode() {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	let out = "";
	for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * 32)];
	return `ABL-${out}`;
}
/** Children linked to the signed-in parent, with their display names. */
async function fetchLinkedChildren(parentId) {
	const { data, error } = await supabase.from("family_connections").select("id, student_id, family_id, status, connected_at, profiles:student_id(full_name, avatar)").eq("parent_id", parentId).order("created_at", { ascending: false });
	if (error) throw error;
	return (data ?? []).map((row) => {
		const r = row;
		return {
			id: r.id,
			student_id: r.student_id,
			family_id: r.family_id,
			status: r.status,
			connected_at: r.connected_at,
			full_name: r.profiles?.full_name ?? "Child",
			avatar: r.profiles?.avatar ?? null
		};
	});
}
function acceptedChildren(children) {
	return children.filter((c) => c.status === "accepted" || c.status === "pending");
}
/** Fetch family row for a given student (or create one if missing). */
async function getOrCreateFamily(studentId) {
	const { data: existing, error: findErr } = await supabase.from("families").select("*").eq("student_id", studentId).maybeSingle();
	if (findErr) throw findErr;
	if (existing) return existing;
	const code = generateFamilyCode();
	const qrValue = JSON.stringify({ familyCode: code });
	const { data, error } = await supabase.from("families").insert({
		family_code: code,
		student_id: studentId,
		qr_value: qrValue
	}).select("*").single();
	if (error) throw error;
	return data;
}
/** Look up a family by family code. Returns null if not found. */
async function findFamilyByCode(code) {
	const { data, error } = await supabase.rpc("find_family_by_code", { _code: code });
	if (error) return null;
	return (data ?? [])[0] ?? null;
}
/** Connect parent to student via family code. Status auto-accepted. */
async function connectParentToFamily(parentId, familyId, studentId) {
	const existing = await supabase.from("family_connections").select("id, status").eq("parent_id", parentId).eq("student_id", studentId).maybeSingle();
	if (existing.data) {
		if (existing.data.status === "accepted" || existing.data.status === "pending") return {
			alreadyConnected: true,
			connectionId: existing.data.id
		};
		const { error } = await supabase.from("family_connections").update({
			status: "accepted",
			connected_at: (/* @__PURE__ */ new Date()).toISOString(),
			family_id: familyId
		}).eq("id", existing.data.id);
		if (error) throw error;
		return {
			alreadyConnected: false,
			connectionId: existing.data.id
		};
	}
	const { data, error } = await supabase.from("family_connections").insert({
		parent_id: parentId,
		student_id: studentId,
		family_id: familyId,
		status: "accepted",
		connected_at: (/* @__PURE__ */ new Date()).toISOString()
	}).select("id").single();
	if (error) {
		if (error.code === "23505") return {
			alreadyConnected: true,
			connectionId: ""
		};
		throw error;
	}
	return {
		alreadyConnected: false,
		connectionId: data.id
	};
}
/** Disconnect a parent-child connection. */
async function disconnectConnection(connectionId) {
	const { error } = await supabase.from("family_connections").delete().eq("id", connectionId);
	if (error) throw error;
}
/** Fetch rich details about a linked child (for parent dashboard). */
async function fetchChildDetails(studentId) {
	const [profileQ, studentQ, practiceQ] = await Promise.all([
		supabase.from("profiles").select("full_name, avatar").eq("id", studentId).maybeSingle(),
		supabase.from("student_profiles").select("stars, rainbow_points, streak_days, last_active_date, age, preferred_language").eq("user_id", studentId).maybeSingle(),
		supabase.from("practice_results").select("score, total, duration_seconds, created_at").eq("student_id", studentId).order("created_at", { ascending: false }).limit(10)
	]);
	if (profileQ.error || studentQ.error || practiceQ.error) return null;
	const p = profileQ.data;
	const s = studentQ.data;
	const totalScore = (practiceQ.data ?? []).reduce((acc, r) => acc + r.score, 0);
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
		preferred_language: s?.preferred_language ?? "en"
	};
}
/** Compute reading progress percentage from practice results. */
function computeReadingProgress(practice) {
	if (!practice.length) return 0;
	const avg = practice.reduce((acc, r) => acc + r.score / Math.max(1, r.total), 0) / practice.length;
	return Math.round(avg * 100);
}
//#endregion
export { family_BUNR9Ahd_exports as a, findFamilyByCode as c, disconnectConnection as i, getOrCreateFamily as l, computeReadingProgress as n, fetchChildDetails as o, connectParentToFamily as r, fetchLinkedChildren as s, acceptedChildren as t };
