import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { chatWithAi } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import {
  computeSkillScores,
  fetchAssessmentResults,
  fetchPracticeResults,
  strongestSkills,
  totalStudyMinutes,
  weakestSkills,
} from "@/lib/data";
import { acceptedChildren, fetchLinkedChildren } from "@/lib/family";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/parent/ai-assistant")({
  component: ParentAssistant,
});

type Msg = { role: "user" | "assistant"; content: string };

const PROMPTS = [
  "How is my child doing overall?",
  "What can we practise at home for 10 minutes today?",
  "How do I keep my child motivated?",
  "Explain the progress data in simple words.",
];

function ParentAssistant() {
  const { user } = useAuth();
  const parentId = user?.id;
  const chat = useServerFn(chatWithAi);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hello! I can help you understand your child's learning data and suggest gentle home activities. I never give medical or diagnostic advice.",
    },
  ]);
  const [input, setInput] = useState("");

  const { data: children = [] } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });
  const linked = acceptedChildren(children);

  const send = useMutation({
    mutationFn: async (text: string) => {
      const contextParts: string[] = [];
      for (const child of linked) {
        const [practice, assessments] = await Promise.all([
          fetchPracticeResults(child.student_id),
          fetchAssessmentResults(child.student_id),
        ]);
        const skills = computeSkillScores(practice, assessments);
        contextParts.push(
          [
            `Child: ${child.full_name}`,
            `Activities completed: ${practice.length}`,
            `Assessments completed: ${assessments.length}`,
            `Learning minutes: ${totalStudyMinutes(practice)}`,
            `Strengths: ${strongestSkills(skills, 2).map((s) => `${s.skill} ${s.value}%`).join(", ") || "n/a"}`,
            `Needs support: ${weakestSkills(skills, 2).map((s) => `${s.skill} ${s.value}%`).join(", ") || "n/a"}`,
          ].join("\n"),
        );
      }
      const history = [...messages, { role: "user" as const, content: text }].slice(-14);
      const result = await chat({
        data: {
          channel: "parent",
          language: "en",
          learnerContext: contextParts.join("\n\n"),
          messages: history,
        },
      });
      return result.reply;
    },
    onSuccess: (reply) => setMessages((m) => [...m, { role: "assistant", content: reply }]),
    onError: () => toast.error("The assistant couldn't answer. Please try again."),
  });

  function submit(text: string) {
    const clean = text.trim();
    if (!clean || send.isPending) return;
    setMessages((m) => [...m, { role: "user", content: clean }]);
    setInput("");
    send.mutate(clean);
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🌼" title="Lumi for Parents 🌼" subtitle="Ask Lumi about learning, emotions, routines, therapy guidance, behaviour support, school tips, and daily parenting questions." />

      <Panel className="flex h-[60vh] flex-col gap-4">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <p
              key={i}
              className={cn(
                "max-w-[85%] rounded-[1.5rem] px-5 py-3 font-semibold leading-relaxed",
                m.role === "user" ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground",
              )}
            >
              {m.content}
            </p>
          ))}
          {send.isPending ? <p className="font-bold text-muted-foreground">Thinking…</p> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => submit(p)}
              className="min-h-11 rounded-full bg-accent px-4 text-sm font-bold text-accent-foreground"
            >
              {p}
            </button>
          ))}
        </div>

        <form
          className="flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <label htmlFor="parent-input" className="sr-only">
            Ask the assistant
          </label>
          <input
            id="parent-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your child's learning…"
            className="min-h-14 flex-1 rounded-full bg-card px-5 font-semibold text-foreground outline-none focus-visible:outline-3"
          />
          <PlayButton tone="sky" type="submit" disabled={send.isPending}>
            <Send className="size-5" aria-hidden="true" /> Send
          </PlayButton>
        </form>
      </Panel>
    </div>
  );
}