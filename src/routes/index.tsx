import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/landing/Landing";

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
  return <Landing />;
}
