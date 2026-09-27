import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { s as fetchLinkedChildren, t as acceptedChildren } from "./family-BUNR9Ahd.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { f as totalStudyMinutes, h as weeklySeries, i as fetchAssessmentResults, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.progress-BF62ukPN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ParentProgress() {
	const { user } = useAuth();
	const parentId = user?.id;
	const [selected, setSelected] = (0, import_react.useState)(null);
	const { data: children = [] } = useQuery({
		queryKey: ["linked-children", parentId],
		enabled: Boolean(parentId),
		queryFn: () => fetchLinkedChildren(parentId)
	});
	const linked = acceptedChildren(children);
	const childId = selected ?? linked[0]?.student_id ?? null;
	const { data } = useQuery({
		queryKey: ["child-progress", childId],
		enabled: Boolean(childId),
		queryFn: async () => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(childId), fetchAssessmentResults(childId)]);
			return {
				practice,
				assessments
			};
		}
	});
	const practice = data?.practice ?? [];
	const skills = computeSkillScores(practice, data?.assessments ?? []);
	const week = weeklySeries(practice);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "📊",
			title: "Progress",
			subtitle: "Activity, accuracy and skill growth over time."
		}), linked.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-bold text-muted-foreground",
			children: "Connect with your child first to see their progress."
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-3",
				children: linked.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSelected(c.student_id),
					className: cn("min-h-12 rounded-full px-5 font-extrabold", c.student_id === childId ? "bg-sky text-primary-foreground" : "glass text-foreground"),
					children: c.full_name
				}, c.student_id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl font-extrabold",
							children: practice.length
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-muted-foreground",
							children: "Activities"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl font-extrabold",
							children: totalStudyMinutes(practice)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-muted-foreground",
							children: "Minutes"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						className: "text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-3xl font-extrabold",
							children: [practice.length ? Math.round(practice.reduce((s, r) => s + r.accuracy, 0) / practice.length) : 0, "%"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-muted-foreground",
							children: "Average accuracy"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Skill areas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3",
				children: skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.skill }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.samples ? `${s.value}%` : "no data yet" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1 h-4 overflow-hidden rounded-full bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-[image:var(--gradient-cool)]",
						style: { width: `${s.value}%` }
					})
				})] }, s.skill))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Last 7 days"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2",
				children: week.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between rounded-2xl bg-card px-4 py-2 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.day }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						d.activities,
						" activities · ",
						d.accuracy,
						"%"
					] })]
				}, d.day))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Recent activities"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 grid gap-2",
				children: [practice.slice(0, 10).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-2 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.activity_title,
						" · ",
						r.category
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.accuracy,
						"% · ",
						new Date(r.created_at).toLocaleDateString()
					] })]
				}, r.id)), practice.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-muted-foreground",
					children: "No activities yet."
				}) : null]
			})] })
		] })]
	});
}
//#endregion
export { ParentProgress as component };
