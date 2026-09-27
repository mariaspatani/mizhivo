import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { r as Volume2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { n as ENGLISH_LEVELS } from "./catalog-DAfBJ_Np.mjs";
import { p as unlockAchievement, u as rewardStudent } from "./data-DDdSKD_8.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
import { i as speak } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.english-BveB5LWU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EnglishMode() {
	const { student, refresh } = useAuth();
	const [level, setLevel] = (0, import_react.useState)(1);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [done, setDone] = (0, import_react.useState)(false);
	const active = ENGLISH_LEVELS.find((l) => l.level === level);
	const item = active.items[index];
	async function next() {
		if (index + 1 < active.items.length) {
			setIndex(index + 1);
			return;
		}
		setDone(true);
		if (student?.user_id) {
			await rewardStudent(student.user_id, 3, 15);
			await unlockAchievement(student.user_id, "reading-champion");
			await refresh();
		}
		toast.success("Level complete! ⭐ You earned 3 stars");
		window.setTimeout(() => setDone(false), 2600);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: done }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🔤",
				title: "English learning",
				subtitle: "Words → sentences → conversation, with Malayalam help."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-3",
				children: ENGLISH_LEVELS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setLevel(l.level);
						setIndex(0);
					},
					className: cn("min-h-14 rounded-full px-6 font-extrabold", l.level === level ? "bg-sky text-primary-foreground" : "glass text-foreground"),
					children: [
						"Level ",
						l.level,
						" · ",
						l.title
					]
				}, l.level))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-muted-foreground",
						children: [
							active.titleMl,
							" · ",
							index + 1,
							" / ",
							active.items.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-7xl",
						"aria-hidden": "true",
						children: item.emoji
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 font-display text-4xl font-extrabold text-foreground",
						children: item.en
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-2xl font-bold text-grape",
						children: item.ml
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap justify-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "mint",
								onClick: () => speak(item.en, "en"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "size-5",
									"aria-hidden": "true"
								}), " Hear English"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "grape",
								onClick: () => speak(item.ml, "ml"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "size-5",
									"aria-hidden": "true"
								}), " മലയാളം"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "sky",
								onClick: () => void next(),
								children: index + 1 === active.items.length ? "Finish 🎉" : "Next →"
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { EnglishMode as component };
