import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

type Product = {
  id: string;
  name: string;
  category: string;
  price_usd: number;
  rating: number;
  ai_verdict: string;
};

const CATALOG: Product[] = [
  {
    id: "wh-1000xm5",
    name: "Sony WH-1000XM5",
    category: "headphones",
    price_usd: 328,
    rating: 4.7,
    ai_verdict: "Best-in-class ANC for travel.",
  },
  {
    id: "airpods-pro-2",
    name: "AirPods Pro 2",
    category: "headphones",
    price_usd: 199,
    rating: 4.6,
    ai_verdict: "Best pick inside the Apple ecosystem.",
  },
  {
    id: "mba-m4",
    name: 'MacBook Air M4 13"',
    category: "laptop",
    price_usd: 1099,
    rating: 4.8,
    ai_verdict: "Best all-round laptop under $1200.",
  },
  {
    id: "xps-13",
    name: "Dell XPS 13",
    category: "laptop",
    price_usd: 999,
    rating: 4.4,
    ai_verdict: "Strong Windows alternative for pros.",
  },
  {
    id: "iphone-17",
    name: "iPhone 17",
    category: "phone",
    price_usd: 899,
    rating: 4.7,
    ai_verdict: "Best cameras in the lineup this year.",
  },
  {
    id: "pixel-10",
    name: "Pixel 10",
    category: "phone",
    price_usd: 799,
    rating: 4.5,
    ai_verdict: "Best value Android flagship.",
  },
  {
    id: "s25",
    name: "Samsung Galaxy S25",
    category: "phone",
    price_usd: 949,
    rating: 4.6,
    ai_verdict: "Best display in an Android phone.",
  },
  {
    id: "kindle-cs",
    name: "Kindle Colorsoft",
    category: "ereader",
    price_usd: 279,
    rating: 4.3,
    ai_verdict: "Color e-ink that actually looks good.",
  },
];

export default defineTool({
  name: "recommend_products",
  title: "Recommend products",
  description:
    "Recommend products from the Shopora demo catalog matching a query and an optional budget in USD.",
  inputSchema: {
    query: z
      .string()
      .trim()
      .min(1)
      .describe("What the shopper is looking for, e.g. 'noise cancelling headphones for travel'."),
    max_price_usd: z
      .number()
      .positive()
      .optional()
      .describe("Optional maximum price in US dollars."),
    limit: z.number().int().min(1).max(8).default(3).describe("How many products to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, max_price_usd, limit }) => {
    const q = query.toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const scored = CATALOG.filter((p) =>
      max_price_usd == null ? true : p.price_usd <= max_price_usd,
    )
      .map((p) => {
        const hay = `${p.name} ${p.category} ${p.ai_verdict}`.toLowerCase();
        const score = words.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0) + p.rating / 10;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ p }) => p);

    const text = scored.length
      ? scored
          .map((p, i) => `${i + 1}. ${p.name} — $${p.price_usd} · ${p.rating}★\n   ${p.ai_verdict}`)
          .join("\n\n")
      : "No matching products in the demo catalog.";

    return {
      content: [{ type: "text", text }],
      structuredContent: { query, max_price_usd: max_price_usd ?? null, results: scored },
    };
  },
});
