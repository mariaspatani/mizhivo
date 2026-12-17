import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Pause, Play, Send, Square, Trash2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { chatWithLumi } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import { computeSkillScores, fetchAssessmentResults, fetchPracticeResults, weakestSkills } from "@/lib/data";
import { usePrefs } from "@/lib/prefs";
import {
  LANGS,
  listenOnce,
  pauseSpeaking,
  resumeSpeaking,
  speak,
  stopSpeaking,
  sttSupported,
  useSpeechStatus,
  type Lang,
} from "@/lib/speech";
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

function parseMessageVisuals(content: string): {
  text: string;
  pictures: { emoji: string; label: string }[];
} {
  const pictures: { emoji: string; label: string }[] = [];
  const text = content
    .replace(/\[PICTURE:\s*([^|\]]+)\|([^\]]+)\]/gi, (_full, emoji: string, label: string) => {
      pictures.push({ emoji: emoji.trim(), label: label.trim() });
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text, pictures };
}

function AiTeacher() {
  const { student, profile, user } = useAuth();
  const { prefs, toggle } = usePrefs();
  const speechStatus = useSpeechStatus();
  const chat = useServerFn(chatWithLumi);
  const userId = user?.id;

  const [language, setLanguage] = useState<Lang>(
    (student?.preferred_language as Lang) ?? "en",
  );
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend") },
  ]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [heardReview, setHeardReview] = useState(false);
  const [listening, setListening] = useState(false);
  const [mlVoiceMissing, setMlVoiceMissing] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastSpokenReplyRef = useRef<string | null>(null);
  const [voiceUnavailableMsg, setVoiceUnavailableMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || historyLoaded) return;
    let active = true;
    void supabase
      .from("ai_conversations")
      .select("role, content")
      .eq("user_id", userId)
      .eq("channel", "student")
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
    };
  }, [userId, historyLoaded]);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function speakMessage(text: string, lang: Lang) {
    setVoiceUnavailableMsg(null);
    speak(text, {
      lang,
      onUnavailableVoice: (unavailableLang, reason) => {
        const msg =
          unavailableLang === "ml"
            ? reason === "male-only"
              ? "No female Malayalam voice is installed in this browser yet — showing text clearly."
              : "Malayalam voice isn't installed in this browser yet — showing text clearly."
            : reason === "male-only"
              ? "No female English voice is available in this browser — showing text clearly."
              : "Read-aloud isn't supported in this browser.";
        setMlVoiceMissing(unavailableLang === "ml");
        setVoiceUnavailableMsg(msg);
        toast.info(msg);
      },
    });
  }

  async function persistLanguage(lang: Lang) {
    setLanguage(lang);
    setMlVoiceMissing(false);
    setVoiceUnavailableMsg(null);
    stopSpeaking();
    if (student?.user_id) {
      await supabase
        .from("student_profiles")
        .update({ preferred_language: lang })
        .eq("user_id", student.user_id);
    }
  }

  async function clearHistory() {
    stopSpeaking();
    const greeting = (GREETINGS[language] ?? GREETINGS["en"])(profile?.full_name ?? "friend");
    setMessages([{ role: "assistant", content: greeting }]);
    if (userId) {
      await supabase
        .from("ai_conversations")
        .delete()
        .eq("user_id", userId)
        .eq("channel", "student");
    }
    toast.success("Started a fresh chat with Lumi ✨");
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
        `Reading level: ${prefs.readingLevel}, Learning pace: ${prefs.learningPace}`,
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
      if (!reply || !reply.trim()) {
        toast.info("Lumi couldn't think of a reply just now. Please try again! 💛");
        return;
      }
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      if (prefs.tts && lastSpokenReplyRef.current !== reply) {
        lastSpokenReplyRef.current = reply;
        speakMessage(reply, language);
      }
      if (userId) {
        void supabase.from("ai_conversations").insert({
          user_id: userId,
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
    setHeardReview(false);
    if (userId) {
      void supabase
        .from("ai_conversations")
        .insert({ user_id: userId, channel: "student", role: "user", content: clean });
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
      onResult: (text) => {
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
        setHeardReview(true);
        inputRef.current?.focus();
      },
      onError: (message) => toast.info(message),
      onEnd: () => setListening(false),
    });
  }

  const quickButtons = QUICK[language] ?? QUICK["en"];
  const voiceAllowed = prefs.voiceInput && sttSupported();

  return (
    <div className="grid gap-6">
      <PageHeader
        emoji="🌈"
        title="🌈 Lumi"
        subtitle="Your friendly learning guide — always patient, always cheering for you."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (prefs.tts) stopSpeaking();
                toggle("tts");
              }}
              aria-pressed={prefs.tts}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-extrabold transition",
                prefs.tts ? "bg-mint text-mint-foreground" : "bg-card text-muted-foreground hover:bg-accent",
              )}
            >
              {prefs.tts ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
              {prefs.tts ? "Auto-read: On" : "Auto-read: Muted"}
            </button>
            {speechStatus !== "idle" ? (
              <div className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => (speechStatus === "paused" ? resumeSpeaking() : pauseSpeaking())}
                  aria-label={speechStatus === "paused" ? "Resume speech" : "Pause speech"}
                  className="inline-flex items-center gap-1 rounded-full bg-sky/15 px-3 py-1 text-xs font-extrabold text-primary"
                >
                  {speechStatus === "paused" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                  {speechStatus === "paused" ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  aria-label="Stop speech"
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

      {/* Language selector */}
      <div className="flex flex-wrap items-center gap-3">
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
        {(voiceUnavailableMsg || (mlVoiceMissing && language === "ml")) ? (
          <span className="rounded-full bg-sun/25 px-3 py-1 text-xs font-bold text-foreground">
            {voiceUnavailableMsg ?? "Malayalam browser voice unavailable — reading text on screen"}
          </span>
        ) : null}
      </div>

      <Panel className="flex h-[62vh] flex-col gap-4">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 1 && messages[0]?.role === "assistant" ? (
            <div className="flex flex-col items-center gap-4 py-4">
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

          {messages.map((m, i) => {
            const parsed = m.role === "assistant" ? parseMessageVisuals(m.content) : { text: m.content, pictures: [] };
            return (
              <div
                key={i}
                className={cn(
                  "max-w-[88%] rounded-[1.5rem] px-5 py-3 text-base font-semibold leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-sky text-primary-foreground"
                    : "bg-card text-foreground shadow-[var(--shadow-soft)]",
                )}
              >
                <p className="whitespace-pre-wrap">{parsed.text}</p>
                {parsed.pictures.length > 0 ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {parsed.pictures.map((pic, pi) => (
                      <div
                        key={pi}
                        className="flex items-center gap-2 rounded-2xl bg-sky/10 px-3 py-2 text-sm font-extrabold"
                      >
                        <span className="text-2xl" aria-hidden="true">
                          {pic.emoji}
                        </span>
                        <span>{pic.label}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                {m.role === "assistant" ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakMessage(m.content, language)}
                      className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground hover:bg-sky hover:text-primary-foreground"
                    >
                      <Volume2 className="size-4" aria-hidden="true" />
                      {language === "ml" ? "കേൾക്കുക" : "Read again"}
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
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

        {heardReview ? (
          <p className="rounded-2xl bg-sun/20 px-4 py-2 text-xs font-extrabold text-foreground">
            🎤 Review or edit what we heard below, then tap Send ✨
          </p>
        ) : null}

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
            ref={inputRef}
            id="lumi-input"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (heardReview && !e.target.value) setHeardReview(false);
            }}
            placeholder={
              language === "ml"
                ? "ടൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ മൈക്ക് അമർത്തൂ…"
                : "Type your message or tap the mic…"
            }
            className="min-h-14 flex-1 rounded-full bg-card px-5 text-base font-semibold text-foreground outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
          />
          {voiceAllowed ? (
            <PlayButton tone={listening ? "coral" : "grape"} onClick={toggleMic} aria-label="Voice input">
              {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
              {listening
                ? language === "ml"
                  ? "കേൾക്കുന്നു…"
                  : "Listening…"
                : language === "ml"
                  ? "🎤 സംസാരിക്കൂ"
                  : "🎤 Speak"}
            </PlayButton>
          ) : null}
          <PlayButton tone="sky" type="submit" disabled={send.isPending} aria-label="Send message">
            <Send className="size-5" /> {language === "ml" ? "അയക്കുക" : "Send"}
          </PlayButton>
        </form>
      </Panel>
    </div>
  );
}
