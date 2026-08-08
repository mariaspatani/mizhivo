import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { supabase } from "@/integrations/supabase/client";
import { homePathForRole, useAuth } from "@/lib/auth";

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

function LoginPage() {
  const navigate = useNavigate();
  const { session, role, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session && role) void navigate({ to: homePathForRole(role), replace: true });
  }, [loading, session, role, navigate]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    toast.success("Welcome back! 🌈");
  }

  return (
    <AuthShell
      title="Welcome back 👋"
      subtitle="Log in to continue your AbleVerse adventure."
      footer={
        <>
          New here?{" "}
          <Link to="/signup" className="font-extrabold text-primary underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid gap-5">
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
        <Field label="Password">
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-2xl bg-coral/20 px-4 py-3 text-sm font-bold text-foreground">
            {error}
          </p>
        ) : null}
        <PlayButton tone="sky" size="lg" type="submit" disabled={busy} className="w-full">
          {busy ? "Logging in…" : "Log in"}
        </PlayButton>
        <Link to="/forgot-password" className="text-center text-sm font-bold text-muted-foreground underline">
          Forgot your password?
        </Link>
      </form>
    </AuthShell>
  );
}