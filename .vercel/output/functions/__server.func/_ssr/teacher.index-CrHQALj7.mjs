import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader, n as Badge } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.index-CrHQALj7.js
var import_jsx_runtime = require_jsx_runtime();
var teacherCards = [
	{
		to: "/teacher/students",
		emoji: "🧒",
		title: "Students",
		subtitle: "Your class roster with individual paces",
		tone: "bg-sky/15"
	},
	{
		to: "/teacher/assignments",
		emoji: "📋",
		title: "Assignments",
		subtitle: "Create and share inclusive activities",
		tone: "bg-mint/20"
	},
	{
		to: "/teacher/assessments",
		emoji: "📝",
		title: "Assessments",
		subtitle: "Gentle evaluations with reports",
		tone: "bg-sun/20"
	},
	{
		to: "/teacher/progress",
		emoji: "📊",
		title: "Progress Reports",
		subtitle: "Class and individual insights",
		tone: "bg-grape/15"
	},
	{
		to: "/teacher/messages",
		emoji: "💬",
		title: "Messages",
		subtitle: "Connect with parents and therapists",
		tone: "bg-coral/15"
	},
	{
		to: "/teacher/classes",
		emoji: "👩‍🏫",
		title: "Human Teacher Support",
		subtitle: "Live help from inclusive educators",
		tone: "bg-grape/10",
		soon: true
	}
];
function TeacherHome() {
	const { profile } = useAuth();
	const name = profile?.full_name ?? "Educator";
	const firstName = name.split(" ")[0] ?? name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-grape/10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-20 -right-16 size-60 rounded-full bg-sun/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-20 -left-10 size-56 rounded-full bg-sky/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "🎓"
								}), " Teacher & Therapist Workspace"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl",
								children: [
									"Hello, ",
									firstName,
									" 👋"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-xl text-lg text-muted-foreground",
								children: "Your inclusive classroom command centre. Tools for every child, every ability."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-3 lg:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-4 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-3xl font-extrabold text-foreground",
										children: "🧒 12"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs font-bold text-muted-foreground",
										children: "Students"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-4 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-3xl font-extrabold text-foreground",
										children: "🏫 2"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs font-bold text-muted-foreground",
										children: "Classes"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-4 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-3xl font-extrabold text-foreground",
										children: "📋 8"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs font-bold text-muted-foreground",
										children: "Assignments"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-4 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-3xl font-extrabold text-foreground",
										children: "✅ 3"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs font-bold text-muted-foreground",
										children: "Completed"
									})]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🌈",
				title: "Your Teacher Dashboard",
				subtitle: "All the tools for inclusive teaching, beautifully in one place."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: teacherCards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: {
						opacity: 0,
						y: 16
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						delay: i * .05,
						type: "spring",
						stiffness: 220
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: card.to,
						className: "block h-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							className: cn("group relative h-full cursor-pointer transition-all hover:-translate-y-1.5", card.tone),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-4xl",
										"aria-hidden": "true",
										children: card.emoji
									}), card.soon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-gradient-to-r from-coral to-grape border-0 font-extrabold text-white",
										children: "Coming Soon"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "border-border/60 bg-card/60 font-extrabold text-muted-foreground",
										children: "Preview"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-4 font-display text-xl font-extrabold text-foreground",
									children: card.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm font-bold text-muted-foreground",
									children: card.subtitle
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary group-hover:gap-3 transition-all",
									children: ["Open ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "→"
									})]
								})
							]
						})
					})
				}, `${card.to}-${card.title}`))
			})
		]
	});
}
//#endregion
export { TeacherHome as component };
