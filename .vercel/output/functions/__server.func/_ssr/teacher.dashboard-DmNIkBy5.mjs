import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as AnimatePresence, i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as X } from "../_libs/lucide-react.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader, n as Badge } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.dashboard-DmNIkBy5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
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
var MODAL_CONFIG = {
	lesson: {
		title: "Create Lesson Plan",
		emoji: "📚",
		fields: [
			{
				id: "subject",
				label: "Subject",
				placeholder: "e.g. Phonics, Maths, Science"
			},
			{
				id: "grade",
				label: "Grade / Age group",
				placeholder: "e.g. Grade 2, Ages 6-8"
			},
			{
				id: "duration",
				label: "Lesson duration",
				placeholder: "e.g. 30 minutes"
			},
			{
				id: "needs",
				label: "Special support needs in class",
				placeholder: "e.g. Autism, ADHD, Dyslexia"
			},
			{
				id: "notes",
				label: "Any extra notes for Lumi",
				placeholder: "e.g. Focus on visual aids, low-sensory"
			}
		],
		cta: "Generate Lesson Plan ✨"
	},
	worksheet: {
		title: "Generate Worksheet",
		emoji: "📝",
		fields: [
			{
				id: "topic",
				label: "Topic",
				placeholder: "e.g. Addition, Letter A, Animals"
			},
			{
				id: "difficulty",
				label: "Difficulty level",
				placeholder: "e.g. Beginner, Intermediate"
			},
			{
				id: "style",
				label: "Worksheet style",
				placeholder: "e.g. Picture matching, Fill in blanks, Colouring"
			},
			{
				id: "accessibility",
				label: "Accessibility requirements",
				placeholder: "e.g. Large print, dyslexia font"
			}
		],
		cta: "Generate Worksheet ✨"
	},
	schedule: {
		title: "Visual Schedule Builder",
		emoji: "🗓️",
		fields: [
			{
				id: "student",
				label: "Student name (optional)",
				placeholder: "e.g. Aiden"
			},
			{
				id: "day",
				label: "Day / Routine",
				placeholder: "e.g. Monday, Morning routine"
			},
			{
				id: "activities",
				label: "Activities (comma separated)",
				placeholder: "e.g. Circle time, Snack, Reading, Art"
			},
			{
				id: "symbols",
				label: "Symbol style preference",
				placeholder: "e.g. Emojis, Simple pictures, PCS symbols"
			}
		],
		cta: "Build Schedule ✨"
	}
};
function LumiModal({ type, onClose }) {
	const config = MODAL_CONFIG[type];
	const [values, setValues] = (0, import_react.useState)({});
	const [result, setResult] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	function handleChange(id, value) {
		setValues((v) => ({
			...v,
			[id]: value
		}));
	}
	async function generate() {
		setLoading(true);
		await new Promise((r) => setTimeout(r, 1500));
		const demos = {
			lesson: `✅ Lesson Plan Generated!\n\n📚 Subject: ${values["subject"] ?? "Phonics"}\n👥 Grade: ${values["grade"] ?? "Grade 2"}\n⏱️ Duration: ${values["duration"] ?? "30 min"}\n\n🌟 Opening (5 min): Start with a fun warm-up song related to the topic.\n📖 Core Activity (15 min): Use visual flashcards and hands-on materials. Pair verbal explanation with pictures.\n🎨 Creative Practice (7 min): Students draw or match pictures to reinforce learning.\n🌈 Closing (3 min): Celebrate effort, recap key words, share a sticker reward.\n\n♿ Inclusive Notes: Provide fidget tools for ADHD students. Use visual timers. Offer a quiet corner option.`,
			worksheet: `✅ Worksheet Ready!\n\n📝 Topic: ${values["topic"] ?? "Letter A"}\n🎯 Difficulty: ${values["difficulty"] ?? "Beginner"}\n\nSection 1 — Trace the letter:\n[A  A  A  A  A]\n\nSection 2 — Circle the A words:\n🍎 Apple  🐝 Bee  🐜 Ant  🐘 Elephant  🦏 Alligator\n\nSection 3 — Draw something that starts with A:\n[Big drawing box]\n\n🌟 Well done! You're an A-mazing learner!`,
			schedule: `✅ Visual Schedule Created!\n\n🗓️ ${values["day"] ?? "Morning Routine"} for ${values["student"] ?? "the class"}\n\n🌅 1. Good Morning Circle — 5 min\n📚 2. Reading Time — 10 min\n🍎 3. Snack Break — 10 min\n🎨 4. Art Activity — 15 min\n🧘 5. Calm Down Corner — 5 min\n🌈 6. Pack Up & Go — 5 min\n\n💡 Tip: Print and laminate this schedule. Use velcro to let students tick off each step!`
		};
		setResult(demos[type] ?? "✅ Done! Your content is ready.");
		setLoading(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		initial: { opacity: 0 },
		animate: { opacity: 1 },
		exit: { opacity: 0 },
		className: "fixed inset-0 z-50 flex items-center justify-center p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0 bg-black/30",
			onClick: onClose
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
			initial: {
				scale: .92,
				y: 20
			},
			animate: {
				scale: 1,
				y: 0
			},
			exit: {
				scale: .92,
				y: 20
			},
			className: "glass relative w-full max-w-lg rounded-[2rem] p-6 max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close",
					className: "absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-card hover:bg-accent",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 mb-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl",
							"aria-hidden": "true",
							children: config.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-extrabold",
							children: config.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/lumi.png",
							alt: "",
							className: "ml-auto size-10 drop-shadow"
						})
					]
				}),
				!result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4",
					children: [config.fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-extrabold text-foreground",
							children: f.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: f.type ?? "text",
							value: values[f.id] ?? "",
							onChange: (e) => handleChange(f.id, e.target.value),
							placeholder: f.placeholder,
							className: "mt-1.5 w-full rounded-2xl bg-card px-4 py-3 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-sky"
						})]
					}, f.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "grape",
						size: "lg",
						onClick: () => void generate(),
						disabled: loading,
						className: "mt-2 w-full justify-center",
						children: loading ? "Lumi is creating… ✨" : config.cta
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl bg-card p-4 text-sm font-semibold leading-relaxed text-foreground whitespace-pre-wrap",
						children: result
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "mint",
							onClick: () => setResult(null),
							children: "← Try Again"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "sky",
							onClick: onClose,
							children: "✅ Done"
						})]
					})]
				})
			]
		})]
	});
}
function TeacherDashboard() {
	const { profile } = useAuth();
	const name = profile?.full_name ?? "Educator";
	const firstName = name.split(" ")[0] ?? name;
	const [modal, setModal] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-sun/15",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -top-16 -right-10 size-48 rounded-full bg-grape/20 blur-3xl",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid gap-5 lg:grid-cols-[1fr_auto] items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/lumi.png",
							alt: "Lumi",
							className: "size-12 drop-shadow"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-extrabold text-primary",
							children: "🌈 Lumi Classroom Assistant"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-display text-2xl font-extrabold text-foreground",
							children: "Let Lumi do the heavy lifting"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-lg text-sm font-semibold text-muted-foreground",
						children: "Instantly create inclusive lesson plans, accessible worksheets, and visual schedules — powered by Lumi AI, designed for every learner."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3 lg:flex-col",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "grape",
								onClick: () => setModal("lesson"),
								children: "📚 Create Lesson Plan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "sky",
								onClick: () => setModal("worksheet"),
								children: "📝 Generate Worksheet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "mint",
								onClick: () => setModal("schedule"),
								children: "🗓️ Visual Schedule Builder"
							})
						]
					})]
				})]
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
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: modal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LumiModal, {
		type: modal,
		onClose: () => setModal(null)
	}, modal) : null })] });
}
//#endregion
export { TeacherDashboard as component };
