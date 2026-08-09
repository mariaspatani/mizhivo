import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { Panel } from "@/components/app/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
};

/** Shared inbox used by the parent and teacher portals. */
export function MessagesPanel() {
  const { user } = useAuth();
  const userId = user?.id;
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");

  const { data: messages = [], refetch } = useQuery({
    queryKey: ["messages", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Message[];
    },
  });

  const partnerIds = Array.from(
    new Set(messages.map((m) => (m.sender_id === userId ? m.recipient_id : m.sender_id))),
  );

  async function send() {
    const target = recipient.trim();
    if (!target || !body.trim() || !userId) {
      toast.error("Please add a recipient ID and a message.");
      return;
    }
    const { error } = await supabase
      .from("messages")
      .insert({ sender_id: userId, recipient_id: target, body: body.trim() });
    if (error) {
      toast.error("Couldn't send that message.");
      return;
    }
    setBody("");
    toast.success("Message sent!");
    await refetch();
  }

  return (
    <div className="grid gap-6">
      <Panel>
        <h2 className="font-display text-xl font-extrabold">Conversation</h2>
        {messages.length ? (
          <ul className="mt-4 grid gap-2">
            {messages.map((m) => (
              <li
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-[1.25rem] px-4 py-3 font-semibold",
                  m.sender_id === userId ? "ml-auto bg-sky text-primary-foreground" : "bg-card text-foreground",
                )}
              >
                {m.body}
                <span className="mt-1 block text-xs font-bold opacity-70">
                  {new Date(m.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">No messages yet.</p>
        )}
      </Panel>

      <Panel>
        <h2 className="font-display text-xl font-extrabold">Send a message</h2>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Paste the recipient&apos;s AbleVerse user ID. {partnerIds.length ? `Recent: ${partnerIds.join(", ")}` : ""}
        </p>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <label htmlFor="msg-to" className="font-bold">
            To
          </label>
          <input
            id="msg-to"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="user id"
            className="min-h-14 rounded-2xl bg-card px-5 font-semibold outline-none focus-visible:outline-3"
          />
          <label htmlFor="msg-body" className="font-bold">
            Message
          </label>
          <textarea
            id="msg-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            className="rounded-2xl bg-card p-4 font-semibold outline-none focus-visible:outline-3"
          />
          <PlayButton tone="sky" type="submit" className="justify-self-start">
            <Send className="size-5" aria-hidden="true" /> Send
          </PlayButton>
        </form>
      </Panel>
    </div>
  );
}