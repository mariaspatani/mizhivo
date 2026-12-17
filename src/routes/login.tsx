import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { PlayButton } from "@/components/ableverse/PlayButton";
import {
  AuthFlowError,
  dashboardPathForRole,
  homePathForRole,
  useAuth,
  type AuthErrorCode,
  type Role,
} from "@/lib/auth";
import { isValidRole } from "@/utils/auth";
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
          "Log in to AbleVerse to continue learning with Lumi, your caring learning guide, or to open the parent and teacher dashboards.",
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
  { id: "student", label: "Student", emoji: "👧", tone: "bg-sky" },
  { id: "parent", label: "Parent", emoji: "👨‍👩‍👧", tone: "bg-mint" },
  { id: "teacher", label: "General Teacher", emoji: "👩‍🏫", tone: "bg-grape" },
  { id: "special_educator", label: "Special Educator", emoji: "🧩", tone: "bg-grape" },
  { id: "speech_specialist", label: "Speech Specialist", emoji: "🗣️", tone: "bg-grape" },
  { id: "sign_instructor", label: "Sign Instructor", emoji: "🤟", tone: "bg-grape" },
  { id: "occupational_therapist", label: "Occupational Therapist", emoji: "🖐️", tone: "bg-grape" },
];

function LoginPage() {
  const navigate = useNavigate();
  const { isLoggedIn, role: authRole, loading, signIn, resendVerificationEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [authBanner, setAuthBanner] = useState<{
    kind: "error" | "info";
    code?: AuthErrorCode;
    message: string;
  } | null>(null);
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
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const emailParam = params.get("email");
      const fromParam = params.get("from");
      const verifyParam = params.get("verify");
      const roleParam = params.get("role");
      const urlError = params.get("error_description") ?? hashParams.get("error_description");

      if (emailParam && !email) {
        setEmail(emailParam);
      }
      if (isValidRole(roleParam)) {
        setRole(roleParam);
      }
      if (urlError) {
        setAuthBanner({
          kind: "error",
          code: "email_not_confirmed",
          message: urlError,
        });
      } else if (verifyParam === "1") {
        setAuthBanner({
          kind: "info",
          code: "email_not_confirmed",
          message:
            "Account created! Please click the verification link in your email inbox (or spam folder) before logging in.",
        });
      } else if (fromParam === "signup") {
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
    setAuthBanner(null);
    const validationErrors = runValidation();
    setErrors(validationErrors);
    setTouched({ ["email"]: true, ["password"]: true });
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Let's fix those fields first 🌈");
      return;
    }
    setBusy(true);
    try {
      const resolvedRole = await signIn({
        email: email.trim(),
        password,
        role,
      });
      toast.success("Login successful! Welcome back! 🌈");
      void navigate({ to: dashboardPathForRole(resolvedRole), replace: true });
    } catch (err) {
      const code = err instanceof AuthFlowError ? err.code : "unknown";
      const friendly = err instanceof Error ? err.message : "Something went wrong. Try again! 🤗";
      setAuthBanner({ kind: "error", code, message: friendly });
      toast.error(friendly);
    } finally {
      setBusy(false);
    }
  }

  async function onResendVerification() {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter your email address first.");
      return;
    }
    setResending(true);
    try {
      await resendVerificationEmail(cleanEmail);
      toast.success("Verification email sent! Please check your inbox and spam folder. 📧");
      setAuthBanner({
        kind: "info",
        code: "email_not_confirmed",
        message: `We sent a new verification link to ${cleanEmail}. Please verify your email and then log in.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not resend verification email.";
      toast.error(msg);
    } finally {
      setResending(false);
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

      {authBanner ? (
        <div
          role={authBanner.kind === "error" ? "alert" : "status"}
          className={cn(
            "mb-5 rounded-2xl px-4 py-3 text-sm font-bold text-foreground",
            authBanner.kind === "error" ? "bg-coral/20" : "bg-sky/15",
          )}
        >
          <p>{authBanner.message}</p>
          {authBanner.code === "email_not_confirmed" ? (
            <button
              type="button"
              onClick={() => void onResendVerification()}
              disabled={resending}
              className="mt-2 inline-flex items-center font-extrabold text-primary underline underline-offset-4 hover:opacity-80 disabled:opacity-50"
            >
              {resending ? "Sending verification email…" : "Resend verification email"}
            </button>
          ) : null}
        </div>
      ) : null}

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
          {busy ? "Logging in…" : "Login"}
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
        <span className="text-xs font-bold text-muted-foreground">or explore first</span>
        <div className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <PlayButton
        tone="sun"
        size="lg"
        className="w-full"
        onClick={() => void navigate({ to: "/guest/dashboard" })}
      >
        🌈 Explore AbleVerse as Guest
      </PlayButton>

      <p className="mt-4 rounded-2xl bg-sun/15 px-4 py-3 text-center text-sm font-bold text-foreground">
        You&apos;re exploring AbleVerse as a Guest. Create an account anytime to save your learning journey.
      </p>
    </AuthShell>
  );
}
