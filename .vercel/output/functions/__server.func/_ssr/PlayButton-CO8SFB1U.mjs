import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as motion } from "../_libs/framer-motion.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { n as cn } from "./Ambience-CSiFAyQ7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PlayButton-CO8SFB1U.js
var import_jsx_runtime = require_jsx_runtime();
var playButtonVariants = cva("inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-8 text-base font-extrabold tracking-wide shadow-[var(--shadow-soft)] transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 sm:text-lg", {
	variants: {
		tone: {
			sky: "bg-sky text-primary-foreground hover:bg-sky/90",
			mint: "bg-mint text-mint-foreground hover:bg-mint/85",
			sun: "bg-sun text-sun-foreground hover:bg-sun/85",
			coral: "bg-coral text-coral-foreground hover:bg-coral/85",
			grape: "bg-grape text-primary-foreground hover:bg-grape/90",
			glass: "glass text-foreground hover:bg-card"
		},
		size: {
			md: "",
			lg: "min-h-16 px-10 text-lg sm:text-xl"
		}
	},
	defaultVariants: {
		tone: "sky",
		size: "md"
	}
});
function PlayButton({ className, tone, size, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
		type: "button",
		whileHover: {
			y: -4,
			scale: 1.04
		},
		whileTap: { scale: .95 },
		transition: {
			type: "spring",
			stiffness: 380,
			damping: 14
		},
		className: cn(playButtonVariants({
			tone,
			size
		}), className),
		...props
	});
}
//#endregion
export { playButtonVariants as n, PlayButton as t };
