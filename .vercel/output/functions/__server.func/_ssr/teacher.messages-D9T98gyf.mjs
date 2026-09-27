import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as PageHeader } from "./AppShell-D4djkvIN.mjs";
import { t as MessagesPanel } from "./MessagesPanel-yj3IX61u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.messages-D9T98gyf.js
var import_jsx_runtime = require_jsx_runtime();
function TeacherMessages() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			emoji: "💬",
			title: "Messages",
			subtitle: "Coordinate with parents and colleagues."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesPanel, {})]
	});
}
//#endregion
export { TeacherMessages as component };
