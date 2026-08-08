import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { supabase } from "@/integrations/supabase/client";
import { homePathForRole, useAuth, type Role } from "@/lib/auth";
import { SUPPORT_NEEDS } from "@/lib/catalog";
import { LANGS } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your AbleVerse account — Student, Parent or Teacher" },
      {
        name: "description",
        content:
          "Join AbleVerse as a student, parent or teacher and start inclusive AI-powered learning in Malayalam or English.",
      },
      { property: "og:title", content: "Create your AbleVerse account" },
      {
        property: "og:description",
        content: "Sign up as a student, parent or teacher on AbleVerse.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignupPage,
});

const roles: { id: Role; label: string; emoji: string }[] = [
  { id: "student", label: "Student", emoji: "🧒" },
  { id: "parent", label: "Parent", emoji: "👨‍👩‍👧" },
  { id: "teacher", label: "Teacher", emoji: "👩‍🏫" },
];

function SignupPage() {
  const navigate = useNavigate();
  const { session, role: sessionRole, loading } = useAuth();
  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [language, setLanguage] = useState("en");
  const [institution, setInstitution] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session && sessionRole) {
      void navigate({ to: homePathForRole(sessionRole), replace: true });
    }
  }, [loading, session, sessionRole, navigate]);

  function toggleNeed(id: string) {
    setNeeds((prev) => (prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          role,
          full_name: fullName,
          age: role === "student" ? Number(age) || null : null,
          preferred_language: role === "student" ? language : "en",
          support_needs: role === "student" ? needs : [],
          institution: role === "teacher" ? institution : "",
        },
      },
    });
    setBusy(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    toast.success("Account created! 🎉");
  }

  return (
    <AuthShell
      title="Join AbleVerse ✨"
      subtitle="Choose who you are and we'll set everything up."
      footer={
        <>
          Already with us?{" "}
          <Link to="/login" className="font-extrabold text-primary underline">
            Log in
          </Link>
        </>
      }
    >
      <div role="tablist" aria-label="Account type" className="mb-6 flex flex-wrap gap-2">
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={role === r.id}
            onClick={() => setRole(r.id)}
            className={cn(
              "inline-flex min-h-13 items-center gap-2 rounded-full border-2 px-5 font-extrabold transition-colors",
              role === r.id
                ? "border-transparent bg-sky text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-accent",
            )}
          >
            <span aria-hidden="true">{r.emoji}</span>
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="grid gap-5">
        <Field label="Name">
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </Field>

        {role === "student" ? (
          <>
            <Field label="Age">
              <input
                type="number"
                min={3}
                max={19}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Preferred language">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={inputClass}
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
            </Field>
            <fieldset>
              <legend className="text-sm font-extrabold text-foreground">
                Learning / support needs
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUPPORT_NEEDS.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={needs.includes(n.id)}
                    onClick={() => toggleNeed(n.id)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition-colors",
                      needs.includes(n.id)
                        ? "border-transparent bg-mint text-mint-foreground"
                        : "border-border bg-card hover:bg-accent",
                    )}
                  >
                    <span aria-hidden="true">{n.emoji}</span>
                    {n.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        ) : null}

        {role === "teacher" ? (
          <Field label="Institution">
            <input
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className={inputClass}
            />
          </Field>
        ) : null}

        <Field label="Email">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Password" hint="At least 6 characters">
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </Field>

        {error ? (
          <p role="alert" className="rounded-2xl bg-coral/20 px-4 py-3 text-sm font-bold">
            {error}
          </p>
        ) : null}
        <PlayButton tone="sun" size="lg" type="submit" disabled={busy} className="w-full">
          {busy ? "Creating account…" : "Create my account"}
        </PlayButton>
      </form>
    </AuthShell>
  );
}