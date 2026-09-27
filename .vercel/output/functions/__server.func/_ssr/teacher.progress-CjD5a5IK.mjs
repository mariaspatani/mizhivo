import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { f as totalStudyMinutes, i as fetchAssessmentResults, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
import { t as fetchTeacherRoster } from "./teacher-CpBzbvgZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.progress-CjD5a5IK.js
var import_jsx_runtime = require_jsx_runtime();
function TeacherProgress() {
	const { user } = useAuth();
	const teacherId = user?.id;
	const { data: roster = [] } = useQuery({
		queryKey: ["teacher-roster", teacherId],
		enabled: Boolean(teacherId),
		queryFn: () => fetchTeacherRoster(teacherId)
	});
	const { data: rows = [] } = useQuery({
		queryKey: ["teacher-progress", roster.map((r) => r.student_id).join(",")],
		enabled: roster.length > 0,
		queryFn: async () => Promise.all(roster.map(async (s) => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(s.student_id), fetchAssessmentResults(s.student_id)]);
			return {
				student: s,
				activities: practice.length,
				minutes: totalStudyMinutes(practice),
				skills: computeSkillScores(practice, assessments)
			};
		}))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "📊",
			title: "Class progress",
			subtitle: "Skill areas across every learner on your roster."
		}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-bold text-muted-foreground",
			children: "Assign work to a student to build your roster."
		}) }) : rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: r.student.full_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-bold text-muted-foreground",
				children: [
					r.activities,
					" activities · ",
					r.minutes,
					" minutes"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2",
				children: r.skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.skill }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.samples ? `${s.value}%` : "no data" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1 h-3 overflow-hidden rounded-full bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-[image:var(--gradient-cool)]",
						style: { width: `${s.value}%` }
					})
				})] }, s.skill))
			})
		] }, r.student.student_id))]
	});
}
//#endregion
export { TeacherProgress as component };
