import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: () => {
    try {
      const raw = localStorage.getItem("ableverse_auth");
      if (!raw) throw redirect({ to: "/login" });
      const data = JSON.parse(raw) as { isLoggedIn: boolean; role: string } | null;
      if (!data?.isLoggedIn) throw redirect({ to: "/login" });
      return { user: data };
    } catch {
      if (typeof window !== "undefined") {
        throw redirect({ to: "/login" });
      }
    }
  },
  component: () => <Outlet />,
});
