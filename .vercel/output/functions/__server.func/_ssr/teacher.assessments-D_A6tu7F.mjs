import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { a as fetchAssessments, i as fetchAssessmentResults } from "./data-DDdSKD_8.mjs";
import { t as fetchTeacherRoster } from "./teacher-CpBzbvgZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.assessments-D_A6tu7F.js
var import_jsx_runtime = require_jsx_runtime();
function TeacherAssessments() {
	const { user } = useAuth();
	const teacherId = user?.id;
	const { data: library = [] } = useQuery({
		queryKey: ["assessments"],
		queryFn: fetchAssessments
	});
	const { data: roster = [] } = useQuery({
		queryKey: ["teacher-roster", teacherId],
		enabled: Boolean(teacherId),
		queryFn: () => fetchTeacherRoster(teacherId)
	});
	const { data: results = [] } = useQuery({
		queryKey: ["teacher-assessment-results", roster.map((r) => r.student_id).join(",")],
		enabled: roster.length > 0,
		queryFn: async () => Promise.all(roster.map(async (s) => ({
			student: s,
			rows: await fetchAssessmentResults(s.student_id)
		})))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "📝",
				title: "Assessments",
				subtitle: "The shared library and your learners' results."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Library"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2 sm:grid-cols-2",
				children: library.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl bg-card px-4 py-3 font-bold",
					children: [
						a.emoji,
						" ",
						a.title,
						" · ",
						a.category
					]
				}, a.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Learner results"
			}), results.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-4",
				children: results.map(({ student, rows }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg font-extrabold",
					children: student.full_name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 grid gap-2",
					children: rows.length ? rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-2 font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							r.percent,
							"% · ",
							new Date(r.created_at).toLocaleDateString()
						] })]
					}, r.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted-foreground",
						children: "No results yet."
					})
				})] }, student.student_id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "Assign work to a student to start seeing results."
			})] })
		]
	});
}
//#endregion
export { TeacherAssessments as component };
