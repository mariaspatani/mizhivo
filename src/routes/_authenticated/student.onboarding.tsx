import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { inputClass } from "@/components/app/AuthShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { INTERESTS, LEARNING_PREFERENCES } from "@/lib/catalog";
import { usePrefs } from "@/lib/prefs";
import { LANGS } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/onboarding")({
  component: OnboardingPage,
});

const STEPS = ["About you", "Language", "How you learn", "Interests", "Comfort"];

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-13 items-center gap-2 rounded-full border-2 px-5 text-base font-bold transition-colors",
        on ? "border-transparent bg-sky text-primary-foreground" : "border-border bg-card hover:bg-accent",
      )}
    >
      {children}
    </button>
  );
}

function OnboardingPage() {
  const { student, profile, refresh } = useAuth();
  const { prefs, toggle, setPref } = usePrefs();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.full_name ?? "");
  const [age, setAge] = useState(student?.age ? String(student.age) : "");
  const [language, setLanguage] = useState(student?.preferred_language ?? "en");
  const [learning, setLearning] = useState<string[]>(student?.learning_preferences ?? []);
  const [interests, setInterests] = useState<string[]>(student?.interests ?? []);
  const [saving, setSaving] = useState(false);

  function toggleIn(list: string[], set: (v: string[]) => void, id: string) {
    set(list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
  }

  async function finish() {
    if (!student) return;
    setSaving(true);
    const [{ error: profileError }, { error: studentError }] = await Promise.all([
      supabase.from("profiles").update({ full_name: name }).eq("id", student.user_id),
      supabase
        .from("student_profiles")
        .update({
          age: Number(age) || null,
          preferred_language: language,
          learning_preferences: learning,
          interests,
          accessibility: prefs,
          onboarded: true,
        })
        .eq("user_id", student.user_id),
    ]);
    setSaving(false);
    if (profileError || studentError) {
      toast.error("We couldn't save that. Please try again.");
      return;
    }
    await refresh();
    toast.success("All set! Let's learn 🎉");
    await navigate({ to: "/student" });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-3 text-sm font-extrabold text-primary">
        Step {step + 1} of {STEPS.length} — {STEPS[step]}
      </p>
      <div className="mb-6 h-3 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-[image:var(--gradient-cool)]"
          animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <Panel>
        {step === 0 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">Hello! What shall we call you?</h2>
            <label className="block">
              <span className="text-sm font-extrabold">Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={cn(inputClass, "mt-1.5")} />
            </label>
            <label className="block">
              <span className="text-sm font-extrabold">Your age</span>
              <input
                type="number"
                min={3}
                max={19}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={cn(inputClass, "mt-1.5")}
              />
            </label>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">Which language feels best? 🌍</h2>
            <div className="flex flex-wrap gap-3">
              {LANGS.map((l) => (
                <Chip key={l.code} on={language === l.code} onClick={() => setLanguage(l.code)}>
                  <span aria-hidden="true">{l.flag}</span>
                  {l.label}
                </Chip>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">More languages are coming soon.</p>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">How do you like to learn?</h2>
            <div className="flex flex-wrap gap-3">
              {LEARNING_PREFERENCES.map((p) => (
                <Chip
                  key={p.id}
                  on={learning.includes(p.id)}
                  onClick={() => toggleIn(learning, setLearning, p.id)}
                >
                  <span aria-hidden="true">{p.emoji}</span>
                  {p.label}
                </Chip>
              ))}
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">What do you love? 💛</h2>
            <div className="flex flex-wrap gap-3">
              {INTERESTS.map((p) => (
                <Chip
                  key={p.id}
                  on={interests.includes(p.id)}
                  onClick={() => toggleIn(interests, setInterests, p.id)}
                >
                  <span aria-hidden="true">{p.emoji}</span>
                  {p.label}
                </Chip>
              ))}
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">Make it comfy ♿</h2>
            <div className="flex flex-wrap gap-3">
              <Chip on={prefs.contrast} onClick={() => toggle("contrast")}>🎨 High contrast</Chip>
              <Chip on={prefs.reduceMotion} onClick={() => toggle("reduceMotion")}>🔇 Reduce motion</Chip>
              <Chip on={prefs.dyslexia} onClick={() => toggle("dyslexia")}>📖 Dyslexia font</Chip>
              <Chip on={prefs.tts} onClick={() => toggle("tts")}>🔊 Read aloud</Chip>
              <Chip on={prefs.voiceInput} onClick={() => toggle("voiceInput")}>🎤 Voice input</Chip>
              <Chip on={prefs.dark} onClick={() => toggle("dark")}>🌙 Dark mode</Chip>
            </div>
            <label className="block max-w-sm">
              <span className="text-sm font-extrabold">Text size — {prefs.textScale}%</span>
              <input
                type="range"
                min={90}
                max={140}
                step={5}
                value={prefs.textScale}
                onChange={(e) => setPref("textScale", Number(e.target.value))}
                className="mt-2 w-full accent-[var(--sky)]"
              />
            </label>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 ? (
            <PlayButton tone="glass" onClick={() => setStep((s) => s - 1)}>
              Back
            </PlayButton>
          ) : null}
          {step < STEPS.length - 1 ? (
            <PlayButton tone="sky" onClick={() => setStep((s) => s + 1)}>
              Next
            </PlayButton>
          ) : (
            <PlayButton tone="mint" onClick={() => void finish()} disabled={saving}>
              {saving ? "Saving…" : "Start learning 🎉"}
            </PlayButton>
          )}
        </div>
      </Panel>
    </div>
  );
}