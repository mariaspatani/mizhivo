import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as Field, r as inputClass, t as AuthShell } from "./AuthShell-B61_cZvY.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-BPN3RuUR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const navigate = useNavigate();
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	async function onSubmit(event) {
		event.preventDefault();
		setError(null);
		setBusy(true);
		const { error: updateError } = await supabase.auth.updateUser({ password });
		setBusy(false);
		if (updateError) {
			setError(updateError.message);
			return;
		}
		toast.success("Password updated 🎉");
		await navigate({ to: "/login" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthShell, {
		title: "Choose a new password",
		subtitle: "Pick something you'll remember.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			className: "grid gap-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "New password",
					hint: "At least 6 characters",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						minLength: 6,
						value: password,
						onChange: (e) => setPassword(e.target.value),
						className: inputClass
					})
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-2xl bg-coral/20 px-4 py-3 text-sm font-bold",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: "mint",
					size: "lg",
					type: "submit",
					disabled: busy,
					className: "w-full",
					children: busy ? "Saving…" : "Save new password"
				})
			]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };
