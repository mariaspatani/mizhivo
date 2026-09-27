import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { c as findFamilyByCode, n as computeReadingProgress, o as fetchChildDetails, r as connectParentToFamily, s as fetchLinkedChildren } from "./family-BUNR9Ahd.mjs";
import { a as AnimatePresence, i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { n as playButtonVariants, t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { F as BookOpen, L as Activity, T as Flame, _ as QrCode, a as Unlink, l as Star, s as Target, t as Zap, u as Sparkles, w as Keyboard } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader, n as Badge } from "./AppShell-D4djkvIN.mjs";
import { c as notify, s as fetchPracticeResults } from "./data-DDdSKD_8.mjs";
import { t as QRCodeScanner } from "./QRCodeScanner-CniquYPN.mjs";
import { t as Confetti } from "./Confetti-CZhagDBZ.mjs";
import { n as Root, t as Indicator } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent.dashboard-C_srBFzz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
	ref,
	className: cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Indicator, {
		className: "h-full w-full flex-1 bg-primary transition-all",
		style: { transform: `translateX(-${100 - (value || 0)}%)` }
	})
}));
Progress.displayName = Root.displayName;
function formatDate(date) {
	if (!date) return "Not yet";
	try {
		return new Date(date).toLocaleDateString(void 0, {
			weekday: "short",
			month: "short",
			day: "numeric"
		});
	} catch {
		return "Recently";
	}
}
function initialsOf(name) {
	return name.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("") || "AV";
}
function ParentDashboard() {
	const { profile, user } = useAuth();
	const name = profile?.full_name ?? "Parent";
	const firstName = name.split(" ")[0] ?? name;
	const queryClient = useQueryClient();
	const [tab, setTab] = (0, import_react.useState)("scan");
	const [manualCode, setManualCode] = (0, import_react.useState)("");
	const [showConfetti, setShowConfetti] = (0, import_react.useState)(false);
	const [connectedName, setConnectedName] = (0, import_react.useState)(null);
	const { data: linkedChildren = [], refetch: refetchChildren } = useQuery({
		queryKey: ["linked-children", user?.id],
		enabled: Boolean(user?.id),
		queryFn: () => fetchLinkedChildren(user.id)
	});
	const activeConnections = linkedChildren.filter((c) => c.status === "accepted" || c.status === "pending");
	const connectMutation = useMutation({
		mutationFn: async (familyCode) => {
			if (!user?.id) throw new Error("Not signed in");
			const trimmed = familyCode.trim().toUpperCase();
			if (!trimmed) throw new Error("Please enter a Family Code.");
			const match = await findFamilyByCode(trimmed);
			if (!match) {
				const err = /* @__PURE__ */ new Error(`Hmm, we couldn't find a child with code ${trimmed}. Double-check and try again! 🌈`);
				err.name = "NotFound";
				throw err;
			}
			return {
				...await connectParentToFamily(user.id, match.family_id, match.student_id),
				full_name: match.full_name,
				student_id: match.student_id
			};
		},
		onSuccess: (data) => {
			setManualCode("");
			queryClient.invalidateQueries({ queryKey: ["linked-children"] });
			refetchChildren();
			if (data.alreadyConnected) toast.info(`You're already connected with ${data.full_name}! 💛`, { description: "No changes needed — your bond is still active." });
			else {
				setConnectedName(data.full_name);
				setShowConfetti(true);
				toast.success(`🎉 You are now connected with ${data.full_name}!`, {
					description: "You can now follow their learning journey.",
					duration: 5e3
				});
				notify(data.student_id, "Family connected 💛", `${firstName} connected with you on AbleVerse!`, "connection");
				window.setTimeout(() => {
					setShowConfetti(false);
					setConnectedName(null);
				}, 4500);
			}
		},
		onError: (err) => {
			const msg = err instanceof Error ? err.message : "Something went wrong. Try again!";
			toast.error(msg);
		}
	});
	async function handleConnectFromCode() {
		const clean = manualCode.trim().toUpperCase();
		if (!/^ABL-?[A-Z2-9]{6}$/.test(clean)) {
			toast.error("Family Code should look like ABL-8X4K92.");
			return;
		}
		connectMutation.mutate(clean);
	}
	function handleQRDetected(code) {
		connectMutation.mutate(code);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confetti, { show: showConfetti }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-mint/15",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-20 -right-16 size-60 rounded-full bg-sky/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-20 -left-10 size-56 rounded-full bg-sun/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative grid gap-6 items-center lg:grid-cols-[1.2fr_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "👨‍👩‍👧"
								}), " Parents Corner"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl",
								children: [
									"Welcome, ",
									firstName,
									" 💛"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-xl text-lg text-muted-foreground",
								children: "A gentle, honest view of your child's learning journey. Every small step matters."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 rounded-2xl bg-card/60 px-4 py-3 text-sm font-bold text-muted-foreground",
								children: [
									"💡 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground",
										children: "Heads up:"
									}),
									" AbleVerse never diagnoses. For medical or therapy questions, please speak with a qualified professional."
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🧒"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: activeConnections.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Children linked"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "⭐"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: activeConnections.length ? "—" : 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Stars this week"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🔥"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: activeConnections.length ? "—" : 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Day streak"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "glass rounded-3xl p-5 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-4xl font-extrabold text-foreground",
											children: "🎯"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl font-extrabold text-foreground",
											children: activeConnections.length ? "—" : 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Activities done"
										})
									]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: activeConnections.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: {
					opacity: 0,
					y: 16
				},
				animate: {
					opacity: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					y: -8
				},
				transition: {
					type: "spring",
					stiffness: 220,
					damping: 18
				},
				className: "grid gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
					emoji: "🔗",
					title: "Connect My Child",
					subtitle: "Scan their rainbow QR code with your camera, or enter the Family Code manually."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "tablist",
						"aria-label": "Connection method",
						className: "mb-6 flex flex-wrap gap-2 rounded-full bg-muted/60 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							role: "tab",
							"aria-selected": tab === "scan",
							onClick: () => setTab("scan"),
							className: cn("inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none", tab === "scan" ? "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:text-foreground"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Scan QR Code"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							role: "tab",
							"aria-selected": tab === "code",
							onClick: () => setTab("code"),
							className: cn("inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none", tab === "code" ? "bg-grape text-primary-foreground shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:text-foreground"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Enter Family Code"]
						})]
					}), tab === "scan" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: {
							opacity: 0,
							y: 8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						transition: {
							type: "spring",
							stiffness: 240,
							damping: 18
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeScanner, { onDetected: handleQRDetected })
					}, "scan") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: {
							opacity: 0,
							y: 8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						transition: {
							type: "spring",
							stiffness: 240,
							damping: 18
						},
						className: "grid gap-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-[1.75rem] border-2 border-dashed border-grape/40 bg-gradient-to-br from-grape/10 via-sky/5 to-sun/10 p-6 sm:p-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-4 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid size-20 place-items-center rounded-3xl bg-grape/15 text-grape",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
											className: "size-10",
											"aria-hidden": "true"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-2xl font-extrabold",
										children: "Enter your Family Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-sm font-bold text-muted-foreground",
										children: [
											"It looks like ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-grape",
												children: "ABL-8X4K92"
											}),
											" and is printed on your child's Family QR card."
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										className: "mt-2 w-full max-w-md grid gap-4",
										onSubmit: (e) => {
											e.preventDefault();
											handleConnectFromCode();
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "family-code",
												className: "sr-only",
												children: "Family Code"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: "family-code",
												value: manualCode,
												onChange: (e) => setManualCode(e.target.value.toUpperCase()),
												onPaste: (e) => {
													const text = e.clipboardData.getData("text").toUpperCase();
													setManualCode(text);
												},
												placeholder: "ABL-8X4K92",
												maxLength: 10,
												autoComplete: "off",
												className: cn("min-h-16 w-full rounded-[1.5rem] bg-card px-6 text-center font-display text-3xl font-extrabold tracking-[0.2em] text-foreground shadow-inner outline-none transition-all focus-visible:ring-4 focus-visible:ring-grape/40", connectMutation.isError && "border-2 border-coral")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
												tone: "grape",
												size: "lg",
												type: "submit",
												disabled: connectMutation.isPending,
												className: "w-full",
												children: connectMutation.isPending ? "Connecting…" : "✨ Connect with my child"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-bold text-muted-foreground",
										children: [
											"Tip: Codes use letters ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono",
												children: "A-Z"
											}),
											" and digits",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono",
												children: "2-9"
											}),
											". No zeros or ones!"
										]
									})
								]
							})
						})
					}, "code")]
				})]
			}, "connect-child") : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: {
					opacity: 0,
					y: 16
				},
				animate: {
					opacity: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					y: -8
				},
				transition: {
					type: "spring",
					stiffness: 220,
					damping: 18
				},
				className: "grid gap-6",
				children: [
					connectedName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: {
							scale: .85,
							opacity: 0
						},
						animate: {
							scale: 1,
							opacity: 1
						},
						exit: {
							scale: .9,
							opacity: 0
						},
						transition: {
							type: "spring",
							stiffness: 320,
							damping: 18
						},
						className: "rounded-[1.75rem] border-2 border-mint/60 bg-gradient-to-br from-mint/20 via-sky/10 to-sun/20 p-8 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: {
									scale: .4,
									rotate: -18
								},
								animate: {
									scale: 1,
									rotate: 0
								},
								transition: {
									type: "spring",
									stiffness: 360,
									damping: 14,
									delay: .12
								},
								className: "mx-auto mb-3 grid size-24 place-items-center rounded-full bg-sun/80 text-5xl",
								children: "🎉"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-3xl font-extrabold text-foreground sm:text-4xl",
								children: [
									"You are now connected with ",
									connectedName,
									"!"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-base font-bold text-muted-foreground",
								children: "Every tiny win they earn will show up here. Let's go! 🚀"
							})
						]
					}, `connected-${connectedName}`) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
						emoji: "💛",
						title: "Your little learners",
						subtitle: "Here's what's happening in their AbleVerse world today."
					}),
					linkedChildren.map((child, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkedChildPanel, {
						child,
						index: idx,
						parentName: firstName,
						onDisconnected: () => {
							queryClient.invalidateQueries({ queryKey: ["linked-children"] });
							refetchChildren();
						}
					}, child.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						className: "bg-sky/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-lg font-extrabold",
								children: "Want to add another child?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-muted-foreground",
								children: "Scan another QR or enter another Family Code."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/parent/children",
									className: playButtonVariants({ tone: "glass" }),
									children: "🔗 Manage connections"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setManualCode("");
										setTab("scan");
									},
									className: cn(playButtonVariants({ tone: "sky" }), "!h-14 !min-h-14"),
									children: "+ Connect another child"
								})]
							})]
						})
					})
				]
			}, "connected-children") }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🌱",
				title: "Your Parent Dashboard",
				subtitle: "Everything you need, in one warm place. Detailed features are on the way!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardQuickCards, {})
		]
	});
}
function LinkedChildPanel({ child, index, parentName, onDisconnected }) {
	const [showDisconnect, setShowDisconnect] = (0, import_react.useState)(false);
	const { data: details } = useQuery({
		queryKey: ["child-details", child.student_id],
		queryFn: () => fetchChildDetails(child.student_id),
		staleTime: 6e4
	});
	const { data: practice = [] } = useQuery({
		queryKey: ["child-practice", child.student_id],
		queryFn: () => fetchPracticeResults(child.student_id),
		staleTime: 6e4
	});
	const readingProgress = computeReadingProgress(practice);
	const lastPractice = practice[0];
	const childName = details?.full_name ?? child.full_name;
	const shortName = childName.split(" ")[0] ?? childName;
	async function handleDisconnect() {
		try {
			const { disconnectConnection } = await import("./family-BUNR9Ahd.mjs").then((n) => n.a).then((n) => n.a);
			await disconnectConnection(child.id);
			toast.success(`Disconnected from ${childName}.`);
			setShowDisconnect(false);
			onDisconnected();
		} catch {
			toast.error("Couldn't disconnect. Please try again.");
		}
	}
	const missions = [
		{
			icon: "📖",
			title: "Read 3 pages",
			desc: "Story time with Lumi"
		},
		{
			icon: "🎯",
			title: "Practice a game",
			desc: "5 minutes of fun focus"
		},
		{
			icon: "🗣️",
			title: "Pronounce 5 words",
			desc: "Say it loud and proud"
		}
	];
	const todayMission = missions[index % missions.length];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: {
			opacity: 0,
			y: 16
		},
		animate: {
			opacity: 1,
			y: 0
		},
		transition: {
			delay: index * .06,
			type: "spring",
			stiffness: 220,
			damping: 18
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			className: "relative overflow-hidden bg-gradient-to-br from-sky/10 via-mint/5 to-sun/10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -top-10 -right-10 size-40 rounded-full bg-sun/30 blur-3xl",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -bottom-16 -left-10 size-48 rounded-full bg-grape/20 blur-3xl",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute -inset-1 rounded-3xl blur-sm opacity-85",
										style: { background: "linear-gradient(135deg, #38bdf8, #a78bfa, #f472b6, #fb923c, #facc15, #10b981)" },
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "relative grid size-20 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-sky to-mint font-display text-2xl font-extrabold text-primary-foreground",
										children: details?.avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: details.avatar,
											alt: "",
											className: "size-full object-cover"
										}) : initialsOf(childName)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-display text-2xl font-extrabold text-foreground",
											children: childName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: cn("border-0 font-extrabold", child.status === "accepted" ? "bg-mint/80 text-mint-foreground" : "bg-sun/80 text-sun-foreground"),
											children: child.status === "accepted" ? "💛 Connected" : "⏳ Waiting"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm font-bold text-muted-foreground",
										children: [
											details?.age ? `Age ${details.age}` : "Ages 6–9",
											" ·",
											" ",
											details?.preferred_language === "ml" ? "മലയാളം / Malayalam" : "English",
											" learner"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-xs font-bold text-muted-foreground",
										children: [
											"Connected since ",
											formatDate(child.connected_at) || "just now",
											" with ",
											parentName,
											"."
										]
									})
								] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowDisconnect(true),
									className: "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-coral/30 bg-card px-4 text-sm font-extrabold text-coral transition-all hover:-translate-y-0.5 hover:bg-coral/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Unlink, {
										className: "size-4",
										"aria-hidden": "true"
									}), "Disconnect"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/parent/progress",
									className: cn(playButtonVariants({ tone: "grape" }), "!h-11 !min-h-11 !px-5"),
									children: "📊 Full report"
								})]
							})]
						}),
						showDisconnect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: {
								opacity: 0,
								y: -6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							className: "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-coral/15 px-5 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-extrabold text-coral",
								children: [
									"Are you sure you want to disconnect from ",
									shortName,
									"? You can reconnect anytime with their QR."
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowDisconnect(false),
									className: "inline-flex min-h-10 items-center rounded-full bg-card px-5 text-sm font-extrabold text-foreground hover:bg-muted",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void handleDisconnect(),
									className: "inline-flex min-h-10 items-center rounded-full bg-coral px-5 text-sm font-extrabold text-coral-foreground hover:bg-coral/90",
									children: "Yes, disconnect"
								})]
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
										className: "size-5",
										"aria-hidden": "true"
									}),
									label: "XP",
									value: details?.xp ?? 0,
									tone: "bg-grape/15 text-grape",
									toneRing: "ring-grape/30"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
										className: "size-5",
										"aria-hidden": "true"
									}),
									label: "Stars ⭐",
									value: details?.stars ?? 0,
									tone: "bg-sun/20 text-sun-foreground",
									toneRing: "ring-sun/40"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, {
										className: "size-5",
										"aria-hidden": "true"
									}),
									label: "Day streak",
									value: details?.streak_days ?? 0,
									suffix: "days",
									tone: "bg-coral/15 text-coral",
									toneRing: "ring-coral/30"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
										className: "size-5",
										"aria-hidden": "true"
									}),
									label: "Reading progress",
									value: readingProgress,
									suffix: "%",
									tone: "bg-mint/20 text-mint-foreground",
									toneRing: "ring-mint/40"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 grid gap-4 md:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[1.5rem] bg-card/70 p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, {
												className: "size-5 text-grape",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-lg font-extrabold",
												children: "Today's mission"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex items-start gap-3 rounded-2xl bg-gradient-to-br from-grape/15 to-sky/10 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "grid size-11 place-items-center rounded-2xl bg-white text-2xl shadow-sm",
												children: todayMission.icon
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-display text-base font-extrabold",
												children: todayMission.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-bold text-muted-foreground",
												children: todayMission.desc
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-extrabold text-muted-foreground",
												children: "Progress"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
												value: 30 + index * 20,
												className: "mt-2 h-3"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[1.5rem] bg-card/70 p-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
											className: "size-5 text-sky",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-lg font-extrabold",
											children: "Last activity"
										})]
									}), lastPractice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-extrabold text-foreground",
												children: lastPractice.activity_title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-bold text-muted-foreground",
												children: [
													formatDate(lastPractice.created_at),
													" · ",
													Math.round(lastPractice.duration_seconds / 60),
													" min · accuracy ",
													lastPractice.accuracy,
													"%"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "border-0 bg-sky/20 text-sky font-extrabold",
													children: [
														"Score ",
														lastPractice.score,
														"/",
														lastPractice.total
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "border-0 bg-mint/25 text-mint-foreground font-extrabold",
													children: lastPractice.category
												})]
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 rounded-2xl bg-sun/10 p-4 text-sm font-bold text-muted-foreground",
										children: [
											"No activities yet! When ",
											shortName,
											" plays, you'll see it here. 🌱"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-[1.5rem] bg-card/70 p-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
											className: "size-5 text-mint",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-lg font-extrabold",
											children: "Reading progress"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs font-extrabold text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Letter sounds" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.min(100, readingProgress + 10), "%"] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
												value: Math.min(100, readingProgress + 10),
												className: "mt-1.5 h-2.5"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs font-extrabold text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Word blending" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.min(100, readingProgress), "%"] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
												value: Math.min(100, readingProgress),
												className: "mt-1.5 h-2.5"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs font-extrabold text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sentence fluency" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.max(0, readingProgress - 20), "%"] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
												value: Math.max(0, readingProgress - 20),
												className: "mt-1.5 h-2.5"
											})] })
										]
									})]
								})
							]
						}),
						details?.last_active_date ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-5 text-xs font-bold text-muted-foreground",
							children: [
								"📅 Last played on ",
								formatDate(details.last_active_date),
								"."
							]
						}) : null
					]
				})
			]
		})
	});
}
function StatCard({ icon, label, value, suffix, tone, toneRing }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[1.5rem] bg-card/70 p-4 ring-1 ring-inset ring-border/60",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("grid size-9 place-items-center rounded-2xl ring-2 ring-inset", tone, toneRing),
				children: icon
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-extrabold uppercase tracking-wider text-muted-foreground",
				children: label
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 font-display text-3xl font-extrabold leading-none text-foreground",
			children: [value.toLocaleString(), suffix ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-1 text-base font-bold text-muted-foreground",
				children: suffix
			}) : null]
		})]
	});
}
var parentCards = [
	{
		to: "/parent/children",
		emoji: "🧒",
		title: "Connected Children",
		subtitle: "View and manage your linked children",
		tone: "bg-sky/15"
	},
	{
		to: "/parent/progress",
		emoji: "📊",
		title: "Progress",
		subtitle: "Daily snapshots of learning growth",
		tone: "bg-mint/20"
	},
	{
		to: "/parent/assessments",
		emoji: "📝",
		title: "Assessment Reports",
		subtitle: "Friendly summaries, not spreadsheets",
		tone: "bg-sun/20"
	},
	{
		to: "/parent/ai-assistant",
		emoji: "🌼",
		title: "Lumi for Parents",
		subtitle: "Kind guidance for every question",
		tone: "bg-grape/15"
	},
	{
		to: "/parent/reports",
		emoji: "📅",
		title: "Daily Routine",
		subtitle: "Visual schedule you can both follow",
		tone: "bg-coral/15"
	},
	{
		to: "/parent/reports",
		emoji: "🏆",
		title: "Achievements",
		subtitle: "Celebrate every win, big and small",
		tone: "bg-sun/25"
	},
	{
		to: "/parent/reports",
		emoji: "📄",
		title: "Reports",
		subtitle: "Weekly summaries you can download",
		tone: "bg-mint/25"
	},
	{
		to: "/parent/messages",
		emoji: "💬",
		title: "Messages",
		subtitle: "Chat with teachers and therapists",
		tone: "bg-sky/20"
	},
	{
		to: "/parent/progress",
		emoji: "⚙️",
		title: "Settings",
		subtitle: "Preferences, notifications and profile",
		tone: "bg-grape/10"
	}
];
function DashboardQuickCards() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: parentCards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			initial: {
				opacity: 0,
				y: 16
			},
			animate: {
				opacity: 1,
				y: 0
			},
			transition: {
				delay: i * .05,
				type: "spring",
				stiffness: 220
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: card.to,
				className: "block h-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: cn("group h-full cursor-pointer transition-all hover:-translate-y-1.5", card.tone),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-4xl",
								"aria-hidden": "true",
								children: card.emoji
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "bg-sun/80 text-sun-foreground border-0 font-extrabold",
								children: "Coming in Phase 3"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-4 font-display text-xl font-extrabold text-foreground",
							children: card.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm font-bold text-muted-foreground",
							children: card.subtitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary group-hover:gap-3 transition-all",
							children: ["Preview ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "→"
							})]
						})
					]
				})
			})
		}, `${card.to}-${card.title}`))
	});
}
//#endregion
export { ParentDashboard as component };
