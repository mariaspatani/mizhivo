import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { p as Send } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MessagesPanel-yj3IX61u.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Shared inbox used by the parent and teacher portals. */
function MessagesPanel() {
	const { user } = useAuth();
	const userId = user?.id;
	const [recipient, setRecipient] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const { data: messages = [], refetch } = useQuery({
		queryKey: ["messages", userId],
		enabled: Boolean(userId),
		queryFn: async () => {
			const { data, error } = await supabase.from("messages").select("*").order("created_at", { ascending: true });
			if (error) throw error;
			return data ?? [];
		}
	});
	const partnerIds = Array.from(new Set(messages.map((m) => m.sender_id === userId ? m.recipient_id : m.sender_id)));
	async function send() {
		const target = recipient.trim();
		if (!target || !body.trim() || !userId) {
			toast.error("Please add a recipient ID and a message.");
			return;
		}
		const { error } = await supabase.from("messages").insert({
			sender_id: userId,
			recipient_id: target,
			body: body.trim()
		});
		if (error) {
			toast.error("Couldn't send that message.");
			return;
		}
		setBody("");
		toast.success("Message sent!");
		await refetch();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-xl font-extrabold",
			children: "Conversation"
		}), messages.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2",
			children: messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: cn("max-w-[85%] rounded-[1.25rem] px-4 py-3 font-semibold", m.sender_id === userId ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground"),
				children: [m.body, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block text-xs font-bold opacity-70",
					children: new Date(m.created_at).toLocaleString()
				})]
			}, m.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-muted-foreground",
			children: "No messages yet."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl font-extrabold",
				children: "Send a message"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm font-semibold text-muted-foreground",
				children: ["Paste the recipient's AbleVerse user ID. ", partnerIds.length ? `Recent: ${partnerIds.join(", ")}` : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					send();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "msg-to",
						className: "font-bold",
						children: "To"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "msg-to",
						value: recipient,
						onChange: (e) => setRecipient(e.target.value),
						placeholder: "user id",
						className: "min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "msg-body",
						className: "font-bold",
						children: "Message"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						id: "msg-body",
						value: body,
						onChange: (e) => setBody(e.target.value),
						rows: 3,
						className: "rounded-2xl bg-card p-4 font-semibold outline-none focus-visible:outline-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlayButton, {
						tone: "sky",
						type: "submit",
						className: "justify-self-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
							className: "size-5",
							"aria-hidden": "true"
						}), " Send"]
					})
				]
			})
		] })]
	});
}
//#endregion
export { MessagesPanel as t };
