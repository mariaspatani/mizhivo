import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { chatWithLumi } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import { computeSkillScores, fetchAssessmentResults, fetchPracticeResults, weakestSkills } from "@/lib/data";
import { usePrefs } from "@/lib/prefs";
import { LANGS, listenOnce, speak, sttSupported, type Lang } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/ai-teacher")({
  component: AiTeacher,
});

type Msg = { role: "user" | "assistant"; content: string };

const QUICK: Record<Lang, { label: string; text: string }[]> = {
  en: [
    { label: "Read a Story 📖", text: "Tell me a very short happy story." },
    { label: "Explain with Pictures 🖼️", text: "Explain something fun to me with a picture idea." },
    { label: "Practice Letters ✏️", text: "Help me practise writing a simple sentence." },
    { label: "Calm Me Down 🌸", text: "I need something calming and gentle right now." },
    { label: "Maths Help 🔢", text: "Help me with a simple maths problem." },
  ],
  ml: [
    { label: "ഒരു കഥ 📖", text: "എനിക്ക് ഒരു ചെറിയ സന്തോഷമുള്ള കഥ പറഞ്ഞുതരൂ." },
    { label: "ചിത്രത്തോടൊപ്പം 🖼️", text: "ഒരു രസകരമായ കാര്യം ചിത്രവ്യാഖ്യാനത്തോടൊപ്പം പറഞ്ഞുതരൂ." },
    { label: "അക്ഷരം പഠിക്കാം ✏️", text: "ഒരു ലളിതമായ വാക്ക് പ്രാക്ടീസ് ചെയ്യാൻ സഹായിക്കൂ." },
    { label: "ശാന്തമാകാം 🌸", text: "എനിക്ക് ഇപ്പോൾ ശാന്തമായ ഒന്ന് വേണം." },
    { label: "ഗണിതം 🔢", text: "ഒരു ലളിതമായ ഗണിത പ്രശ്നം സഹായിക്കൂ." },
  ],
};

const GREETINGS: Record<Lang, (name: string) => string> = {
  en: (name) => `Hi ${name}! I'm Lumi 🌈 Your friendly learning guide. What would you like to learn today? ✨`,
  ml: (name) => `ഹലോ ${name}! ഞാൻ ലൂമി 🌈 നിങ്ങളുടെ സൗഹൃദ പഠന ഗൈഡ്. ഇന്ന് നമ്മൾ എന്ത് പഠിക്കണം? ✨`,
};

function AiTeacher() {
  const { student, profile } = useAuth();
  const { prefs } = usePrefs();
  const chat = useServerFn(chatWithLumi);

  // Language: default from student profile, allow override
  const [language, setLanguage] = useState<Lang>(
    (student?.preferred_language as Lang) ?? "en",
  );

  const greeting =
    (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend");

  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: greeting },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Reset greeting when language changes
  useEffect(() => {
    setMessages([
      {
        role: "assistant",
        content: (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend"),
      },
    ]);
  // Only re-greet when language explicitly changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function persistLanguage(lang: Lang) {
    setLanguage(lang);
    if (student?.user_id) {
      await supabase
        .from("student_profiles")
        .update({ preferred_language: lang })
        .eq("user_id", student.user_id);
    }
  }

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
    onError: () => toast.error("Lumi couldn't answer. Please try again."),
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

  const quickButtons = QUICK[language] ?? QUICK["en"];

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🌈" title="🌈 Lumi" subtitle="Always here to help." />

      {/* Language selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm font-extrabold text-foreground">Language:</span>
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => void persistLanguage(l.code)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold transition",
              language === l.code
                ? "bg-sky text-primary-foreground"
                : "bg-card text-foreground hover:bg-accent",
            )}
          >
            <span aria-hidden="true">{l.flag}</span> {l.label}
          </button>
        ))}
      </div>

      <Panel className="flex h-[60vh] flex-col gap-4">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 1 && messages[0]?.role === "assistant" ? (
            <div className="flex flex-col items-center gap-4 py-6">
              <img
                src="/lumi.png"
                alt="Lumi waving"
                className="size-24 rounded-full object-cover drop-shadow-lg"
              />
              <p className="text-center text-lg font-extrabold text-foreground">
                {language === "ml" ? "ഹലോ! ഞാൻ ലൂമി." : "Hi! I'm Lumi."}
              </p>
              <p className="text-center text-base font-semibold text-muted-foreground">
                {language === "ml" ? "ഇന്ന് നമ്മൾ എന്ത് പഠിക്കണം?" : "What would you like to learn today?"}
              </p>
            </div>
          ) : null}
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
                  <Volume2 className="size-4" aria-hidden="true" /> {language === "ml" ? "കേൾക്കുക" : "Listen"}
                </button>
              ) : null}
            </div>
          ))}
          {send.isPending ? (
            <p className="rounded-[1.5rem] bg-card px-5 py-3 font-bold text-muted-foreground">
              {language === "ml" ? "ലൂമി ചിന്തിക്കുന്നു… ✨" : "Lumi is thinking… ✨"}
            </p>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-2">
          {quickButtons.map((q) => (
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
          <label htmlFor="lumi-input" className="sr-only">
            {language === "ml" ? "ലൂമിക്ക് സന്ദേശം" : "Message Lumi"}
          </label>
          <input
            id="lumi-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === "ml" ? "ടൈപ്പ് ചെയ്യൂ…" : "Type your message…"}
            className="min-h-14 flex-1 rounded-full bg-card px-5 text-base font-semibold text-foreground outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
          />
          <PlayButton tone={listening ? "coral" : "grape"} onClick={toggleMic} aria-label="Voice input">
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            {listening ? (language === "ml" ? "കേൾക്കുന്നു…" : "Listening…") : (language === "ml" ? "🎤 സംസാരിക്കൂ" : "🎤 Talk with Lumi")}
          </PlayButton>
          <PlayButton tone="sky" type="submit" disabled={send.isPending} aria-label="Send message">
            <Send className="size-5" /> {language === "ml" ? "അയക്കുക" : "Send"}
          </PlayButton>
        </form>
      </Panel>
    </div>
  );
}
