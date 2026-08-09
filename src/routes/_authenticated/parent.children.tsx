import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { notify } from "@/lib/data";
import { fetchLinkedChildren } from "@/lib/family";

export const Route = createFileRoute("/_authenticated/parent/children")({
  component: ParentChildren,
});

function ParentChildren() {
  const { user, profile } = useAuth();
  const parentId = user?.id;
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: children = [], refetch } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });

  async function sendRequest() {
    const clean = code.trim().toUpperCase();
    if (clean.length !== 6 || !parentId) {
      toast.error("Please enter the 6-character code.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.rpc("find_student_by_code", { _code: clean });
    const match = (data ?? [])[0] as { student_id: string; full_name: string } | undefined;
    if (error || !match) {
      setBusy(false);
      toast.error("No child found with that code.");
      return;
    }
    const { error: insertError } = await supabase
      .from("family_connections")
      .insert({ parent_id: parentId, student_id: match.student_id });
    if (insertError) {
      setBusy(false);
      toast.error("That request already exists or couldn't be sent.");
      return;
    }
    await notify(
      match.student_id,
      "Connection request 👋",
      `${profile?.full_name ?? "A parent"} would like to connect with you.`,
      "connection",
    );
    setBusy(false);
    setCode("");
    toast.success(`Request sent to ${match.full_name}!`);
    await refetch();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("family_connections").delete().eq("id", id);
    if (error) toast.error("Couldn't remove that connection.");
    else {
      toast.success("Connection removed.");
      await refetch();
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader emoji="🔗" title="My children" subtitle="Connect using your child's Family Connection Code." />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Add a child</h2>
        <form
          className="mt-4 flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void sendRequest();
          }}
        >
          <label htmlFor="child-code" className="sr-only">
            Family Connection Code
          </label>
          <input
            id="child-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="ABC123"
            className="min-h-14 w-48 rounded-full bg-card px-6 font-display text-2xl font-extrabold tracking-[0.25em] text-foreground outline-none focus-visible:outline-3"
          />
          <PlayButton tone="sky" type="submit" disabled={busy}>
            Send request
          </PlayButton>
        </form>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Connections</h2>
        {children.length ? (
          <ul className="mt-4 grid gap-3">
            {children.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-card px-4 py-3">
                <span className="font-bold">{c.full_name}</span>
                <span className="rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-accent-foreground">
                  {c.status === "accepted" ? "Connected ✓" : c.status === "pending" ? "Waiting for approval" : "Declined"}
                </span>
                <PlayButton tone="glass" className="ml-auto" onClick={() => void remove(c.id)}>
                  Remove
                </PlayButton>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">No connections yet.</p>
        )}
      </Panel>
    </div>
  );
}