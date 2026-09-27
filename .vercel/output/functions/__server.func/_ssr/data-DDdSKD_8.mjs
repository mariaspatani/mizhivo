import { t as supabase } from "./client-BJcV9zA7.mjs";
import { o as SKILLS, t as ACHIEVEMENT_CATALOG } from "./catalog-DAfBJ_Np.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/data-DDdSKD_8.js
async function fetchMaterials() {
	const { data, error } = await supabase.from("study_materials").select("*").order("category");
	if (error) throw error;
	return data ?? [];
}
async function fetchActivities() {
	const { data, error } = await supabase.from("activities").select("*").order("title");
	if (error) throw error;
	return data ?? [];
}
async function fetchAssessments() {
	const { data, error } = await supabase.from("assessments").select("*").order("category");
	if (error) throw error;
	return data ?? [];
}
async function fetchPracticeResults(studentId) {
	const { data, error } = await supabase.from("practice_results").select("*").eq("student_id", studentId).order("created_at", { ascending: false });
	if (error) throw error;
	return data ?? [];
}
async function fetchAssessmentResults(studentId) {
	const { data, error } = await supabase.from("assessment_results").select("*").eq("student_id", studentId).order("created_at", { ascending: false });
	if (error) throw error;
	return data ?? [];
}
async function fetchAchievements(studentId) {
	const { data, error } = await supabase.from("achievements").select("*").eq("student_id", studentId).order("unlocked_at", { ascending: false });
	if (error) throw error;
	return data ?? [];
}
async function notify(userId, title, body, kind = "info") {
	await supabase.from("notifications").insert({
		user_id: userId,
		title,
		body,
		kind
	});
}
/** Notifies every connected parent of a student. */
async function notifyParents(studentId, title, body) {
	const { data } = await supabase.from("family_connections").select("parent_id").eq("student_id", studentId).eq("status", "accepted");
	for (const row of data ?? []) await notify(row.parent_id, title, body, "child-activity");
}
async function unlockAchievement(studentId, code) {
	const meta = ACHIEVEMENT_CATALOG.find((a) => a.code === code);
	if (!meta) return false;
	const { error } = await supabase.from("achievements").insert({
		student_id: studentId,
		code: meta.code,
		title: meta.title,
		emoji: meta.emoji
	});
	if (error) return false;
	await notify(studentId, `Achievement unlocked ${meta.emoji}`, meta.title, "achievement");
	await notifyParents(studentId, "New achievement 🏆", `${meta.title} unlocked`);
	return true;
}
/** Adds stars + rainbow points and keeps the daily streak up to date. */
async function rewardStudent(studentId, stars, points) {
	const { data } = await supabase.from("student_profiles").select("stars, rainbow_points, streak_days, last_active_date").eq("user_id", studentId).maybeSingle();
	if (!data) return null;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const yesterday = (/* @__PURE__ */ new Date(Date.now() - 864e5)).toISOString().slice(0, 10);
	const last = data.last_active_date;
	let streak = data.streak_days;
	if (last !== today) streak = last === yesterday ? streak + 1 : 1;
	const next = {
		stars: data.stars + stars,
		rainbow_points: data.rainbow_points + points,
		streak_days: streak,
		last_active_date: today
	};
	await supabase.from("student_profiles").update(next).eq("user_id", studentId);
	if (streak >= 5) await unlockAchievement(studentId, "streak-5");
	return next;
}
/** Blends assessment percentages with practice accuracy per skill area. */
function computeSkillScores(practice, assessments) {
	return SKILLS.map((skill) => {
		const p = practice.filter((r) => r.category === skill);
		const a = assessments.filter((r) => r.category === skill);
		const values = [...p.map((r) => r.accuracy), ...a.map((r) => r.percent)];
		return {
			skill,
			value: values.length ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length) : 0,
			samples: values.length
		};
	});
}
function weakestSkills(scores, count = 3) {
	return scores.filter((s) => s.samples > 0).sort((a, b) => a.value - b.value).slice(0, count);
}
function strongestSkills(scores, count = 3) {
	return scores.filter((s) => s.samples > 0).sort((a, b) => b.value - a.value).slice(0, count);
}
function totalStudyMinutes(practice) {
	return Math.round(practice.reduce((sum, r) => sum + r.duration_seconds, 0) / 60);
}
function weeklySeries(practice) {
	return Array.from({ length: 7 }, (_, i) => {
		const date = /* @__PURE__ */ new Date(Date.now() - (6 - i) * 864e5);
		return {
			key: date.toISOString().slice(0, 10),
			label: date.toLocaleDateString(void 0, { weekday: "short" })
		};
	}).map((day) => {
		const rows = practice.filter((r) => r.created_at.slice(0, 10) === day.key);
		const accuracy = rows.length ? Math.round(rows.reduce((s, r) => s + r.accuracy, 0) / rows.length) : 0;
		return {
			day: day.label,
			activities: rows.length,
			accuracy
		};
	});
}
//#endregion
export { fetchAssessments as a, notify as c, strongestSkills as d, totalStudyMinutes as f, weeklySeries as h, fetchAssessmentResults as i, notifyParents as l, weakestSkills as m, fetchAchievements as n, fetchMaterials as o, unlockAchievement as p, fetchActivities as r, fetchPracticeResults as s, computeSkillScores as t, rewardStudent as u };
