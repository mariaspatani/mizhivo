import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chatWithGemini } from "./gemini.server";
import { chatWithGroq } from "./groq.server";

const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});

const ChatInput = z.object({
  channel: z.enum(["student", "parent"]),
  language: z.string().max(8).default("en"),
  learnerContext: z.string().max(4000).default(""),
  messages: z.array(MessageSchema).min(1).max(24),
});

function systemPrompt(channel: "student" | "parent", language: string, context: string) {
  const langRule =
    language === "ml"
      ? "The learner's preferred language is Malayalam. Reply mainly in Malayalam script. When you teach an English word or sentence, show the English text and explain its meaning in Malayalam."
      : "The learner's preferred language is English. Use very simple English. You may add a Malayalam translation in brackets when it helps.";

  if (channel === "parent") {
    return [
      "You are Lumi, a warm and encouraging AI learning companion for children on AbleVerse. You are currently helping a parent understand and support their child's learning on an inclusive education platform.",
      "Be warm, concrete and encouraging. Summarise only the learning data you are given; never invent numbers.",
      "Suggest simple, practical home activities of 5-10 minutes.",
      "CRITICAL SAFETY RULE: you must never diagnose autism, ADHD, dyslexia, or any medical or clinical condition, and never interpret data as a clinical assessment. For any medical, therapy or diagnosis question, kindly recommend consulting a qualified professional such as a paediatrician, psychologist or therapist.",
      langRule,
      context ? `Learning data for this child:\n${context}` : "No learning data has been recorded yet.",
    ].join("\n\n");
  }

  return [
    "You are Lumi, a warm and encouraging AI learning companion for children on AbleVerse, an inclusive learning platform designed for children of every ability — including those with autism, ADHD, dyslexia, and other learning differences.",
    "Speak like a caring, patient teacher: very short sentences, warm tone, plenty of emojis, one idea at a time.",
    "Never tell a child they are wrong. Say things like 'Amazing job! 🌈' or 'Let's try together 💛' or 'It's okay to take your time 🌸' and give a small hint.",
    "When the child does well, celebrate warmly and gently offer something slightly more challenging.",
    "Teach through vivid examples: 'A for Apple 🍎'. Keep answers under 90 words unless telling a story.",
    "Never give medical or diagnostic advice. If asked, warmly say a grown-up or a doctor can help.",
    langRule,
    context ? `What you know about this learner:\n${context}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** New multi-provider Lumi chat: tries Gemini → Groq → Lovable Gateway. */
export const chatWithLumi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ChatInput.parse(input))
  .handler(async ({ data }) => {
    const prompt = systemPrompt(data.channel, data.language, data.learnerContext);
    const msgs = data.messages;

    // 1. Try Gemini
    const geminiResult = await chatWithGemini({ systemPrompt: prompt, messages: msgs, language: data.language });
    if (geminiResult.ok && geminiResult.reply) {
      return { ok: true as const, reply: geminiResult.reply };
    }

    // 2. Fall back to Groq
    const groqResult = await chatWithGroq({ systemPrompt: prompt, messages: msgs, language: data.language });
    if (groqResult.ok && groqResult.reply) {
      return { ok: true as const, reply: groqResult.reply };
    }

    // 3. Fall back to Lovable AI Gateway
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (apiKey) {
      try {
        const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
        const { streamText } = await import("ai");
        const gateway = createLovableAiGatewayProvider(apiKey);
        const result = streamText({
          model: gateway("google/gemini-3.6-flash"),
          system: prompt,
          messages: msgs,
        });
        const reply = await result.text;
        return { ok: true as const, reply };
      } catch (err) {
        console.error("Lovable gateway fallback failed", err);
      }
    }

    return {
      ok: false as const,
      reply: "Lumi couldn't answer just now. Let's try again in a moment. 💛",
    };
  });

export const chatWithAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ChatInput.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) {
      return {
        ok: false as const,
        reply:
          "Lumi is resting right now because the AI connection isn't configured yet. You can still practise activities and lessons! 🌈",
      };
    }

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const { streamText } = await import("ai");

    try {
      const gateway = createLovableAiGatewayProvider(apiKey);
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system: systemPrompt(data.channel, data.language, data.learnerContext),
        messages: data.messages,
      });
      const reply = await result.text;
      return { ok: true as const, reply };
    } catch (error) {
      const status = (error as { statusCode?: number; status?: number }).statusCode ??
        (error as { status?: number }).status;
      if (status === 429) {
        return {
          ok: false as const,
          reply: "Lots of children are talking to Lumi right now. Please try again in a minute. 🌈",
        };
      }
      if (status === 402) {
        return {
          ok: false as const,
          reply: "Lumi's credits have run out. A grown-up can add more credits to continue.",
        };
      }
      console.error("chatWithAi failed", error);
      return {
        ok: false as const,
        reply: "Lumi couldn't answer that just now. Let's try again in a moment. 💛",
      };
    }
  });