import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.classes-B9BSKK8H.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TeacherClasses() {
	const { user } = useAuth();
	const teacherId = user?.id;
	const [name, setName] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
	const { data: classes = [], refetch } = useQuery({
		queryKey: ["teacher-classes", teacherId],
		enabled: Boolean(teacherId),
		queryFn: async () => {
			const { data, error } = await supabase.from("classes").select("*").eq("teacher_id", teacherId).order("created_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	async function create() {
		if (!name.trim() || !teacherId) {
			toast.error("Please name the class.");
			return;
		}
		const { error } = await supabase.from("classes").insert({
			teacher_id: teacherId,
			name: name.trim(),
			subject: subject.trim()
		});
		if (error) {
			toast.error("Couldn't create that class.");
			return;
		}
		setName("");
		setSubject("");
		toast.success("Class created!");
		await refetch();
	}
	async function remove(id) {
		const { error } = await supabase.from("classes").delete().eq("id", id);
		if (error) toast.error("Couldn't delete that class.");
		else await refetch();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🏫",
				title: "Classes",
				subtitle: "Group your learners however works best."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "New class"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-wrap items-end gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					create();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "class-name",
							className: "font-bold",
							children: "Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "class-name",
							value: name,
							onChange: (e) => setName(e.target.value),
							className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "class-subject",
							className: "font-bold",
							children: "Subject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "class-subject",
							value: subject,
							onChange: (e) => setSubject(e.target.value),
							className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sky",
						type: "submit",
						children: "Create class"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "My classes"
			}), classes.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3",
				children: classes.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-3 rounded-2xl bg-card px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold",
						children: [
							c.name,
							" ",
							c.subject ? `· ${c.subject}` : ""
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "glass",
						className: "ml-auto",
						onClick: () => void remove(c.id),
						children: "Delete"
					})]
				}, c.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "No classes yet."
			})] })
		]
	});
}
//#endregion
export { TeacherClasses as component };
