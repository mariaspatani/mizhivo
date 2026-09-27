import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { L as redirect, _ as Link, f as createRouter, g as createRootRouteWithContext, h as createFileRoute, l as Scripts, m as lazyRouteComponent, p as Outlet, u as HeadContent, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { n as __exportAll } from "./server-YFBReizU2.mjs";
import { t as supabase } from "./client-BJcV9zA7.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-BEpWWxiE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-Cy8jWbPZ.css";
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
var defaultPrefs = {
	dark: false,
	contrast: false,
	dyslexia: false,
	reduceMotion: false,
	colorblind: false,
	keyboardNav: false,
	tts: true,
	voiceInput: true,
	textScale: 100
};
var STORAGE_KEY = "ableverse.prefs";
var PrefsContext = (0, import_react.createContext)(null);
function PrefsProvider({ children }) {
	const [prefs, setPrefs] = (0, import_react.useState)(defaultPrefs);
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) setPrefs((p) => ({
				...p,
				...JSON.parse(raw)
			}));
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		root.classList.toggle("dark", prefs.dark);
		root.classList.toggle("high-contrast", prefs.contrast);
		root.classList.toggle("dyslexia-mode", prefs.dyslexia);
		root.classList.toggle("reduce-motion", prefs.reduceMotion);
		root.classList.toggle("colorblind", prefs.colorblind);
		root.classList.toggle("keyboard-nav", prefs.keyboardNav);
		root.style.fontSize = `${prefs.textScale}%`;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
		} catch {}
	}, [prefs]);
	const setPref = (0, import_react.useCallback)((key, value) => {
		setPrefs((p) => ({
			...p,
			[key]: value
		}));
	}, []);
	const toggle = (0, import_react.useCallback)((key) => {
		setPrefs((p) => ({
			...p,
			[key]: !p[key]
		}));
	}, []);
	const hydrate = (0, import_react.useCallback)((partial) => {
		setPrefs((p) => ({
			...p,
			...partial
		}));
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		prefs,
		setPref,
		toggle,
		hydrate
	}), [
		prefs,
		setPref,
		toggle,
		hydrate
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefsContext.Provider, {
		value,
		children
	});
}
function usePrefs() {
	const ctx = (0, import_react.useContext)(PrefsContext);
	if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
	return ctx;
}
var AuthContext = (0, import_react.createContext)(null);
var ROLE_STORAGE_KEY = "ableverse_role";
var DEMO_STORAGE_KEY = "ableverse_demo_auth";
function mapSupabaseAuthError(error) {
	if (!(error instanceof Error)) return "Something went wrong. Please try again.";
	const msg = error.message.toLowerCase();
	if (msg.includes("invalid login") || msg.includes("invalid credentials") || msg.includes("wrong password") || msg.includes("invalid password") || error.status === 400) {
		if (msg.includes("email not confirmed") || msg.includes("email not verified")) return "Please verify your email first.";
		return "Email or password is incorrect.";
	}
	if (msg.includes("email not confirmed") || msg.includes("email not verified")) return "Please verify your email first.";
	if (msg.includes("already registered") || msg.includes("email already") || msg.includes("already exists") || msg.includes("unique constraint") || msg.includes("duplicate")) return "This email already has an account.";
	if (msg.includes("password") && (msg.includes("too short") || msg.includes("at least") || msg.includes("minimum"))) return "Password must contain at least 8 characters.";
	if (msg.includes("network") || msg.includes("fetch") || msg.includes("timeout") || msg.includes("connection")) return "Network error. Please check your connection and try again.";
	return error.message || "Something went wrong. Please try again.";
}
function randomCode() {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	let out = "";
	for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * 32)];
	return out;
}
function familyCode() {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	let out = "";
	for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * 32)];
	return `ABL-${out}`;
}
function readRoleStorage() {
	try {
		return localStorage.getItem(ROLE_STORAGE_KEY);
	} catch {
		return null;
	}
}
function writeRoleStorage(role) {
	try {
		if (role === null) localStorage.removeItem(ROLE_STORAGE_KEY);
		else localStorage.setItem(ROLE_STORAGE_KEY, role);
	} catch {}
}
function readDemoStorage() {
	try {
		const raw = localStorage.getItem(DEMO_STORAGE_KEY);
		if (!raw) return null;
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
function writeDemoStorage(data) {
	try {
		if (data === null) localStorage.removeItem(DEMO_STORAGE_KEY);
		else localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
	} catch {}
}
function buildProfile(user, demo) {
	if (demo) return {
		id: `demo-${demo.role}-${btoa(demo.email).slice(0, 12)}`,
		full_name: demo.name,
		email: demo.email
	};
	if (!user) return null;
	const meta = user.user_metadata ?? {};
	const fullName = meta["full_name"] || meta["fullName"] || meta["child_name"] || user.email?.split("@")[0] || "User";
	return {
		id: user.id,
		full_name: fullName,
		email: user.email ?? ""
	};
}
function buildStudent(user, demo, role) {
	if (role !== "student") return null;
	if (demo) return {
		user_id: `demo-student-${btoa(demo.email).slice(0, 12)}`,
		age: demo.age ?? 8,
		preferred_language: demo.language ?? "en",
		support_needs: [],
		learning_preferences: [],
		interests: [],
		connection_code: randomCode(),
		onboarded: true,
		accessibility: {},
		streak_days: 3,
		last_active_date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0] ?? null,
		stars: 120,
		rainbow_points: 45
	};
	if (!user) return null;
	const meta = user.user_metadata ?? {};
	const ageRaw = meta["age"];
	return {
		user_id: user.id,
		age: ageRaw ?? null,
		preferred_language: meta["language"] ?? meta["preferred_language"] ?? "en",
		support_needs: [],
		learning_preferences: [],
		interests: [],
		connection_code: meta["family_code"] ?? randomCode(),
		onboarded: true,
		accessibility: {},
		streak_days: 0,
		last_active_date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0] ?? null,
		stars: 0,
		rainbow_points: 0
	};
}
function dashboardPathForRole(role) {
	return `/${role}/dashboard`;
}
function homePathForRole(role) {
	if (role === "parent") return "/parent/dashboard";
	if (role === "teacher") return "/teacher/dashboard";
	return "/student/dashboard";
}
function AuthProvider({ children }) {
	const router = useRouter();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [session, setSession] = (0, import_react.useState)(null);
	const [user, setUser] = (0, import_react.useState)(null);
	const [demo, setDemo] = (0, import_react.useState)(null);
	const [role, setRole] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let mounted = true;
		async function initAuth() {
			try {
				const savedRole = readRoleStorage();
				const savedDemo = readDemoStorage();
				const { data } = await supabase.auth.getSession();
				const s = data.session;
				if (!mounted) return;
				if (s) {
					setSession(s);
					setUser(s.user);
					const userRole = (s.user.user_metadata ?? {})["role"] || savedRole || "student";
					setRole(userRole);
					writeRoleStorage(userRole);
					writeDemoStorage(null);
					setDemo(null);
				} else if (savedDemo) {
					setSession(null);
					setUser(null);
					setDemo(savedDemo);
					setRole(savedDemo.role);
					writeRoleStorage(savedDemo.role);
				} else {
					setSession(null);
					setUser(null);
					setDemo(null);
					setRole(savedRole);
				}
			} catch (err) {
				console.error("[Auth] Initialization error:", err);
			} finally {
				if (mounted) setLoading(false);
			}
		}
		initAuth();
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
			if (!mounted) return;
			if (s) {
				setSession(s);
				setUser(s.user);
				const userRole = (s.user.user_metadata ?? {})["role"] || readRoleStorage() || "student";
				setRole(userRole);
				writeRoleStorage(userRole);
				writeDemoStorage(null);
				setDemo(null);
			} else {
				setSession(null);
				setUser(null);
				const savedDemo = readDemoStorage();
				if (savedDemo) {
					setDemo(savedDemo);
					setRole(savedDemo.role);
					writeRoleStorage(savedDemo.role);
				} else setRole(readRoleStorage());
			}
		});
		return () => {
			mounted = false;
			subscription.unsubscribe();
		};
	}, []);
	const signUp = (0, import_react.useCallback)(async (data) => {
		const full_name = data.fullName;
		const child_name = data.role === "student" ? data.fullName : void 0;
		const fcode = familyCode();
		const { data: authData, error } = await supabase.auth.signUp({
			email: data.email,
			password: data.password,
			options: { data: {
				full_name,
				fullName: full_name,
				child_name,
				family_code: fcode,
				role: data.role,
				age: data.age,
				language: data.language,
				institution: data.institution
			} }
		});
		if (error) {
			const friendly = mapSupabaseAuthError(error);
			throw new Error(friendly);
		}
		const createdUser = authData.user;
		const createdSession = authData.session;
		const emailConfirmationRequired = !createdSession && !!createdUser;
		if (createdUser) {
			try {
				const { error: insertError } = await supabase.from("profiles").insert({
					id: createdUser.id,
					full_name,
					role: data.role,
					child_name: child_name ?? null,
					family_code: fcode
				});
				if (insertError) console.warn("[Auth] Could not create profile row (table may not exist yet):", insertError);
			} catch (insertErr) {
				console.warn("[Auth] Profile insert exception:", insertErr);
			}
			if (data.role === "student") try {
				const qrValue = JSON.stringify({ familyCode: fcode });
				const { error: familyError } = await supabase.from("families").insert({
					family_code: fcode,
					student_id: createdUser.id,
					qr_value: qrValue
				});
				if (familyError) console.warn("[Auth] Could not create families row (table may not exist yet):", familyError);
			} catch (familyErr) {
				console.warn("[Auth] Families insert exception:", familyErr);
			}
		}
		return {
			session: createdSession,
			user: createdUser,
			emailConfirmationRequired
		};
	}, []);
	const signIn = (0, import_react.useCallback)(async (data) => {
		const { data: authData, error } = await supabase.auth.signInWithPassword({
			email: data.email,
			password: data.password
		});
		if (error) {
			const friendly = mapSupabaseAuthError(error);
			throw new Error(friendly);
		}
		const s = authData.session;
		if (!s || !s.user) throw new Error("Login failed. Please try again.");
		const userRole = (s.user.user_metadata ?? {})["role"] || readRoleStorage() || "student";
		writeRoleStorage(userRole);
		setRole(userRole);
		return userRole;
	}, []);
	const login = (0, import_react.useCallback)(async (email, password, role) => {
		if (await signIn({
			email,
			password
		}) !== role) {
			writeRoleStorage(role);
			setRole(role);
		}
	}, [signIn]);
	const signup = (0, import_react.useCallback)(async (data) => {
		await signUp({
			email: data.email,
			password: data.password,
			fullName: data.fullName,
			role: data.role,
			age: data.age,
			language: data.language,
			institution: data.institution
		});
	}, [signUp]);
	const demoLogin = (0, import_react.useCallback)(async (demoUser) => {
		const data = {
			isDemo: true,
			role: demoUser.role,
			name: demoUser.name,
			email: demoUser.email,
			language: demoUser.language,
			age: demoUser.age,
			institution: demoUser.institution
		};
		writeDemoStorage(data);
		setDemo(data);
		setRole(demoUser.role);
		writeRoleStorage(demoUser.role);
		try {
			await supabase.auth.signOut();
		} catch {}
		setSession(null);
		setUser(null);
	}, []);
	const switchRole = (0, import_react.useCallback)(async (newRole) => {
		writeRoleStorage(newRole);
		setRole(newRole);
	}, []);
	const signOut = (0, import_react.useCallback)(async () => {
		writeDemoStorage(null);
		writeRoleStorage(null);
		setDemo(null);
		setRole(null);
		try {
			await supabase.auth.signOut();
		} catch (err) {
			console.error("[Auth] SignOut error:", err);
		}
		setSession(null);
		setUser(null);
		await router.navigate({
			to: "/",
			replace: true
		});
	}, [router]);
	const refresh = (0, import_react.useCallback)(async () => {
		const savedRole = readRoleStorage();
		const savedDemo = readDemoStorage();
		try {
			const { data } = await supabase.auth.refreshSession();
			if (data.session) {
				setSession(data.session);
				setUser(data.session.user);
				const userRole = (data.session.user.user_metadata ?? {})["role"] || savedRole || "student";
				setRole(userRole);
				writeRoleStorage(userRole);
			}
		} catch {
			if (savedDemo) {
				setDemo(savedDemo);
				setRole(savedDemo.role);
			}
		}
	}, []);
	const value = (0, import_react.useMemo)(() => {
		const isLoggedIn = !!user || !!demo;
		const profile = buildProfile(user, demo);
		const student = buildStudent(user, demo, role);
		return {
			loading,
			isLoggedIn,
			role,
			profile,
			student,
			user,
			currentUser: user,
			session,
			signUp,
			signIn,
			signOut,
			login,
			signup,
			demoLogin,
			switchRole,
			refresh
		};
	}, [
		loading,
		session,
		user,
		demo,
		role,
		signUp,
		signIn,
		signOut,
		login,
		signup,
		demoLogin,
		switchRole,
		refresh
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$39 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "AbleVerse 🌈 | Every Child Shines" },
			{
				name: "description",
				content: "An AI-powered inclusive learning companion for children with diverse abilities."
			},
			{
				name: "author",
				content: "AbleVerse"
			},
			{
				name: "application-name",
				content: "AbleVerse"
			},
			{
				name: "theme-color",
				content: "#7CDBB5"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "AbleVerse"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "default"
			},
			{
				property: "og:title",
				content: "AbleVerse 🌈 | Every Child Shines"
			},
			{
				property: "og:description",
				content: "An AI-powered inclusive learning companion for children with diverse abilities."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:site_name",
				content: "AbleVerse"
			},
			{
				property: "og:image",
				content: "/lumi.png"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "AbleVerse 🌈 | Every Child Shines"
			},
			{
				name: "twitter:description",
				content: "An AI-powered inclusive learning companion for children with diverse abilities."
			},
			{
				name: "twitter:image",
				content: "/lumi.png"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@400..800&family=Nunito:wght@400..900&family=Lexend:wght@400..700&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon",
				sizes: "48x48"
			},
			{
				rel: "apple-touch-icon",
				href: "/lumi.png"
			},
			{
				rel: "manifest",
				href: "/site.webmanifest"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$39.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefsProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { position: "top-center" })] }) })
	});
}
var $$splitComponentImporter$38 = () => import("./routes-4wntWwXd.mjs");
var Route$38 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "AbleVerse — Every Ability Matters, Every Child Shines" },
		{
			name: "description",
			content: "AbleVerse is an AI-powered inclusive learning world for children with autism, ADHD, dyslexia, speech delay and more — with tools for parents, teachers and therapists."
		},
		{
			property: "og:title",
			content: "AbleVerse — Every Ability Matters, Every Child Shines"
		},
		{
			property: "og:description",
			content: "A magical, accessible learning world where every child learns, grows and celebrates."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$38, "component")
});
var $$splitComponentImporter$37 = () => import("./route-Di7iQBCH.mjs");
async function hasAuthenticatedSession() {
	if (typeof window === "undefined") return false;
	try {
		const demoRaw = localStorage.getItem("ableverse_demo_auth");
		if (demoRaw) {
			if (JSON.parse(demoRaw)?.isDemo) return true;
		}
	} catch {}
	try {
		const { data } = await supabase.auth.getSession();
		return !!data.session;
	} catch {
		return false;
	}
}
var Route$37 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		if (typeof window === "undefined") return { user: null };
		const authed = await hasAuthenticatedSession();
		if (!authed) throw redirect({ to: "/login" });
		return { user: authed };
	},
	component: lazyRouteComponent($$splitComponentImporter$37, "component")
});
var $$splitComponentImporter$36 = () => import("../_guest-CXYMlbOD.mjs");
var Route$36 = createFileRoute("/_guest")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./forgot-password-DkT8-gZH.mjs");
var Route$35 = createFileRoute("/forgot-password")({
	head: () => ({ meta: [
		{ title: "Reset your password — AbleVerse" },
		{
			name: "description",
			content: "Send yourself a reset link and get back into your AbleVerse account."
		},
		{
			property: "og:title",
			content: "Reset your password — AbleVerse"
		},
		{
			property: "og:description",
			content: "Send yourself an AbleVerse password reset link."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$35, "component")
});
var $$splitComponentImporter$34 = () => import("./login-BdoNm1NF.mjs");
var Route$34 = createFileRoute("/login")({
	head: () => ({ meta: [
		{ title: "Log in — AbleVerse Inclusive Learning" },
		{
			name: "description",
			content: "Log in to AbleVerse to continue learning with Lumi, your caring learning guide, or to open the parent and teacher dashboards."
		},
		{
			property: "og:title",
			content: "Log in — AbleVerse"
		},
		{
			property: "og:description",
			content: "Continue your AbleVerse learning adventure."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$34, "component")
});
var $$splitComponentImporter$33 = () => import("./reset-password-BPN3RuUR.mjs");
var Route$33 = createFileRoute("/reset-password")({
	ssr: false,
	head: () => ({ meta: [
		{ title: "Choose a new password — AbleVerse" },
		{
			name: "description",
			content: "Set a new password for your AbleVerse account."
		},
		{
			property: "og:title",
			content: "Choose a new password — AbleVerse"
		},
		{
			property: "og:description",
			content: "Set a new AbleVerse password."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$33, "component")
});
var $$splitComponentImporter$32 = () => import("./signup-D2bV0KYG.mjs");
var Route$32 = createFileRoute("/signup")({
	head: () => ({ meta: [
		{ title: "Create your AbleVerse account — Student, Parent or Teacher" },
		{
			name: "description",
			content: "Join AbleVerse as a student, parent or teacher and start inclusive AI-powered learning in Malayalam or English."
		},
		{
			property: "og:title",
			content: "Create your AbleVerse account"
		},
		{
			property: "og:description",
			content: "Sign up as a student, parent or teacher on AbleVerse."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$32, "component")
});
var $$splitComponentImporter$31 = () => import("./parent-OwIiSBBR.mjs");
async function resolveCurrentRole$2() {
	const fallback = (() => {
		try {
			const saved = localStorage.getItem("ableverse_role");
			if (saved === "student" || saved === "parent" || saved === "teacher") return saved;
		} catch {}
		const demoRaw = localStorage.getItem("ableverse_demo_auth");
		if (demoRaw) try {
			const d = JSON.parse(demoRaw);
			if (d.role === "student" || d.role === "parent" || d.role === "teacher") return d.role;
		} catch {}
		return "student";
	})();
	try {
		const { data } = await supabase.auth.getSession();
		const s = data.session;
		if (s?.user) {
			const r = (s.user.user_metadata ?? {})["role"];
			if (r === "student" || r === "parent" || r === "teacher") return r;
		}
	} catch {}
	return fallback;
}
var Route$31 = createFileRoute("/_authenticated/parent")({
	beforeLoad: async () => {
		const role = await resolveCurrentRole$2();
		if (role !== "parent") throw redirect({ to: `/${role}/dashboard` });
	},
	component: lazyRouteComponent($$splitComponentImporter$31, "component")
});
var $$splitComponentImporter$30 = () => import("./student-Csrq4csI.mjs");
async function resolveCurrentRole$1() {
	const fallback = (() => {
		try {
			const saved = localStorage.getItem("ableverse_role");
			if (saved === "student" || saved === "parent" || saved === "teacher") return saved;
		} catch {}
		const demoRaw = localStorage.getItem("ableverse_demo_auth");
		if (demoRaw) try {
			const d = JSON.parse(demoRaw);
			if (d.role === "student" || d.role === "parent" || d.role === "teacher") return d.role;
		} catch {}
		return "student";
	})();
	try {
		const { data } = await supabase.auth.getSession();
		const s = data.session;
		if (s?.user) {
			const r = (s.user.user_metadata ?? {})["role"];
			if (r === "student" || r === "parent" || r === "teacher") return r;
		}
	} catch {}
	return fallback;
}
var Route$30 = createFileRoute("/_authenticated/student")({
	beforeLoad: async () => {
		const role = await resolveCurrentRole$1();
		if (role !== "student") throw redirect({ to: `/${role}/dashboard` });
	},
	component: lazyRouteComponent($$splitComponentImporter$30, "component")
});
var $$splitComponentImporter$29 = () => import("./teacher-Bha1_BlQ.mjs");
async function resolveCurrentRole() {
	const fallback = (() => {
		try {
			const saved = localStorage.getItem("ableverse_role");
			if (saved === "student" || saved === "parent" || saved === "teacher") return saved;
		} catch {}
		const demoRaw = localStorage.getItem("ableverse_demo_auth");
		if (demoRaw) try {
			const d = JSON.parse(demoRaw);
			if (d.role === "student" || d.role === "parent" || d.role === "teacher") return d.role;
		} catch {}
		return "student";
	})();
	try {
		const { data } = await supabase.auth.getSession();
		const s = data.session;
		if (s?.user) {
			const r = (s.user.user_metadata ?? {})["role"];
			if (r === "student" || r === "parent" || r === "teacher") return r;
		}
	} catch {}
	return fallback;
}
var Route$29 = createFileRoute("/_authenticated/teacher")({
	beforeLoad: async () => {
		const role = await resolveCurrentRole();
		if (role !== "teacher") throw redirect({ to: `/${role}/dashboard` });
	},
	component: lazyRouteComponent($$splitComponentImporter$29, "component")
});
var $$splitComponentImporter$28 = () => import("./parent.index-DKmEQrxh.mjs");
var Route$28 = createFileRoute("/_authenticated/parent/")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./parent.ai-assistant-D7WTQhql.mjs");
var Route$27 = createFileRoute("/_authenticated/parent/ai-assistant")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./parent.assessments-DBZ4z3Fg.mjs");
var Route$26 = createFileRoute("/_authenticated/parent/assessments")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./parent.children-CRpw98Bg.mjs");
var Route$25 = createFileRoute("/_authenticated/parent/children")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./parent.dashboard-C_srBFzz.mjs");
var Route$24 = createFileRoute("/_authenticated/parent/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$24, "component") });
var $$splitComponentImporter$23 = () => import("./parent.messages-Bhze0PZf.mjs");
var Route$23 = createFileRoute("/_authenticated/parent/messages")({ component: lazyRouteComponent($$splitComponentImporter$23, "component") });
var $$splitComponentImporter$22 = () => import("./parent.progress-BF62ukPN.mjs");
var Route$22 = createFileRoute("/_authenticated/parent/progress")({ component: lazyRouteComponent($$splitComponentImporter$22, "component") });
var $$splitComponentImporter$21 = () => import("./parent.reports-Clh4HbiK.mjs");
var Route$21 = createFileRoute("/_authenticated/parent/reports")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./student.index-DBC1KBkP.mjs");
var Route$20 = createFileRoute("/_authenticated/student/")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./student.accessibility-DG8frLHk.mjs");
var Route$19 = createFileRoute("/_authenticated/student/accessibility")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./student.achievements-B_nUD-zI.mjs");
var Route$18 = createFileRoute("/_authenticated/student/achievements")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./student.ai-teacher-B70I6Ugo.mjs");
var Route$17 = createFileRoute("/_authenticated/student/ai-teacher")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./student.assessments-kw3XJQ9L.mjs");
var Route$16 = createFileRoute("/_authenticated/student/assessments")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./student.dashboard-CKMldCMI.mjs");
var Route$15 = createFileRoute("/_authenticated/student/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./student.english-BveB5LWU.mjs");
var Route$14 = createFileRoute("/_authenticated/student/english")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./student.materials-CUjjM651.mjs");
var Route$13 = createFileRoute("/_authenticated/student/materials")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./student.onboarding-C_A-_QIe.mjs");
var Route$12 = createFileRoute("/_authenticated/student/onboarding")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./student.practice-BJSgehSM.mjs");
var Route$11 = createFileRoute("/_authenticated/student/practice")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./student.progress-B5dK4Cxe.mjs");
var Route$10 = createFileRoute("/_authenticated/student/progress")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
/** SVG weekly bar chart */
/** SVG ring for a single skill */
var $$splitComponentImporter$9 = () => import("./student.pronunciation-iKwPvXgU.mjs");
var Route$9 = createFileRoute("/_authenticated/student/pronunciation")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./teacher.index-CrHQALj7.mjs");
var Route$8 = createFileRoute("/_authenticated/teacher/")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./teacher.assessments-D_A6tu7F.mjs");
var Route$7 = createFileRoute("/_authenticated/teacher/assessments")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./teacher.assignments-DCc_lUNp.mjs");
var Route$6 = createFileRoute("/_authenticated/teacher/assignments")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./teacher.classes-B9BSKK8H.mjs");
var Route$5 = createFileRoute("/_authenticated/teacher/classes")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./teacher.dashboard-DmNIkBy5.mjs");
var Route$4 = createFileRoute("/_authenticated/teacher/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./teacher.messages-D9T98gyf.mjs");
var Route$3 = createFileRoute("/_authenticated/teacher/messages")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./teacher.progress-CjD5a5IK.mjs");
var Route$2 = createFileRoute("/_authenticated/teacher/progress")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./teacher.students-DjHqwZp4.mjs");
var Route$1 = createFileRoute("/_authenticated/teacher/students")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./guest.dashboard-BVzTa-fH.mjs");
var Route = createFileRoute("/_guest/guest/dashboard")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$38.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$39
});
var AuthenticatedRouteRoute = Route$37.update({
	id: "/_authenticated",
	getParentRoute: () => Route$39
});
var GuestRoute = Route$36.update({
	id: "/_guest",
	getParentRoute: () => Route$39
});
var ForgotPasswordRoute = Route$35.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$39
});
var LoginRoute = Route$34.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$39
});
var ResetPasswordRoute = Route$33.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$39
});
var SignupRoute = Route$32.update({
	id: "/signup",
	path: "/signup",
	getParentRoute: () => Route$39
});
var AuthenticatedParentRoute = Route$31.update({
	id: "/parent",
	path: "/parent",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedStudentRoute = Route$30.update({
	id: "/student",
	path: "/student",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherRoute = Route$29.update({
	id: "/teacher",
	path: "/teacher",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedParentIndexRoute = Route$28.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentAiAssistantRoute = Route$27.update({
	id: "/ai-assistant",
	path: "/ai-assistant",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentAssessmentsRoute = Route$26.update({
	id: "/assessments",
	path: "/assessments",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentChildrenRoute = Route$25.update({
	id: "/children",
	path: "/children",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentDashboardRoute = Route$24.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentMessagesRoute = Route$23.update({
	id: "/messages",
	path: "/messages",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentProgressRoute = Route$22.update({
	id: "/progress",
	path: "/progress",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedParentReportsRoute = Route$21.update({
	id: "/reports",
	path: "/reports",
	getParentRoute: () => AuthenticatedParentRoute
});
var AuthenticatedStudentIndexRoute = Route$20.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentAccessibilityRoute = Route$19.update({
	id: "/accessibility",
	path: "/accessibility",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentAchievementsRoute = Route$18.update({
	id: "/achievements",
	path: "/achievements",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentAiTeacherRoute = Route$17.update({
	id: "/ai-teacher",
	path: "/ai-teacher",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentAssessmentsRoute = Route$16.update({
	id: "/assessments",
	path: "/assessments",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentDashboardRoute = Route$15.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentEnglishRoute = Route$14.update({
	id: "/english",
	path: "/english",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentMaterialsRoute = Route$13.update({
	id: "/materials",
	path: "/materials",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentOnboardingRoute = Route$12.update({
	id: "/onboarding",
	path: "/onboarding",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentPracticeRoute = Route$11.update({
	id: "/practice",
	path: "/practice",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentProgressRoute = Route$10.update({
	id: "/progress",
	path: "/progress",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedStudentPronunciationRoute = Route$9.update({
	id: "/pronunciation",
	path: "/pronunciation",
	getParentRoute: () => AuthenticatedStudentRoute
});
var AuthenticatedTeacherIndexRoute = Route$8.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherAssessmentsRoute = Route$7.update({
	id: "/assessments",
	path: "/assessments",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherAssignmentsRoute = Route$6.update({
	id: "/assignments",
	path: "/assignments",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherClassesRoute = Route$5.update({
	id: "/classes",
	path: "/classes",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherDashboardRoute = Route$4.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherMessagesRoute = Route$3.update({
	id: "/messages",
	path: "/messages",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherProgressRoute = Route$2.update({
	id: "/progress",
	path: "/progress",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var AuthenticatedTeacherStudentsRoute = Route$1.update({
	id: "/students",
	path: "/students",
	getParentRoute: () => AuthenticatedTeacherRoute
});
var GuestGuestDashboardRoute = Route.update({
	id: "/guest/dashboard",
	path: "/guest/dashboard",
	getParentRoute: () => GuestRoute
});
var AuthenticatedParentRouteChildren = {
	AuthenticatedParentAiAssistantRoute,
	AuthenticatedParentAssessmentsRoute,
	AuthenticatedParentChildrenRoute,
	AuthenticatedParentDashboardRoute,
	AuthenticatedParentMessagesRoute,
	AuthenticatedParentProgressRoute,
	AuthenticatedParentReportsRoute,
	AuthenticatedParentIndexRoute
};
var AuthenticatedParentRouteWithChildren = AuthenticatedParentRoute._addFileChildren(AuthenticatedParentRouteChildren);
var AuthenticatedStudentRouteChildren = {
	AuthenticatedStudentAccessibilityRoute,
	AuthenticatedStudentAchievementsRoute,
	AuthenticatedStudentAiTeacherRoute,
	AuthenticatedStudentAssessmentsRoute,
	AuthenticatedStudentDashboardRoute,
	AuthenticatedStudentEnglishRoute,
	AuthenticatedStudentMaterialsRoute,
	AuthenticatedStudentOnboardingRoute,
	AuthenticatedStudentPracticeRoute,
	AuthenticatedStudentProgressRoute,
	AuthenticatedStudentPronunciationRoute,
	AuthenticatedStudentIndexRoute
};
var AuthenticatedStudentRouteWithChildren = AuthenticatedStudentRoute._addFileChildren(AuthenticatedStudentRouteChildren);
var AuthenticatedTeacherRouteChildren = {
	AuthenticatedTeacherAssessmentsRoute,
	AuthenticatedTeacherAssignmentsRoute,
	AuthenticatedTeacherClassesRoute,
	AuthenticatedTeacherDashboardRoute,
	AuthenticatedTeacherMessagesRoute,
	AuthenticatedTeacherProgressRoute,
	AuthenticatedTeacherStudentsRoute,
	AuthenticatedTeacherIndexRoute
};
var AuthenticatedRouteRouteChildren = {
	AuthenticatedParentRoute: AuthenticatedParentRouteWithChildren,
	AuthenticatedStudentRoute: AuthenticatedStudentRouteWithChildren,
	AuthenticatedTeacherRoute: AuthenticatedTeacherRoute._addFileChildren(AuthenticatedTeacherRouteChildren)
};
var AuthenticatedRouteRouteWithChildren = AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren);
var GuestRouteChildren = { GuestGuestDashboardRoute };
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRouteWithChildren,
	GuestRoute: GuestRoute._addFileChildren(GuestRouteChildren),
	ForgotPasswordRoute,
	LoginRoute,
	ResetPasswordRoute,
	SignupRoute
};
var routeTree = Route$39._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { usePrefs as a, useAuth as i, dashboardPathForRole as n, homePathForRole as r, router_exports as t };
