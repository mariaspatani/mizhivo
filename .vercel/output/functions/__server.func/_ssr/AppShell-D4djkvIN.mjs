import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { n as cn, t as Ambience } from "./Ambience-CSiFAyQ7.mjs";
import { A as ChevronRight, C as LogOut, M as Check, S as Menu, f as Settings, g as RefreshCw, i as User, k as Circle, n as X, u as Sparkles } from "../_libs/lucide-react.mjs";
import { i as useAuth, r as homePathForRole } from "./router-BEpWWxiE.mjs";
import { a as Label2, c as Root2, d as SubTrigger2, f as Trigger, i as ItemIndicator2, l as Separator2, n as Content2, o as Portal2, r as Item2, s as RadioItem2, t as CheckboxItem2, u as SubContent2 } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AppShell-D4djkvIN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DropdownMenu = Root2;
var DropdownMenuTrigger = Trigger;
var DropdownMenuSubTrigger = import_react.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SubTrigger2, {
	ref,
	className: cn("flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent data-[state=open]:bg-accent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", inset && "pl-8", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-auto" })]
}));
DropdownMenuSubTrigger.displayName = SubTrigger2.displayName;
var DropdownMenuSubContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubContent2, {
	ref,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}));
DropdownMenuSubContent.displayName = SubContent2.displayName;
var DropdownMenuContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	sideOffset,
	className: cn("z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}) }));
DropdownMenuContent.displayName = Content2.displayName;
var DropdownMenuItem = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0", inset && "pl-8", className),
	...props
}));
DropdownMenuItem.displayName = Item2.displayName;
var DropdownMenuCheckboxItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CheckboxItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), children]
}));
DropdownMenuCheckboxItem.displayName = CheckboxItem2.displayName;
var DropdownMenuRadioItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-2 w-2 fill-current" }) })
	}), children]
}));
DropdownMenuRadioItem.displayName = RadioItem2.displayName;
var DropdownMenuLabel = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label2, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className),
	...props
}));
DropdownMenuLabel.displayName = Label2.displayName;
var DropdownMenuSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator2, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
DropdownMenuSeparator.displayName = Separator2.displayName;
var DropdownMenuShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest opacity-60", className),
		...props
	});
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var badgeVariants = cva("inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", {
	variants: { variant: {
		default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
		secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
		destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
		outline: "text-foreground"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
var STUDENT_NAV = [
	{
		to: "/student",
		label: "Home",
		emoji: "🏠"
	},
	{
		to: "/student/materials",
		label: "Study",
		emoji: "📚"
	},
	{
		to: "/student/practice",
		label: "Practice",
		emoji: "🎮"
	},
	{
		to: "/student/ai-teacher",
		label: "Lumi",
		emoji: "🌈"
	},
	{
		to: "/student/progress",
		label: "Progress",
		emoji: "📊"
	},
	{
		to: "/student/achievements",
		label: "Profile",
		emoji: "👤"
	}
];
var PARENT_NAV = [
	{
		to: "/parent",
		label: "Dashboard",
		emoji: "🏠"
	},
	{
		to: "/parent/children",
		label: "Children",
		emoji: "🔗"
	},
	{
		to: "/parent/reports",
		label: "Reports",
		emoji: "📄"
	},
	{
		to: "/parent/ai-assistant",
		label: "Lumi Assistant",
		emoji: "🌈"
	},
	{
		to: "/parent/progress",
		label: "Settings",
		emoji: "⚙️"
	}
];
var TEACHER_NAV = [
	{
		to: "/teacher",
		label: "Dashboard",
		emoji: "🏠"
	},
	{
		to: "/teacher/students",
		label: "Students",
		emoji: "🧒"
	},
	{
		to: "/teacher/assignments",
		label: "Assignments",
		emoji: "📋"
	},
	{
		to: "/teacher/progress",
		label: "Reports",
		emoji: "📊"
	},
	{
		to: "/teacher/messages",
		label: "Messages",
		emoji: "💬"
	},
	{
		to: "/teacher/classes",
		label: "Settings",
		emoji: "⚙️"
	}
];
function UserAvatar() {
	const navigate = useNavigate();
	const { profile, role, signOut, switchRole } = useAuth();
	const initials = profile?.full_name?.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("") ?? "AV";
	const avTone = {
		student: "bg-gradient-to-br from-sky to-coral text-primary-foreground",
		parent: "bg-gradient-to-br from-mint to-sky text-mint-foreground",
		teacher: "bg-gradient-to-br from-grape to-sun text-primary-foreground"
	};
	async function handleSwitchRole(newRole) {
		await switchRole(newRole);
		await navigate({
			to: homePathForRole(newRole),
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": "Open profile menu",
			className: cn("grid size-11 place-items-center rounded-full font-display text-sm font-extrabold shadow-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky", role ? avTone[role] : "bg-accent text-accent-foreground"),
			children: initials
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		align: "end",
		className: "w-56 rounded-3xl border-2 border-border p-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuLabel, {
				className: "px-2 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-display text-base font-extrabold text-foreground",
					children: profile?.full_name ?? "Friend"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-bold capitalize text-muted-foreground",
					children: [
						role ?? "Guest",
						" · ",
						profile?.email ?? ""
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
					className: "mr-2 size-4",
					"aria-hidden": "true"
				}), "Profile"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
					className: "mr-2 size-4",
					"aria-hidden": "true"
				}), "Settings"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
				className: "px-2 py-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground",
				children: "Switch Role"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold",
				onClick: () => void handleSwitchRole("student"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mr-2",
					children: "🧒"
				}), "Student"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold",
				onClick: () => void handleSwitchRole("parent"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mr-2",
					children: "👨‍👩‍👧"
				}), "Parent"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold",
				onClick: () => void handleSwitchRole("teacher"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mr-2",
					children: "👩‍🏫"
				}), "Teacher"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "rounded-2xl font-bold text-coral focus:text-coral",
				onClick: () => void signOut(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
					className: "mr-2 size-4",
					"aria-hidden": "true"
				}), "Logout"]
			})
		]
	})] });
}
function BottomNav({ role, nav }) {
	const showItems = role === "student" ? nav : nav.slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Mobile navigation",
		className: "glass fixed inset-x-2 bottom-2 z-40 rounded-[1.5rem] border-t-0 px-2 py-2 sm:inset-x-4 lg:hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid grid-cols-5 gap-1",
			children: showItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: item.to,
				activeOptions: { exact: item.to.split("/").length === 2 },
				activeProps: { className: "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]" },
				className: "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center text-[10px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground sm:text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "text-lg leading-none sm:text-xl",
					children: item.emoji
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate",
					children: item.label
				})]
			}) }, item.to))
		})
	});
}
function AppShell({ role, nav, children, tone = "playful" }) {
	const navigate = useNavigate();
	const { profile, role: actualRole, loading, signOut, switchRole } = useAuth();
	const [open, setOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!loading && actualRole && actualRole !== role) navigate({
			to: homePathForRole(actualRole),
			replace: true
		});
	}, [
		loading,
		actualRole,
		role,
		navigate
	]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-dvh place-items-center text-lg font-bold text-muted-foreground",
		children: "Getting things ready…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh overflow-x-hidden pb-28 lg:pb-6",
		children: [
			tone === "playful" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ambience, {}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-50 px-3 pt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass mx-auto flex max-w-7xl items-center gap-3 rounded-[1.75rem] px-4 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: homePathForRole(role),
							className: "flex items-center gap-2 font-display text-lg font-extrabold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-10 place-items-center rounded-2xl bg-[image:var(--gradient-cool)] text-primary-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
									className: "size-5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gradient hidden sm:inline",
								children: "AbleVerse"
							})]
						}),
						role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "outline",
							className: "ml-2 hidden border-grape/40 bg-grape/10 font-bold text-grape sm:inline-flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
								className: "mr-1 size-3",
								"aria-hidden": "true"
							}), "Beta"]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden text-sm font-bold text-muted-foreground md:block",
									children: profile?.full_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void signOut(),
									className: "hidden size-11 place-items-center rounded-full bg-accent text-accent-foreground hover:bg-coral hover:text-coral-foreground md:grid",
									"aria-label": "Log out",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "size-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setOpen((v) => !v),
									"aria-expanded": open,
									"aria-label": "Open sections",
									className: "grid size-11 place-items-center rounded-full bg-accent text-accent-foreground lg:hidden",
									children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto flex max-w-7xl gap-5 px-3 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Sections",
					className: cn("glass w-60 shrink-0 self-start rounded-[1.75rem] p-3 lg:sticky lg:top-24 lg:block", open ? "fixed inset-x-3 top-22 z-40 w-auto" : "hidden"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-1",
						children: nav.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							onClick: () => setOpen(false),
							activeOptions: { exact: item.to.split("/").length === 2 },
							activeProps: { className: "bg-sky text-primary-foreground" },
							className: "flex min-h-12 items-center gap-3 rounded-2xl px-3 font-bold text-foreground hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: item.emoji
							}), item.label]
						}) }, item.to))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-w-0 flex-1",
					children
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, {
				role,
				nav
			})
		]
	});
}
function PageHeader({ emoji, title, subtitle, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 flex flex-wrap items-end justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			className: "font-display text-3xl font-extrabold text-foreground sm:text-4xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "mr-2",
				children: emoji
			}), title]
		}), subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-muted-foreground",
			children: subtitle
		}) : null] }), action]
	});
}
function Panel({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: cn("glass rounded-[1.75rem] p-6", className),
		children
	});
}
//#endregion
export { Panel as a, PageHeader as i, Badge as n, STUDENT_NAV as o, PARENT_NAV as r, TEACHER_NAV as s, AppShell as t };
