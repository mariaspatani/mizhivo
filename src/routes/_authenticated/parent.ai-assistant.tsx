import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Pause, Play, Send, Square, Trash2, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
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
import {
  pauseSpeaking,
  resumeSpeaking,
  speak,
  stopSpeaking,
  useSpeechStatus,
} from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/parent/ai-assistant")({
  component: ParentAssistant,
});

type Msg = { role: "user" | "assistant"; content: string };

const INITIAL_GREETING: Msg = {
  role: "assistant",
  content:
    "Hello! I can help you understand your child's learning data and suggest gentle home activities. I never give medical or diagnostic advice.",
};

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
  const speechStatus = useSpeechStatus();
  const [messages, setMessages] = useState<Msg[]>([INITIAL_GREETING]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!parentId || historyLoaded) return;
    let active = true;
    void supabase
      .from("ai_conversations")
      .select("role, content")
      .eq("user_id", parentId)
      .eq("channel", "parent")
      .order("created_at", { ascending: true })
      .limit(40)
      .then(({ data }) => {
        if (!active) return;
        setHistoryLoaded(true);
        if (data && data.length > 0) {
          const loaded = data
            .filter((r) => r.role === "user" || r.role === "assistant")
            .map((r) => ({ role: r.role as "user" | "assistant", content: r.content }));
          if (loaded.length > 0) setMessages(loaded);
        }
      });
    return () => {
      active = false;
      stopSpeaking();
    };
  }, [parentId, historyLoaded]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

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
    onSuccess: (reply) => {
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (parentId) {
        void supabase.from("ai_conversations").insert({
          user_id: parentId,
          channel: "parent",
          role: "assistant",
          content: reply,
        });
      }
    },
    onError: () => toast.error("The assistant couldn't answer. Please try again."),
  });

  function submit(text: string) {
    const clean = text.trim();
    if (!clean || send.isPending) return;
    setMessages((m) => [...m, { role: "user", content: clean }]);
    setInput("");
    if (parentId) {
      void supabase.from("ai_conversations").insert({
        user_id: parentId,
        channel: "parent",
        role: "user",
        content: clean,
      });
    }
    send.mutate(clean);
  }

  async function clearHistory() {
    stopSpeaking();
    setMessages([INITIAL_GREETING]);
    if (parentId) {
      await supabase
        .from("ai_conversations")
        .delete()
        .eq("user_id", parentId)
        .eq("channel", "parent");
    }
    toast.success("Started a fresh conversation ✨");
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🌼"
        title="Lumi for Parents 🌼"
        subtitle="Ask Lumi about learning, routines, home activities, behaviour support, and daily parenting questions."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {speechStatus !== "idle" ? (
              <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => (speechStatus === "paused" ? resumeSpeaking() : pauseSpeaking())}
                  className="inline-flex items-center gap-1 rounded-full bg-sky/15 px-3 py-1 text-xs font-extrabold text-primary"
                >
                  {speechStatus === "paused" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                  {speechStatus === "paused" ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex items-center gap-1 rounded-full bg-coral/15 px-3 py-1 text-xs font-extrabold text-coral"
                >
                  <Square className="size-3.5" />
                  Stop
                </button>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => void clearHistory()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-card px-4 text-sm font-bold text-muted-foreground hover:bg-accent"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              New chat
            </button>
          </div>
        }
      />

      <Panel className="flex h-[60vh] flex-col gap-4">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-[1.5rem] px-5 py-3 font-semibold leading-relaxed",
                m.role === "user" ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground",
              )}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.role === "assistant" ? (
                <button
                  type="button"
                  onClick={() => speak(m.content, "en")}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground hover:bg-sky hover:text-primary-foreground"
                >
                  <Volume2 className="size-3.5" aria-hidden="true" /> Read aloud
                </button>
              ) : null}
            </div>
          ))}
          {send.isPending ? <p className="font-bold text-muted-foreground">Thinking…</p> : null}
          <div ref={endRef} />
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
