import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — AbleVerse" },
      {
        name: "description",
        content: "Send yourself a reset link and get back into your AbleVerse account.",
      },
      { property: "og:title", content: "Reset your password — AbleVerse" },
      { property: "og:description", content: "Send yourself an AbleVerse password reset link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setState("busy");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (resetError) {
      setError(resetError.message);
      setState("idle");
      return;
    }
    setState("sent");
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="We'll email you a link to make a new one."
      footer={
        <Link to="/login" className="font-extrabold text-primary underline">
          Back to log in
        </Link>
      }
    >
      {state === "sent" ? (
        <p className="rounded-2xl bg-mint/30 px-5 py-4 font-bold text-foreground">
          📬 Check your inbox — we sent a reset link to {email}.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-5">
          <Field label="Email">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
          {error ? (
            <p role="alert" className="rounded-2xl bg-coral/20 px-4 py-3 text-sm font-bold">
              {error}
            </p>
          ) : null}
          <PlayButton tone="grape" size="lg" type="submit" disabled={state === "busy"} className="w-full">
            {state === "busy" ? "Sending…" : "Send reset link"}
          </PlayButton>
        </form>
      )}
    </AuthShell>
  );
}