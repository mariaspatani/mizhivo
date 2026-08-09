import { createFileRoute } from "@tanstack/react-router";
import { MessagesPanel } from "@/components/app/MessagesPanel";
import { PageHeader } from "@/components/app/AppShell";

export const Route = createFileRoute("/_authenticated/parent/messages")({
  component: ParentMessages,
});

function ParentMessages() {
  return (
    <div className="grid gap-6">
      <PageHeader emoji="💬" title="Messages" subtitle="Talk with teachers and therapists supporting your child." />
      <MessagesPanel />
    </div>
  );
}