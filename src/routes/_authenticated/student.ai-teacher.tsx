import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { chatWithAi } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import { computeSkillScores, fetchAssessmentResults, fetchPracticeResults, weakestSkills } from "@/lib/data";
import { usePrefs } from "@/lib/prefs";
import { listenOnce, speak, sttSupported } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/ai-teacher")({
  component: AiTeacher,
});

type Msg = { role: "user" | "assistant"; content: string };

const QUICK = [
  { label: "Teach me a new word 🔤", text: "Teach me a new English word with a picture idea." },
  { label: "Tell me a story 📖", text: "Tell me a very short happy story." },
  { label: "Help me read 📕", text: "Help me practise reading a simple sentence." },
  { label: "മലയാളത്തിൽ പറയൂ 🌸", text: "എനിക്ക് ഒരു ഇംഗ്ലീഷ് വാക്ക് മലയാളത്തിൽ പഠിപ്പിക്കാമോ?" },
];

function AiTeacher() {
  const { student, profile } = useAuth();
  const { prefs } = usePrefs();
  const language = student?.preferred_language ?? "en";
  const chat = useServerFn(chatWithAi);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `Hi ${profile?.full_name ?? "friend"}! I'm Nova 🤖 Your learning buddy. What shall we learn today? 🌈`,
    },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const send = useMutation({
    mutationFn: async (text: string) => {
      const history = [...messages.filter((m) => m.content), { role: "user" as const, content: text }].slice(-16);
      const [practice, assessments] = student?.user_id
        ? await Promise.all([fetchPracticeResults(student.user_id), fetchAssessmentResults(student.user_id)])
        : [[], []];
      const weak = weakestSkills(computeSkillScores(practice, assessments), 3);
      const learnerContext = [
        `Name: ${profile?.full_name ?? "Learner"}`,
        student?.age ? `Age: ${student.age}` : "",
        student?.support_needs?.length ? `Support needs: ${student.support_needs.join(", ")}` : "",
        student?.learning_preferences?.length ? `Likes learning by: ${student.learning_preferences.join(", ")}` : "",
        student?.interests?.length ? `Interests: ${student.interests.join(", ")}` : "",
        weak.length ? `Needs practice in: ${weak.map((w) => `${w.skill} (${w.value}%)`).join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      const result = await chat({ data: { channel: "student", language, learnerContext, messages: history } });
      return result.reply;
    },
    onSuccess: (reply) => {
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (prefs.tts) speak(reply, language);
      if (student?.user_id) {
        void supabase.from("ai_conversations").insert({
          user_id: student.user_id,
          channel: "student",
          role: "assistant",
          content: reply,
        });
      }
    },
    onError: () => toast.error("Nova couldn't answer. Please try again."),
  });

  function submit(text: string) {
    const clean = text.trim();
    if (!clean || send.isPending) return;
    setMessages((m) => [...m, { role: "user", content: clean }]);
    setInput("");
    if (student?.user_id) {
      void supabase
        .from("ai_conversations")
        .insert({ user_id: student.user_id, channel: "student", role: "user", content: clean });
    }
    send.mutate(clean);
  }

  function toggleMic() {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }
    if (!sttSupported()) {
      toast.info("Voice input isn't available in this browser. You can type instead.");
      return;
    }
    setListening(true);
    stopRef.current = listenOnce({
      lang: language,
      onResult: (text) => submit(text),
      onError: (message) => toast.info(message),
      onEnd: () => setListening(false),
    });
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🤖" title="Nova, your AI teacher" subtitle="Talk, type or tap a button — Nova learns with you." />

      <Panel className="flex h-[60vh] flex-col gap-4">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-[1.5rem] px-5 py-3 text-base font-semibold leading-relaxed",
                m.role === "user"
                  ? "ml-auto bg-sky text-primary-foreground"
                  : "bg-card text-foreground shadow-[var(--shadow-soft)]",
              )}
            >
              {m.content}
              {m.role === "assistant" ? (
                <button
                  type="button"
                  onClick={() => speak(m.content, language)}
                  className="mt-2 flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground"
                >
                  <Volume2 className="size-4" aria-hidden="true" /> Listen
                </button>
              ) : null}
            </div>
          ))}
          {send.isPending ? (
            <p className="rounded-[1.5rem] bg-card px-5 py-3 font-bold text-muted-foreground">Nova is thinking… ✨</p>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => submit(q.text)}
              className="min-h-11 rounded-full bg-accent px-4 font-bold text-accent-foreground hover:bg-mint hover:text-mint-foreground"
            >
              {q.label}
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
          <label htmlFor="nova-input" className="sr-only">
            Message Nova
          </label>
          <input
            id="nova-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message…"
            className="min-h-14 flex-1 rounded-full bg-card px-5 text-base font-semibold text-foreground outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
          />
          <PlayButton tone={listening ? "coral" : "grape"} onClick={toggleMic} aria-label="Voice input">
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            {listening ? "Listening…" : "Speak"}
          </PlayButton>
          <PlayButton tone="sky" type="submit" disabled={send.isPending} aria-label="Send message">
            <Send className="size-5" /> Send
          </PlayButton>
        </form>
      </Panel>
    </div>
  );
}