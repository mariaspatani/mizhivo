import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as isRedirect, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as createServerFn } from "./server-YFBReizU.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DPR__QyF.mjs";
import { i as stringType, n as enumType, r as objectType, t as arrayType } from "../_libs/zod.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Dx_nh3Qq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai.functions-StW54HQL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var MessageSchema = objectType({
	role: enumType(["user", "assistant"]),
	content: stringType().min(1).max(4e3)
});
var ChatInput = objectType({
	channel: enumType(["student", "parent"]),
	language: stringType().max(8).default("en"),
	learnerContext: stringType().max(4e3).default(""),
	messages: arrayType(MessageSchema).min(1).max(24)
});
/** Multi-provider Lumi chat: tries Gemini → Groq → AI Gateway fallback. */
var chatWithLumi = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ChatInput.parse(input)).handler(createSsrRpc("f3ebaa25ddb9be85e8f46246be16488cabc0a1aa7e1bea7e5afb862fd6de69c6"));
var chatWithAi = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ChatInput.parse(input)).handler(createSsrRpc("07ee6a97ac332a1607ece99fd15b56c19a2b35658ffd203a1dbb1aaaf323f1b6"));
//#endregion
export { chatWithLumi as n, useServerFn as r, chatWithAi as t };
