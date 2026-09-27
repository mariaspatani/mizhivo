import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { n as Field, r as inputClass, t as AuthShell } from "./AuthShell-B61_cZvY.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth, r as homePathForRole } from "./router-BEpWWxiE.mjs";
import { a as validateName, i as validateInstitution, n as validateConfirmPassword, o as validatePassword, r as validateEmail, s as validateTerms, t as validateAge } from "./validators-B_V8QRhN.mjs";
import { t as LANGS } from "./speech-DzuHzr7m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/signup-D2bV0KYG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var roles = [
	{
		id: "student",
		label: "Student",
		emoji: "🧒",
		description: "Learn, play and grow with Lumi",
		tone: "bg-sky/20 border-sky/40",
		selectedTone: "bg-sky border-sky text-primary-foreground"
	},
	{
		id: "parent",
		label: "Parent",
		emoji: "👨‍👩‍👧",
		description: "Support your child's learning journey",
		tone: "bg-mint/25 border-mint/40",
		selectedTone: "bg-mint border-mint text-mint-foreground"
	},
	{
		id: "teacher",
		label: "Teacher",
		emoji: "👩‍🏫",
		description: "Tools for inclusive classrooms",
		tone: "bg-grape/20 border-grape/40",
		selectedTone: "bg-grape border-grape text-primary-foreground"
	}
];
function SignupPage() {
	const navigate = useNavigate();
	const { isLoggedIn, role: authRole, loading, signUp } = useAuth();
	const [role, setRole] = (0, import_react.useState)("student");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [age, setAge] = (0, import_react.useState)("");
	const [language, setLanguage] = (0, import_react.useState)("en");
	const [institution, setInstitution] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [agreeTerms, setAgreeTerms] = (0, import_react.useState)(false);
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
	function runValidation() {
		const next = {};
		const nameErr = validateName(fullName, role === "parent" ? "parent name" : role === "teacher" ? "teacher name" : "full name");
		if (nameErr) next["fullName"] = nameErr;
		if (role === "student") {
			const ageErr = validateAge(age);
			if (ageErr) next["age"] = ageErr;
		}
		if (role === "teacher") {
			const instErr = validateInstitution(institution);
			if (instErr) next["institution"] = instErr;
		}
		const emailErr = validateEmail(email);
		if (emailErr) next["email"] = emailErr;
		const passErr = validatePassword(password);
		if (passErr) next["password"] = passErr;
		const confirmErr = validateConfirmPassword(password, confirmPassword);
		if (confirmErr) next["confirmPassword"] = confirmErr;
		if (role === "student") {
			const termsErr = validateTerms(agreeTerms);
			if (termsErr) next["agreeTerms"] = termsErr;
		}
		return next;
	}
	(0, import_react.useEffect)(() => {
		if (Object.keys(touched).length > 0) setErrors(runValidation());
	}, [
		fullName,
		age,
		institution,
		email,
		password,
		confirmPassword,
		agreeTerms,
		role,
		touched
	]);
	function touchField(name) {
		setTouched((t) => ({
			...t,
			[name]: true
		}));
	}
	async function onSubmit(event) {
		event.preventDefault();
		const validationErrors = runValidation();
		setErrors(validationErrors);
		setTouched({
			["fullName"]: true,
			["age"]: true,
			["institution"]: true,
			["email"]: true,
			["password"]: true,
			["confirmPassword"]: true,
			["agreeTerms"]: true
		});
		if (Object.keys(validationErrors).length > 0) {
			toast.error("Let's fix those fields first 🌈");
			return;
		}
		setBusy(true);
		try {
			if ((await signUp({
				email,
				password,
				fullName,
				role,
				age: role === "student" ? Number(age) : void 0,
				language: role === "student" ? language : void 0,
				institution: role === "teacher" ? institution : void 0
			})).emailConfirmationRequired) toast.success("Account created! 📧 Please verify your email, then log in.");
			else toast.success("Account created! 🎉 Please log in to get started.");
			navigate({
				to: "/login",
				search: {
					email,
					from: "signup"
				},
				replace: true
			});
		} catch (err) {
			const friendly = err instanceof Error ? err.message : "Something went wrong. Try again! 🤗";
			toast.error(friendly);
		} finally {
			setBusy(false);
		}
	}
	const buttonTone = role === "student" ? "sky" : role === "parent" ? "mint" : "grape";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthShell, {
		title: "Join AbleVerse ✨",
		subtitle: "Choose who you are and we'll set everything up.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			"Already with us?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "font-extrabold text-primary underline",
				children: "Log in"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6 grid gap-3 sm:grid-cols-3",
			children: roles.map((r) => {
				const selected = role === r.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": selected,
					onClick: () => setRole(r.id),
					className: cn("rounded-[1.5rem] border-2 p-5 text-left transition-all", selected ? `${r.selectedTone} -translate-y-1 shadow-lg` : `${r.tone} bg-card hover:-translate-y-0.5`),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-4xl",
							"aria-hidden": "true",
							children: r.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-3 font-display text-xl font-extrabold",
							children: r.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("mt-1 text-sm font-bold", selected ? "opacity-90" : "text-muted-foreground"),
							children: r.description
						})
					]
				}, r.id);
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			className: "grid gap-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: role === "parent" ? "Parent Name" : role === "teacher" ? "Teacher Name" : "Full Name",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						onBlur: () => touchField("fullName"),
						placeholder: role === "student" ? "Aarav Krishnan" : role === "parent" ? "Priya Krishnan" : "Ms. Lakshmi",
						className: cn(inputClass, touched["fullName"] && errors["fullName"] && "border-coral focus-visible:border-coral")
					}), touched["fullName"] && errors["fullName"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["fullName"]
					}) : null]
				}),
				role === "student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Age",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 3,
						max: 18,
						value: age,
						onChange: (e) => setAge(e.target.value),
						onBlur: () => touchField("age"),
						placeholder: "8",
						className: cn(inputClass, touched["age"] && errors["age"] && "border-coral focus-visible:border-coral")
					}), touched["age"] && errors["age"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["age"]
					}) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Preferred Language",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: language,
						onChange: (e) => setLanguage(e.target.value),
						className: inputClass,
						children: LANGS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: l.code,
							children: [
								l.flag,
								" ",
								l.label
							]
						}, l.code))
					})
				})] }) : null,
				role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Institution",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: institution,
						onChange: (e) => setInstitution(e.target.value),
						onBlur: () => touchField("institution"),
						placeholder: "Bright Stars Academy",
						className: cn(inputClass, touched["institution"] && errors["institution"] && "border-coral focus-visible:border-coral")
					}), touched["institution"] && errors["institution"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["institution"]
					}) : null]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Email",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						autoComplete: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						onBlur: () => touchField("email"),
						placeholder: "you@example.com",
						className: cn(inputClass, touched["email"] && errors["email"] && "border-coral focus-visible:border-coral")
					}), touched["email"] && errors["email"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["email"]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Password",
					hint: "Minimum 8 characters",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "new-password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						onBlur: () => touchField("password"),
						placeholder: "••••••••",
						className: cn(inputClass, touched["password"] && errors["password"] && "border-coral focus-visible:border-coral")
					}), touched["password"] && errors["password"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["password"]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					label: "Confirm Password",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "new-password",
						value: confirmPassword,
						onChange: (e) => setConfirmPassword(e.target.value),
						onBlur: () => touchField("confirmPassword"),
						placeholder: "••••••••",
						className: cn(inputClass, touched["confirmPassword"] && errors["confirmPassword"] && "border-coral focus-visible:border-coral")
					}), touched["confirmPassword"] && errors["confirmPassword"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
						children: errors["confirmPassword"]
					}) : null]
				}),
				role === "student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-start gap-3 rounded-2xl bg-sun/15 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: agreeTerms,
						onChange: (e) => setAgreeTerms(e.target.checked),
						onBlur: () => touchField("agreeTerms"),
						className: "mt-1 size-5 rounded border-border accent-sky"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-bold text-foreground",
						children: "I agree to the Terms of Service and Privacy Policy 📜"
					})]
				}) : null,
				touched["agreeTerms"] && errors["agreeTerms"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "-mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold",
					children: errors["agreeTerms"]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
					tone: buttonTone,
					size: "lg",
					type: "submit",
					disabled: busy,
					className: "w-full",
					children: busy ? "Creating account…" : `Create ${role[0].toUpperCase()}${role.slice(1)} Account`
				})
			]
		})]
	});
}
//#endregion
export { SignupPage as component };
