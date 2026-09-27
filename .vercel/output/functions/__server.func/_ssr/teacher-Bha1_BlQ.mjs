import { p as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { s as TEACHER_NAV, t as AppShell } from "./AppShell-D4djkvIN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher-Bha1_BlQ.js
var import_jsx_runtime = require_jsx_runtime();
function TeacherLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		role: "teacher",
		nav: TEACHER_NAV,
		tone: "pro",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
//#endregion
export { TeacherLayout as component };
