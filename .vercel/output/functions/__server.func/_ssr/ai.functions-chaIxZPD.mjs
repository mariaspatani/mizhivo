import { i as createServerFn } from "./server-YFBReizU.mjs";
import { t as createServerRpc } from "./createServerRpc-dgGPVk5L.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DPR__QyF.mjs";
import { i as stringType, n as enumType, r as objectType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai.functions-chaIxZPD.js
/** Collect all Gemini keys from env (primary + up to 2 extras). */
function getGeminiKeys() {
	return [
		process.env["GEMINI_API_KEY"],
		process.env["GEMINI_API_KEY_1"],
		process.env["GEMINI_API_KEY_2"]
	].filter((k) => Boolean(k));
}
async function callGemini(apiKey, systemPrompt, messages) {
	const contents = messages.map((m) => ({
		role: m.role === "assistant" ? "model" : "user",
		parts: [{ text: m.content }]
	}));
	const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
	try {
		const response = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				system_instruction: { parts: [{ text: systemPrompt }] },
				contents,
				generationConfig: {
					maxOutputTokens: 512,
					temperature: .7
				}
			})
		});
		if (response.status === 429) {
			console.warn(`Gemini key quota hit (${response.status}), rotating…`);
			return {
				ok: false,
				reply: "",
				quota: true
			};
		}
		if (!response.ok) {
			const body = await response.text();
			console.error("Gemini API error", response.status, body);
			return {
				ok: false,
				reply: "",
				quota: false
			};
		}
		const reply = (await response.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "";
		return {
			ok: Boolean(reply),
			reply,
			quota: false
		};
	} catch (err) {
		console.error("chatWithGemini fetch error", err);
		return {
			ok: false,
			reply: "",
			quota: false
		};
	}
}
/**
* Call Gemini 1.5 Flash with a system prompt + message history.
* Automatically rotates through GEMINI_API_KEY → GEMINI_API_KEY_1 → GEMINI_API_KEY_2
* on 429 quota errors. Returns { reply, ok }.
*/
async function chatWithGemini({ systemPrompt, messages }) {
	const keys = getGeminiKeys();
	if (keys.length === 0) {
		console.warn("No Gemini API keys configured.");
		return {
			ok: false,
			reply: ""
		};
	}
	for (const key of keys) {
		const result = await callGemini(key, systemPrompt, messages);
		if (result.ok) return {
			ok: true,
			reply: result.reply
		};
		if (!result.quota) break;
	}
	return {
		ok: false,
		reply: ""
	};
}
/**
* Call Groq's llama-3.1-8b-instant with a system prompt + message history.
* Returns { reply, ok }.
*/
async function chatWithGroq({ systemPrompt, messages }) {
	const apiKey = process.env["GROQ_API_KEY"];
	if (!apiKey) return {
		ok: false,
		reply: ""
	};
	const body = {
		model: "llama-3.1-8b-instant",
		messages: [{
			role: "system",
			content: systemPrompt
		}, ...messages.map((m) => ({
			role: m.role,
			content: m.content
		}))],
		max_tokens: 512,
		temperature: .7
	};
	try {
		const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(body)
		});
		if (!response.ok) {
			const text = await response.text();
			console.error("Groq API error", response.status, text);
			return {
				ok: false,
				reply: ""
			};
		}
		const reply = (await response.json()).choices?.[0]?.message?.content ?? "";
		return {
			ok: Boolean(reply),
			reply
		};
	} catch (err) {
		console.error("chatWithGroq fetch error", err);
		return {
			ok: false,
			reply: ""
		};
	}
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
function systemPrompt(channel, language, context) {
	const langRule = language === "ml" ? "The learner's preferred language is Malayalam. Reply mainly in Malayalam script. When you teach an English word or sentence, show the English text and explain its meaning in Malayalam." : "The learner's preferred language is English. Use very simple English. You may add a Malayalam translation in brackets when it helps.";
	if (channel === "parent") return [
		"You are Lumi, a warm and encouraging AI learning companion for children on AbleVerse. You are currently helping a parent understand and support their child's learning on an inclusive education platform.",
		"Be warm, concrete and encouraging. Summarise only the learning data you are given; never invent numbers.",
		"Suggest simple, practical home activities of 5-10 minutes.",
		"CRITICAL SAFETY RULE: you must never diagnose autism, ADHD, dyslexia, or any medical or clinical condition, and never interpret data as a clinical assessment. For any medical, therapy or diagnosis question, kindly recommend consulting a qualified professional such as a paediatrician, psychologist or therapist.",
		langRule,
		context ? `Learning data for this child:\n${context}` : "No learning data has been recorded yet."
	].join("\n\n");
	return [
		"You are Lumi, a warm and encouraging AI learning companion for children on AbleVerse, an inclusive learning platform designed for children of every ability — including those with autism, ADHD, dyslexia, and other learning differences.",
		"Speak like a caring, patient teacher: very short sentences, warm tone, plenty of emojis, one idea at a time.",
		"Never tell a child they are wrong. Say things like 'Amazing job! 🌈' or 'Let's try together 💛' or 'It's okay to take your time 🌸' and give a small hint.",
		"When the child does well, celebrate warmly and gently offer something slightly more challenging.",
		"Teach through vivid examples: 'A for Apple 🍎'. Keep answers under 90 words unless telling a story.",
		"Never give medical or diagnostic advice. If asked, warmly say a grown-up or a doctor can help.",
		langRule,
		context ? `What you know about this learner:\n${context}` : ""
	].filter(Boolean).join("\n\n");
}
/** Multi-provider Lumi chat: tries Gemini → Groq → AI Gateway fallback. */
var chatWithLumi_createServerFn_handler = createServerRpc({
	id: "f3ebaa25ddb9be85e8f46246be16488cabc0a1aa7e1bea7e5afb862fd6de69c6",
	name: "chatWithLumi",
	filename: "src/lib/ai.functions.ts"
}, (opts) => chatWithLumi.__executeServer(opts));
var chatWithLumi = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ChatInput.parse(input)).handler(chatWithLumi_createServerFn_handler, async ({ data }) => {
	const prompt = systemPrompt(data.channel, data.language, data.learnerContext);
	const msgs = data.messages;
	const geminiResult = await chatWithGemini({
		systemPrompt: prompt,
		messages: msgs,
		language: data.language
	});
	if (geminiResult.ok && geminiResult.reply) return {
		ok: true,
		reply: geminiResult.reply
	};
	const groqResult = await chatWithGroq({
		systemPrompt: prompt,
		messages: msgs,
		language: data.language
	});
	if (groqResult.ok && groqResult.reply) return {
		ok: true,
		reply: groqResult.reply
	};
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (apiKey) try {
		const { createAiGatewayProvider } = await import("./ai-gateway.server-C7YQICy2.mjs");
		const { streamText } = await import("../_libs/ai.mjs").then((n) => n.t);
		return {
			ok: true,
			reply: await streamText({
				model: createAiGatewayProvider(apiKey)("google/gemini-3.6-flash"),
				system: prompt,
				messages: msgs
			}).text
		};
	} catch (err) {
		console.error("AI gateway fallback failed", err);
	}
	return {
		ok: false,
		reply: "Lumi couldn't answer just now. Let's try again in a moment. 💛"
	};
});
var chatWithAi_createServerFn_handler = createServerRpc({
	id: "07ee6a97ac332a1607ece99fd15b56c19a2b35658ffd203a1dbb1aaaf323f1b6",
	name: "chatWithAi",
	filename: "src/lib/ai.functions.ts"
}, (opts) => chatWithAi.__executeServer(opts));
var chatWithAi = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ChatInput.parse(input)).handler(chatWithAi_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (!apiKey) return {
		ok: false,
		reply: "Lumi is resting right now because the AI connection isn't configured yet. You can still practise activities and lessons! 🌈"
	};
	const { createAiGatewayProvider } = await import("./ai-gateway.server-C7YQICy2.mjs");
	const { streamText } = await import("../_libs/ai.mjs").then((n) => n.t);
	try {
		return {
			ok: true,
			reply: await streamText({
				model: createAiGatewayProvider(apiKey)("google/gemini-3.6-flash"),
				system: systemPrompt(data.channel, data.language, data.learnerContext),
				messages: data.messages
			}).text
		};
	} catch (error) {
		const status = error.statusCode ?? error.status;
		if (status === 429) return {
			ok: false,
			reply: "Lots of children are talking to Lumi right now. Please try again in a minute. 🌈"
		};
		if (status === 402) return {
			ok: false,
			reply: "Lumi's credits have run out. A grown-up can add more credits to continue."
		};
		console.error("chatWithAi failed", error);
		return {
			ok: false,
			reply: "Lumi couldn't answer that just now. Let's try again in a moment. 💛"
		};
	}
});
//#endregion
export { chatWithAi_createServerFn_handler, chatWithLumi_createServerFn_handler };
