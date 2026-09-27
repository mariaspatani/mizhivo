import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { s as fetchLinkedChildren, t as acceptedChildren } from "./family-BUNR9Ahd.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { i as fetchAssessmentResults } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.assessments-DBZ4z3Fg.js
var import_jsx_runtime = require_jsx_runtime();
function ParentAssessments() {
	const { user } = useAuth();
	const parentId = user?.id;
	const { data: children = [] } = useQuery({
		queryKey: ["linked-children", parentId],
		enabled: Boolean(parentId),
		queryFn: () => fetchLinkedChildren(parentId)
	});
	const linked = acceptedChildren(children);
	const { data: rows = [] } = useQuery({
		queryKey: ["parent-assessments", linked.map((c) => c.student_id).join(",")],
		enabled: linked.length > 0,
		queryFn: async () => Promise.all(linked.map(async (child) => ({
			child,
			results: await fetchAssessmentResults(child.student_id)
		})))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "📝",
			title: "Assessment results",
			subtitle: "Learning checks, never clinical assessments."
		}), linked.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-bold text-muted-foreground",
			children: "Connect with your child to see their results."
		}) }) : rows.map(({ child, results }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-xl font-extrabold",
			children: child.full_name
		}), results.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2",
			children: results.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					r.title,
					" · ",
					r.category
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					r.score,
					"/",
					r.total,
					" · ",
					r.percent,
					"% · ",
					new Date(r.created_at).toLocaleDateString()
				] })]
			}, r.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-muted-foreground",
			children: "No assessments completed yet."
		})] }, child.id))]
	});
}
//#endregion
export { ParentAssessments as component };
