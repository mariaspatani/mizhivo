import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { Notification } from "@/lib/data";

export function NotificationBell() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: Boolean(user?.id),
    refetchInterval: 20_000,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(25);
      if (error) throw error;
      return (rows ?? []) as unknown as Notification[];
    },
  });

  const unread = data.filter((n) => !n.read).length;

  async function markAllRead() {
    if (!unread) return;
    await supabase.from("notifications").update({ read: true }).eq("read", false);
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          void markAllRead();
        }}
        aria-expanded={open}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative grid size-11 place-items-center rounded-full bg-sun text-sun-foreground hover:brightness-105"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread ? (
          <span className="absolute -top-1 -right-1 grid min-w-6 place-items-center rounded-full bg-coral px-1.5 text-xs font-extrabold text-coral-foreground">
            {unread}
          </span>
        ) : null}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass absolute right-0 z-50 mt-3 w-80 rounded-[1.5rem] p-4"
          >
            <h2 className="font-display text-lg font-extrabold">Notifications</h2>
            {data.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Nothing yet — keep learning! 🌈</p>
            ) : (
              <ul className="mt-3 grid max-h-80 gap-2 overflow-y-auto">
                {data.map((n) => (
                  <li key={n.id} className="rounded-2xl bg-card px-3 py-2">
                    <p className="text-sm font-extrabold text-foreground">{n.title}</p>
                    {n.body ? <p className="text-sm text-muted-foreground">{n.body}</p> : null}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}