import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (typeof window === "undefined") {
      return {
        user: {
          id: "",
          email: "",
          user_metadata: {},
          app_metadata: {},
          aud: "",
          created_at: "",
        } as User,
      };
    }
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session?.user) {
        throw redirect({
          to: "/login",
          search: { next: location.href },
        });
      }
      return { user: data.session.user };
    } catch (err) {
      if (err && typeof err === "object" && "statusCode" in err) throw err;
      throw redirect({
        to: "/login",
        search: { next: location.href },
      });
    }
  },
  component: () => <Outlet />,
});
