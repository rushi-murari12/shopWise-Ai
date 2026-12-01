import type { DemoProduct } from "@/lib/demo-products";
import type { LiveProduct } from "@/lib/firecrawl-search.functions";

export type WishlistProduct = {
  id: string;
  name: string;
  price: number | null;
  originalPrice?: number | null;
  currency?: string;
  rating?: number | null;
  reviews?: number | null;
  retailer: string;
  delivery?: string;
  category?: string;
  verdict?: string;
  image: string;
  url?: string;
  brand?: string;
  strengths?: string[];
  accent?: string;
  addedAt?: number;
};

export function normalizeProductUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "").toLowerCase();
  } catch {
    return url.split("?")[0].trim().toLowerCase();
  }
}

export function wishlistKey(item: Pick<WishlistProduct, "id" | "url">): string {
  if (item.url) {
    return `url:${normalizeProductUrl(item.url)}`;
  }
  return `id:${item.id}`;
}

export function fromDemoProduct(p: DemoProduct): WishlistProduct {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice ?? null,
    currency: "USD",
    rating: p.rating,
    reviews: p.reviews,
    retailer: p.retailer,
    delivery: p.delivery,
    category: p.category,
    verdict: p.verdict,
    image: p.image,
    brand: p.brand,
    strengths: p.strengths,
    accent: p.accent,
  };
}

export function fromLiveProduct(p: LiveProduct): WishlistProduct {
  const canonicalId = `live:${normalizeProductUrl(p.url)}`;
  return {
    id: canonicalId,
    name: p.name,
    price: p.price,
    originalPrice: null,
    currency: p.currency ?? "USD",
    rating: null,
    reviews: null,
    retailer: p.retailer,
    delivery: "Online",
    category: "Live Search",
    verdict: p.description || "",
    image: p.image ?? "",
    url: p.url,
    strengths: [],
  };
}

export function dedupeWishlist(items: WishlistProduct[]): WishlistProduct[] {
  const seen = new Set<string>();
  const out: WishlistProduct[] = [];
  for (const item of items) {
    if (!item || !item.id || !item.name) continue;
    const key = wishlistKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function isSameWishlistItem(
  a: Pick<WishlistProduct, "id" | "url">,
  b: Pick<WishlistProduct, "id" | "url">,
): boolean {
  if (a.url && b.url) {
    return normalizeProductUrl(a.url) === normalizeProductUrl(b.url);
  }
  return a.id === b.id;
}
