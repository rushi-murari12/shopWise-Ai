import { createServerFn } from "@tanstack/react-start";

export type LiveProduct = {
  id: string;
  name: string;
  url: string;
  price: number | null;
  currency: string | null;
  image: string | null;
  retailer: string;
  description: string;
};

function parsePrice(text: string): { price: number | null; currency: string | null } {
  const m = text.match(
    /(?:\$|USD\s*|€|£|₹|INR\s*)\s*([0-9]{1,3}(?:[,.][0-9]{3})*(?:\.[0-9]{1,2})?)/i,
  );
  if (!m) return { price: null, currency: null };
  const raw = m[0];
  const num = Number(m[1].replace(/,/g, ""));
  const currency = raw.includes("€")
    ? "EUR"
    : raw.includes("£")
      ? "GBP"
      : raw.includes("₹") || /INR/i.test(raw)
        ? "INR"
        : "USD";
  return { price: Number.isFinite(num) ? num : null, currency };
}

function retailerFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host.split(".")[0].replace(/^\w/, (c) => c.toUpperCase());
  } catch {
    return "Web";
  }
}

function retailerFavicon(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
  } catch {
    return null;
  }
}

function extractImageFromHtml(html: string, baseUrl: string): string | null {
  if (!html) return null;

  // Find all img tags with src attributes
  const imgRegex = /<img[^>]*src=["']([^"']+)["'][^>]*>/gi;
  const matches: { url: string; width: number; height: number; area: number }[] = [];

  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(html)) !== null) {
    const tag = match[0];
    const src = match[1].trim();
    if (!src) continue;

    const lowerSrc = src.toLowerCase();
    // Skip data URIs, SVGs, and common tracking-pixel / spacer patterns
    if (lowerSrc.includes("data:image")) continue;
    if (lowerSrc.endsWith(".svg")) continue;
    if (/\b(spacer|pixel|blank|transparent|beacon|tracking|1x1)\b/.test(lowerSrc)) continue;
    if (lowerSrc.includes("logo") && !lowerSrc.match(/\.(jpg|jpeg|png|webp|avif|gif)$/i)) continue;

    // Resolve relative URLs
    let absoluteUrl: string;
    try {
      absoluteUrl = new URL(src, baseUrl).href;
    } catch {
      continue;
    }

    // Extract dimensions when provided inline
    const widthMatch = tag.match(/width=["']?(\d+)["']?/i);
    const heightMatch = tag.match(/height=["']?(\d+)["']?/i);
    const width = widthMatch ? Number(widthMatch[1]) : 0;
    const height = heightMatch ? Number(heightMatch[1]) : 0;
    const area = width > 0 && height > 0 ? width * height : 0;

    // Skip declared tiny or extreme-aspect-ratio images
    if (width > 0 && width < 60) continue;
    if (height > 0 && height < 60) continue;
    if (width > 0 && height > 0 && (width / height > 6 || height / width > 6)) continue;

    matches.push({ url: absoluteUrl, width, height, area });
  }

  if (matches.length === 0) return null;

  // Prefer larger images, standard formats, and product-looking paths
  const scored = matches.map((m) => {
    const url = m.url.toLowerCase();
    let score = m.area;
    if (url.match(/\.(jpg|jpeg|png|webp|avif)$/i)) score += 10000;
    if (
      url.includes("product") ||
      url.includes("item") ||
      url.includes("sku") ||
      url.includes("images/products")
    )
      score += 5000;
    if (url.includes("logo") || url.includes("icon") || url.includes("nav")) score -= 2000;
    return { ...m, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].url;
}

type RawItem = {
  url?: string;
  title?: string;
  description?: string;
  html?: string;
  markdown?: string;
};

const STORE_QUERIES = [
  "site:amazon.com OR site:amazon.in",
  "site:flipkart.com",
  "site:bestbuy.com OR site:croma.com",
  "site:walmart.com OR site:reliancedigital.in",
  "",
];

export const searchLiveProducts = createServerFn({ method: "POST" })
  .inputValidator((input: { query: string; limit?: number }) => ({
    query: String(input.query || "").slice(0, 200),
    limit: Math.min(Math.max(Number(input.limit) || 40, 1), 60),
  }))
  .handler(async ({ data }): Promise<{ products: LiveProduct[]; error?: string }> => {
    const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;

    if (!FIRECRAWL_API_KEY) {
      return {
        products: [],
        error: "FIRECRAWL_API_KEY is missing",
      };
    }
    if (!data.query.trim()) return { products: [] };

    const gwUrl = "https://api.firecrawl.dev/v2/search";
    const perQuery = Math.max(6, Math.ceil(data.limit / STORE_QUERIES.length));

    async function runQuery(scope: string): Promise<{ items: RawItem[]; error?: string }> {
      // Some retailer scrapes take 40s+; cap each so the whole request never times out.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      try {
        const res = await fetch(gwUrl, {
          method: "POST",
          signal: controller.signal,

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
          },

          body: JSON.stringify({
            query: `${data.query} buy price ${scope}`.trim(),
            limit: perQuery,
            scrapeOptions: { formats: ["html"] },
          }),
        });

        if (!res.ok) {
          const body = await res.text();
          console.error(`Firecrawl search failed [${res.status}]: ${body}`);
          return { items: [], error: `Search failed (${res.status})` };
        }

        const payload = (await res.json()) as {
          data?: { web?: RawItem[] } | RawItem[];
        };
        const items = Array.isArray(payload.data) ? payload.data : (payload.data?.web ?? []);
        return { items };
      } catch (e) {
        console.error(`Firecrawl search error for scope "${scope}":`, e);
        return { items: [], error: "Search timed out" };
      } finally {
        clearTimeout(timer);
      }
    }

    const settled = await Promise.allSettled(STORE_QUERIES.map((scope) => runQuery(scope)));
    const results = settled.map((r) =>
      r.status === "fulfilled" ? r.value : { items: [] as RawItem[], error: "Search failed" },
    );

    const firstError = results.find((r) => r.error)?.error;
    const seen = new Set<string>();
    const products: LiveProduct[] = [];

    for (const { items } of results) {
      for (const it of items) {
        if (!it.url || !it.title) continue;
        const key = it.url.split("?")[0];
        if (seen.has(key)) continue;
        seen.add(key);
        const text = `${it.title} ${it.description ?? ""} ${it.markdown ?? ""}`;
        const { price, currency } = parsePrice(text);
        const image = extractImageFromHtml(it.html ?? "", it.url) ?? retailerFavicon(it.url);
        products.push({
          id: `${retailerFromUrl(it.url)}-${products.length}`,
          name: it.title.trim(),
          url: it.url,
          price,
          currency,
          image,
          retailer: retailerFromUrl(it.url),
          description: (it.description ?? "").trim().slice(0, 220),
        });
        if (products.length >= data.limit) break;
      }
      if (products.length >= data.limit) break;
    }

    // Listings with a parsed price first — they look and behave like real store results.
    products.sort((a, b) => (a.price === null ? 1 : 0) - (b.price === null ? 1 : 0));

    if (!products.length && firstError) return { products: [], error: firstError };
    return { products };
  });
