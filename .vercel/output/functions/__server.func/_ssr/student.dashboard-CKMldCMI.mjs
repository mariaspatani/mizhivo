import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { l as getOrCreateFamily } from "./family-BUNR9Ahd.mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
import { n as playButtonVariants, t as PlayButton } from "./PlayButton-CO8SFB1U.mjs";
import { D as Copy, E as Download, d as Share2 } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useAuth } from "./router-BEpWWxiE.mjs";
import { a as Panel, i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { t as require_lib } from "../_libs/qrcode.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.dashboard-CKMldCMI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
function getLevelLabel(stars) {
	if (stars >= 500) return {
		label: "Level 5 Legend",
		emoji: "🌟"
	};
	if (stars >= 300) return {
		label: "Level 4 Master",
		emoji: "⭐"
	};
	if (stars >= 150) return {
		label: "Level 3 Explorer",
		emoji: "⭐"
	};
	if (stars >= 60) return {
		label: "Level 2 Adventurer",
		emoji: "✨"
	};
	return {
		label: "Level 1 Starter",
		emoji: "🌱"
	};
}
function FamilyQRCard({ family, profile, student, className }) {
	const canvasRef = (0, import_react.useRef)(null);
	const [qrLoaded, setQrLoaded] = (0, import_react.useState)(false);
	const name = profile?.full_name ?? "Aarav";
	const firstName = name.split(" ")[0] ?? name;
	const initials = profile?.full_name?.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("") ?? "AV";
	const level = getLevelLabel(student?.stars ?? 0);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			try {
				const payload = family.qr_value && family.qr_value.length ? family.qr_value : JSON.stringify({ familyCode: family.family_code });
				if (canvasRef.current) {
					await import_lib.toCanvas(canvasRef.current, payload, {
						width: 220,
						margin: 2,
						color: {
							dark: "#000000",
							light: "#ffffff"
						},
						errorCorrectionLevel: "M"
					});
					if (!cancelled) setQrLoaded(true);
				}
			} catch (err) {
				console.warn("[FamilyQRCard] QR render failed:", err);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [family.family_code, family.qr_value]);
	async function copyCode() {
		try {
			await navigator.clipboard.writeText(family.family_code);
			toast.success(`Copied ${family.family_code} to clipboard! 📋`);
		} catch {
			toast.error("Couldn't copy. Try selecting the text manually.");
		}
	}
	async function downloadQR() {
		try {
			if (!canvasRef.current) {
				toast.error("QR code isn't ready yet. Please try again.");
				return;
			}
			const link = document.createElement("a");
			link.download = `${firstName}-AbleVerse-Family-QR.png`;
			link.href = canvasRef.current.toDataURL("image/png");
			document.body.appendChild(link);
			link.click();
			link.remove();
			toast.success("QR code downloaded! 📥");
		} catch {
			toast.error("Couldn't download the QR. Please try again.");
		}
	}
	async function shareQR() {
		try {
			const shareData = {
				title: `${firstName}'s AbleVerse Family Code`,
				text: `Connect with ${firstName} on AbleVerse using Family Code: ${family.family_code}`
			};
			if (navigator.share) {
				await navigator.share(shareData);
				toast.success("Shared! 💌");
				return;
			}
			await navigator.clipboard.writeText(`${shareData.text}\n\nFamily Code: ${family.family_code}`);
			toast.success("Family Code copied — ready to share! 📋");
		} catch {
			toast.error("Share cancelled or unavailable.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute -inset-1 rounded-[2rem] blur-[2px] opacity-90",
			style: { background: "linear-gradient(135deg, #38bdf8 0%, #22d3ee 15%, #10b981 30%, #a3e635 45%, #facc15 60%, #fb923c 75%, #f472b6 90%, #a78bfa 100%)" },
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			className: "relative overflow-visible bg-card/90 !p-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -inset-1 rounded-2xl blur-[2px] opacity-80",
								style: { background: "linear-gradient(135deg, #38bdf8, #a78bfa, #f472b6, #fb923c, #facc15, #10b981)" },
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative grid size-20 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-sky to-coral text-4xl font-extrabold text-primary-foreground",
								children: initials
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-sm font-extrabold uppercase tracking-wider text-muted-foreground",
								children: "AbleVerse Family Identity"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-1 font-display text-3xl font-extrabold leading-tight text-grape",
								children: firstName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-2 inline-flex items-center gap-2 rounded-full bg-grape/15 px-4 py-1.5 text-sm font-extrabold text-grape",
								children: [
									level.label,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: level.emoji
									})
								]
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 rounded-3xl border-2 border-dashed border-sun/40 bg-gradient-to-br from-sky/10 via-mint/10 to-sun/15 p-6 sm:p-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute -inset-3 rounded-[2rem]",
									style: {
										background: "conic-gradient(from 140deg, #38bdf8, #22d3ee, #10b981, #a3e635, #facc15, #fb923c, #f472b6, #a78bfa, #38bdf8)",
										filter: "blur(6px)",
										opacity: .85
									},
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
									initial: {
										scale: .85,
										opacity: 0
									},
									animate: {
										scale: 1,
										opacity: qrLoaded ? 1 : .4
									},
									transition: {
										type: "spring",
										stiffness: 220,
										damping: 16,
										delay: .1
									},
									className: "relative rounded-[1.75rem] bg-white p-4 shadow-[0_20px_55px_-20px_rgba(167,139,250,0.55)]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
										ref: canvasRef,
										className: "block h-[220px] w-[220px]"
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid w-full max-w-sm gap-3 text-center sm:text-left",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-muted-foreground",
										children: "Family ID"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
										initial: {
											y: -8,
											opacity: 0
										},
										animate: {
											y: 0,
											opacity: 1
										},
										transition: {
											type: "spring",
											stiffness: 260,
											damping: 18
										},
										className: "select-all break-all font-display text-4xl font-extrabold tracking-wider text-grape",
										children: family.family_code
									}, family.family_code),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-muted-foreground",
										children: "👨‍👩‍👧 Parents scan this QR or enter the Family Code to connect securely."
									})
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void copyCode(),
								className: "group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-sky px-6 text-base font-extrabold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-sky/90 focus-visible:outline-3 focus-visible:outline-offset-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
									className: "size-5",
									"aria-hidden": "true"
								}), "Copy ID"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void downloadQR(),
								className: "group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-mint px-6 text-base font-extrabold text-mint-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-mint/90 focus-visible:outline-3 focus-visible:outline-offset-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "size-5",
									"aria-hidden": "true"
								}), "Download QR"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void shareQR(),
								className: "group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-grape px-6 text-base font-extrabold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:bg-grape/90 focus-visible:outline-3 focus-visible:outline-offset-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
									className: "size-5",
									"aria-hidden": "true"
								}), "Share"]
							})
						]
					})
				]
			})
		})]
	});
}
var studentCards = [
	{
		to: "/student/materials",
		emoji: "📚",
		title: "Study Materials",
		subtitle: "Read, watch and learn with colourful lessons",
		tone: "bg-sky/15",
		hoverTone: "hover:bg-sky/25"
	},
	{
		to: "/student/practice",
		emoji: "🎮",
		title: "Practice Zone",
		subtitle: "Fun games to master every skill",
		tone: "bg-coral/15",
		hoverTone: "hover:bg-coral/25"
	},
	{
		to: "/student/assessments",
		emoji: "📝",
		title: "Assessments",
		subtitle: "Gentle quizzes that never rush you",
		tone: "bg-sun/20",
		hoverTone: "hover:bg-sun/30"
	},
	{
		to: "/student/ai-teacher",
		emoji: "🌈",
		title: "Lumi",
		subtitle: "Chat, learn and ask anything",
		tone: "bg-grape/15",
		hoverTone: "hover:bg-grape/25"
	},
	{
		to: "/student/achievements",
		emoji: "🏆",
		title: "Rewards",
		subtitle: "Stars, badges and treasure to collect",
		tone: "bg-sun/25",
		hoverTone: "hover:bg-sun/35"
	},
	{
		to: "/student/progress",
		emoji: "📊",
		title: "Progress",
		subtitle: "See how much you've grown",
		tone: "bg-mint/20",
		hoverTone: "hover:bg-mint/30"
	},
	{
		to: "/student/accessibility",
		emoji: "⚙️",
		title: "Accessibility",
		subtitle: "Make AbleVerse feel just right for you",
		tone: "bg-grape/10",
		hoverTone: "hover:bg-grape/20"
	}
];
function StudentDashboard() {
	const { profile, student, user } = useAuth();
	const name = profile?.full_name ?? "Aarav";
	const firstName = name.split(" ")[0] ?? name;
	const { data: family } = useQuery({
		queryKey: ["family", user?.id],
		enabled: Boolean(user?.id),
		queryFn: () => getOrCreateFamily(user.id),
		staleTime: Infinity
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "relative overflow-hidden bg-[image:var(--gradient-fresh)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-20 -right-12 size-56 rounded-full bg-white/40 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -bottom-24 -left-10 size-60 rounded-full bg-sky/30 blur-3xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "✨"
									}), " Welcome back!"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "mt-4 font-display text-3xl font-extrabold text-foreground sm:text-4xl xl:text-5xl",
									children: [
										"Hi ",
										firstName,
										"! Ready for today's adventure?"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 max-w-xl text-lg text-muted-foreground",
									children: "Lumi has a fun plan ready. Pick a zone below and let's start exploring!"
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["⭐ ", student?.stars ?? 120]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Stars"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["🔥 ", student?.streak_days ?? 3]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Day streak"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "glass rounded-3xl px-5 py-4 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-2xl font-extrabold text-foreground",
											children: ["🌈 ", student?.rainbow_points ?? 45]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-muted-foreground",
											children: "Rainbow pts"
										})]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/student/ai-teacher",
								className: playButtonVariants({ tone: "grape" }),
								children: "🌈 Chat with Lumi"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/student/practice",
								className: playButtonVariants({ tone: "mint" }),
								children: "🎯 Start practicing"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "👨‍👩‍👧",
				title: "My Family QR",
				subtitle: "Share this rainbow QR with your parents so they can follow your magical journey!"
			}),
			family ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FamilyQRCard, {
				family,
				profile,
				student
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				className: "bg-sun/10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-lg font-extrabold",
						children: "Generating your family code…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-muted-foreground",
						children: "One moment please!"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayButton, {
						tone: "sun",
						disabled: true,
						children: "✨ Loading…"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				emoji: "🗺️",
				title: "Choose your zone",
				subtitle: "Tap any card to explore — there's magic everywhere!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
				children: studentCards.map((card, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: {
						opacity: 0,
						y: 16
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						delay: i * .06,
						type: "spring",
						stiffness: 220
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: card.to,
						className: "block h-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
							className: cn("group h-full transition-all hover:-translate-y-2 cursor-pointer", card.tone, card.hoverTone),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block text-5xl animate-float",
									style: { animationDelay: `${i * .15}s` },
									"aria-hidden": "true",
									children: card.emoji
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
									children: ["Explore ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "→"
									})]
								})
							]
						})
					})
				}, card.to))
			})
		]
	});
}
//#endregion
export { StudentDashboard as component };
