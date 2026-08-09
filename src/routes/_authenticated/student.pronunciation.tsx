import { createFileRoute } from "@tanstack/react-router";
import { Mic, Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { Confetti } from "@/components/app/Confetti";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { PRONUNCIATION_WORDS } from "@/lib/catalog";
import { rewardStudent, unlockAchievement } from "@/lib/data";
import { listenOnce, pronunciationMatch, speak, sttSupported } from "@/lib/speech";

export const Route = createFileRoute("/_authenticated/student/pronunciation")({
  component: Pronunciation,
});

function Pronunciation() {
  const { student, refresh } = useAuth();
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const target = PRONUNCIATION_WORDS[index]!;

  async function record(said: string) {
    const match = pronunciationMatch(target.word, said);
    setHeard(said);
    setScore(match);
    if (!student?.user_id) return;
    await supabase.from("pronunciation_attempts").insert({
      student_id: student.user_id,
      target_word: target.word,
      heard_text: said,
      match_percent: match,
    });
    if (match >= 70) {
      await rewardStudent(student.user_id, 2, 10);
      await unlockAchievement(student.user_id, "pronunciation-pro");
      await refresh();
    }
  }

  function start() {
    if (!sttSupported()) {
      toast.info("Voice input isn't available in this browser. Try Chrome on a computer or phone.");
      return;
    }
    setHeard("");
    setScore(null);
    setListening(true);
    listenOnce({
      lang: "en",
      onResult: (said) => void record(said),
      onError: (message) => toast.info(message),
      onEnd: () => setListening(false),
    });
  }

  return (
    <div className="grid gap-6">
      <Confetti show={(score ?? 0) >= 85} />
      <PageHeader emoji="🎤" title="Pronunciation practice" subtitle="Listen, then say the word out loud. Nova always cheers for you!" />

      <Panel className="text-center">
        <p className="font-bold text-muted-foreground">
          Word {index + 1} of {PRONUNCIATION_WORDS.length}
        </p>
        <p className="mt-6 text-7xl" aria-hidden="true">
          {target.emoji}
        </p>
        <h2 className="mt-3 font-display text-5xl font-extrabold text-foreground">{target.word}</h2>
        <p className="mt-2 text-2xl font-bold text-grape">{target.ml}</p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PlayButton tone="mint" onClick={() => speak(target.word, "en")}>
            <Volume2 className="size-5" aria-hidden="true" /> Play word
          </PlayButton>
          <PlayButton tone={listening ? "coral" : "sky"} onClick={start}>
            <Mic className="size-5" aria-hidden="true" /> {listening ? "Listening…" : "My turn"}
          </PlayButton>
          <PlayButton
            tone="glass"
            onClick={() => {
              setIndex((i) => (i + 1) % PRONUNCIATION_WORDS.length);
              setHeard("");
              setScore(null);
            }}
          >
            Next word →
          </PlayButton>
        </div>

        {score !== null ? (
          <div className="mt-8 rounded-[1.5rem] bg-card p-6">
            <p className="font-display text-3xl font-extrabold text-foreground">{score}% match</p>
            <p className="mt-2 font-bold text-muted-foreground">We heard: “{heard}”</p>
            <p className="mt-3 text-lg font-bold">
              {score >= 85
                ? "Wonderful! That was clear and lovely 🌟"
                : score >= 60
                  ? "Great try! Let's say it once more, slowly 🌈"
                  : "That's okay! Listen again and try together with me 💛"}
            </p>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}