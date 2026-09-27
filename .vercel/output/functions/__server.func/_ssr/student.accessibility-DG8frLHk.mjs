import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as usePrefs, i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.accessibility-DG8frLHk.js
var import_jsx_runtime = require_jsx_runtime();
var TOGGLES = [
	{
		key: "dark",
		label: "Dark mode",
		hint: "Softer, darker colours",
		emoji: "🌙"
	},
	{
		key: "contrast",
		label: "High contrast",
		hint: "Stronger outlines and text",
		emoji: "🔲"
	},
	{
		key: "dyslexia",
		label: "Dyslexia-friendly font",
		hint: "Rounder letters, wider spacing",
		emoji: "📖"
	},
	{
		key: "reduceMotion",
		label: "Reduce motion",
		hint: "Calmer screen, less movement",
		emoji: "🧘"
	},
	{
		key: "colorblind",
		label: "Colour-blind friendly",
		hint: "Adjusted colour palette",
		emoji: "🎨"
	},
	{
		key: "keyboardNav",
		label: "Keyboard highlights",
		hint: "Big focus rings when tabbing",
		emoji: "⌨️"
	},
	{
		key: "tts",
		label: "Read aloud",
		hint: "Lumi speaks its replies",
		emoji: "🔊"
	},
	{
		key: "voiceInput",
		label: "Voice input",
		hint: "Show microphone buttons",
		emoji: "🎤"
	}
];
function AccessibilityCenter() {
	const { prefs, toggle, setPref } = usePrefs();
	const { student } = useAuth();
	async function save() {
		if (!student?.user_id) return;
		const { error } = await supabase.from("student_profiles").update({ accessibility: prefs }).eq("user_id", student.user_id);
		if (error) toast.error("Couldn't save your comfort settings.");
		else toast.success("Saved! These settings follow you everywhere. 🌈");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "♿",
				title: "Comfort & accessibility",
				subtitle: "Make AbleVerse feel just right for you."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Text size"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: "text-scale",
					className: "font-bold",
					children: [prefs.textScale, "%"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "text-scale",
					type: "range",
					min: 90,
					max: 150,
					step: 5,
					value: prefs.textScale,
					onChange: (e) => setPref("textScale", Number(e.target.value)),
					className: "h-3 w-full max-w-md rounded-full accent-[var(--sky)]"
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: TOGGLES.map((t) => {
					const on = Boolean(prefs[t.key]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "switch",
						"aria-checked": on,
						onClick: () => toggle(t.key),
						className: cn("glass flex min-h-20 items-center gap-4 rounded-[1.5rem] p-5 text-left", on && "ring-4 ring-[var(--sky)]"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-3xl",
								"aria-hidden": "true",
								children: t.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-display text-lg font-extrabold",
									children: t.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold text-muted-foreground",
									children: t.hint
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("rounded-full px-3 py-1 text-sm font-extrabold", on ? "bg-mint text-mint-foreground" : "bg-accent text-accent-foreground"),
								children: on ? "On" : "Off"
							})
						]
					}, t.key);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
				tone: "sky",
				className: "justify-self-start",
				onClick: () => void save(),
				children: "Save my settings 💾"
			})
		]
	});
}
//#endregion
export { AccessibilityCenter as component };
