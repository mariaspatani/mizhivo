import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { Notification } from "@/lib/data";
import { cn } from "@/lib/utils";

const KIND_META: Record<string, { emoji: string; color: string }> = {
  achievement: { emoji: "🏆", color: "bg-sun/20 border-sun/40" },
  reminder: { emoji: "⏰", color: "bg-sky/20 border-sky/40" },
  message: { emoji: "💬", color: "bg-mint/20 border-mint/40" },
  system: { emoji: "🌈", color: "bg-grape/10 border-grape/20" },
};

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "demo-1",
    user_id: "demo",
    kind: "achievement",
    title: "🏆 New Star Earned!",
    body: "You completed 5 activities this week. Amazing!",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: "demo-2",
    user_id: "demo",
    kind: "reminder",
    title: "📚 Time to practise!",
    body: "Your daily reading activity is waiting.",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "demo-3",
    user_id: "demo",
    kind: "message",
    title: "👩‍🏫 Message from Teacher",
    body: "Great work on today's phonics lesson!",
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
];

export function NotificationsPanel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: Boolean(user?.id),
    refetchInterval: 20_000,
    queryFn: async () => {
      try {
        const { data: rows, error } = await supabase
          .from("notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(25);
        if (error) return DEMO_NOTIFICATIONS;
        return ((rows ?? []) as unknown as Notification[]).length > 0
          ? (rows as unknown as Notification[])
          : DEMO_NOTIFICATIONS;
      } catch {
        return DEMO_NOTIFICATIONS;
      }
    },
  });

  const unread = data.filter((n) => !n.read).length;

  async function markAllRead() {
    if (!unread) return;
    try {
      await supabase.from("notifications").update({ read: true }).eq("read", false);
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch {
      // silently ignore – demo data doesn't have real rows
    }
  }

  async function markOneRead(id: string) {
    try {
      await supabase.from("notifications").update({ read: true }).eq("id", id);
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch {
      // silently ignore
    }
  }

  function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="relative">
      {/* Bell button */}
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          void markAllRead();
        }}
        aria-expanded={open}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative grid size-11 place-items-center rounded-full bg-sun text-sun-foreground hover:brightness-105 transition"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute -top-1 -right-1 grid min-w-6 place-items-center rounded-full bg-coral px-1.5 text-xs font-extrabold text-coral-foreground">
            {unread}
          </span>
        ) : null}
      </button>

      {/* Slide-in panel from right */}
      <AnimatePresence>
        {open ? (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.aside
              key="panel"
              initial={{ x: 340, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 340, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="glass fixed top-0 right-0 z-50 flex h-full w-80 flex-col rounded-l-[2rem] shadow-2xl"
              aria-label="Notifications panel"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-border/40">
                <h2 className="font-display text-xl font-extrabold">Notifications</h2>
                <div className="flex items-center gap-2">
                  {unread > 0 ? (
                    <button
                      type="button"
                      onClick={() => void markAllRead()}
                      className="flex items-center gap-1 rounded-full bg-mint/30 px-3 py-1 text-xs font-extrabold text-foreground hover:bg-mint/50"
                    >
                      <Check className="size-3" /> Mark all read
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close notifications"
                    className="grid size-8 place-items-center rounded-full bg-card hover:bg-accent"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto px-4 py-3">
                {data.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3 py-12 text-center">
                    <span className="text-5xl" aria-hidden="true">🌟</span>
                    <p className="font-extrabold text-foreground">You're all caught up!</p>
                    <p className="text-sm font-semibold text-muted-foreground">
                      Nothing new right now. Keep learning! 🌈
                    </p>
                  </div>
                ) : (
                  <ul className="grid gap-2">
                    {data.map((n) => {
                      const meta = KIND_META[n.kind ?? "system"] ?? KIND_META["system"]!;
                      return (
                        <li
                          key={n.id}
                          className={cn(
                            "relative rounded-2xl border px-4 py-3 transition",
                            meta.color,
                            !n.read && "ring-2 ring-sky/30",
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-2xl mt-0.5" aria-hidden="true">{meta.emoji}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-extrabold text-sm text-foreground leading-snug">
                                {n.title}
                              </p>
                              {n.body ? (
                                <p className="mt-0.5 text-xs font-semibold text-muted-foreground line-clamp-2">
                                  {n.body}
                                </p>
                              ) : null}
                              <p className="mt-1 text-xs text-muted-foreground">
                                {timeAgo(n.created_at)}
                              </p>
                            </div>
                            {!n.read ? (
                              <button
                                type="button"
                                onClick={() => void markOneRead(n.id)}
                                aria-label="Mark as read"
                                className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-card hover:bg-accent"
                              >
                                <Check className="size-3" aria-hidden="true" />
                              </button>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
