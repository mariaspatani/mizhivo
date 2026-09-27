import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { s as fetchLinkedChildren, t as acceptedChildren } from "./family-BUNR9Ahd.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { d as strongestSkills, f as totalStudyMinutes, i as fetchAssessmentResults, m as weakestSkills, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.reports-Clh4HbiK.js
var import_jsx_runtime = require_jsx_runtime();
function ParentReports() {
	const { user } = useAuth();
	const parentId = user?.id;
	const { data: children = [] } = useQuery({
		queryKey: ["linked-children", parentId],
		enabled: Boolean(parentId),
		queryFn: () => fetchLinkedChildren(parentId)
	});
	const linked = acceptedChildren(children);
	const { data: reports = [] } = useQuery({
		queryKey: ["parent-reports", linked.map((c) => c.student_id).join(",")],
		enabled: linked.length > 0,
		queryFn: async () => Promise.all(linked.map(async (child) => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(child.student_id), fetchAssessmentResults(child.student_id)]);
			const skills = computeSkillScores(practice, assessments);
			return {
				child,
				activities: practice.length,
				minutes: totalStudyMinutes(practice),
				average: practice.length ? Math.round(practice.reduce((s, r) => s + r.accuracy, 0) / practice.length) : 0,
				best: strongestSkills(skills, 2),
				focus: weakestSkills(skills, 2),
				assessments: assessments.length
			};
		}))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "📄",
			title: "Learning reports",
			subtitle: "A simple summary you can print or share with a teacher or therapist.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
				tone: "sky",
				onClick: () => window.print(),
				children: "Print report 🖨️"
			})
		}), linked.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-bold text-muted-foreground",
			children: "Connect with your child to generate a report."
		}) }) : reports.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl font-extrabold",
				children: r.child.full_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-muted-foreground",
				children: ["Generated ", (/* @__PURE__ */ new Date()).toLocaleDateString()]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 grid gap-2 font-bold",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-card px-4 py-3",
						children: [
							"🎯 ",
							r.activities,
							" practice activities completed"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-card px-4 py-3",
						children: [
							"📝 ",
							r.assessments,
							" assessments completed"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-card px-4 py-3",
						children: [
							"⏱️ ",
							r.minutes,
							" minutes of learning time"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-card px-4 py-3",
						children: [
							"✅ ",
							r.average,
							"% average accuracy"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-mint/25 px-4 py-3",
						children: ["💪 Strengths: ", r.best.length ? r.best.map((b) => b.skill).join(", ") : "still gathering data"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-sun/25 px-4 py-3",
						children: ["🌱 Suggested focus: ", r.focus.length ? r.focus.map((b) => b.skill).join(", ") : "still gathering data"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm font-semibold text-muted-foreground",
				children: "This report describes learning activity only. It is not a diagnosis or clinical assessment."
			})
		] }, r.child.id))]
	});
}
//#endregion
export { ParentReports as component };
