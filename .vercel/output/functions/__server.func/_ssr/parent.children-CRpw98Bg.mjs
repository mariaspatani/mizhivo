import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { c as findFamilyByCode, i as disconnectConnection, r as connectParentToFamily, s as fetchLinkedChildren } from "./family-BUNR9Ahd.mjs";
import { a as AnimatePresence, i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { _ as QrCode, a as Unlink, w as Keyboard } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader, n as Badge } from "./AppShell-D4djkvIN.mjs";
import { c as notify } from "./data-DDdSKD_8.mjs";
import { t as QRCodeScanner } from "./QRCodeScanner-CniquYPN.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.children-CRpw98Bg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ParentChildren() {
	const { user, profile } = useAuth();
	const parentId = user?.id;
	const [tab, setTab] = (0, import_react.useState)("code");
	const [code, setCode] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [showConfetti, setShowConfetti] = (0, import_react.useState)(false);
	const [confirmRemove, setConfirmRemove] = (0, import_react.useState)(null);
	const { data: children = [], refetch } = useQuery({
		queryKey: ["linked-children", parentId],
		enabled: Boolean(parentId),
		queryFn: () => fetchLinkedChildren(parentId)
	});
	async function tryConnect(familyCode) {
		if (!parentId) {
			toast.error("Please sign in to connect.");
			return;
		}
		const clean = familyCode.trim().toUpperCase();
		if (!/^ABL-?[A-Z2-9]{6}$/.test(clean)) {
			toast.error("Family Code should look like ABL-8X4K92.");
			return;
		}
		setBusy(true);
		try {
			const match = await findFamilyByCode(clean);
			if (!match) {
				toast.error(`Hmm, we couldn't find a child with code ${clean}. Double-check and try again! 🌈`);
				return;
			}
			if ((await connectParentToFamily(parentId, match.family_id, match.student_id)).alreadyConnected) toast.info(`You're already connected with ${match.full_name}! 💛`);
			else {
				setShowConfetti(true);
				window.setTimeout(() => setShowConfetti(false), 4e3);
				toast.success(`🎉 You are now connected with ${match.full_name}!`, { duration: 5e3 });
				await notify(match.student_id, "Family connected 💛", `${profile?.full_name ?? "A parent"} connected with you on AbleVerse!`, "connection");
			}
			setCode("");
			await refetch();
		} catch {
			toast.error("Couldn't connect right now. Try again in a moment.");
		} finally {
			setBusy(false);
		}
	}
	async function remove(id, name) {
		try {
			await disconnectConnection(id);
			toast.success(`Disconnected from ${name}.`);
			setConfirmRemove(null);
			await refetch();
		} catch {
			toast.error("Couldn't remove that connection.");
		}
	}
	const active = children.filter((c) => c.status === "accepted" || c.status === "pending");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: showConfetti }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🔗",
				title: "My children",
				subtitle: "Link to your child using their rainbow Family QR card or the Family Code printed on it."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-extrabold",
					children: "Add a child"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "tablist",
					"aria-label": "Connection method",
					className: "mt-4 mb-4 flex flex-wrap gap-2 rounded-full bg-muted/60 p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						role: "tab",
						"aria-selected": tab === "scan",
						onClick: () => setTab("scan"),
						className: cn("inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none", tab === "scan" ? "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:text-foreground"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Scan QR"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						role: "tab",
						"aria-selected": tab === "code",
						onClick: () => setTab("code"),
						className: cn("inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none", tab === "code" ? "bg-grape text-primary-foreground shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:text-foreground"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Enter code"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
					mode: "wait",
					children: tab === "scan" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: {
							opacity: 0,
							y: 8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						exit: {
							opacity: 0,
							y: -6
						},
						transition: {
							type: "spring",
							stiffness: 240,
							damping: 18
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeScanner, { onDetected: (c) => void tryConnect(c) })
					}, "scan") : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: {
							opacity: 0,
							y: 8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						exit: {
							opacity: 0,
							y: -6
						},
						transition: {
							type: "spring",
							stiffness: 240,
							damping: 18
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-2 flex flex-wrap items-center gap-3",
							onSubmit: (e) => {
								e.preventDefault();
								tryConnect(code);
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "child-code",
									className: "sr-only",
									children: "Family Code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "child-code",
									value: code,
									onChange: (e) => setCode(e.target.value.toUpperCase()),
									onPaste: (e) => setCode(e.clipboardData.getData("text").toUpperCase()),
									maxLength: 10,
									placeholder: "ABL-8X4K92",
									className: "min-h-14 w-56 rounded-full bg-card px-6 font-display text-2xl font-extrabold tracking-[0.25em] text-foreground outline-none focus-visible:ring-4 focus-visible:ring-grape/40"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
									tone: "sky",
									type: "submit",
									disabled: busy,
									children: busy ? "Connecting…" : "✨ Connect"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs font-bold text-muted-foreground",
							children: [
								"Format: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono",
									children: "ABL-XXXXXX"
								}),
								" — letters A-Z and digits 2-9. No zeros or ones!"
							]
						})]
					}, "code")
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-xl font-extrabold",
					children: ["Connections ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							"(",
							active.length,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs font-bold text-muted-foreground",
					children: "Connected children will also appear on your dashboard with live progress."
				})]
			}), children.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3",
				children: children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-r from-sky/5 via-mint/5 to-sun/5 px-4 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-sky to-mint font-display text-lg font-extrabold text-primary-foreground",
							children: c.full_name.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("") || "AV"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate font-display text-lg font-extrabold",
								children: c.full_name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-muted-foreground",
								children: c.connected_at ? `Connected ${new Date(c.connected_at).toLocaleDateString()}` : c.status === "pending" ? "Waiting for approval" : "Family link"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							className: cn("border-0 font-extrabold", c.status === "accepted" ? "bg-mint/80 text-mint-foreground" : c.status === "pending" ? "bg-sun/80 text-sun-foreground" : "bg-coral/80 text-coral-foreground"),
							children: c.status === "accepted" ? "💛 Connected" : c.status === "pending" ? "⏳ Waiting" : c.status === "declined" ? "Declined" : c.status
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ml-auto",
							children: confirmRemove === c.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-coral",
										children: [
											"Remove ",
											c.full_name.split(" ")[0] ?? c.full_name,
											"?"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmRemove(null),
										className: "inline-flex min-h-10 items-center rounded-full bg-card px-4 text-xs font-extrabold hover:bg-muted",
										children: "Cancel"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void remove(c.id, c.full_name),
										className: "inline-flex min-h-10 items-center rounded-full bg-coral px-4 text-xs font-extrabold text-coral-foreground hover:bg-coral/90",
										children: "Yes, remove"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setConfirmRemove(c.id),
								className: "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-coral/30 bg-card px-4 text-sm font-extrabold text-coral transition-all hover:-translate-y-0.5 hover:bg-coral/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Unlink, {
									className: "size-4",
									"aria-hidden": "true"
								}), "Disconnect"]
							})
						})
					]
				}, c.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-3xl border-2 border-dashed border-sun/40 bg-sun/5 p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg font-extrabold",
					children: "No connections yet."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm font-bold text-muted-foreground",
					children: "Scan your child's rainbow Family QR to get started, or paste the ABL-XXXXXX code above."
				})]
			})] })
		]
	});
}
//#endregion
export { ParentChildren as component };
