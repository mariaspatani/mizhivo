import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as Field, r as inputClass, t as AuthShell } from "./AuthShell-B61_cZvY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/forgot-password-DkT8-gZH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ForgotPasswordPage() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [state, setState] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)(null);
	async function onSubmit(event) {
		event.preventDefault();
		setError(null);
		setState("busy");
		const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
		if (resetError) {
			setError(resetError.message);
			setState("idle");
			return;
		}
		setState("sent");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthShell, {
		title: "Forgot your password?",
		subtitle: "We'll email you a link to make a new one.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/login",
			className: "font-extrabold text-primary underline",
			children: "Back to log in"
		}),
		children: state === "sent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "rounded-2xl bg-mint/30 px-5 py-4 font-bold text-foreground",
			children: [
				"📬 Check your inbox — we sent a reset link to ",
				email,
				"."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			className: "grid gap-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Email",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						className: inputClass
					})
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-2xl bg-coral/20 px-4 py-3 text-sm font-bold",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: "grape",
					size: "lg",
					type: "submit",
					disabled: state === "busy",
					className: "w-full",
					children: state === "busy" ? "Sending…" : "Send reset link"
				})
			]
		})
	});
}
//#endregion
export { ForgotPasswordPage as component };
