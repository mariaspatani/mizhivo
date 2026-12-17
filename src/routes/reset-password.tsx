import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { supabase } from "@/integrations/supabase/client";
import { mapSupabaseAuthError } from "@/lib/auth";
import { validatePassword } from "@/utils/validators";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Choose a new password — AbleVerse" },
      { name: "description", content: "Set a new password for your AbleVerse account." },
      { property: "og:title", content: "Choose a new password — AbleVerse" },
      { property: "og:description", content: "Set a new AbleVerse password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(mapSupabaseAuthError(updateError));
      return;
    }
    toast.success("Password updated 🎉");
    await navigate({ to: "/login" });
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you'll remember.">
      <form onSubmit={onSubmit} className="grid gap-5">
        <Field label="New password" hint="At least 8 characters">
          <input
            type="password"
            required
            minLength={8}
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
        <PlayButton tone="mint" size="lg" type="submit" disabled={busy} className="w-full">
          {busy ? "Saving…" : "Save new password"}
        </PlayButton>
      </form>
    </AuthShell>
  );
}