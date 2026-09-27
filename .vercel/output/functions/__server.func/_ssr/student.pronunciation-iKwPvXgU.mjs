import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { r as Volume2, y as Mic } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { a as PRONUNCIATION_WORDS } from "./catalog-DAfBJ_Np.mjs";
import { p as unlockAchievement, u as rewardStudent } from "./data-DDdSKD_8.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
import { a as sttSupported, i as speak, n as listenOnce, r as pronunciationMatch } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.pronunciation-iKwPvXgU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Pronunciation() {
	const { student, refresh } = useAuth();
	const [index, setIndex] = (0, import_react.useState)(0);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [heard, setHeard] = (0, import_react.useState)("");
	const [score, setScore] = (0, import_react.useState)(null);
	const target = PRONUNCIATION_WORDS[index];
	async function record(said) {
		const match = pronunciationMatch(target.word, said);
		setHeard(said);
		setScore(match);
		if (!student?.user_id) return;
		await supabase.from("pronunciation_attempts").insert({
			student_id: student.user_id,
			target_word: target.word,
			heard_text: said,
			match_percent: match
		});
		if (match >= 70) {
			await rewardStudent(student.user_id, 2, 10);
			await unlockAchievement(student.user_id, "pronunciation-pro");
			await refresh();
		}
	}
	function start() {
		if (!sttSupported()) {
			toast.info("Voice input isn't available in this browser. Try Chrome on a computer or phone.");
			return;
		}
		setHeard("");
		setScore(null);
		setListening(true);
		listenOnce({
			lang: "en",
			onResult: (said) => void record(said),
			onError: (message) => toast.info(message),
			onEnd: () => setListening(false)
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: (score ?? 0) >= 85 }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🎤",
				title: "Pronunciation practice",
				subtitle: "Listen, then say the word out loud. Lumi always cheers for you!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-muted-foreground",
						children: [
							"Word ",
							index + 1,
							" of ",
							PRONUNCIATION_WORDS.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-7xl",
						"aria-hidden": "true",
						children: target.emoji
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-5xl font-extrabold text-foreground",
						children: target.word
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-2xl font-bold text-grape",
						children: target.ml
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap justify-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "mint",
								onClick: () => speak(target.word, "en"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "size-5",
									"aria-hidden": "true"
								}), " Play word"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: listening ? "coral" : "sky",
								onClick: start,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
										className: "size-5",
										"aria-hidden": "true"
									}),
									" ",
									listening ? "Listening…" : "My turn"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
								tone: "glass",
								onClick: () => {
									setIndex((i) => (i + 1) % PRONUNCIATION_WORDS.length);
									setHeard("");
									setScore(null);
								},
								children: "Next word →"
							})
						]
					}),
					score !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 rounded-[1.5rem] bg-card p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-3xl font-extrabold text-foreground",
								children: [score, "% match"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 font-bold text-muted-foreground",
								children: [
									"We heard: “",
									heard,
									"”"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-lg font-bold",
								children: score >= 85 ? "Wonderful! That was clear and lovely 🌟" : score >= 60 ? "Great try! Let's say it once more, slowly 🌈" : "That's okay! Listen again and try together with me 💛"
							})
						]
					}) : null
				]
			})
		]
	});
}
//#endregion
export { Pronunciation as component };
