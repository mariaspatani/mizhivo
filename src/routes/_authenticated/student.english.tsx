import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Confetti } from "@/components/app/Confetti";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { ENGLISH_LEVELS } from "@/lib/catalog";
import { rewardStudent, unlockAchievement } from "@/lib/data";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/english")({
  component: EnglishMode,
});

function EnglishMode() {
  const { student, refresh } = useAuth();
  const [level, setLevel] = useState(1);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const active = ENGLISH_LEVELS.find((l) => l.level === level)!;
  const item = active.items[index]!;

  async function next() {
    if (index + 1 < active.items.length) {
      setIndex(index + 1);
      return;
    }
    setDone(true);
    if (student?.user_id) {
      await rewardStudent(student.user_id, 3, 15);
      await unlockAchievement(student.user_id, "reading-champion");
      await refresh();
    }
    toast.success("Level complete! ⭐ You earned 3 stars");
    window.setTimeout(() => setDone(false), 2600);
  }

  return (
    <div className="grid gap-6">
      <Confetti show={done} />
      <PageHeader emoji="🔤" title="English learning" subtitle="Words → sentences → conversation, with Malayalam help." />

      <div className="flex flex-wrap gap-3">
        {ENGLISH_LEVELS.map((l) => (
          <button
            key={l.level}
            type="button"
            onClick={() => {
              setLevel(l.level);
              setIndex(0);
            }}
            className={cn(
              "min-h-14 rounded-full px-6 font-extrabold",
              l.level === level ? "bg-sky text-primary-foreground" : "glass text-foreground",
            )}
          >
            Level {l.level} · {l.title}
          </button>
        ))}
      </div>

      <Panel className="text-center">
        <p className="font-bold text-muted-foreground">
          {active.titleMl} · {index + 1} / {active.items.length}
        </p>
        <p className="mt-6 text-7xl" aria-hidden="true">
          {item.emoji}
        </p>
        <h2 className="mt-4 font-display text-4xl font-extrabold text-foreground">{item.en}</h2>
        <p className="mt-2 text-2xl font-bold text-grape">{item.ml}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PlayButton tone="mint" onClick={() => speak(item.en, "en")}>
            <Volume2 className="size-5" aria-hidden="true" /> Hear English
          </PlayButton>
          <PlayButton tone="grape" onClick={() => speak(item.ml, "ml")}>
            <Volume2 className="size-5" aria-hidden="true" /> മലയാളം
          </PlayButton>
          <PlayButton tone="sky" onClick={() => void next()}>
            {index + 1 === active.items.length ? "Finish 🎉" : "Next →"}
          </PlayButton>
        </div>
      </Panel>
    </div>
  );
}