import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Landing } from "@/components/landing/Landing";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shopora — Your Intelligent Shopping Companion" },
      {
        name: "description",
        content:
          "Find the perfect product with AI. Compare products, discover deals, summarize reviews, and shop smarter with Shopora.",
      },
      { property: "og:title", content: "Shopora — Your Intelligent Shopping Companion" },
      {
        property: "og:description",
        content:
          "Compare products, discover better deals, summarize reviews, and shop smarter using artificial intelligence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        navigate({ to: "/search", replace: true });
      } else {
        setChecked(true);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate({ to: "/search", replace: true });
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-background">
        <div className="pointer-events-none fixed inset-0 bg-mesh opacity-60" />
      </div>
    );
  }
  return <Landing />;
}
