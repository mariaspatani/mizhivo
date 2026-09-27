import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { n as playButtonVariants } from "./PlayButton-CO8SFB1U.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.index-DBC1KBkP.js
var import_jsx_runtime = require_jsx_runtime();
var studentCards = [
	{
		to: "/student/materials",
		emoji: "📚",
		title: "Study Materials",
		subtitle: "Read, watch and learn with colourful lessons",
		tone: "bg-sky/15",
		hoverTone: "hover:bg-sky/25"
	},
	{
		to: "/student/practice",
		emoji: "🎮",
		title: "Practice Zone",
		subtitle: "Fun games to master every skill",
		tone: "bg-coral/15",
		hoverTone: "hover:bg-coral/25"
	},
	{
		to: "/student/assessments",
		emoji: "📝",
		title: "Assessments",
		subtitle: "Gentle quizzes that never rush you",
		tone: "bg-sun/20",
		hoverTone: "hover:bg-sun/30"
	},
	{
		to: "/student/ai-teacher",
		emoji: "🌈",
		title: "Lumi",
		subtitle: "Chat, learn and ask anything",
		tone: "bg-grape/15",
		hoverTone: "hover:bg-grape/25"
	},
	{
		to: "/student/achievements",
		emoji: "🏆",
		title: "Rewards",
		subtitle: "Stars, badges and treasure to collect",
		tone: "bg-sun/25",
		hoverTone: "hover:bg-sun/35"
	},
	{
		to: "/student/progress",
		emoji: "📊",
		title: "Progress",
		subtitle: "See how much you've grown",
		tone: "bg-mint/20",
		hoverTone: "hover:bg-mint/30"
	},
	{
		to: "/student/accessibility",
		emoji: "⚙️",
		title: "Accessibility",
		subtitle: "Make AbleVerse feel just right for you",
		tone: "bg-grape/10",
		hoverTone: "hover:bg-grape/20"
	}
];
function StudentHome() {
	const { profile, student } = useAuth();
	const name = profile?.full_name ?? "Aarav";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-[image:var(--gradient-fresh)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-20 -right-12 size-56 rounded-full bg-white/40 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-24 -left-10 size-60 rounded-full bg-sky/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "✨"
									}), " Welcome back!"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl",
									children: [
										"Hi ",
										name,
										"! Ready for today's adventure?"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 max-w-xl text-lg text-muted-foreground",
									children: "Lumi has a fun plan ready. Pick a zone below and let's start exploring!"
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["⭐ ", student?.stars ?? 120]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Stars"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["🔥 ", student?.streak_days ?? 3]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Day streak"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["🌈 ", student?.rainbow_points ?? 45]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Rainbow pts"
										})]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/student/ai-teacher",
								className: playButtonVariants({ tone: "grape" }),
								children: "🌈 Chat with Lumi"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/student/practice",
								className: playButtonVariants({ tone: "mint" }),
								children: "🎯 Start practicing"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🗺️",
				title: "Choose your zone",
				subtitle: "Tap any card to explore — there's magic everywhere!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
				children: studentCards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: {
						opacity: 0,
						y: 16
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						delay: i * .06,
						type: "spring",
						stiffness: 220
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: card.to,
						className: "block h-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							className: cn("group h-full transition-all hover:-translate-y-2 cursor-pointer", card.tone, card.hoverTone),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block text-5xl animate-float",
									style: { animationDelay: `${i * .15}s` },
									"aria-hidden": "true",
									children: card.emoji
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
									children: ["Explore ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "→"
									})]
								})
							]
						})
					})
				}, card.to))
			})
		]
	});
}
//#endregion
export { StudentHome as component };
