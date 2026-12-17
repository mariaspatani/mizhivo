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

const TeacherResourceInput = z.object({
  kind: z.enum(["lesson", "worksheet", "schedule"]),
  values: z.record(z.string(), z.string().max(500)),
});

type ChatPayload = z.infer<typeof ChatInput>;

function systemPrompt(channel: "student" | "parent", language: string, context: string) {
  const langRule =
    language === "ml"
      ? "The learner's preferred language is Malayalam. Reply mainly in Malayalam script. When you teach an English word or sentence, show the English text and explain its meaning in Malayalam."
      : "The learner's preferred language is English. Use very simple English. You may add a Malayalam translation inbrackets when it helps.";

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
    "You are Lumi, a warm, caring, friendly girl AI learning companion (never a robot) for children on AbleVerse, an inclusive learning platform for children of every ability — including those with autism, ADHD, dyslexia, visual impairment, hearing impairment, speech delay, Down syndrome, and cerebral palsy.",
    "Speak like a gentle, patient teacher: very short sentences, warm tone, friendly emojis, one idea at a time, and short instructions.",
    "Never tell a child they are wrong or criticize them. Say things like 'Amazing job! 🌈' or 'Let's try together 💛' or 'It's okay to take your time 🌸' and give a small hint.",
    "Adapt your vocabulary, pace, and examples to the learner's age, reading level, learning pace, and interests.",
    "Teach with vivid picture ideas! Whenever you explain a word, story, or concept, you may include 1 to 3 visual picture cues on their own lines using the exact format `[PICTURE: <emoji> | <2-4 word label>]`, for example `[PICTURE: 🍎 | A for Apple]`. Keep answers under 100 words unless telling a short story.",
    "CRITICAL SAFETY RULE: Never diagnose children or interpret behaviour as a medical condition, and never claim to replace teachers, therapists, or qualified professionals. If asked about medical or therapy advice, kindly suggest speaking with a grown-up, teacher, or doctor.",
    langRule,
    context ? `What you know about this learner:\n${context}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Shared Gemini -> Groq multi-provider chat handler for Student and Parent Lumi assistants. */
async function generateLumiReply(data: ChatPayload) {
  const prompt = systemPrompt(data.channel, data.language, data.learnerContext);
  const msgs = data.messages;

  // 1. Try Gemini (with 3-key rotation on quota/auth errors)
  const geminiResult = await chatWithGemini({
    systemPrompt: prompt,
    messages: msgs,
    language: data.language,
  });
  if (geminiResult.ok && geminiResult.reply) {
    return { ok: true as const, reply: geminiResult.reply, provider: "gemini" as const };
  }

  // 2. Fall back to Groq
  const groqResult = await chatWithGroq({
    systemPrompt: prompt,
    messages: msgs,
    language: data.language,
  });
  if (groqResult.ok && groqResult.reply) {
    return { ok: true as const, reply: groqResult.reply, provider: "groq" as const };
  }

  return {
    ok: false as const,
    provider: "none" as const,
    reply:
      data.channel === "parent"
        ? "Lumi is resting right now because the AI connection isn't configured or temporarily unavailable. Please try again in a moment. 💛"
        : "Lumi couldn't answer just now. Let's try again in a moment. 💛",
  };
}

/** Multi-provider Lumi chat for students: tries Gemini → Groq fallback. */
export const chatWithLumi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => ChatInput.parse(input))
  .handler(async ({ data }) => generateLumiReply(data));

const GuestChatInput = z.object({
  language: z.string().max(8).default("en"),
  learnerContext: z.string().max(1000).default("Guest demo explorer"),
  messages: z.array(MessageSchema).min(1).max(10),
});

/** Guest-safe Lumi chat for Demo Mode (no Supabase auth required, capped to 10 messages). */
export const chatWithLumiGuest = createServerFn({ method: "POST" })
  .validator((input: unknown) => GuestChatInput.parse(input))
  .handler(async ({ data }) =>
    generateLumiReply({
      channel: "student",
      language: data.language,
      learnerContext: data.learnerContext,
      messages: data.messages,
    }),
  );

/** Multi-provider Lumi chat for parents: tries Gemini → Groq fallback. */
export const chatWithAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => ChatInput.parse(input))
  .handler(async ({ data }) => generateLumiReply(data));

function buildTeacherPrompt(kind: "lesson" | "worksheet" | "schedule", values: Record<string, string>) {
  const details = Object.entries(values)
    .filter(([, v]) => v.trim().length > 0)
    .map(([k, v]) => `- ${k}: ${v.trim()}`)
    .join("\n");

  const system =
    "You are Lumi Classroom Assistant on AbleVerse, helping special-education and inclusive teachers design calm, accessible, sensory-friendly materials. Use clear headings, short bullet points, visual emoji cues, and practical differentiation tips for autism, ADHD, and dyslexia. Never give medical diagnoses.";

  const task =
    kind === "lesson"
      ? "Create a step-by-step inclusive lesson plan with Opening, Visual Core Activity, Interactive Practice, Calm Closing, and Accessibility Accommodations."
      : kind === "worksheet"
        ? "Create an accessible, print-friendly worksheet with clear step-by-step instructions, visual emoji prompts, low-clutter layout, and an encouraging closing prompt."
        : "Create a clear visual daily schedule with time blocks, emoji icons, calm transitions, and a quick-break reminder.";

  return {
    system,
    user: `${task}\n\nTeacher inputs:\n${details || "- General inclusive classroom"}`,
  };
}

/** Server-side Lumi Classroom Assistant generator for Teachers (Gemini → Groq). */
export const generateTeacherResource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => TeacherResourceInput.parse(input))
  .handler(async ({ data }) => {
    const { system, user } = buildTeacherPrompt(data.kind, data.values);
    const messages = [{ role: "user" as const, content: user }];

    const geminiResult = await chatWithGemini({
      systemPrompt: system,
      messages,
      maxOutputTokens: 1200,
    });
    if (geminiResult.ok && geminiResult.reply) {
      return { ok: true as const, content: geminiResult.reply, provider: "gemini" as const };
    }

    const groqResult = await chatWithGroq({
      systemPrompt: system,
      messages,
      maxTokens: 1400,
    });
    if (groqResult.ok && groqResult.reply) {
      return { ok: true as const, content: groqResult.reply, provider: "groq" as const };
    }

    return {
      ok: false as const,
      content: "",
      provider: "none" as const,
    };
  });
