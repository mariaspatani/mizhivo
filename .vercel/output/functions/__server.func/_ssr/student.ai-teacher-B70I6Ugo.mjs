import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { b as MicOff, p as Send, r as Volume2, y as Mic } from "../_libs/lucide-react.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as usePrefs, i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { n as chatWithLumi, r as useServerFn } from "./ai.functions-StW54HQL.mjs";
import { i as fetchAssessmentResults, m as weakestSkills, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
import { a as sttSupported, i as speak, n as listenOnce, t as LANGS } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.ai-teacher-B70I6Ugo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var QUICK = {
	en: [
		{
			label: "Read a Story 📖",
			text: "Tell me a very short happy story."
		},
		{
			label: "Explain with Pictures 🖼️",
			text: "Explain something fun to me with a picture idea."
		},
		{
			label: "Practice Letters ✏️",
			text: "Help me practise writing a simple sentence."
		},
		{
			label: "Calm Me Down 🌸",
			text: "I need something calming and gentle right now."
		},
		{
			label: "Maths Help 🔢",
			text: "Help me with a simple maths problem."
		}
	],
	ml: [
		{
			label: "ഒരു കഥ 📖",
			text: "എനിക്ക് ഒരു ചെറിയ സന്തോഷമുള്ള കഥ പറഞ്ഞുതരൂ."
		},
		{
			label: "ചിത്രത്തോടൊപ്പം 🖼️",
			text: "ഒരു രസകരമായ കാര്യം ചിത്രവ്യാഖ്യാനത്തോടൊപ്പം പറഞ്ഞുതരൂ."
		},
		{
			label: "അക്ഷരം പഠിക്കാം ✏️",
			text: "ഒരു ലളിതമായ വാക്ക് പ്രാക്ടീസ് ചെയ്യാൻ സഹായിക്കൂ."
		},
		{
			label: "ശാന്തമാകാം 🌸",
			text: "എനിക്ക് ഇപ്പോൾ ശാന്തമായ ഒന്ന് വേണം."
		},
		{
			label: "ഗണിതം 🔢",
			text: "ഒരു ലളിതമായ ഗണിത പ്രശ്നം സഹായിക്കൂ."
		}
	]
};
var GREETINGS = {
	en: (name) => `Hi ${name}! I'm Lumi 🌈 Your friendly learning guide. What would you like to learn today? ✨`,
	ml: (name) => `ഹലോ ${name}! ഞാൻ ലൂമി 🌈 നിങ്ങളുടെ സൗഹൃദ പഠന ഗൈഡ്. ഇന്ന് നമ്മൾ എന്ത് പഠിക്കണം? ✨`
};
function AiTeacher() {
	const { student, profile } = useAuth();
	const { prefs } = usePrefs();
	const chat = useServerFn(chatWithLumi);
	const [language, setLanguage] = (0, import_react.useState)(student?.preferred_language ?? "en");
	const greeting = (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend");
	const [messages, setMessages] = (0, import_react.useState)([{
		role: "assistant",
		content: greeting
	}]);
	const [input, setInput] = (0, import_react.useState)("");
	const [listening, setListening] = (0, import_react.useState)(false);
	const stopRef = (0, import_react.useRef)(null);
	const endRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setMessages([{
			role: "assistant",
			content: (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend")
		}]);
	}, [language]);
	(0, import_react.useEffect)(() => {
		endRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "end"
		});
	}, [messages]);
	async function persistLanguage(lang) {
		setLanguage(lang);
		if (student?.user_id) await supabase.from("student_profiles").update({ preferred_language: lang }).eq("user_id", student.user_id);
	}
	const send = useMutation({
		mutationFn: async (text) => {
			const history = [...messages.filter((m) => m.content), {
				role: "user",
				content: text
			}].slice(-16);
			const [practice, assessments] = student?.user_id ? await Promise.all([fetchPracticeResults(student.user_id), fetchAssessmentResults(student.user_id)]) : [[], []];
			const weak = weakestSkills(computeSkillScores(practice, assessments), 3);
			const learnerContext = [
				`Name: ${profile?.full_name ?? "Learner"}`,
				student?.age ? `Age: ${student.age}` : "",
				student?.support_needs?.length ? `Support needs: ${student.support_needs.join(", ")}` : "",
				student?.learning_preferences?.length ? `Likes learning by: ${student.learning_preferences.join(", ")}` : "",
				student?.interests?.length ? `Interests: ${student.interests.join(", ")}` : "",
				weak.length ? `Needs practice in: ${weak.map((w) => `${w.skill} (${w.value}%)`).join(", ")}` : ""
			].filter(Boolean).join("\n");
			return (await chat({ data: {
				channel: "student",
				language,
				learnerContext,
				messages: history
			} })).reply;
		},
		onSuccess: (reply) => {
			setMessages((m) => [...m, {
				role: "assistant",
				content: reply
			}]);
			if (prefs.tts) speak(reply, language);
			if (student?.user_id) supabase.from("ai_conversations").insert({
				user_id: student.user_id,
				channel: "student",
				role: "assistant",
				content: reply
			});
		},
		onError: () => toast.error("Lumi couldn't answer. Please try again.")
	});
	function submit(text) {
		const clean = text.trim();
		if (!clean || send.isPending) return;
		setMessages((m) => [...m, {
			role: "user",
			content: clean
		}]);
		setInput("");
		if (student?.user_id) supabase.from("ai_conversations").insert({
			user_id: student.user_id,
			channel: "student",
			role: "user",
			content: clean
		});
		send.mutate(clean);
	}
	function toggleMic() {
		if (listening) {
			stopRef.current?.();
			setListening(false);
			return;
		}
		if (!sttSupported()) {
			toast.info("Voice input isn't available in this browser. You can type instead.");
			return;
		}
		setListening(true);
		stopRef.current = listenOnce({
			lang: language,
			onResult: (text) => submit(text),
			onError: (message) => toast.info(message),
			onEnd: () => setListening(false)
		});
	}
	const quickButtons = QUICK[language] ?? QUICK["en"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🌈",
				title: "🌈 Lumi",
				subtitle: "Always here to help."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-extrabold text-foreground",
					children: "Language:"
				}), LANGS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void persistLanguage(l.code),
					className: cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold transition", language === l.code ? "bg-sky text-primary-foreground" : "bg-card text-foreground hover:bg-accent"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: l.flag
						}),
						" ",
						l.label
					]
				}, l.code))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "flex h-[60vh] flex-col gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-h-0 flex-1 space-y-3 overflow-y-auto pr-1",
						children: [
							messages.length === 1 && messages[0]?.role === "assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-4 py-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/lumi.png",
										alt: "Lumi waving",
										className: "size-24 rounded-full object-cover drop-shadow-lg"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-center text-lg font-extrabold text-foreground",
										children: language === "ml" ? "ഹലോ! ഞാൻ ലൂമി." : "Hi! I'm Lumi."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-center text-base font-semibold text-muted-foreground",
										children: language === "ml" ? "ഇന്ന് നമ്മൾ എന്ത് പഠിക്കണം?" : "What would you like to learn today?"
									})
								]
							}) : null,
							messages.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("max-w-[85%] rounded-[1.5rem] px-5 py-3 text-base font-semibold leading-relaxed", m.role === "user" ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground shadow-[var(--shadow-soft)]"),
								children: [m.content, m.role === "assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => speak(m.content, language),
									className: "mt-2 flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
											className: "size-4",
											"aria-hidden": "true"
										}),
										" ",
										language === "ml" ? "കേൾക്കുക" : "Listen"
									]
								}) : null]
							}, i)),
							send.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-[1.5rem] bg-card px-5 py-3 font-bold text-muted-foreground",
								children: language === "ml" ? "ലൂമി ചിന്തിക്കുന്നു… ✨" : "Lumi is thinking… ✨"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: endRef })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: quickButtons.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => submit(q.text),
							className: "min-h-11 rounded-full bg-accent px-4 font-bold text-accent-foreground hover:bg-mint hover:text-mint-foreground",
							children: q.label
						}, q.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex flex-wrap items-center gap-3",
						onSubmit: (e) => {
							e.preventDefault();
							submit(input);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "lumi-input",
								className: "sr-only",
								children: language === "ml" ? "ലൂമിക്ക് സന്ദേശം" : "Message Lumi"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "lumi-input",
								value: input,
								onChange: (e) => setInput(e.target.value),
								placeholder: language === "ml" ? "ടൈപ്പ് ചെയ്യൂ…" : "Type your message…",
								className: "min-h-14 flex-1 rounded-full bg-card px-5 text-base font-semibold text-foreground outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: listening ? "coral" : "grape",
								onClick: toggleMic,
								"aria-label": "Voice input",
								children: [listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-5" }), listening ? language === "ml" ? "കേൾക്കുന്നു…" : "Listening…" : language === "ml" ? "🎤 സംസാരിക്കൂ" : "🎤 Talk with Lumi"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
								tone: "sky",
								type: "submit",
								disabled: send.isPending,
								"aria-label": "Send message",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-5" }),
									" ",
									language === "ml" ? "അയക്കുക" : "Send"
								]
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { AiTeacher as component };
