import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { MessagesPanel } from "@/components/app/MessagesPanel";

export const Route = createFileRoute("/_authenticated/teacher/messages")({
  component: TeacherMessages,
});

function TeacherMessages() {
  return (
    <div className="grid gap-6">
      <PageHeader emoji="💬" title="Messages" subtitle="Coordinate with parents and colleagues." />
      <MessagesPanel />
    </div>
  );
}