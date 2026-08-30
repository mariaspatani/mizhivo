import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { PageHeader, Panel } from "@/components/app/AppShell";
import { QRCodeScanner } from "@/components/app/QRCodeScanner";
import { Confetti } from "@/components/app/Confetti";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { notify } from "@/lib/data";
import {
  fetchLinkedChildren,
  findFamilyByCode,
  connectParentToFamily,
  disconnectConnection,
  type LinkedChild,
} from "@/lib/family";
import { cn } from "@/lib/utils";
import { Unlink, QrCode, Keyboard } from "lucide-react";

export const Route = createFileRoute("/_authenticated/parent/children")({
  component: ParentChildren,
});

type Tab = "scan" | "code";

function ParentChildren() {
  const { user, profile } = useAuth();
  const parentId = user?.id;
  const [tab, setTab] = useState<Tab>("code");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const { data: children = [], refetch } = useQuery({
    queryKey: ["linked-children", parentId],
    enabled: Boolean(parentId),
    queryFn: () => fetchLinkedChildren(parentId!),
  });

  async function tryConnect(familyCode: string) {
    if (!parentId) {
      toast.error("Please sign in to connect.");
      return;
    }
    const clean = familyCode.trim().toUpperCase();
    if (!/^ABL-?[A-Z2-9]{6}$/.test(clean)) {
      toast.error("Family Code should look like ABL-8X4K92.");
      return;
    }
    setBusy(true);
    try {
      const match = await findFamilyByCode(clean);
      if (!match) {
        toast.error(
          `Hmm, we couldn't find a child with code ${clean}. Double-check and try again! 🌈`,
        );
        return;
      }
      const result = await connectParentToFamily(parentId, match.family_id, match.student_id);
      if (result.alreadyConnected) {
        toast.info(`You're already connected with ${match.full_name}! 💛`);
      } else {
        setShowConfetti(true);
        window.setTimeout(() => setShowConfetti(false), 4000);
        toast.success(`🎉 You are now connected with ${match.full_name}!`, {
          duration: 5000,
        });
        await notify(
          match.student_id,
          "Family connected 💛",
          `${profile?.full_name ?? "A parent"} connected with you on AbleVerse!`,
          "connection",
        );
      }
      setCode("");
      await refetch();
    } catch {
      toast.error("Couldn't connect right now. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, name: string) {
    try {
      await disconnectConnection(id);
      toast.success(`Disconnected from ${name}.`);
      setConfirmRemove(null);
      await refetch();
    } catch {
      toast.error("Couldn't remove that connection.");
    }
  }

  const active = children.filter((c) => c.status === "accepted" || c.status === "pending");

  return (
    <div className="grid gap-6">
      <Confetti show={showConfetti} />
      <PageHeader
        emoji="🔗"
        title="My children"
        subtitle="Link to your child using their rainbow Family QR card or the Family Code printed on it."
      />

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Add a child</h2>
        <div
          role="tablist"
          aria-label="Connection method"
          className="mt-4 mb-4 flex flex-wrap gap-2 rounded-full bg-muted/60 p-2"
        >
          <button
            role="tab"
            aria-selected={tab === "scan"}
            onClick={() => setTab("scan")}
            className={cn(
              "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none",
              tab === "scan"
                ? "bg-sky text-primary-foreground shadow-[var(--shadow-soft)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <QrCode className="size-4" aria-hidden="true" />
            Scan QR
          </button>
          <button
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
            className={cn(
              "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold transition-all sm:flex-none",
              tab === "code"
                ? "bg-grape text-primary-foreground shadow-[var(--shadow-soft)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Keyboard className="size-4" aria-hidden="true" />
            Enter code
          </button>
        </div>

        <AnimatePresence mode="wait">
          {tab === "scan" ? (
            <motion.div
              key="scan"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 240, damping: 18 }}
            >
              <QRCodeScanner onDetected={(c) => void tryConnect(c)} />
            </motion.div>
          ) : (
            <motion.div
              key="code"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: "spring", stiffness: 240, damping: 18 }}
            >
              <form
                className="mt-2 flex flex-wrap items-center gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void tryConnect(code);
                }}
              >
                <label htmlFor="child-code" className="sr-only">
                  Family Code
                </label>
                <input
                  id="child-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  onPaste={(e) => setCode(e.clipboardData.getData("text").toUpperCase())}
                  maxLength={10}
                  placeholder="ABL-8X4K92"
                  className="min-h-14 w-56 rounded-full bg-card px-6 font-display text-2xl font-extrabold tracking-[0.25em] text-foreground outline-none focus-visible:ring-4 focus-visible:ring-grape/40"
                />
                <PlayButton tone="sky" type="submit" disabled={busy}>
                  {busy ? "Connecting…" : "✨ Connect"}
                </PlayButton>
              </form>
              <p className="mt-3 text-xs font-bold text-muted-foreground">
                Format: <span className="font-mono">ABL-XXXXXX</span> — letters A-Z and digits 2-9.
                No zeros or ones!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </Panel>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold">
            Connections <span className="text-muted-foreground">({active.length})</span>
          </h2>
          <div className="text-xs font-bold text-muted-foreground">
            Connected children will also appear on your dashboard with live progress.
          </div>
        </div>
        {children.length ? (
          <ul className="mt-4 grid gap-3">
            {children.map((c: LinkedChild) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-r from-sky/5 via-mint/5 to-sun/5 px-4 py-3"
              >
                <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-sky to-mint font-display text-lg font-extrabold text-primary-foreground">
                  {c.full_name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((s) => s[0]!.toUpperCase())
                    .join("") || "AV"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-extrabold">{c.full_name}</p>
                  <p className="text-xs font-bold text-muted-foreground">
                    {c.connected_at
                      ? `Connected ${new Date(c.connected_at).toLocaleDateString()}`
                      : c.status === "pending"
                        ? "Waiting for approval"
                        : "Family link"}
                  </p>
                </div>
                <Badge
                  className={cn(
                    "border-0 font-extrabold",
                    c.status === "accepted"
                      ? "bg-mint/80 text-mint-foreground"
                      : c.status === "pending"
                        ? "bg-sun/80 text-sun-foreground"
                        : "bg-coral/80 text-coral-foreground",
                  )}
                >
                  {c.status === "accepted"
                    ? "💛 Connected"
                    : c.status === "pending"
                      ? "⏳ Waiting"
                      : c.status === "declined"
                        ? "Declined"
                        : c.status}
                </Badge>
                <div className="ml-auto">
                  {confirmRemove === c.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-coral">
                        Remove {c.full_name.split(" ")[0] ?? c.full_name}?
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmRemove(null)}
                        className="inline-flex min-h-10 items-center rounded-full bg-card px-4 text-xs font-extrabold hover:bg-muted"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(c.id, c.full_name)}
                        className="inline-flex min-h-10 items-center rounded-full bg-coral px-4 text-xs font-extrabold text-coral-foreground hover:bg-coral/90"
                      >
                        Yes, remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(c.id)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-coral/30 bg-card px-4 text-sm font-extrabold text-coral transition-all hover:-translate-y-0.5 hover:bg-coral/10"
                    >
                      <Unlink className="size-4" aria-hidden="true" />
                      Disconnect
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-sun/40 bg-sun/5 p-6 text-center">
            <p className="font-display text-lg font-extrabold">No connections yet.</p>
            <p className="mt-1 text-sm font-bold text-muted-foreground">
              Scan your child&apos;s rainbow Family QR to get started, or paste the ABL-XXXXXX code above.
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
