import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { r as Volume2 } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { o as fetchMaterials } from "./data-DDdSKD_8.mjs";
import { i as speak } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.materials-CUjjM651.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	{
		id: "articles",
		label: "Articles",
		emoji: "📄"
	},
	{
		id: "videos",
		label: "Videos",
		emoji: "🎬"
	},
	{
		id: "flashcards",
		label: "Flashcards",
		emoji: "🃏"
	},
	{
		id: "audio",
		label: "Audio Stories",
		emoji: "🎧"
	}
];
var DEMO_VIDEOS = [
	{
		id: "v1",
		emoji: "🎬",
		title: "The Letter A",
		desc: "Learn the letter A with fun animations!",
		duration: "3 min",
		category: "Phonics"
	},
	{
		id: "v2",
		emoji: "🔢",
		title: "Counting to 10",
		desc: "Count with Lumi step by step!",
		duration: "4 min",
		category: "Maths"
	},
	{
		id: "v3",
		emoji: "🎨",
		title: "Colours of the Rainbow",
		desc: "Discover all the colours together.",
		duration: "2 min",
		category: "Art"
	},
	{
		id: "v4",
		emoji: "🐾",
		title: "Animal Sounds",
		desc: "Moo, Woof, Meow — who says what?",
		duration: "3 min",
		category: "Science"
	}
];
var DEMO_FLASHCARDS = [
	{
		id: "f1",
		front: "🍎 Apple",
		back: "A red fruit. Starts with A.",
		color: "bg-coral/20"
	},
	{
		id: "f2",
		front: "🐘 Elephant",
		back: "A big grey animal with a long trunk.",
		color: "bg-sky/20"
	},
	{
		id: "f3",
		front: "🌙 Moon",
		back: "We see the moon at night.",
		color: "bg-grape/15"
	},
	{
		id: "f4",
		front: "🌈 Rainbow",
		back: "Red, Orange, Yellow, Green, Blue, Indigo, Violet.",
		color: "bg-sun/20"
	},
	{
		id: "f5",
		front: "🔢 3 + 2 = ?",
		back: "5 ⭐ Great job!",
		color: "bg-mint/20"
	},
	{
		id: "f6",
		front: "🐝 Bee",
		back: "Makes honey and lives in a hive.",
		color: "bg-sun/15"
	}
];
var DEMO_AUDIO = [
	{
		id: "a1",
		emoji: "🌙",
		title: "The Sleepy Star",
		desc: "A calming bedtime story.",
		duration: "5 min",
		text: "Once upon a time, a little star was tired after shining all day. She closed her eyes and floated gently to sleep. The moon sang her a soft lullaby. 🌙✨"
	},
	{
		id: "a2",
		emoji: "🦁",
		title: "The Kind Lion",
		desc: "A story about being brave and kind.",
		duration: "4 min",
		text: "Leo the lion had the loudest roar in the jungle. But one day, a small mouse was scared. Leo spoke softly instead: 'Don't worry, I am your friend.' 🦁💛"
	},
	{
		id: "a3",
		emoji: "🌈",
		title: "The Rainbow Garden",
		desc: "Every flower is different — and beautiful!",
		duration: "6 min",
		text: "In the rainbow garden, every flower was a different colour. The red rose danced with the yellow sunflower. The purple violet whispered to the blue forget-me-not. Together, they made the most beautiful garden. 🌈🌸"
	}
];
function Flashcard({ card }) {
	const [side, setSide] = (0, import_react.useState)("front");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setSide((s) => s === "front" ? "back" : "front"),
		className: cn("rounded-[1.5rem] p-6 text-center transition hover:-translate-y-1 w-full border-2 border-transparent", card.color, side === "back" && "ring-2 ring-sky/40"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-xl font-extrabold text-foreground",
			children: side === "front" ? card.front : card.back
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs font-bold text-muted-foreground",
			children: side === "front" ? "Tap to reveal →" : "← Tap to flip back"
		})]
	});
}
function AudioStoryCard({ story }) {
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass rounded-[1.5rem] p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-4xl",
						"aria-hidden": "true",
						children: story.emoji
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-lg font-extrabold",
							children: story.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold text-muted-foreground",
							children: [
								story.desc,
								" · ",
								story.duration
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Listen to ${story.title}`,
						onClick: () => speak(story.text, "en"),
						className: "grid size-12 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-sky hover:text-primary-foreground shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							className: "size-5",
							"aria-hidden": "true"
						})
					})
				]
			}),
			expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 rounded-2xl bg-card p-4 text-base font-semibold leading-relaxed text-foreground",
				children: story.text
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setExpanded((v) => !v),
				className: "mt-3 text-sm font-extrabold text-primary hover:underline",
				children: expanded ? "Hide story ▲" : "Read along ▼"
			})
		]
	});
}
function Materials() {
	const { data: materials = [], isLoading } = useQuery({
		queryKey: ["materials"],
		queryFn: fetchMaterials
	});
	const [open, setOpen] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("articles");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "📖",
				title: "Study materials",
				subtitle: "Short, gentle lessons with pictures and sound."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setTab(t.id);
						setOpen(null);
					},
					className: cn("inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-sm transition", tab === t.id ? "bg-sky text-primary-foreground shadow-md" : "bg-card text-foreground hover:bg-accent"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: t.emoji
						}),
						" ",
						t.label
					]
				}, t.id))
			}),
			tab === "articles" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-bold text-muted-foreground",
				children: "Loading lessons…"
			}) : null, open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-2xl font-extrabold",
						children: [
							open.emoji,
							" ",
							open.title
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "glass",
						onClick: () => setOpen(null),
						children: "← Back to list"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-bold text-grape",
					children: open.title_ml
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: open.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: (open.content ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-4 rounded-[1.25rem] bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-4xl",
								"aria-hidden": "true",
								children: c.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-display text-lg font-extrabold",
									children: c.word
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-bold text-muted-foreground",
									children: c.ml
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Hear ${c.word}`,
								onClick: () => speak(c.word, "en"),
								className: "grid size-12 place-items-center rounded-full bg-accent text-accent-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "size-5",
									"aria-hidden": "true"
								})
							})
						]
					}, c.word))
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: materials.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen(m),
					className: "glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-4xl",
							"aria-hidden": "true",
							children: m.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-3 font-display text-lg font-extrabold",
							children: m.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-grape",
							children: m.title_ml
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm font-semibold text-muted-foreground",
							children: m.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm font-extrabold text-foreground",
							children: [
								m.category,
								" · ",
								m.difficulty,
								" · ",
								m.minutes,
								" min"
							]
						})
					]
				}, m.id))
			})] }) : null,
			tab === "videos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: DEMO_VIDEOS.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass rounded-[1.5rem] p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-4xl",
							"aria-hidden": "true",
							children: v.emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-extrabold",
								children: v.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-muted-foreground",
								children: v.desc
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs font-bold text-foreground",
								children: [
									v.category,
									" · ",
									v.duration
								]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex items-center justify-center h-28 rounded-2xl bg-card text-4xl font-extrabold text-muted-foreground select-none",
						children: "▶️ Coming Soon"
					})]
				}, v.id))
			}) : null,
			tab === "flashcards" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: DEMO_FLASHCARDS.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flashcard, { card }, card.id))
			}) : null,
			tab === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4",
				children: DEMO_AUDIO.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioStoryCard, { story }, story.id))
			}) : null
		]
	});
}
//#endregion
export { Materials as component };
