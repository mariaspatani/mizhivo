import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { a as fetchAssessments, c as notify, r as fetchActivities } from "./data-DDdSKD_8.mjs";
import { n as findStudentByCode } from "./teacher-CpBzbvgZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.assignments-DCc_lUNp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TeacherAssignments() {
	const { user, profile } = useAuth();
	const teacherId = user?.id;
	const [code, setCode] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("activity");
	const [slug, setSlug] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const { data: activities = [] } = useQuery({
		queryKey: ["activities"],
		queryFn: fetchActivities
	});
	const { data: assessments = [] } = useQuery({
		queryKey: ["assessments"],
		queryFn: fetchAssessments
	});
	const options = kind === "activity" ? activities : assessments;
	const { data: rows = [], refetch } = useQuery({
		queryKey: ["teacher-assignments", teacherId],
		enabled: Boolean(teacherId),
		queryFn: async () => {
			const { data, error } = await supabase.from("assignments").select("*").eq("assigned_by", teacherId).order("created_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	async function assign() {
		if (!teacherId || !slug) {
			toast.error("Pick something to assign.");
			return;
		}
		const match = await findStudentByCode(code).catch(() => null);
		if (!match) {
			toast.error("No student found with that code.");
			return;
		}
		const title = options.find((o) => o.slug === slug)?.title ?? slug;
		const { error } = await supabase.from("assignments").insert({
			student_id: match.student_id,
			assigned_by: teacherId,
			kind,
			ref_slug: slug,
			title,
			note: note.trim()
		});
		if (error) {
			toast.error("Couldn't create that assignment.");
			return;
		}
		await notify(match.student_id, "New assignment 📋", `${profile?.full_name ?? "Your teacher"} assigned: ${title}`, "assignment");
		setNote("");
		setCode("");
		toast.success(`Assigned to ${match.full_name}!`);
		await refetch();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "📋",
				title: "Assignments",
				subtitle: "Send an activity or assessment to a learner."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-4 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					assign();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "assign-code",
							className: "font-bold",
							children: "Student connection code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "assign-code",
							value: code,
							onChange: (e) => setCode(e.target.value.toUpperCase()),
							maxLength: 6,
							className: "min-h-14 rounded-2xl bg-card px-5 font-display text-xl font-extrabold tracking-[0.2em] outline-none focus-visible:outline-3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "assign-kind",
							className: "font-bold",
							children: "Type"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "assign-kind",
							value: kind,
							onChange: (e) => {
								setKind(e.target.value);
								setSlug("");
							},
							className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "activity",
								children: "Activity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "assessment",
								children: "Assessment"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "assign-slug",
							className: "font-bold",
							children: "What to assign"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "assign-slug",
							value: slug,
							onChange: (e) => setSlug(e.target.value),
							className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose…"
							}), options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: o.slug,
								children: [
									o.emoji,
									" ",
									o.title
								]
							}, o.slug))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "assign-note",
							className: "font-bold",
							children: "Note for the learner"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "assign-note",
							value: note,
							onChange: (e) => setNote(e.target.value),
							className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sky",
						type: "submit",
						className: "justify-self-start",
						children: "Assign"
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Sent assignments"
			}), rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap justify-between gap-2 rounded-2xl bg-card px-4 py-3 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.title,
						" · ",
						r.kind
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						r.status,
						" · ",
						new Date(r.created_at).toLocaleDateString()
					] })]
				}, r.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "No assignments yet."
			})] })
		]
	});
}
//#endregion
export { TeacherAssignments as component };
