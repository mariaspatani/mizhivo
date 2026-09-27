import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime, a as Trigger2, i as Root2, n as Header, r as Item, t as Content2 } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as AnimatePresence, i as motion, n as useTransform, r as useScroll, t as useReducedMotion } from "../_libs/framer-motion.mjs";
import { n as cn, t as Ambience } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { I as BookA, O as Contrast, R as Accessibility, S as Menu, c as Sun, h as Rocket, j as ChevronDown, n as X, o as Type, u as Sparkles, v as Moon, x as MessageCircleHeart, y as Mic } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-4wntWwXd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var links$1 = [
	{
		label: "Who We Support",
		href: "#support"
	},
	{
		label: "Learning Zones",
		href: "#zones"
	},
	{
		label: "Lumi",
		href: "#buddy"
	},
	{
		label: "Parents",
		href: "#parents"
	},
	{
		label: "Educators",
		href: "#portals"
	},
	{
		label: "FAQ",
		href: "#faq"
	}
];
var toggles = [
	{
		id: "dark",
		label: "Dark mode",
		icon: Moon,
		className: "dark"
	},
	{
		id: "contrast",
		label: "High contrast",
		icon: Contrast,
		className: "high-contrast"
	},
	{
		id: "dyslexia",
		label: "Dyslexia-friendly font",
		icon: BookA,
		className: "dyslexia-mode"
	}
];
function Nav() {
	const navigate = useNavigate();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [panel, setPanel] = (0, import_react.useState)(false);
	const [active, setActive] = (0, import_react.useState)([]);
	const [textScale, setTextScale] = (0, import_react.useState)(100);
	const [listening, setListening] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		for (const t of toggles) root.classList.toggle(t.className, active.includes(t.id));
		root.style.fontSize = `${textScale}%`;
	}, [active, textScale]);
	const toggle = (id) => setActive((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]);
	const startVoice = () => {
		const w = window;
		const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
		if (!Ctor) {
			alert("Voice navigation is not supported in this browser yet.");
			return;
		}
		const recognition = new Ctor();
		recognition.lang = "en-US";
		recognition.onresult = (event) => {
			const said = event.results[0]?.[0]?.transcript?.toLowerCase() ?? "";
			const target = links$1.find((l) => said.includes(l.label.split(" ")[0].toLowerCase()))?.href ?? (said.includes("home") ? "#top" : null);
			if (target) document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
		};
		recognition.onend = () => setListening(false);
		setListening(true);
		recognition.start();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "fixed top-0 right-0 left-0 z-50 px-4 pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Main navigation",
				className: "glass mx-auto flex max-w-6xl items-center gap-4 rounded-[2rem] px-4 py-3 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "#top",
						className: "flex items-center gap-2.5 font-display text-xl font-extrabold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-11 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "size-6",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: "AbleVerse"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "ml-auto hidden items-center gap-1 lg:flex",
						children: links$1.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: link.href,
							className: "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
							children: link.label
						}) }, link.href))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex items-center gap-2 lg:ml-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: startVoice,
								"aria-label": "Start voice navigation",
								className: cn("grid size-11 place-items-center rounded-full bg-mint text-mint-foreground transition-transform hover:scale-105", listening && "animate-wiggle"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
									className: "size-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPanel((v) => !v),
								"aria-expanded": panel,
								"aria-label": "Accessibility settings",
								className: "grid size-11 place-items-center rounded-full bg-grape text-primary-foreground transition-transform hover:scale-105",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accessibility, {
									className: "size-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "sun",
								className: "hidden min-h-11 px-6 text-sm sm:inline-flex",
								onClick: () => void navigate({ to: "/login" }),
								children: "Start Learning"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOpen((v) => !v),
								"aria-expanded": open,
								"aria-label": "Open menu",
								className: "grid size-11 place-items-center rounded-full bg-accent text-accent-foreground lg:hidden",
								children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.ul, {
				initial: {
					opacity: 0,
					y: -12
				},
				animate: {
					opacity: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					y: -12
				},
				className: "glass mx-auto mt-3 grid max-w-6xl gap-1 rounded-[2rem] p-3 lg:hidden",
				children: links$1.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: link.href,
					onClick: () => setOpen(false),
					className: "flex min-h-12 items-center rounded-2xl px-4 font-bold text-foreground hover:bg-accent",
					children: link.label
				}) }, link.href))
			}) : null }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				"aria-label": "Accessibility settings",
				initial: {
					opacity: 0,
					y: -12
				},
				animate: {
					opacity: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					y: -12
				},
				className: "glass mx-auto mt-3 max-w-6xl rounded-[2rem] p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-extrabold",
						children: "Comfort settings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Make AbleVerse feel just right for you."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [toggles.map((t) => {
							const Icon = t.id === "dark" && active.includes("dark") ? Sun : t.icon;
							const on = active.includes(t.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => toggle(t.id),
								"aria-pressed": on,
								className: cn("inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition-colors", on ? "border-transparent bg-sky text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-4",
									"aria-hidden": "true"
								}), t.label]
							}, t.id);
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex min-h-12 items-center gap-3 rounded-full border-2 border-border bg-card px-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, {
									className: "size-4",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold",
									children: "Text size"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 90,
									max: 135,
									step: 5,
									value: textScale,
									onChange: (e) => setTextScale(Number(e.target.value)),
									"aria-label": "Adjust text size",
									className: "w-28 accent-[var(--sky)]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-bold text-muted-foreground",
									children: [textScale, "%"]
								})
							]
						})]
					})
				]
			}) : null })
		]
	});
}
var hero_children_default = "/assets/hero-children-ByMXUY4e.png";
var badges = [
	{
		emoji: "🧠",
		label: "Autism friendly"
	},
	{
		emoji: "🎯",
		label: "ADHD ready"
	},
	{
		emoji: "📖",
		label: "Dyslexia support"
	},
	{
		emoji: "🦽",
		label: "Fully accessible"
	}
];
function Hero() {
	const navigate = useNavigate();
	const reduced = useReducedMotion();
	const { scrollY } = useScroll();
	const y = useTransform(scrollY, [0, 600], [0, reduced ? 0 : 90]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "top",
		className: "relative px-4 pt-36 pb-20 sm:pt-44",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.05fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: {
					opacity: 0,
					y: 30
				},
				animate: {
					opacity: 1,
					y: 0
				},
				transition: {
					type: "spring",
					stiffness: 80,
					damping: 18
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🌈"
						}), " A magical world built for every ability"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-6 font-display text-5xl leading-[1.05] font-extrabold text-foreground sm:text-6xl xl:text-7xl",
						children: ["Every Ability Matters.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient block",
							children: "Every Child Shines."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl",
						children: "An AI-powered inclusive learning platform where children, parents, teachers and therapists learn, grow and celebrate together."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-9 flex flex-wrap gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
							tone: "sky",
							size: "lg",
							onClick: () => void navigate({ to: "/login" }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rocket, {
								className: "size-5",
								"aria-hidden": "true"
							}), "Start Learning"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
							tone: "glass",
							size: "lg",
							onClick: () => void navigate({ to: "/login" }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🌈"
							}), "Meet Lumi 🌈"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-10 flex flex-wrap gap-3",
						children: badges.map((badge, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.li, {
							initial: {
								opacity: 0,
								scale: .8
							},
							animate: {
								opacity: 1,
								scale: 1
							},
							transition: {
								delay: .3 + i * .09,
								type: "spring",
								stiffness: 220
							},
							className: "glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: badge.emoji
							}), badge.label]
						}, badge.label))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				style: { y },
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-6 rounded-[3rem] bg-[image:var(--gradient-fresh)] opacity-25 blur-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass relative rounded-[2.5rem] p-4 sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.img, {
							src: hero_children_default,
							alt: "Children with different abilities learning together with a friendly AI robot: a child in a wheelchair, a child with a hearing aid, a child with headphones, a child reading and a child with a white cane",
							width: 1536,
							height: 1152,
							className: "w-full drop-shadow-xl",
							animate: reduced ? {} : { y: [
								0,
								-12,
								0
							] },
							transition: {
								duration: 7,
								repeat: Infinity,
								ease: "easeInOut"
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							className: "glass absolute -top-5 left-6 rounded-2xl px-4 py-2 text-sm font-extrabold text-primary",
							animate: reduced ? {} : { y: [
								0,
								-8,
								0
							] },
							transition: {
								duration: 4.5,
								repeat: Infinity,
								ease: "easeInOut"
							},
							children: "⭐ 12 stars earned today"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							className: "glass absolute -bottom-6 right-4 rounded-2xl px-4 py-2 text-sm font-extrabold text-secondary-foreground",
							animate: reduced ? {} : { y: [
								0,
								10,
								0
							] },
							transition: {
								duration: 5.5,
								repeat: Infinity,
								ease: "easeInOut"
							},
							children: "🎵 Music Mountain unlocked!"
						})
					]
				})]
			})]
		})
	});
}
var revealVariants = {
	hidden: {
		opacity: 0,
		y: 34,
		scale: .97
	},
	show: {
		opacity: 1,
		y: 0,
		scale: 1,
		transition: {
			type: "spring",
			stiffness: 90,
			damping: 18
		}
	}
};
function Reveal({ children, delay = 0, className }) {
	if (useReducedMotion()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		className,
		variants: revealVariants,
		initial: "hidden",
		whileInView: "show",
		viewport: {
			once: true,
			amount: .2
		},
		transition: { delay },
		children
	});
}
function SectionHeading({ eyebrow, title, subtitle }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, {
		className: "mx-auto mb-14 max-w-3xl text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "✨"
				}), eyebrow]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-5 text-4xl leading-tight font-extrabold text-foreground sm:text-5xl",
				children: title
			}),
			subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-lg text-muted-foreground sm:text-xl",
				children: subtitle
			}) : null
		]
	});
}
var groups = [
	{
		emoji: "🧠",
		title: "Autism",
		note: "Calm, predictable lessons with sensory-safe pacing.",
		tone: "bg-sky/15 text-primary"
	},
	{
		emoji: "📖",
		title: "Dyslexia",
		note: "Letter games, read-aloud and friendly fonts.",
		tone: "bg-coral/20 text-coral-foreground"
	},
	{
		emoji: "🎯",
		title: "ADHD",
		note: "Short bursts, movement breaks and instant rewards.",
		tone: "bg-sun/25 text-sun-foreground"
	},
	{
		emoji: "💬",
		title: "Speech Delay",
		note: "Voice practice with a patient AI listener.",
		tone: "bg-mint/25 text-mint-foreground"
	},
	{
		emoji: "👂",
		title: "Hearing Impairment",
		note: "Captions, sign videos and visual cues.",
		tone: "bg-grape/20 text-grape-foreground"
	},
	{
		emoji: "👁",
		title: "Visual Impairment",
		note: "Audio-first lessons and screen-reader support.",
		tone: "bg-sky/15 text-primary"
	},
	{
		emoji: "🦽",
		title: "Physical Disabilities",
		note: "Switch, keyboard and single-tap play.",
		tone: "bg-mint/25 text-mint-foreground"
	},
	{
		emoji: "❤️",
		title: "Down Syndrome",
		note: "Gentle repetition and lots of celebration.",
		tone: "bg-coral/20 text-coral-foreground"
	}
];
function Support() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "support",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Who We Support",
				title: "Built with love for every kind of learner",
				subtitle: "AbleVerse adapts to each child instead of asking the child to adapt."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
				children: groups.map((group, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: i * .06,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
						whileHover: {
							y: -10,
							rotate: i % 2 ? 1.2 : -1.2
						},
						transition: {
							type: "spring",
							stiffness: 260,
							damping: 16
						},
						className: "glass h-full rounded-[1.5rem] p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `grid size-16 place-items-center rounded-[1.25rem] text-3xl ${group.tone}`,
								"aria-hidden": "true",
								children: group.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-5 text-xl font-extrabold text-foreground",
								children: group.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-base leading-relaxed text-muted-foreground",
								children: group.note
							})
						]
					})
				}, group.title))
			})]
		})
	});
}
var zones = [
	{
		emoji: "📖",
		name: "Story Forest",
		x: 8,
		y: 12,
		tone: "bg-mint"
	},
	{
		emoji: "🎨",
		name: "Art Studio",
		x: 30,
		y: 40,
		tone: "bg-coral"
	},
	{
		emoji: "🎵",
		name: "Music Mountain",
		x: 52,
		y: 8,
		tone: "bg-grape"
	},
	{
		emoji: "🧩",
		name: "Puzzle Park",
		x: 70,
		y: 44,
		tone: "bg-sun"
	},
	{
		emoji: "🚀",
		name: "Space Explorer",
		x: 18,
		y: 72,
		tone: "bg-sky"
	},
	{
		emoji: "🔤",
		name: "Letter Garden",
		x: 46,
		y: 78,
		tone: "bg-mint"
	},
	{
		emoji: "🏆",
		name: "Reward Castle",
		x: 84,
		y: 74,
		tone: "bg-coral"
	}
];
function Zones() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "zones",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Fun Learning Zones",
				title: "Follow the adventure map",
				subtitle: "Seven magical places to explore — hop between them any way you like."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[image:var(--gradient-sky)] opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-[38rem] sm:h-[32rem]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "absolute inset-0 size-full text-primary/35",
						viewBox: "0 0 100 100",
						preserveAspectRatio: "none",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
							d: "M14 18 C22 30 30 40 36 46 C44 34 50 20 58 14 C66 24 70 40 76 50 C58 54 34 62 24 78 C34 86 44 86 52 84 C68 78 80 78 90 80",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.2",
							strokeDasharray: "3 3",
							strokeLinecap: "round",
							initial: { pathLength: 0 },
							whileInView: { pathLength: 1 },
							viewport: { once: true },
							transition: {
								duration: 2.4,
								ease: "easeInOut"
							}
						})
					}), zones.map((zone, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
						type: "button",
						className: "absolute -translate-x-1/2 -translate-y-1/2",
						style: {
							left: `${zone.x + 6}%`,
							top: `${zone.y + 6}%`
						},
						initial: {
							opacity: 0,
							scale: .5
						},
						whileInView: {
							opacity: 1,
							scale: 1
						},
						viewport: { once: true },
						transition: {
							delay: i * .12,
							type: "spring",
							stiffness: 260,
							damping: 14
						},
						whileHover: { scale: 1.12 },
						whileTap: { scale: .94 },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex flex-col items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `grid size-20 place-items-center rounded-[1.5rem] text-4xl shadow-[var(--shadow-soft)] ${zone.tone} animate-float`,
								style: { animationDelay: `${i * .5}s` },
								"aria-hidden": "true",
								children: zone.emoji
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "glass rounded-full px-4 py-1.5 text-sm font-extrabold whitespace-nowrap",
								children: zone.name
							})]
						})
					}, zone.name))]
				})]
			}) })]
		})
	});
}
function LumiTeacher() {
	const navigate = useNavigate();
	const reduced = useReducedMotion();
	const [listening, setListening] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "buddy",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-6xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass relative overflow-hidden rounded-[2.5rem] p-8 sm:p-14",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-24 -right-16 size-72 rounded-full bg-[image:var(--gradient-cool)] opacity-25 blur-3xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mx-auto w-64 sm:w-80",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.img, {
								src: "/lumi.png",
								alt: "Lumi, the friendly AbleVerse learning guide, waving hello",
								width: 1024,
								height: 1024,
								loading: "lazy",
								className: "w-full drop-shadow-2xl",
								animate: reduced ? {} : {
									y: [
										0,
										-14,
										0
									],
									rotate: [
										-2,
										2,
										-2
									]
								},
								transition: {
									duration: 6,
									repeat: Infinity,
									ease: "easeInOut"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-4 -left-4 animate-twinkle text-3xl",
								"aria-hidden": "true",
								children: "✨"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute bottom-10 -right-2 animate-twinkle text-2xl",
								style: { animationDelay: "1.2s" },
								"aria-hidden": "true",
								children: "⭐"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🌈"
							}), " Meet Lumi"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							initial: {
								opacity: 0,
								scale: .9
							},
							whileInView: {
								opacity: 1,
								scale: 1
							},
							viewport: { once: true },
							transition: {
								type: "spring",
								stiffness: 180,
								damping: 14
							},
							className: "relative mt-6 rounded-[1.5rem] rounded-bl-md bg-card p-6 shadow-[var(--shadow-soft)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-extrabold text-foreground sm:text-3xl",
								children: "\"Hi! I'm Lumi 🌈 Your friendly learning guide. Let's learn together at your own pace.\""
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 max-w-lg text-lg text-muted-foreground",
							children: "Lumi reads stories aloud, explains lessons with pictures and voice, helps you practise, celebrates your progress, and speaks in the language you're most comfortable with."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "grape",
								size: "lg",
								onClick: () => void navigate({ to: "/login" }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, {
									className: "size-5",
									"aria-hidden": "true"
								}), "💜 Chat with Lumi"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "mint",
								size: "lg",
								onClick: () => setListening((v) => !v),
								"aria-pressed": listening,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative grid place-items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
										className: "size-5",
										"aria-hidden": "true"
									}), listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute size-5 animate-pulse-ring rounded-full bg-mint-foreground/40" }) : null]
								}), listening ? "Listening…" : "🎤 Talk with Lumi"]
							})]
						}),
						listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex items-end gap-1.5",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Lumi is listening"
							}), Array.from({ length: 14 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
								className: "w-2 rounded-full bg-sky",
								animate: { height: [
									8,
									28 + i % 5 * 8,
									8
								] },
								transition: {
									duration: .9,
									repeat: Infinity,
									delay: i * .06
								}
							}, i))]
						}) : null
					] })]
				})]
			}) })
		})
	});
}
var parent_child_default = "/assets/parent-child-CRO-mDzF.png";
var cards = [
	{
		emoji: "📊",
		title: "Child Progress",
		note: "Daily learning progress in bright, easy circles.",
		tone: "bg-sky/15"
	},
	{
		emoji: "📅",
		title: "Daily Routine",
		note: "A visual schedule for study, play, therapy and sleep.",
		tone: "bg-mint/25"
	},
	{
		emoji: "🌼",
		title: "Lumi for Parents",
		note: "Ask Lumi anything about learning, emotions, routines and daily parenting questions.",
		tone: "bg-grape/20"
	},
	{
		emoji: "📚",
		title: "Resource Library",
		note: "Articles, videos, activities and printable guides.",
		tone: "bg-sun/25"
	},
	{
		emoji: "👩‍⚕️",
		title: "Therapist Connect",
		note: "Book sessions and chat with professionals.",
		tone: "bg-coral/20"
	},
	{
		emoji: "💬",
		title: "Parent Community",
		note: "Share stories and cheer each other on.",
		tone: "bg-sky/15"
	},
	{
		emoji: "🏆",
		title: "Milestones",
		note: "Badges, stars and certificates for every win.",
		tone: "bg-sun/25"
	},
	{
		emoji: "📄",
		title: "Weekly Reports",
		note: "Download a beautiful summary every Sunday.",
		tone: "bg-mint/25"
	}
];
var rings = [
	{
		label: "Speech",
		value: 78,
		tone: "text-sky"
	},
	{
		label: "Reading",
		value: 64,
		tone: "text-coral"
	},
	{
		label: "Focus",
		value: 91,
		tone: "text-mint"
	}
];
function ProgressRing({ value, label, tone }) {
	const circumference = 2 * Math.PI * 32;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative size-24",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 80 80",
				className: `size-full -rotate-90 ${tone}`,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "40",
					cy: "40",
					r: "32",
					strokeWidth: "10",
					className: "stroke-muted",
					fill: "none"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.circle, {
					cx: "40",
					cy: "40",
					r: "32",
					strokeWidth: "10",
					stroke: "currentColor",
					strokeLinecap: "round",
					fill: "none",
					strokeDasharray: circumference,
					initial: { strokeDashoffset: circumference },
					whileInView: { strokeDashoffset: circumference * (1 - value / 100) },
					viewport: { once: true },
					transition: {
						duration: 1.4,
						ease: "easeOut"
					}
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "absolute inset-0 grid place-items-center font-display text-xl font-extrabold",
				children: [value, "%"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-bold text-muted-foreground",
			children: label
		})]
	});
}
function ParentsCorner() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "parents",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Parents Corner",
					title: "You are part of the adventure too",
					subtitle: "Everything you need to understand, support and celebrate your child — in one warm place."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					className: "mb-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass grid items-center gap-8 rounded-[2.5rem] p-8 lg:grid-cols-[1fr_1fr] sm:p-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: parent_child_default,
							alt: "A smiling parent sitting with their child, looking together at a colourful progress screen",
							width: 1024,
							height: 1024,
							loading: "lazy",
							className: "mx-auto w-72 animate-float-slow sm:w-96"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-2xl font-extrabold sm:text-3xl",
								children: "This week with Aarav 🌟"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted-foreground",
								children: "Playful snapshots instead of spreadsheets — always in plain, friendly language."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 flex flex-wrap justify-between gap-6",
								children: rings.map((ring) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRing, { ...ring }, ring.label))
							})
						] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
					children: cards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: i * .05,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
							whileHover: { y: -10 },
							transition: {
								type: "spring",
								stiffness: 260,
								damping: 16
							},
							className: `glass h-full rounded-[1.5rem] p-6 ${card.tone}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-4xl",
									"aria-hidden": "true",
									children: card.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-lg font-extrabold text-foreground",
									children: card.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-base text-muted-foreground",
									children: card.note
								})
							]
						})
					}, card.title))
				})
			]
		})
	});
}
var portals = [{
	title: "Teacher Dashboard",
	image: "/assets/teacher-BJyteOsa.png",
	alt: "A cheerful cartoon teacher pointing at a colourful board covered in stars",
	tone: "bg-grape/15",
	button: "grape",
	points: [
		"Class view with each child's pace and mood",
		"One-tap lesson adaptations per ability",
		"Shared notes with parents and therapists",
		"Printable inclusive activity packs"
	]
}, {
	title: "Therapist Dashboard",
	image: "/assets/therapist-D8eXOYLk.png",
	alt: "A kind cartoon therapist doing a play session with a small child and soft toys",
	tone: "bg-mint/20",
	button: "mint",
	points: [
		"Goal tracking for speech, motor and social skills",
		"Session planner with AI activity suggestions",
		"Secure video consults with families",
		"Progress timelines you can export"
	]
}];
function Portals() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "portals",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Teacher & Therapist Portal",
				title: "Grown-up superpowers, kid-friendly design",
				subtitle: "Two dedicated spaces that keep everyone around the child perfectly in sync."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-8 lg:grid-cols-2",
				children: portals.map((portal, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: i * .1,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
						whileHover: { y: -12 },
						transition: {
							type: "spring",
							stiffness: 240,
							damping: 18
						},
						className: `glass h-full overflow-hidden rounded-[2rem] p-8 ${portal.tone}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: portal.image,
								alt: portal.alt,
								width: 900,
								height: 900,
								loading: "lazy",
								className: "mx-auto w-56 animate-float sm:w-64"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-6 font-display text-2xl font-extrabold sm:text-3xl",
								children: portal.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-5 space-y-3",
								children: portal.points.map((point) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-3 text-base text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-card text-sm",
										children: "✓"
									}), point]
								}, point))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: portal.button,
								className: "mt-8",
								onClick: () => void navigate({ to: "/login" }),
								children: [
									"Open ",
									portal.title.split(" ")[0],
									" Portal"
								]
							})
						]
					})
				}, portal.title))
			})]
		})
	});
}
var reward_island_default = "/assets/reward-island-j8cxx2gS.png";
var rewards = [
	{
		emoji: "⭐",
		title: "Stars",
		note: "Earned for every finished activity."
	},
	{
		emoji: "🏅",
		title: "Badges",
		note: "Milestones for bravery and practice."
	},
	{
		emoji: "🎁",
		title: "Treasure Box",
		note: "Surprise unlocks every Friday."
	},
	{
		emoji: "🧸",
		title: "New Characters",
		note: "Collect friends for your world."
	},
	{
		emoji: "🌈",
		title: "Rainbow Points",
		note: "Trade them for new adventures."
	}
];
var confettiTones = [
	"bg-sky",
	"bg-mint",
	"bg-sun",
	"bg-coral",
	"bg-grape"
];
function Confetti() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-0 overflow-hidden",
		"aria-hidden": "true",
		children: Array.from({ length: 46 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
			className: `absolute top-0 size-3 rounded-sm ${confettiTones[i % confettiTones.length]}`,
			style: { left: `${i * 97 % 100}%` },
			initial: {
				y: -40,
				opacity: 0,
				rotate: 0
			},
			animate: {
				y: ["-10%", "115%"],
				opacity: [
					0,
					1,
					1,
					0
				],
				rotate: 540
			},
			transition: {
				duration: 2.4 + i % 5 * .35,
				ease: "easeIn",
				delay: i % 9 * .06
			}
		}, i))
	});
}
function Rewards() {
	const [celebrating, setCelebrating] = (0, import_react.useState)(false);
	const [stars, setStars] = (0, import_react.useState)(120);
	const celebrate = () => {
		setStars((s) => s + 10);
		setCelebrating(true);
		window.setTimeout(() => setCelebrating(false), 2800);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "rewards",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Rewards",
				title: "Welcome to Reward Island",
				subtitle: "Every bit of effort counts here — progress is always worth a party."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass relative overflow-hidden rounded-[2.5rem] p-8 sm:p-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: celebrating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, {}) : null }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: reward_island_default,
						alt: "A floating island with a castle, treasure chest of gold stars, medals, balloons and a rainbow",
						width: 1280,
						height: 960,
						loading: "lazy",
						className: "mx-auto w-full max-w-lg animate-float-slow"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-5xl font-extrabold text-gradient",
							children: [stars, " ⭐"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-lg text-muted-foreground",
							children: "Rainbow points collected"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-8 grid gap-4 sm:grid-cols-2",
							children: rewards.map((reward, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.li, {
								whileHover: {
									y: -8,
									scale: 1.03
								},
								transition: {
									type: "spring",
									stiffness: 280,
									damping: 15
								},
								className: "rounded-[1.5rem] bg-card p-4 shadow-[var(--shadow-soft)]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-3xl animate-float",
										style: { animationDelay: `${i * .4}s` },
										"aria-hidden": "true",
										children: reward.emoji
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-2 font-extrabold",
										children: reward.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: reward.note
									})
								]
							}, reward.title))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "sun",
							size: "lg",
							className: "mt-8",
							onClick: celebrate,
							children: "🎉 Open Treasure Box"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sr-only",
							"aria-live": "polite",
							children: celebrating ? `Hooray! You now have ${stars} rainbow points.` : ""
						})
					] })]
				})]
			}) })]
		})
	});
}
var quotes = [
	{
		quote: "My son used to hide from screens. Now he asks for Story Forest every evening and reads three pages out loud.",
		name: "Priya",
		role: "Parent of a 7-year-old with autism",
		emoji: "👩",
		tone: "bg-sky/15"
	},
	{
		quote: "The visual routine cards changed our mornings completely. No more meltdowns before school.",
		name: "Daniel",
		role: "Parent of a child with ADHD",
		emoji: "🧑",
		tone: "bg-sun/25"
	},
	{
		quote: "I can adapt one lesson for eleven different learners in minutes. It respects every child's pace.",
		name: "Ms. Rekha",
		role: "Special educator",
		emoji: "👩‍🏫",
		tone: "bg-mint/25"
	},
	{
		quote: "Session notes, goals and family updates finally live in one place. Parents feel included again.",
		name: "Arjun",
		role: "Speech therapist",
		emoji: "👨‍⚕️",
		tone: "bg-grape/20"
	}
];
function Testimonials() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "stories",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Happy Families",
				title: "Little wins, big smiles",
				subtitle: "Stories from the parents, teachers and therapists who grow with us."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-8 sm:grid-cols-2",
				children: quotes.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: i * .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.figure, {
						whileHover: {
							y: -8,
							rotate: i % 2 ? .8 : -.8
						},
						transition: {
							type: "spring",
							stiffness: 250,
							damping: 16
						},
						className: "h-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
							className: `glass relative rounded-[1.75rem] rounded-bl-md p-7 text-lg leading-relaxed ${item.tone}`,
							children: [
								"“",
								item.quote,
								"”"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
							className: "mt-4 flex items-center gap-3 pl-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-12 place-items-center rounded-full bg-card text-2xl shadow-[var(--shadow-soft)]",
								"aria-hidden": "true",
								children: item.emoji
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-extrabold",
								children: item.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm text-muted-foreground",
								children: item.role
							})] })]
						})]
					})
				}, item.name))
			})]
		})
	});
}
var Accordion = Root2;
var AccordionItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
	ref,
	className: cn("border-b", className),
	...props
}));
AccordionItem.displayName = "AccordionItem";
var AccordionTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {
	className: "flex",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Trigger2, {
		ref,
		className: cn("flex flex-1 items-center justify-between py-4 text-sm font-medium cursor-pointer transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" })]
	})
}));
AccordionTrigger.displayName = Trigger2.displayName;
var AccordionContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	className: "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("pb-4 pt-0", className),
		children
	})
}));
AccordionContent.displayName = Content2.displayName;
var faqs = [
	{
		emoji: "🎈",
		q: "What ages is AbleVerse made for?",
		a: "Children from about 3 to 14. Activities adapt to developmental level rather than age, so every child starts exactly where they are."
	},
	{
		emoji: "🔒",
		q: "Is my child's data safe?",
		a: "Yes. Progress data is private to your family and the professionals you invite, and it is never sold or used for advertising."
	},
	{
		emoji: "🗣️",
		q: "Does it work for non-verbal children?",
		a: "Absolutely. Picture communication, switch access, sign videos and single-tap play mean a child can learn without speaking a word."
	},
	{
		emoji: "👩‍⚕️",
		q: "Can our therapist join?",
		a: "Invite them from Therapist Connect. They get their own dashboard, shared goals and secure video sessions."
	},
	{
		emoji: "🌙",
		q: "Can we reduce sounds, motion and brightness?",
		a: "Yes — dark mode, high contrast, calm mode, reduced motion, dyslexia-friendly text and text sizing are all one tap away."
	},
	{
		emoji: "💛",
		q: "How much does it cost?",
		a: "Story Forest, Letter Garden and Lumi basics are always free. Family plans add therapy tools, reports and unlimited zones."
	}
];
function Faq() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "faq",
		className: "relative px-4 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				eyebrow: "Questions",
				title: "Everything you might wonder",
				subtitle: "And if something is missing, Lumi or our team will happily answer."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
				type: "single",
				collapsible: true,
				className: "grid gap-5",
				children: faqs.map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
					value: faq.q,
					className: "glass rounded-[1.5rem] border-none px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
						className: "gap-4 py-6 text-left text-lg font-extrabold hover:no-underline sm:text-xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl",
								"aria-hidden": "true",
								children: faq.emoji
							}), faq.q]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
						className: "pb-6 text-base leading-relaxed text-muted-foreground",
						children: faq.a
					})]
				}, faq.q))
			}) })]
		})
	});
}
var links = [
	{
		label: "About",
		href: "#top"
	},
	{
		label: "Resources",
		href: "#parents"
	},
	{
		label: "Accessibility",
		href: "#support"
	},
	{
		label: "Privacy",
		href: "#faq"
	},
	{
		label: "Contact",
		href: "#buddy"
	}
];
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "relative mt-16 overflow-hidden pt-40",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-x-0 top-0 h-48",
				"aria-hidden": "true",
				children: [
					{
						left: "12%",
						top: "10%",
						delay: "0s"
					},
					{
						left: "38%",
						top: "26%",
						delay: "0.8s"
					},
					{
						left: "64%",
						top: "8%",
						delay: "1.6s"
					},
					{
						left: "84%",
						top: "30%",
						delay: "2.2s"
					}
				].map((star) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute animate-twinkle text-2xl",
					style: {
						left: star.left,
						top: star.top,
						animationDelay: star.delay
					},
					children: "⭐"
				}, star.left))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 1440 320",
				className: "absolute bottom-0 w-full",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M0 190c180-60 300 30 470-10s300-90 480-40 310 20 490-30v210H0Z",
					className: "fill-mint opacity-60"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M0 250c200-50 340 20 520-20s320-60 500-10 260 10 420-30v130H0Z",
					className: "fill-sky opacity-40"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative px-4 pb-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass mx-auto max-w-6xl rounded-[2.5rem] p-8 sm:p-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#top",
								className: "flex items-center gap-3 font-display text-2xl font-extrabold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-12 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
										className: "size-6",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gradient",
									children: "AbleVerse"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								"aria-label": "Footer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "flex flex-wrap gap-2",
									children: links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: link.href,
										className: "inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold transition-transform hover:-translate-y-1",
										children: link.label
									}) }, link.label))
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-10 text-center font-display text-xl font-extrabold sm:text-2xl",
							children: "Made with 💜 by AbleVerse and Lumi — celebrating every child's unique abilities."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-center text-sm text-muted-foreground",
							children: "🌈 🌳 ☁️ AbleVerse — an inclusive learning world for all."
						})
					]
				})
			})
		]
	});
}
function Index() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh overflow-x-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-sky focus:px-6 focus:py-3 focus:font-bold focus:text-primary-foreground",
				children: "Skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ambience, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Support, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zones, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LumiTeacher, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentsCorner, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portals, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rewards, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Testimonials, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faq, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
		]
	});
}
//#endregion
export { Index as component };
