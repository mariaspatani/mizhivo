import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { t as ACHIEVEMENT_CATALOG } from "./catalog-DAfBJ_Np.mjs";
import { n as fetchAchievements } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.achievements-B_nUD-zI.js
var import_jsx_runtime = require_jsx_runtime();
function Achievements() {
	const { student } = useAuth();
	const studentId = student?.user_id;
	const { data: unlocked = [] } = useQuery({
		queryKey: ["achievements", studentId],
		enabled: Boolean(studentId),
		queryFn: () => fetchAchievements(studentId)
	});
	const codes = new Set(unlocked.map((u) => u.code));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🏆",
				title: "Reward island",
				subtitle: "Every star you earn makes the island brighter!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Stars",
						value: student?.stars ?? 0,
						emoji: "⭐"
					},
					{
						label: "Rainbow points",
						value: student?.rainbow_points ?? 0,
						emoji: "🌈"
					},
					{
						label: "Day streak",
						value: student?.streak_days ?? 0,
						emoji: "🔥"
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
							className: "text-4xl",
							"aria-hidden": "true",
							animate: { y: [
								0,
								-6,
								0
							] },
							transition: {
								duration: 2.4,
								repeat: Infinity
							},
							children: s.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-display text-3xl font-extrabold",
							children: s.value
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-muted-foreground",
							children: s.label
						})
					]
				}, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Badges"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-4",
				children: ACHIEVEMENT_CATALOG.map((a) => {
					const has = codes.has(a.code);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("rounded-[1.5rem] p-5 text-center", has ? "bg-[image:var(--gradient-warm)] text-sun-foreground" : "bg-card opacity-60"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-4xl",
								"aria-hidden": "true",
								children: has ? a.emoji : "🔒"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-display font-extrabold",
								children: a.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold",
								children: has ? "Unlocked!" : "Keep going"
							})
						]
					}, a.code);
				})
			})] })
		]
	});
}
//#endregion
export { Achievements as component };
