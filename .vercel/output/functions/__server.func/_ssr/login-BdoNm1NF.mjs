import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as Field, r as inputClass, t as AuthShell } from "./AuthShell-B61_cZvY.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth, n as dashboardPathForRole, r as homePathForRole } from "./router-BEpWWxiE.mjs";
import { o as validatePassword, r as validateEmail } from "./validators-B_V8QRhN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-BdoNm1NF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var roles = [
	{
		id: "student",
		label: "Student",
		emoji: "👧",
		tone: "bg-sky"
	},
	{
		id: "parent",
		label: "Parent",
		emoji: "👨‍👩‍👧",
		tone: "bg-mint"
	},
	{
		id: "teacher",
		label: "Teacher",
		emoji: "👩‍🏫",
		tone: "bg-grape"
	}
];
function LoginPage() {
	const navigate = useNavigate();
	const { isLoggedIn, role: authRole, loading, signIn } = useAuth();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)("student");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [touched, setTouched] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!loading && isLoggedIn && authRole) navigate({
			to: homePathForRole(authRole),
			replace: true
		});
	}, [
		loading,
		isLoggedIn,
		authRole,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		try {
			const params = new URLSearchParams(window.location.search);
			const emailParam = params.get("email");
			const fromParam = params.get("from");
			if (emailParam && !email) setEmail(emailParam);
			if (fromParam === "signup") toast.message("Welcome! Please log in with your new account. ✨", { duration: 4e3 });
		} catch {}
	}, []);
	function runValidation() {
		const next = {};
		const emailErr = validateEmail(email);
		if (emailErr) next["email"] = emailErr;
		const passErr = validatePassword(password);
		if (passErr) next["password"] = passErr;
		return next;
	}
	(0, import_react.useEffect)(() => {
		if (Object.keys(touched).length > 0) setErrors(runValidation());
	}, [
		email,
		password,
		touched
	]);
	async function onSubmit(event) {
		event.preventDefault();
		const validationErrors = runValidation();
		setErrors(validationErrors);
		setTouched({
			["email"]: true,
			["password"]: true
		});
		if (Object.keys(validationErrors).length > 0) {
			toast.error("Let's fix those fields first 🌈");
			return;
		}
		setBusy(true);
		try {
			const resolvedRole = await signIn({
				email,
				password
			});
			toast.success("Login successful! Welcome back! 🌈");
			navigate({
				to: dashboardPathForRole(resolvedRole),
				replace: true
			});
		} catch (err) {
			const friendly = err instanceof Error ? err.message : "Something went wrong. Try again! 🤗";
			toast.error(friendly);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthShell, {
		title: "Welcome back 👋",
		subtitle: "Log in to continue your AbleVerse adventure.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			"Don't have an account?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/signup",
				className: "font-extrabold text-primary underline",
				children: "Create Account"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": "Who are you?",
				className: "mb-6 flex flex-wrap gap-2",
				children: roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": role === r.id,
					onClick: () => setRole(r.id),
					className: cn("inline-flex min-h-13 items-center gap-2 rounded-full border-2 px-5 font-extrabold transition-colors", role === r.id ? `border-transparent ${r.tone} text-primary-foreground` : "border-border bg-card text-foreground hover:bg-accent"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: r.emoji
					}), r.label]
				}, r.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "grid gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						label: "Email",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							autoComplete: "email",
							placeholder: "you@example.com",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							onBlur: () => setTouched((t) => ({
								...t,
								["email"]: true
							})),
							className: cn(inputClass, touched["email"] && errors["email"] && "border-coral focus-visible:border-coral")
						}), touched["email"] && errors["email"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold text-foreground",
							children: errors["email"]
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						label: "Password",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "current-password",
							placeholder: "••••••••",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							onBlur: () => setTouched((t) => ({
								...t,
								["password"]: true
							})),
							className: cn(inputClass, touched["password"] && errors["password"] && "border-coral focus-visible:border-coral")
						}), touched["password"] && errors["password"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold text-foreground",
							children: errors["password"]
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sky",
						size: "lg",
						type: "submit",
						disabled: busy,
						className: "w-full",
						children: busy ? "Logging in…" : "Login"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/forgot-password",
						className: "text-center text-sm font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground",
						children: "Forgot Password?"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "my-6 flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-px flex-1 bg-border",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold text-muted-foreground",
						children: "or explore first"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-px flex-1 bg-border",
						"aria-hidden": "true"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
				tone: "sun",
				size: "lg",
				className: "w-full",
				onClick: () => void navigate({ to: "/" }),
				children: "🌈 Explore AbleVerse as Guest"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 rounded-2xl bg-sun/15 px-4 py-3 text-center text-sm font-bold text-foreground",
				children: "You're exploring AbleVerse as a Guest. Create an account anytime to save your learning journey."
			})
		]
	});
}
//#endregion
export { LoginPage as component };
