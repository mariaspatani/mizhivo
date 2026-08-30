import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { DEMO_USERS, dashboardPathForRole, homePathForRole, useAuth, type Role } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  validateEmail,
  validatePassword,
  type ValidationErrors,
} from "@/utils/validators";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — AbleVerse Inclusive Learning" },
      {
        name: "description",
        content:
          "Log in to AbleVerse to continue learning with Nova, your AI teacher, or to open the parent and teacher dashboards.",
      },
      { property: "og:title", content: "Log in — AbleVerse" },
      { property: "og:description", content: "Continue your AbleVerse learning adventure." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const roles: { id: Role; label: string; emoji: string; tone: string }[] = [
  { id: "student", label: "Student", emoji: "🧒", tone: "bg-sky" },
  { id: "parent", label: "Parent", emoji: "👨‍👩‍👧", tone: "bg-mint" },
  { id: "teacher", label: "Teacher", emoji: "👩‍🏫", tone: "bg-grape" },
];

const demoRoles: { id: Role; label: string; emoji: string; tone: "sky" | "mint" | "grape" }[] = [
  { id: "student", label: "Student Demo", emoji: "🧒", tone: "sky" },
  { id: "parent", label: "Parent Demo", emoji: "👨‍👩‍👧", tone: "mint" },
  { id: "teacher", label: "Teacher Demo", emoji: "👩‍🏫", tone: "grape" },
];

function LoginPage() {
  const navigate = useNavigate();
  const { isLoggedIn, role: authRole, loading, signIn, demoLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!loading && isLoggedIn && authRole) {
      void navigate({ to: homePathForRole(authRole), replace: true });
    }
  }, [loading, isLoggedIn, authRole, navigate]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const emailParam = params.get("email");
      const fromParam = params.get("from");
      if (emailParam && !email) {
        setEmail(emailParam);
      }
      if (fromParam === "signup") {
        toast.message("Welcome! Please log in with your new account. ✨", { duration: 4000 });
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function runValidation(): ValidationErrors {
    const next: ValidationErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) next["email"] = emailErr;
    const passErr = validatePassword(password);
    if (passErr) next["password"] = passErr;
    return next;
  }

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      setErrors(runValidation());
    }
  }, [email, password, touched]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validationErrors = runValidation();
    setErrors(validationErrors);
    setTouched({ ["email"]: true, ["password"]: true });
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Let's fix those fields first 🌈");
      return;
    }
    setBusy(true);
    try {
      const resolvedRole = await signIn({ email, password });
      toast.success("Login successful! Welcome back! 🌈");
      void navigate({ to: dashboardPathForRole(resolvedRole), replace: true });
    } catch (err) {
      const friendly = err instanceof Error ? err.message : "Something went wrong. Try again! 🤗";
      toast.error(friendly);
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin(demoRole: Role) {
    setBusy(true);
    try {
      await demoLogin(DEMO_USERS[demoRole]);
      toast.success(`Welcome, ${DEMO_USERS[demoRole].name}! 🎉`);
      void navigate({ to: dashboardPathForRole(demoRole), replace: true });
    } catch {
      toast.error("Something went wrong. Try again! 🤗");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back 👋"
      subtitle="Log in to continue your AbleVerse adventure."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-extrabold text-primary underline">
            Create Account
          </Link>
        </>
      }
    >
      <div role="tablist" aria-label="Who are you?" className="mb-6 flex flex-wrap gap-2">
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
                ? `border-transparent ${r.tone} text-primary-foreground`
                : "border-border bg-card text-foreground hover:bg-accent",
            )}
          >
            <span aria-hidden="true">{r.emoji}</span>
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="grid gap-5">
        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, ["email"]: true }))}
            className={cn(
              inputClass,
              touched["email"] && errors["email"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["email"] && errors["email"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold text-foreground">
              {errors["email"]}
            </p>
          ) : null}
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, ["password"]: true }))}
            className={cn(
              inputClass,
              touched["password"] && errors["password"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["password"] && errors["password"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold text-foreground">
              {errors["password"]}
            </p>
          ) : null}
        </Field>

        <PlayButton tone="sky" size="lg" type="submit" disabled={busy} className="w-full">
          {busy ? "Logging in…" : "Log in"}
        </PlayButton>

        <Link
          to="/forgot-password"
          className="text-center text-sm font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Forgot Password?
        </Link>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" aria-hidden="true" />
        <span className="text-xs font-bold text-muted-foreground">or try a demo</span>
        <div className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {demoRoles.map((d) => (
          <PlayButton
            key={d.id}
            tone={d.tone}
            disabled={busy}
            onClick={() => void handleDemoLogin(d.id)}
            className="w-full"
          >
            <span aria-hidden="true">{d.emoji}</span>
            {d.label}
          </PlayButton>
        ))}
      </div>
    </AuthShell>
  );
}
