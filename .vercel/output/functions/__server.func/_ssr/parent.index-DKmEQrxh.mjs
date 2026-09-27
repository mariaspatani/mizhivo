import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader, n as Badge } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.index-DKmEQrxh.js
var import_jsx_runtime = require_jsx_runtime();
var parentCards = [
	{
		to: "/parent/children",
		emoji: "🧒",
		title: "Connected Child",
		subtitle: "View and manage your linked children",
		tone: "bg-sky/15"
	},
	{
		to: "/parent/progress",
		emoji: "📊",
		title: "Progress",
		subtitle: "Daily snapshots of learning growth",
		tone: "bg-mint/20"
	},
	{
		to: "/parent/assessments",
		emoji: "📝",
		title: "Assessment Reports",
		subtitle: "Friendly summaries, not spreadsheets",
		tone: "bg-sun/20"
	},
	{
		to: "/parent/ai-assistant",
		emoji: "🌼",
		title: "Lumi for Parents",
		subtitle: "Kind guidance for every question",
		tone: "bg-grape/15"
	},
	{
		to: "/parent/reports",
		emoji: "📅",
		title: "Daily Routine",
		subtitle: "Visual schedule you can both follow",
		tone: "bg-coral/15"
	},
	{
		to: "/parent/progress",
		emoji: "🏆",
		title: "Achievements",
		subtitle: "Celebrate every win, big and small",
		tone: "bg-sun/25"
	},
	{
		to: "/parent/reports",
		emoji: "📄",
		title: "Reports",
		subtitle: "Weekly summaries you can download",
		tone: "bg-mint/25"
	},
	{
		to: "/parent/messages",
		emoji: "💬",
		title: "Messages",
		subtitle: "Chat with teachers and therapists",
		tone: "bg-sky/20"
	},
	{
		to: "/parent/progress",
		emoji: "⚙️",
		title: "Settings",
		subtitle: "Preferences, notifications and profile",
		tone: "bg-grape/10"
	}
];
function ParentHome() {
	const { profile } = useAuth();
	const name = profile?.full_name ?? "Parent";
	const firstName = name.split(" ")[0] ?? name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-mint/15",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-20 -right-16 size-60 rounded-full bg-sky/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-20 -left-10 size-56 rounded-full bg-sun/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "👨‍👩‍👧"
								}), " Parents Corner"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl",
								children: [
									"Welcome, ",
									firstName,
									" 💛"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-xl text-lg text-muted-foreground",
								children: "A gentle, honest view of your child's learning journey. Every small step matters."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 rounded-2xl bg-card/60 px-4 py-3 text-sm font-bold text-muted-foreground",
								children: [
									"💡 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground",
										children: "Heads up:"
									}),
									" AbleVerse never diagnoses. For medical or therapy questions, please speak with a qualified professional."
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🧒"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: "1"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Child linked"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "⭐"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: "120"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Stars this week"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🔥"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: "3"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Day streak"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🎯"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: "12"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Activities done"
										})
									]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🌱",
				title: "Your Parent Dashboard",
				subtitle: "Everything you need, in one warm place. Detailed features are on the way!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: parentCards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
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
							className: cn("group h-full cursor-pointer transition-all hover:-translate-y-1.5", card.tone),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-4xl",
										"aria-hidden": "true",
										children: card.emoji
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-sun/80 text-sun-foreground border-0 font-extrabold",
										children: "Coming in Phase 3"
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
									children: ["Preview ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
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
export { ParentHome as component };
