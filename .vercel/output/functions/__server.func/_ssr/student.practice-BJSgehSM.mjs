import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { r as Volume2 } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { i as fetchAssessmentResults, l as notifyParents, m as weakestSkills, p as unlockAchievement, r as fetchActivities, s as fetchPracticeResults, t as computeSkillScores, u as rewardStudent } from "./data-DDdSKD_8.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
import { i as speak } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.practice-BJSgehSM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Practice() {
	const { student, refresh } = useAuth();
	const studentId = student?.user_id;
	const { data: activities = [] } = useQuery({
		queryKey: ["activities"],
		queryFn: fetchActivities
	});
	const { data: history } = useQuery({
		queryKey: ["practice-history", studentId],
		enabled: Boolean(studentId),
		queryFn: async () => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(studentId), fetchAssessmentResults(studentId)]);
			return {
				practice,
				assessments
			};
		}
	});
	const recommended = weakestSkills(computeSkillScores(history?.practice ?? [], history?.assessments ?? []), 2).map((s) => s.skill);
	const [active, setActive] = (0, import_react.useState)(null);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [correct, setCorrect] = (0, import_react.useState)(0);
	const [startedAt, setStartedAt] = (0, import_react.useState)(Date.now());
	const [finished, setFinished] = (0, import_react.useState)(null);
	function begin(activity) {
		setActive(activity);
		setIndex(0);
		setPicked(null);
		setCorrect(0);
		setFinished(null);
		setStartedAt(Date.now());
	}
	async function finish(finalCorrect) {
		if (!active) return;
		const total = active.questions.length;
		const accuracy = Math.round(finalCorrect / Math.max(1, total) * 100);
		setFinished({
			score: finalCorrect,
			total,
			accuracy
		});
		if (!studentId) return;
		await supabase.from("practice_results").insert({
			student_id: studentId,
			activity_slug: active.slug,
			activity_title: active.title,
			category: active.category,
			score: finalCorrect,
			total,
			accuracy,
			duration_seconds: Math.round((Date.now() - startedAt) / 1e3),
			difficulty: active.difficulty
		});
		await rewardStudent(studentId, accuracy >= 60 ? 3 : 1, accuracy);
		await unlockAchievement(studentId, "first-activity");
		if (accuracy >= 80) await unlockAchievement(studentId, "practice-star");
		await notifyParents(studentId, "Practice completed 🎯", `${active.title}: ${accuracy}% accuracy`);
		await refresh();
	}
	function answer(option) {
		if (!active || picked !== null) return;
		setPicked(option);
		const q = active.questions[index];
		const isRight = option === q.answer;
		const nextCorrect = isRight ? correct + 1 : correct;
		if (isRight) setCorrect(nextCorrect);
		toast[isRight ? "success" : "info"](isRight ? "Yes! Well done ⭐" : `That's okay! ${q.hint ?? "Let's try the next one 🌈"}`);
		window.setTimeout(() => {
			if (index + 1 < active.questions.length) {
				setIndex(index + 1);
				setPicked(null);
			} else finish(nextCorrect);
		}, 1100);
	}
	if (active && !finished) {
		const q = active.questions[index];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: active.emoji,
				title: active.title,
				subtitle: `Question ${index + 1} of ${active.questions.length}`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "flex-1 font-display text-2xl font-extrabold",
						children: q.q
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Read the question aloud",
						onClick: () => speak(q.q, "en"),
						className: "grid size-12 place-items-center rounded-full bg-accent text-accent-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							className: "size-5",
							"aria-hidden": "true"
						})
					})]
				}),
				q.ml ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-bold text-grape",
					children: q.ml
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: q.options.map((opt, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => answer(i),
						className: cn("min-h-16 rounded-[1.25rem] bg-card px-5 text-lg font-extrabold text-foreground transition hover:-translate-y-0.5", picked !== null && i === q.answer && "bg-mint text-mint-foreground", picked === i && i !== q.answer && "bg-coral text-coral-foreground"),
						children: opt
					}, opt))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: "glass",
					className: "mt-6",
					onClick: () => setActive(null),
					children: "Stop for now"
				})
			] })]
		});
	}
	if (active && finished) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: true }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🎉",
				title: "Great work!",
				subtitle: active.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-5xl font-extrabold text-foreground",
						children: [finished.accuracy, "%"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-lg font-bold text-muted-foreground",
						children: [
							finished.score,
							" of ",
							finished.total,
							" correct"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "sky",
							onClick: () => begin(active),
							children: "Try again 🔁"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
							tone: "glass",
							onClick: () => setActive(null),
							children: "Choose another activity"
						})]
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🎯",
				title: "Practice centre",
				subtitle: "Lumi picks activities that help you most."
			}),
			recommended.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "bg-sun/25",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-extrabold",
					children: "Lumi recommends 🌟"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 font-bold",
					children: ["Let's strengthen: ", recommended.join(", ")]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: activities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => begin(a),
					className: cn("glass rounded-[1.5rem] p-6 text-left transition hover:-translate-y-1", recommended.includes(a.category) && "ring-4 ring-[var(--sun)]"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-4xl",
							"aria-hidden": "true",
							children: a.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-3 font-display text-lg font-extrabold",
							children: a.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm font-semibold text-muted-foreground",
							children: a.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm font-extrabold",
							children: [
								a.category,
								" · ",
								a.questions.length,
								" questions · level ",
								a.difficulty
							]
						})
					]
				}, a.id))
			})
		]
	});
}
//#endregion
export { Practice as component };
