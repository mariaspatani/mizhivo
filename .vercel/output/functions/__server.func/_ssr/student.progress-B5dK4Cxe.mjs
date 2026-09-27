import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { d as strongestSkills, f as totalStudyMinutes, h as weeklySeries, i as fetchAssessmentResults, m as weakestSkills, s as fetchPracticeResults, t as computeSkillScores } from "./data-DDdSKD_8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.progress-B5dK4Cxe.js
var import_jsx_runtime = require_jsx_runtime();
/** SVG weekly bar chart */
function WeeklyBarChart({ week }) {
	const maxVal = Math.max(...week.map((d) => d.activities), 1);
	const chartH = 120;
	const barW = 32;
	const totalW = week.length * 44;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: `0 0 ${totalW} 150`,
		"aria-label": "Weekly activity bar chart",
		role: "img",
		className: "w-full max-w-sm mx-auto",
		children: week.map((d, i) => {
			const x = i * 44;
			const barH = Math.max(4, Math.round(d.activities / maxVal * chartH));
			const y = chartH - barH;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x,
					y,
					width: barW,
					height: barH,
					rx: 8,
					fill: "var(--sky)",
					opacity: d.activities ? 1 : .25
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: x + barW / 2,
					y: 134,
					textAnchor: "middle",
					fontSize: 10,
					fontWeight: 700,
					fill: "var(--muted-foreground)",
					children: d.day
				}),
				d.activities > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: x + barW / 2,
					y: y - 4,
					textAnchor: "middle",
					fontSize: 9,
					fontWeight: 700,
					fill: "var(--foreground)",
					children: d.activities
				}) : null
			] }, d.day);
		})
	});
}
/** SVG ring for a single skill */
function SkillRing({ value, label, emoji, color }) {
	const r = 38;
	const cx = 48;
	const cy = 48;
	const circumference = 2 * Math.PI * r;
	const dash = value / 100 * circumference;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 96 96",
			className: "size-20",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r,
					fill: "none",
					stroke: "var(--muted)",
					strokeWidth: 10
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r,
					fill: "none",
					stroke: color,
					strokeWidth: 10,
					strokeDasharray: `${dash} ${circumference}`,
					strokeLinecap: "round",
					transform: `rotate(-90 ${cx} ${cy})`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: cx,
					y: 44,
					textAnchor: "middle",
					fontSize: 14,
					fontWeight: 800,
					fill: "var(--foreground)",
					children: emoji
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
					x: cx,
					y: 61,
					textAnchor: "middle",
					fontSize: 11,
					fontWeight: 700,
					fill: "var(--foreground)",
					children: [value, "%"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-extrabold text-center text-foreground",
			children: label
		})]
	});
}
var RING_COLORS = [
	"var(--sky)",
	"var(--mint)",
	"var(--sun)",
	"var(--grape)",
	"var(--coral)"
];
function Progress() {
	const { student } = useAuth();
	const studentId = student?.user_id;
	const { data } = useQuery({
		queryKey: ["progress", studentId],
		enabled: Boolean(studentId),
		queryFn: async () => {
			const [practice, assessments] = await Promise.all([fetchPracticeResults(studentId), fetchAssessmentResults(studentId)]);
			return {
				practice,
				assessments
			};
		}
	});
	const practice = data?.practice ?? [];
	const assessments = data?.assessments ?? [];
	const skills = computeSkillScores(practice, assessments);
	const week = weeklySeries(practice);
	const best = strongestSkills(skills, 2);
	const focus = weakestSkills(skills, 2);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "📊",
				title: "My progress",
				subtitle: "Look how much you have grown!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-4",
				children: [
					{
						label: "Activities",
						value: practice.length,
						emoji: "🎯"
					},
					{
						label: "Minutes learned",
						value: totalStudyMinutes(practice),
						emoji: "⏱️"
					},
					{
						label: "Stars",
						value: student?.stars ?? 0,
						emoji: "⭐"
					},
					{
						label: "Day streak",
						value: student?.streak_days ?? 0,
						emoji: "🔥"
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-3xl",
							"aria-hidden": "true",
							children: s.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-display text-3xl font-extrabold",
							children: s.value
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-muted-foreground",
							children: s.label
						})
					]
				}, s.label))
			}),
			skills.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold mb-5",
				children: "Skills overview"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap justify-center gap-6",
				children: skills.slice(0, 5).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillRing, {
					value: s.samples ? s.value : 0,
					label: s.skill,
					emoji: [
						"📖",
						"🔢",
						"✏️",
						"🎨",
						"🎵"
					][i % 5],
					color: RING_COLORS[i % RING_COLORS.length]
				}, s.skill))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Skill areas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3",
				children: skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.skill }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.samples ? `${s.value}%` : "not tried yet" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1 h-4 overflow-hidden rounded-full bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-[image:var(--gradient-cool)] transition-all duration-700",
						style: { width: `${s.value}%` }
					})
				})] }, s.skill))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold mb-4",
				children: "This week's activity"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeeklyBarChart, { week })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "bg-mint/25",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-extrabold",
						children: "You are strong at 💪"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-bold",
						children: best.length ? best.map((b) => `${b.skill} (${b.value}%)`).join(", ") : "Try an activity to find out!"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "bg-sun/25",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-extrabold",
						children: "Next we practise 🌱"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-bold",
						children: focus.length ? focus.map((b) => `${b.skill} (${b.value}%)`).join(", ") : "Lumi will suggest something soon."
					})]
				})]
			})
		]
	});
}
//#endregion
export { Progress as component };
