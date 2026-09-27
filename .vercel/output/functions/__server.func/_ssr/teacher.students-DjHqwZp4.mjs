import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { i as fetchAssessmentResults, m as weakestSkills, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
import { n as findStudentByCode, t as fetchTeacherRoster } from "./teacher-CpBzbvgZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.students-DjHqwZp4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TeacherStudents() {
	const { user } = useAuth();
	const teacherId = user?.id;
	const [code, setCode] = (0, import_react.useState)("");
	const [found, setFound] = (0, import_react.useState)(null);
	const { data: roster = [] } = useQuery({
		queryKey: ["teacher-roster", teacherId],
		enabled: Boolean(teacherId),
		queryFn: () => fetchTeacherRoster(teacherId)
	});
	const { data: summaries = [] } = useQuery({
		queryKey: ["teacher-student-summaries", roster.map((r) => r.student_id).join(",")],
		enabled: roster.length > 0,
		queryFn: async () => Promise.all(roster.map(async (s) => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(s.student_id), fetchAssessmentResults(s.student_id)]);
			return {
				student: s,
				activities: practice.length,
				average: practice.length ? Math.round(practice.reduce((sum, r) => sum + r.accuracy, 0) / practice.length) : 0,
				focus: weakestSkills(computeSkillScores(practice, assessments), 2)
			};
		}))
	});
	async function lookup() {
		try {
			const match = await findStudentByCode(code);
			if (!match) {
				toast.error("No student found with that code.");
				setFound(null);
				return;
			}
			setFound(match);
			toast.success(`Found ${match.full_name}. Assign work to add them to your roster.`);
		} catch {
			toast.error("Lookup failed. Please try again.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🧒",
				title: "Students",
				subtitle: "Look up a learner with their Family Connection Code."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-extrabold",
					children: "Find a student"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-wrap items-center gap-3",
					onSubmit: (e) => {
						e.preventDefault();
						lookup();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "student-code",
							className: "sr-only",
							children: "Connection code"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "student-code",
							value: code,
							onChange: (e) => setCode(e.target.value.toUpperCase()),
							maxLength: 6,
							placeholder: "ABC123",
							className: "min-h-14 w-48 rounded-full bg-card px-6 font-display text-2xl font-extrabold tracking-[0.25em] outline-none focus-visible:outline-3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "sky",
							type: "submit",
							children: "Look up"
						})
					]
				}),
				found ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 rounded-2xl bg-mint/25 px-4 py-3 font-bold",
					children: [
						found.full_name,
						" — ID ",
						found.student_id
					]
				}) : null
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "My roster"
			}), summaries.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3",
				children: summaries.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl bg-card px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-lg font-extrabold",
						children: s.student.full_name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-muted-foreground",
						children: [
							s.activities,
							" activities · ",
							s.average,
							"% average ·",
							" ",
							s.focus.length ? `focus: ${s.focus.map((f) => f.skill).join(", ")}` : "no data yet"
						]
					})]
				}, s.student.student_id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "Your roster fills up as soon as you assign work to a student."
			})] })
		]
	});
}
//#endregion
export { TeacherStudents as component };
