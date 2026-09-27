import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { a as Panel } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guest.dashboard-BVzTa-fH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEMO_SKILLS = [
	{
		skill: "Reading",
		value: 72
	},
	{
		skill: "Counting",
		value: 85
	},
	{
		skill: "Phonics",
		value: 60
	},
	{
		skill: "Writing",
		value: 45
	}
];
var DEMO_ZONE_CARDS = [
	{
		emoji: "📖",
		title: "Reading Zone",
		desc: "Short stories & phonics fun",
		to: "/login"
	},
	{
		emoji: "🔢",
		title: "Maths Zone",
		desc: "Counting, shapes & puzzles",
		to: "/login"
	},
	{
		emoji: "🎨",
		title: "Art Zone",
		desc: "Draw, colour and create",
		to: "/login"
	}
];
var MAX_GUEST_MSGS = 5;
var LUMI_RESPONSES = [
	"Hi there! I'm Lumi 🌈 I love helping children learn. What would you like to explore today?",
	"That's wonderful! 🌟 Create a free account and I can remember everything we learn together!",
	"Great question! 🎉 Sign up to unlock all my stories, games and activities!",
	"You're doing amazing! 🚀 Join AbleVerse and I'll be your personal learning guide every day.",
	"I've really enjoyed chatting with you! 💛 Create an account so we can keep going — I'll be waiting!"
];
function GuestDashboard() {
	const [msgs, setMsgs] = (0, import_react.useState)([{
		role: "assistant",
		content: LUMI_RESPONSES[0]
	}]);
	const [input, setInput] = (0, import_react.useState)("");
	const [showSignupPrompt, setShowSignupPrompt] = (0, import_react.useState)(false);
	const userMsgCount = msgs.filter((m) => m.role === "user").length;
	const limitReached = userMsgCount >= MAX_GUEST_MSGS;
	function send() {
		const text = input.trim();
		if (!text || limitReached) return;
		const nextIndex = Math.min(userMsgCount + 1, LUMI_RESPONSES.length - 1);
		const lumiReply = LUMI_RESPONSES[nextIndex];
		setMsgs((m) => [
			...m,
			{
				role: "user",
				content: text
			},
			{
				role: "assistant",
				content: lumiReply
			}
		]);
		setInput("");
		if (nextIndex >= 4) setShowSignupPrompt(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh overflow-x-hidden bg-[image:var(--gradient-sky)] px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto mb-6 max-w-3xl rounded-[1.5rem] bg-sun/30 px-6 py-4 text-center font-bold text-foreground",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-lg",
					children: "🌈 You're exploring AbleVerse in Guest Mode."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-semibold text-muted-foreground",
					children: "Create an account to save your journey and unlock everything!"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/signup",
					className: "ml-2 inline-flex items-center gap-1 rounded-full bg-sky px-4 py-1 text-sm font-extrabold text-primary-foreground hover:brightness-105",
					children: "Sign up free →"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl grid gap-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/lumi.png",
							alt: "Lumi",
							className: "mx-auto size-24 drop-shadow-xl"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 font-display text-3xl font-extrabold text-foreground",
							children: "Welcome to AbleVerse! 🌈"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-muted-foreground font-semibold",
							children: "Try Lumi, explore learning zones, or play a demo game."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-3",
					children: DEMO_ZONE_CARDS.map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: z.to,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							className: "h-full text-center cursor-pointer hover:-translate-y-1 transition-transform",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-3xl",
									"aria-hidden": "true",
									children: z.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 font-display font-extrabold text-sm",
									children: z.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-muted-foreground",
									children: z.desc
								})
							]
						})
					}, z.title))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-extrabold",
						children: "Demo Progress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 text-sm font-semibold text-muted-foreground",
						children: "Sign up to track your real progress!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-3",
						children: DEMO_SKILLS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between font-bold text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.skill }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [s.value, "%"] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 h-3 overflow-hidden rounded-full bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-[image:var(--gradient-cool)]",
								style: { width: `${s.value}%` }
							})
						})] }, s.skill))
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-xl font-extrabold mb-3",
						children: [
							"💬 Try Lumi Chat",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-bold text-muted-foreground",
								children: [
									"(",
									MAX_GUEST_MSGS - userMsgCount,
									" messages left)"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-56 overflow-y-auto space-y-3 mb-3 pr-1",
						children: msgs.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("max-w-[85%] rounded-[1.5rem] px-4 py-2.5 text-sm font-semibold leading-relaxed", m.role === "user" ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground shadow-[var(--shadow-soft)]"),
							children: m.content
						}, i))
					}),
					showSignupPrompt || limitReached ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-mint/25 p-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-foreground",
								children: "🌟 You've reached the guest limit!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-muted-foreground mb-3",
								children: "Create a free account to chat with Lumi forever!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/signup",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
									tone: "mint",
									size: "lg",
									children: "Create Free Account 🎉"
								})
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							send();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: input,
							onChange: (e) => setInput(e.target.value),
							placeholder: "Say hello to Lumi…",
							className: "flex-1 min-h-12 rounded-full bg-card px-4 text-sm font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "grape",
							type: "submit",
							children: "Send"
						})]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3 justify-center pb-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/signup",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "sky",
							size: "lg",
							children: "✨ Create Free Account"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "glass",
							size: "lg",
							children: "Log In"
						})
					})]
				})
			]
		})]
	});
}
//#endregion
export { GuestDashboard as component };
