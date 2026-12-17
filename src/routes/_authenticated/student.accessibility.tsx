import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { usePrefs, type Prefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/accessibility")({
  component: AccessibilityCenter,
});

const TOGGLES: { key: keyof Prefs; label: string; hint: string; emoji: string }[] = [
  { key: "dark", label: "Dark mode", hint: "Softer, darker colours", emoji: "🌙" },
  { key: "contrast", label: "High contrast", hint: "Stronger outlines and text", emoji: "🔲" },
  { key: "dyslexia", label: "OpenDyslexic font", hint: "Weighted letters and wider spacing", emoji: "📖" },
  { key: "largeButtons", label: "Large buttons", hint: "Bigger, easier-to-tap buttons", emoji: "🔘" },
  { key: "reduceMotion", label: "Reduce motion", hint: "Calmer screen, less movement", emoji: "🧘" },
  { key: "colorblind", label: "Colour-blind friendly", hint: "Adjusted colour palette", emoji: "🎨" },
  { key: "keyboardNav", label: "Keyboard highlights", hint: "Big focus rings when tabbing", emoji: "⌨️" },
  { key: "tts", label: "Read aloud", hint: "Lumi speaks replies automatically", emoji: "🔊" },
  { key: "voiceInput", label: "Voice input", hint: "Show microphone buttons", emoji: "🎤" },
];

function AccessibilityCenter() {
  const { prefs, toggle, setPref } = usePrefs();
  const { student, refresh } = useAuth();

  async function save() {
    if (!student?.user_id) return;
    const rawAvatar = student.accessibility?.["avatar"];
    const payload = typeof rawAvatar === "string" ? { ...prefs, avatar: rawAvatar } : { ...prefs };
    const { error } = await supabase
      .from("student_profiles")
      .update({ accessibility: payload })
      .eq("user_id", student.user_id);
    if (error) {
      toast.error("Couldn't save your comfort settings.");
    } else {
      await refresh();
      toast.success("Saved! These settings follow you everywhere. 🌈");
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="♿" title="Comfort & accessibility" subtitle="Make AbleVerse feel just right for you." />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Text size</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label htmlFor="text-scale" className="font-bold">
            {prefs.textScale}%
          </label>
          <input
            id="text-scale"
            type="range"
            min={90}
            max={150}
            step={5}
            value={prefs.textScale}
            onChange={(e) => setPref("textScale", Number(e.target.value))}
            className="h-3 w-full max-w-md rounded-full accent-[var(--sky)]"
          />
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        {TOGGLES.map((t) => {
          const on = Boolean(prefs[t.key]);
          return (
            <button
              key={t.key}
              type="button"
              role="switch"
              aria-checked={on}
              onClick={() => toggle(t.key)}
              className={cn(
                "glass flex min-h-20 items-center gap-4 rounded-[1.5rem] p-5 text-left",
                on && "ring-4 ring-[var(--sky)]",
              )}
            >
              <span className="text-3xl" aria-hidden="true">
                {t.emoji}
              </span>
              <span className="flex-1">
                <span className="block font-display text-lg font-extrabold">{t.label}</span>
                <span className="block text-sm font-semibold text-muted-foreground">{t.hint}</span>
              </span>
              <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold", on ? "bg-mint text-mint-foreground" : "bg-accent text-accent-foreground")}>
                {on ? "On" : "Off"}
              </span>
            </button>
          );
        })}
      </div>

      <PlayButton tone="sky" className="justify-self-start" onClick={() => void save()}>
        Save my settings 💾
      </PlayButton>
    </div>
  );
}