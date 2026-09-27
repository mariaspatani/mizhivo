import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { a as fetchAssessments, i as fetchAssessmentResults, l as notifyParents, p as unlockAchievement, u as rewardStudent } from "./data-DDdSKD_8.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.assessments-kw3XJQ9L.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Assessments() {
	const { student, refresh } = useAuth();
	const studentId = student?.user_id;
	const { data: assessments = [] } = useQuery({
		queryKey: ["assessments"],
		queryFn: fetchAssessments
	});
	const { data: results = [], refetch } = useQuery({
		queryKey: ["assessment-results", studentId],
		enabled: Boolean(studentId),
		queryFn: () => fetchAssessmentResults(studentId)
	});
	const [active, setActive] = (0, import_react.useState)(null);
	const [answers, setAnswers] = (0, import_react.useState)([]);
	const [percent, setPercent] = (0, import_react.useState)(null);
	async function submit() {
		if (!active) return;
		const total = active.questions.length;
		const score = active.questions.reduce((sum, q, i) => answers[i] === q.answer ? sum + 1 : sum, 0);
		const pct = Math.round(score / Math.max(1, total) * 100);
		setPercent(pct);
		if (!studentId) return;
		await supabase.from("assessment_results").insert({
			student_id: studentId,
			assessment_slug: active.slug,
			category: active.category,
			title: active.title,
			score,
			total,
			percent: pct,
			details: { answers }
		});
		await rewardStudent(studentId, 4, 20);
		await unlockAchievement(studentId, "assessment-explorer");
		await notifyParents(studentId, "Assessment completed 📝", `${active.title}: ${pct}%`);
		await refresh();
		await refetch();
	}
	if (active) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: percent !== null }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: active.emoji,
				title: active.title,
				subtitle: active.description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: percent === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "grid gap-6",
				children: active.questions.map((q, qi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-display text-lg font-extrabold",
					children: [
						qi + 1,
						". ",
						q.q
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-2 sm:grid-cols-2",
					children: q.options.map((opt, oi) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setAnswers((a) => {
							const next = [...a];
							next[qi] = oi;
							return next;
						}),
						className: cn("min-h-14 rounded-[1.25rem] bg-card px-4 font-bold", answers[qi] === oi && "bg-sky text-primary-foreground"),
						children: opt
					}, opt))
				})] }, q.q))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: "mint",
					onClick: () => void submit(),
					children: "Finish assessment ✅"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: "glass",
					onClick: () => setActive(null),
					children: "Back"
				})]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-5xl font-extrabold",
						children: [percent, "%"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-lg font-bold text-muted-foreground",
						children: "Lumi will use this to plan your practice. 🌈"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sky",
						className: "mt-6",
						onClick: () => {
							setActive(null);
							setAnswers([]);
							setPercent(null);
						},
						children: "Done"
					})
				]
			}) })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "📝",
				title: "Assessments",
				subtitle: "A short check so Lumi knows how to help you."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: assessments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setActive(a);
						setAnswers([]);
						setPercent(null);
					},
					className: "glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-4xl",
							"aria-hidden": "true",
							children: a.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-3 font-display text-lg font-extrabold",
							children: a.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm font-semibold text-muted-foreground",
							children: a.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-extrabold",
							children: a.category
						})
					]
				}, a.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Your past results"
			}), results.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2",
				children: results.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.title,
						" · ",
						r.category
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.percent,
						"% · ",
						new Date(r.created_at).toLocaleDateString()
					] })]
				}, r.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "No assessments yet — try one above!"
			})] })
		]
	});
}
//#endregion
export { Assessments as component };
