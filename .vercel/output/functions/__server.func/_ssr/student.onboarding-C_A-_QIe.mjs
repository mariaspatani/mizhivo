import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { r as inputClass } from "./AuthShell-B61_cZvY.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as usePrefs, i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel } from "./AppShell-D4djkvIN.mjs";
import { i as LEARNING_PREFERENCES, r as INTERESTS } from "./catalog-DAfBJ_Np.mjs";
import { t as LANGS } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.onboarding-C_A-_QIe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	"Welcome",
	"Your Avatar",
	"Your Interests",
	"Accessibility",
	"Meet Lumi"
];
var AVATARS = [
	{
		id: "🦁",
		label: "Lion"
	},
	{
		id: "🐼",
		label: "Panda"
	},
	{
		id: "🦊",
		label: "Fox"
	},
	{
		id: "🐸",
		label: "Frog"
	},
	{
		id: "🦋",
		label: "Butterfly"
	},
	{
		id: "🐙",
		label: "Octopus"
	},
	{
		id: "🦄",
		label: "Unicorn"
	},
	{
		id: "🐉",
		label: "Dragon"
	},
	{
		id: "🌟",
		label: "Star"
	},
	{
		id: "🌈",
		label: "Rainbow"
	},
	{
		id: "🍎",
		label: "Apple"
	},
	{
		id: "🎨",
		label: "Artist"
	}
];
function Chip({ on, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": on,
		onClick,
		className: cn("inline-flex min-h-13 items-center gap-2 rounded-full border-2 px-5 text-base font-bold transition-colors", on ? "border-transparent bg-sky text-primary-foreground" : "border-border bg-card hover:bg-accent"),
		children
	});
}
function OnboardingPage() {
	const { student, profile, refresh } = useAuth();
	const { prefs, toggle, setPref } = usePrefs();
	const navigate = useNavigate();
	const [step, setStep] = (0, import_react.useState)(0);
	const [name, setName] = (0, import_react.useState)(profile?.full_name ?? "");
	const [age, setAge] = (0, import_react.useState)(student?.age ? String(student.age) : "");
	const [language, setLanguage] = (0, import_react.useState)(student?.preferred_language ?? "en");
	const [avatar, setAvatar] = (0, import_react.useState)(student?.accessibility?.["avatar"] ?? "🌈");
	const [interests, setInterests] = (0, import_react.useState)(student?.interests ?? []);
	const [learning, setLearning] = (0, import_react.useState)(student?.learning_preferences ?? []);
	const [saving, setSaving] = (0, import_react.useState)(false);
	function toggleIn(list, set, id) {
		set(list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
	}
	async function finish() {
		if (!student) return;
		setSaving(true);
		const [{ error: profileError }, { error: studentError }] = await Promise.all([supabase.from("profiles").update({ full_name: name }).eq("id", student.user_id), supabase.from("student_profiles").update({
			age: Number(age) || null,
			preferred_language: language,
			learning_preferences: learning,
			interests,
			accessibility: {
				...prefs,
				avatar
			},
			onboarded: true
		}).eq("user_id", student.user_id)]);
		setSaving(false);
		if (profileError || studentError) {
			toast.error("We couldn't save that. Please try again.");
			return;
		}
		await refresh();
		toast.success("All set! Let's learn 🎉");
		await navigate({ to: "/student" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-3 text-sm font-extrabold text-primary",
				children: [
					"Step ",
					step + 1,
					" of ",
					STEPS.length,
					" — ",
					STEPS[step]
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6 h-3 overflow-hidden rounded-full bg-muted",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					className: "h-full rounded-full bg-[image:var(--gradient-cool)]",
					animate: { width: `${(step + 1) / STEPS.length * 100}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/lumi.png",
								alt: "Lumi waving",
								className: "size-14 drop-shadow"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl font-extrabold",
								children: "Hello! Welcome to AbleVerse 🌈"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-muted-foreground",
								children: "Let's set up your learning space!"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-extrabold",
								children: "What shall we call you?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: name,
								onChange: (e) => setName(e.target.value),
								className: cn(inputClass, "mt-1.5"),
								placeholder: "Your name"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-extrabold",
								children: "How old are you?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 3,
								max: 19,
								value: age,
								onChange: (e) => setAge(e.target.value),
								className: cn(inputClass, "mt-1.5"),
								placeholder: "Your age"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-extrabold",
								children: "Which language feels best? 🌍"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-3",
								children: LANGS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Chip, {
									on: language === l.code,
									onClick: () => setLanguage(l.code),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: l.flag
									}), l.label]
								}, l.code))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: "More languages coming soon."
							})
						] })
					]
				}) : null,
				step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl font-extrabold",
							children: "Choose your avatar! 🎭"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-muted-foreground",
							children: "Pick the one that feels most like you."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 sm:grid-cols-6 gap-3",
							children: AVATARS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-label": a.label,
								"aria-pressed": avatar === a.id,
								onClick: () => setAvatar(a.id),
								className: cn("flex flex-col items-center gap-1 rounded-2xl p-3 text-4xl transition", avatar === a.id ? "bg-sky ring-4 ring-sky/40 scale-110" : "bg-card hover:bg-accent hover:scale-105"),
								children: [a.id, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-muted-foreground",
									children: a.label
								})]
							}, a.id))
						}),
						avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-center text-lg font-extrabold text-foreground",
							children: [
								"Your avatar: ",
								avatar,
								" — looking great!"
							]
						}) : null
					]
				}) : null,
				step === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-extrabold",
						children: "What do you love? 💛"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-3",
						children: INTERESTS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Chip, {
							on: interests.includes(p.id),
							onClick: () => toggleIn(interests, setInterests, p.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: p.emoji
							}), p.label]
						}, p.id))
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-extrabold",
						children: "How do you like to learn?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-3",
						children: LEARNING_PREFERENCES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Chip, {
							on: learning.includes(p.id),
							onClick: () => toggleIn(learning, setLearning, p.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: p.emoji
							}), p.label]
						}, p.id))
					})] })]
				}) : null,
				step === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl font-extrabold",
							children: "Make it comfy for you ♿"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-muted-foreground",
							children: "Turn on anything that helps you learn better. You can change these any time."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.contrast,
									onClick: () => toggle("contrast"),
									children: "🎨 High contrast"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.reduceMotion,
									onClick: () => toggle("reduceMotion"),
									children: "🔇 Reduce motion"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.dyslexia,
									onClick: () => toggle("dyslexia"),
									children: "📖 Dyslexia font"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.tts,
									onClick: () => toggle("tts"),
									children: "🔊 Read aloud"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.voiceInput,
									onClick: () => toggle("voiceInput"),
									children: "🎤 Voice input"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									on: prefs.dark,
									onClick: () => toggle("dark"),
									children: "🌙 Dark mode"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block max-w-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-extrabold",
								children: [
									"Text size — ",
									prefs.textScale,
									"%"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 90,
								max: 140,
								step: 5,
								value: prefs.textScale,
								onChange: (e) => setPref("textScale", Number(e.target.value)),
								className: "mt-2 w-full accent-[var(--sky)]"
							})]
						})
					]
				}) : null,
				step === 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.img, {
							src: "/lumi.png",
							alt: "Lumi waving hello",
							className: "mx-auto size-36 drop-shadow-2xl",
							animate: {
								y: [
									0,
									-12,
									0
								],
								rotate: [
									-2,
									2,
									-2
								]
							},
							transition: {
								duration: 5,
								repeat: Infinity,
								ease: "easeInOut"
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl font-extrabold text-foreground",
							children: name ? `Meet Lumi, ${name}! 🌈` : "Meet Lumi! 🌈"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 max-w-md mx-auto text-base font-semibold text-muted-foreground leading-relaxed",
							children: [
								"Hi there! I'm Lumi — your friendly learning guide. ✨",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"I'll read stories, explain lessons, celebrate your wins, and always cheer you on.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Ready to start our adventure together?"
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-xs rounded-[1.5rem] bg-sky/15 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-extrabold text-foreground",
								children: ["Your avatar: ", avatar]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-muted-foreground mt-1",
								children: interests.length ? `Interests: ${interests.slice(0, 3).join(", ")}` : "Ready to explore!"
							})]
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [step > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "glass",
						onClick: () => setStep((s) => s - 1),
						children: "← Back"
					}) : null, step < STEPS.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sky",
						onClick: () => setStep((s) => s + 1),
						children: step === STEPS.length - 2 ? "Almost there! →" : "Next →"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "mint",
						size: "lg",
						onClick: () => void finish(),
						disabled: saving,
						children: saving ? "Saving…" : "🎉 Start Learning!"
					})]
				})
			] })
		]
	});
}
//#endregion
export { OnboardingPage as component };
