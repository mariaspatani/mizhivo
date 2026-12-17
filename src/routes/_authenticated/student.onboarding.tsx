import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { inputClass } from "@/components/app/AuthShell";
import { createAuthedSupabaseClient, supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  INTERESTS,
  LEARNING_PACES,
  LEARNING_PREFERENCES,
  READING_LEVELS,
  SESSION_LENGTHS,
  SUPPORT_NEEDS,
} from "@/lib/catalog";
import { usePrefs, type LearningPace, type ReadingLevel, type SessionLength } from "@/lib/prefs";
import { LANGS } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/student/onboarding")({
  component: OnboardingPage,
});

// Step names as per the task spec
const STEPS = ["Welcome", "Your Avatar", "Your Interests", "Accessibility", "Meet Lumi"];

const AVATARS = [
  { id: "🦁", label: "Lion" },
  { id: "🐼", label: "Panda" },
  { id: "🦊", label: "Fox" },
  { id: "🐸", label: "Frog" },
  { id: "🦋", label: "Butterfly" },
  { id: "🐙", label: "Octopus" },
  { id: "🦄", label: "Unicorn" },
  { id: "🐉", label: "Dragon" },
  { id: "🌟", label: "Star" },
  { id: "🌈", label: "Rainbow" },
  { id: "🍎", label: "Apple" },
  { id: "🎨", label: "Artist" },
];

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

  // Step 0: Welcome — name, age, language
  const [name, setName] = useState(profile?.full_name ?? "");
  const [age, setAge] = useState(student?.age ? String(student.age) : "");
  const [language, setLanguage] = useState(student?.preferred_language ?? "en");

  // Step 1: Avatar — stored in accessibility blob and profiles.avatar
  const [avatar, setAvatar] = useState<string>(
    (student?.accessibility?.["avatar"] as string | undefined) ?? "🌈",
  );

  // Step 2: Interests, Learning style & optional Support needs
  const [interests, setInterests] = useState<string[]>(student?.interests ?? []);
  const [learning, setLearning] = useState<string[]>(student?.learning_preferences ?? []);
  const [supportNeeds, setSupportNeeds] = useState<string[]>(student?.support_needs ?? []);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!student?.user_id || hydratedUserId === student.user_id) return;
    setHydratedUserId(student.user_id);
    if (!name && profile?.full_name) setName(profile.full_name);
    if (!age && student.age) setAge(String(student.age));
    if (student.preferred_language) setLanguage(student.preferred_language);
    const savedAvatar = student.accessibility?.["avatar"] as string | undefined;
    if (savedAvatar) setAvatar(savedAvatar);
    if (student.interests?.length) setInterests(student.interests);
    if (student.learning_preferences?.length) setLearning(student.learning_preferences);
    if (student.support_needs?.length) setSupportNeeds(student.support_needs);
  }, [student, profile, hydratedUserId, name, age]);

  function toggleIn(list: string[], set: (v: string[]) => void, id: string) {
    set(list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
  }

  function toggleSupportNeed(id: string) {
    if (id === "none") {
      setSupportNeeds(supportNeeds.includes("none") ? [] : ["none"]);
      return;
    }
    const withoutNone = supportNeeds.filter((s) => s !== "none");
    setSupportNeeds(
      withoutNone.includes(id)
        ? withoutNone.filter((s) => s !== id)
        : [...withoutNone, id],
    );
  }

  function friendlySaveError(
    operation: string,
    err: {
      code?: string | null | undefined;
      message?: string | null | undefined;
      details?: string | null | undefined;
      hint?: string | null | undefined;
    } | null,
  ): string {
    if (import.meta.env.DEV && err) {
      console.error(`[Onboarding] ${operation} failed:`, {
        code: err.code ?? null,
        message: err.message ?? null,
        details: err.details ?? null,
        hint: err.hint ?? null,
      });
    }
    const msg = (err?.message ?? "").toLowerCase();
    const code = err?.code ?? "";
    if (code === "42501" || msg.includes("row-level security") || msg.includes("permission denied")) {
      return "Your session does not have permission to update this profile. Please log out and sign in again.";
    }
    if (code === "PGRST301" || msg.includes("jwt") || msg.includes("expired") || msg.includes("not authenticated")) {
      return "Your login session has expired. Please sign in again to save your profile.";
    }
    if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("fetch")) {
      return "Network error while saving your profile. Please check your internet connection and try again.";
    }
    if (code === "42703" || code === "PGRST204") {
      return "Your database profile schema needs to be updated. Please contact support or try again shortly.";
    }
    return "We couldn't save your learning profile right now. Your answers are still here — please try again.";
  }

  function makeConnectionCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  async function finish() {
    setSaveError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Please enter your name first 😊");
      setStep(0);
      return;
    }

    const trimmedAge = age.trim();
    let parsedAge: number | null = null;
    if (trimmedAge !== "") {
      const n = Number(trimmedAge);
      if (!Number.isInteger(n) || n < 3 || n > 19) {
        toast.error("Please enter an age between 3 and 19 😊");
        setStep(0);
        return;
      }
      parsedAge = n;
    }

    if (student?.user_id?.startsWith("demo-")) {
      toast.success("Demo profile updated! Enjoy exploring AbleVerse 🎉");
      await navigate({ to: "/guest/dashboard" });
      return;
    }

    setSaving(true);
    try {
      const { data: sessionRes } = await supabase.auth.getSession();
      const { data: userRes, error: userErr } = await supabase.auth.getUser();
      const authUser = userRes?.user ?? sessionRes?.session?.user ?? null;
      if (userErr || !authUser) {
        const friendly = friendlySaveError("auth.getUser", userErr);
        setSaveError(friendly);
        toast.error(friendly);
        return;
      }

      const accessToken = sessionRes?.session?.access_token;
      const db = accessToken ? createAuthedSupabaseClient(accessToken) : supabase;

      const userId = authUser.id;
      const accessibilityPayload = {
        ...prefs,
        avatar,
      };

      // 1. Persist profiles row (update if exists, insert if missing)
      const { data: existingProfile, error: profileLookupError } = await db
        .from("profiles")
        .select("id, family_code")
        .eq("id", userId)
        .maybeSingle();

      if (profileLookupError) {
        const friendly = friendlySaveError("profiles.select", profileLookupError);
        setSaveError(friendly);
        toast.error(friendly);
        return;
      }

      if (existingProfile) {
        const { error: profileUpdateError } = await db
          .from("profiles")
          .update({
            full_name: trimmedName,
            child_name: trimmedName,
            avatar,
            role: "student",
          })
          .eq("id", userId)
          .select("id")
          .single();

        if (profileUpdateError) {
          const friendly = friendlySaveError("profiles.update", profileUpdateError);
          setSaveError(friendly);
          toast.error(friendly);
          return;
        }
      } else {
        const { error: profileInsertError } = await db
          .from("profiles")
          .insert({
            id: userId,
            email: authUser.email ?? "",
            full_name: trimmedName,
            child_name: trimmedName,
            avatar,
            role: "student",
          })
          .select("id")
          .single();

        if (profileInsertError) {
          const friendly = friendlySaveError("profiles.insert", profileInsertError);
          setSaveError(friendly);
          toast.error(friendly);
          return;
        }
      }

      // 2. Persist student_profiles row (update if exists, insert if missing)
      const { data: existingStudent, error: studentLookupError } = await db
        .from("student_profiles")
        .select("user_id, connection_code")
        .eq("user_id", userId)
        .maybeSingle();

      if (studentLookupError) {
        const friendly = friendlySaveError("student_profiles.select", studentLookupError);
        setSaveError(friendly);
        toast.error(friendly);
        return;
      }

      const studentFields = {
        age: parsedAge,
        preferred_language: language,
        support_needs: supportNeeds,
        learning_preferences: learning,
        interests,
        accessibility: accessibilityPayload,
        onboarded: true,
      };

      const { data: savedStudent, error: studentWriteError } = existingStudent
        ? await db
            .from("student_profiles")
            .update(studentFields)
            .eq("user_id", userId)
            .select("*")
            .single()
        : await db
            .from("student_profiles")
            .insert({
              user_id: userId,
              connection_code: student?.connection_code || makeConnectionCode(),
              ...studentFields,
            })
            .select("*")
            .single();

      if (studentWriteError || !savedStudent?.onboarded) {
        const friendly = friendlySaveError(
          existingStudent ? "student_profiles.update" : "student_profiles.insert",
          studentWriteError,
        );
        setSaveError(friendly);
        toast.error(friendly);
        return;
      }

      // 3. Keep auth user_metadata in sync (non-blocking)
      void supabase.auth
        .updateUser({
          data: {
            full_name: trimmedName,
            age: parsedAge,
            language,
          },
        })
        .catch(() => {
          /* ignore metadata sync errors */
        });

      await refresh();
      toast.success("All set! Lumi personalised your learning world 🎉");
      await navigate({ to: "/student/dashboard" });
    } catch (unexpectedErr) {
      const errObj =
        unexpectedErr instanceof Error
          ? { message: unexpectedErr.message }
          : { message: "Unexpected error" };
      const friendly = friendlySaveError("finish", errObj);
      setSaveError(friendly);
      toast.error(friendly);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress bar */}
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

        {/* STEP 0: Welcome — name, age, language */}
        {step === 0 ? (
          <div className="grid gap-5">
            <div className="flex items-center gap-3">
              <img src="/lumi.png" alt="Lumi waving" className="size-14 drop-shadow" />
              <div>
                <h2 className="font-display text-2xl font-extrabold">Hello! Welcome to AbleVerse 🌈</h2>
                <p className="text-sm font-semibold text-muted-foreground">Let's set up your learning space!</p>
              </div>
            </div>
            <label className="block">
              <span className="text-sm font-extrabold">What shall we call you?</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={cn(inputClass, "mt-1.5")}
                placeholder="Your name"
              />
            </label>
            <label className="block">
              <span className="text-sm font-extrabold">How old are you?</span>
              <input
                type="number"
                min={3}
                max={19}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={cn(inputClass, "mt-1.5")}
                placeholder="Your age"
              />
            </label>
            <div>
              <span className="text-sm font-extrabold">Which language feels best? 🌍</span>
              <div className="mt-2 flex flex-wrap gap-3">
                {LANGS.map((l) => (
                  <Chip key={l.code} on={language === l.code} onClick={() => setLanguage(l.code)}>
                    <span aria-hidden="true">{l.flag}</span>
                    {l.label}
                  </Chip>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">More languages coming soon.</p>
            </div>
          </div>
        ) : null}

        {/* STEP 1: Avatar */}
        {step === 1 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">Choose your avatar! 🎭</h2>
            <p className="text-sm font-semibold text-muted-foreground">Pick the one that feels most like you.</p>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={a.label}
                  aria-pressed={avatar === a.id}
                  onClick={() => setAvatar(a.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl p-3 text-4xl transition",
                    avatar === a.id
                      ? "bg-sky ring-4 ring-sky/40 scale-110"
                      : "bg-card hover:bg-accent hover:scale-105",
                  )}
                >
                  {a.id}
                  <span className="text-xs font-bold text-muted-foreground">{a.label}</span>
                </button>
              ))}
            </div>
            {avatar ? (
              <p className="text-center text-lg font-extrabold text-foreground">
                Your avatar: {avatar} — looking great!
              </p>
            ) : null}
          </div>
        ) : null}

        {/* STEP 2: Interests + Learning style */}
        {step === 2 ? (
          <div className="grid gap-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold">What do you love? 💛</h2>
              <div className="mt-3 flex flex-wrap gap-3">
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
            <div>
              <h2 className="font-display text-xl font-extrabold">How do you like to learn?</h2>
              <div className="mt-3 flex flex-wrap gap-3">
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
            <div>
              <h2 className="font-display text-xl font-extrabold">Reading level &amp; learning pace 🌱</h2>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                This helps Lumi pick the right lesson length and difficulty for you.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {READING_LEVELS.map((r) => (
                  <Chip
                    key={r.id}
                    on={prefs.readingLevel === r.id}
                    onClick={() => setPref("readingLevel", r.id as ReadingLevel)}
                  >
                    <span aria-hidden="true">{r.emoji}</span>
                    {r.label}
                  </Chip>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {LEARNING_PACES.map((p) => (
                  <Chip
                    key={p.id}
                    on={prefs.learningPace === p.id}
                    onClick={() => setPref("learningPace", p.id as LearningPace)}
                  >
                    <span aria-hidden="true">{p.emoji}</span>
                    {p.label}
                  </Chip>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {SESSION_LENGTHS.map((s) => (
                  <Chip
                    key={s.id}
                    on={prefs.sessionLength === s.id}
                    onClick={() => setPref("sessionLength", s.id as SessionLength)}
                  >
                    <span aria-hidden="true">{s.emoji}</span>
                    {s.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold">
                How can Lumi support you best?{" "}
                <span className="text-sm font-bold text-muted-foreground">(Select all that apply)</span>
              </h2>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                Every child is unique — you can pick multiple options or &ldquo;No specific support needs&rdquo;.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {SUPPORT_NEEDS.map((s) => (
                  <Chip
                    key={s.id}
                    on={supportNeeds.includes(s.id)}
                    onClick={() => toggleSupportNeed(s.id)}
                  >
                    <span aria-hidden="true">{s.emoji}</span>
                    {s.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 3: Accessibility preferences */}
        {step === 3 ? (
          <div className="grid gap-5">
            <h2 className="font-display text-2xl font-extrabold">Make it comfy for you ♿</h2>
            <p className="text-sm font-semibold text-muted-foreground">
              Turn on anything that helps you learn better. You can change these any time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Chip on={prefs.contrast} onClick={() => toggle("contrast")}>🎨 High contrast</Chip>
              <Chip on={prefs.reduceMotion} onClick={() => toggle("reduceMotion")}>🔇 Reduce motion</Chip>
              <Chip on={prefs.dyslexia} onClick={() => toggle("dyslexia")}>📖 OpenDyslexic font</Chip>
              <Chip on={prefs.largeButtons} onClick={() => toggle("largeButtons")}>🔘 Large buttons</Chip>
              <Chip on={prefs.tts} onClick={() => toggle("tts")}>🔊 Read aloud</Chip>
              <Chip on={prefs.captions} onClick={() => toggle("captions")}>💬 Captions</Chip>
              <Chip on={prefs.visualSupport} onClick={() => toggle("visualSupport")}>🖼️ Visual cues</Chip>
              <Chip on={prefs.voiceInput} onClick={() => toggle("voiceInput")}>🎤 Voice input</Chip>
              <Chip on={prefs.keyboardNav} onClick={() => toggle("keyboardNav")}>⌨️ Keyboard highlights</Chip>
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

        {/* STEP 4: Meet Lumi */}
        {step === 4 ? (
          <div className="grid gap-5 text-center">
            <motion.img
              src="/lumi.png"
              alt="Lumi waving hello"
              className="mx-auto size-36 drop-shadow-2xl"
              animate={{ y: [0, -12, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <div>
              <h2 className="font-display text-3xl font-extrabold text-foreground">
                {name ? `Meet Lumi, ${name}! 🌈` : "Meet Lumi! 🌈"}
              </h2>
              <p className="mt-3 max-w-md mx-auto text-base font-semibold text-muted-foreground leading-relaxed">
                Hi there! I'm Lumi — your friendly learning guide. ✨<br />
                I'll read stories, explain lessons, celebrate your wins, and always cheer you on.<br />
                Ready to start our adventure together?
              </p>
            </div>
            <div className="mx-auto max-w-xs rounded-[1.5rem] bg-sky/15 p-4">
              <p className="font-extrabold text-foreground">Your avatar: {avatar}</p>
              <p className="text-sm font-semibold text-muted-foreground mt-1">
                {interests.length ? `Interests: ${interests.slice(0, 3).join(", ")}` : "Ready to explore!"}
              </p>
            </div>
          </div>
        ) : null}

        {saveError ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border-2 border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive"
          >
            {saveError}
          </div>
        ) : null}

        {/* Navigation buttons */}
        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 ? (
            <PlayButton tone="glass" onClick={() => setStep((s) => s - 1)}>
              ← Back
            </PlayButton>
          ) : null}
          {step < STEPS.length - 1 ? (
            <PlayButton tone="sky" onClick={() => setStep((s) => s + 1)}>
              {step === STEPS.length - 2 ? "Almost there! →" : "Next →"}
            </PlayButton>
          ) : (
            <PlayButton tone="mint" size="lg" onClick={() => void finish()} disabled={saving}>
              {saving ? "Saving…" : "🎉 Start Learning!"}
            </PlayButton>
          )}
        </div>
      </Panel>
    </div>
  );
}
