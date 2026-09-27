import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Confetti-CZhagDBZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var COLORS = [
	"var(--sky)",
	"var(--mint)",
	"var(--sun)",
	"var(--coral)",
	"var(--grape)"
];
function Confetti({ show }) {
	const pieces = (0, import_react.useMemo)(() => Array.from({ length: 40 }, (_, i) => ({
		id: i,
		left: Math.random() * 100,
		delay: Math.random() * .4,
		rotate: Math.random() * 360,
		color: COLORS[i % COLORS.length]
	})), []);
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none fixed inset-0 z-[60] overflow-hidden",
		"aria-hidden": "true",
		children: pieces.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
			className: "absolute top-0 size-3 rounded-sm",
			style: {
				left: `${p.left}%`,
				background: p.color
			},
			initial: {
				y: -40,
				opacity: 1,
				rotate: 0
			},
			animate: {
				y: "110vh",
				opacity: .9,
				rotate: p.rotate + 540
			},
			transition: {
				duration: 2.4,
				delay: p.delay,
				ease: "easeIn"
			}
		}, p.id))
	});
}
//#endregion
export { Confetti as t };
