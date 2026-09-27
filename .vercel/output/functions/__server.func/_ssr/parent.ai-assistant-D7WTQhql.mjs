import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { s as fetchLinkedChildren, t as acceptedChildren } from "./family-BUNR9Ahd.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { p as Send } from "../_libs/lucide-react.mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { r as useServerFn, t as chatWithAi } from "./ai.functions-StW54HQL.mjs";
import { d as strongestSkills, f as totalStudyMinutes, i as fetchAssessmentResults, m as weakestSkills, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.ai-assistant-D7WTQhql.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PROMPTS = [
	"How is my child doing overall?",
	"What can we practise at home for 10 minutes today?",
	"How do I keep my child motivated?",
	"Explain the progress data in simple words."
];
function ParentAssistant() {
	const { user } = useAuth();
	const parentId = user?.id;
	const chat = useServerFn(chatWithAi);
	const [messages, setMessages] = (0, import_react.useState)([{
		role: "assistant",
		content: "Hello! I can help you understand your child's learning data and suggest gentle home activities. I never give medical or diagnostic advice."
	}]);
	const [input, setInput] = (0, import_react.useState)("");
	const { data: children = [] } = useQuery({
		queryKey: ["linked-children", parentId],
		enabled: Boolean(parentId),
		queryFn: () => fetchLinkedChildren(parentId)
	});
	const linked = acceptedChildren(children);
	const send = useMutation({
		mutationFn: async (text) => {
			const contextParts = [];
			for (const child of linked) {
				const [practice, assessments] = await Promise.all([fetchPracticeResults(child.student_id), fetchAssessmentResults(child.student_id)]);
				const skills = computeSkillScores(practice, assessments);
				contextParts.push([
					`Child: ${child.full_name}`,
					`Activities completed: ${practice.length}`,
					`Assessments completed: ${assessments.length}`,
					`Learning minutes: ${totalStudyMinutes(practice)}`,
					`Strengths: ${strongestSkills(skills, 2).map((s) => `${s.skill} ${s.value}%`).join(", ") || "n/a"}`,
					`Needs support: ${weakestSkills(skills, 2).map((s) => `${s.skill} ${s.value}%`).join(", ") || "n/a"}`
				].join("\n"));
			}
			const history = [...messages, {
				role: "user",
				content: text
			}].slice(-14);
			return (await chat({ data: {
				channel: "parent",
				language: "en",
				learnerContext: contextParts.join("\n\n"),
				messages: history
			} })).reply;
		},
		onSuccess: (reply) => setMessages((m) => [...m, {
			role: "assistant",
			content: reply
		}]),
		onError: () => toast.error("The assistant couldn't answer. Please try again.")
	});
	function submit(text) {
		const clean = text.trim();
		if (!clean || send.isPending) return;
		setMessages((m) => [...m, {
			role: "user",
			content: clean
		}]);
		setInput("");
		send.mutate(clean);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "🌼",
			title: "Lumi for Parents 🌼",
			subtitle: "Ask Lumi about learning, emotions, routines, therapy guidance, behaviour support, school tips, and daily parenting questions."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			className: "flex h-[60vh] flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-h-0 flex-1 space-y-3 overflow-y-auto pr-1",
					children: [messages.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("max-w-[85%] rounded-[1.5rem] px-5 py-3 font-semibold leading-relaxed", m.role === "user" ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground"),
						children: m.content
					}, i)), send.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold text-muted-foreground",
						children: "Thinking…"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: PROMPTS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => submit(p),
						className: "min-h-11 rounded-full bg-accent px-4 text-sm font-bold text-accent-foreground",
						children: p
					}, p))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex flex-wrap items-center gap-3",
					onSubmit: (e) => {
						e.preventDefault();
						submit(input);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "parent-input",
							className: "sr-only",
							children: "Ask the assistant"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "parent-input",
							value: input,
							onChange: (e) => setInput(e.target.value),
							placeholder: "Ask about your child's learning…",
							className: "min-h-14 flex-1 rounded-full bg-card px-5 font-semibold text-foreground outline-none focus-visible:outline-3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
							tone: "sky",
							type: "submit",
							disabled: send.isPending,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
								className: "size-5",
								"aria-hidden": "true"
							}), " Send"]
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { ParentAssistant as component };
