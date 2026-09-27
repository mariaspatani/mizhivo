import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion, t as useReducedMotion } from "../_libs/framer-motion.mjs";
import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Ambience-CSiFAyQ7.js
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var clouds = [
	{
		top: "5%",
		scale: 1,
		duration: 52,
		delay: 0,
		opacity: .8
	},
	{
		top: "24%",
		scale: .7,
		duration: 68,
		delay: -18,
		opacity: .55
	},
	{
		top: "52%",
		scale: 1.2,
		duration: 84,
		delay: -40,
		opacity: .4
	},
	{
		top: "78%",
		scale: .85,
		duration: 60,
		delay: -8,
		opacity: .5
	}
];
var stars = [
	{
		left: "8%",
		top: "12%",
		size: 14
	},
	{
		left: "22%",
		top: "34%",
		size: 9
	},
	{
		left: "38%",
		top: "8%",
		size: 11
	},
	{
		left: "57%",
		top: "26%",
		size: 8
	},
	{
		left: "71%",
		top: "14%",
		size: 13
	},
	{
		left: "86%",
		top: "38%",
		size: 10
	},
	{
		left: "14%",
		top: "62%",
		size: 10
	},
	{
		left: "48%",
		top: "74%",
		size: 12
	},
	{
		left: "79%",
		top: "68%",
		size: 9
	},
	{
		left: "92%",
		top: "86%",
		size: 11
	}
];
function Cloud({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 200 90",
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: "currentColor",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "60",
					cy: "58",
					rx: "52",
					ry: "30"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "112",
					cy: "46",
					rx: "44",
					ry: "34"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "152",
					cy: "62",
					rx: "38",
					ry: "24"
				})
			]
		})
	});
}
function Butterfly({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 64 56",
		className,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 28c-6-16-24-24-28-14s10 20 28 14Z",
				fill: "currentColor",
				opacity: "0.85"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 28c6-16 24-24 28-14s-10 20-28 14Z",
				fill: "currentColor",
				opacity: "0.65"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 28c-5 12-18 18-22 10s8-16 22-10Z",
				fill: "currentColor",
				opacity: "0.55"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 28c5 12 18 18 22 10s-8-16-22-10Z",
				fill: "currentColor",
				opacity: "0.75"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "30",
				y: "20",
				width: "4",
				height: "24",
				rx: "2",
				fill: "currentColor"
			})
		]
	});
}
function Balloon({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 96",
		className,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "30",
			cy: "32",
			rx: "24",
			ry: "30",
			fill: "currentColor"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M30 62c-3 6 6 8 3 14s-5 8-3 18",
			stroke: "currentColor",
			strokeWidth: "2",
			fill: "none"
		})]
	});
}
/** Decorative animated sky: gradients, drifting clouds, twinkling stars, butterflies, balloons. */
function Ambience() {
	const reduced = useReducedMotion();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none fixed inset-0 -z-10 overflow-hidden",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[image:var(--gradient-sky)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-40 -left-32 size-[32rem] rounded-full bg-[image:var(--gradient-cool)] opacity-20 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-1/3 -right-40 size-[34rem] rounded-full bg-[image:var(--gradient-warm)] opacity-20 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-0 left-1/4 size-[30rem] rounded-full bg-[image:var(--gradient-fresh)] opacity-15 blur-3xl" }),
			stars.map((star, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute animate-twinkle text-sun",
				style: {
					left: star.left,
					top: star.top,
					width: star.size,
					height: star.size,
					animationDelay: `${i * .37}s`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 24 24",
					className: "size-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M12 0l3 8.5L24 12l-9 3.5L12 24l-3-8.5L0 12l9-3.5Z",
						fill: "currentColor"
					})
				})
			}, `star-${i}`)),
			clouds.map((cloud, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute w-52 text-card",
				style: {
					top: cloud.top,
					opacity: cloud.opacity,
					animation: reduced ? void 0 : `drift ${cloud.duration}s linear infinite`,
					animationDelay: `${cloud.delay}s`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cloud, { className: "w-full" })
			}, `cloud-${i}`)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				className: "absolute top-[30%] left-[12%] w-14 text-grape",
				animate: reduced ? {} : {
					x: [
						0,
						120,
						40,
						0
					],
					y: [
						0,
						-70,
						30,
						0
					]
				},
				transition: {
					duration: 22,
					repeat: Infinity,
					ease: "easeInOut"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Butterfly, { className: "w-full animate-flutter" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				className: "absolute top-[62%] right-[16%] w-12 text-coral",
				animate: reduced ? {} : {
					x: [
						0,
						-110,
						-30,
						0
					],
					y: [
						0,
						60,
						-40,
						0
					]
				},
				transition: {
					duration: 26,
					repeat: Infinity,
					ease: "easeInOut"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Butterfly, { className: "w-full animate-flutter" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute bottom-[6%] left-[8%] w-16 animate-float-slow text-sun opacity-70",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Balloon, { className: "w-full" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute top-[18%] right-[6%] w-14 animate-float text-mint opacity-70",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Balloon, { className: "w-full" })
			})
		]
	});
}
//#endregion
export { cn as n, Ambience as t };
