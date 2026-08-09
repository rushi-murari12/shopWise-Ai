import { createServerFn } from "@tanstack/react-start";
import { realisticPhoto } from "./product-photos";

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  retailer: string;
  delivery: string;
  match: number;
  priceTrend: "Dropping" | "Stable" | "Rising";
  verdict: string;
  strengths: string[];
  image: string;
  accent: string;
  brand: string;
  url?: string;
};

const ACCENTS = [
  "from-indigo-500/15 to-violet-500/5",
  "from-violet-500/15 to-fuchsia-500/5",
  "from-sky-500/15 to-cyan-500/5",
  "from-emerald-500/15 to-teal-500/5",
  "from-amber-500/15 to-orange-500/5",
  "from-rose-500/15 to-pink-500/5",
];

const DELIVERIES = ["Today", "Tomorrow", "2 days", "3 days"];
const TRENDS = ["Dropping", "Stable", "Rising"] as const;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const titleCase = (s: string) => s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function decorate(base: {
  id: string;
  name: string;
  category: string;
  price: number;
  rating?: number;
  reviews?: number;
  description?: string;
  image: string;
  brand?: string;
  discountPercentage?: number;
}): CatalogProduct {
  const h = hash(base.id + base.name);
  const rating = Math.round((base.rating ?? 3.6 + (h % 14) / 10) * 10) / 10;
  const discount = base.discountPercentage ?? (h % 5 === 0 ? 0 : 5 + (h % 25));
  const originalPrice = discount > 1 ? Math.round(base.price / (1 - discount / 100)) : undefined;
  return {
    id: base.id,
    name: base.name,
    category: titleCase(base.category),
    price: Math.round(base.price),
    originalPrice,
    rating: Math.min(5, Math.max(3, rating)),
    reviews: base.reviews ?? 120 + (h % 9000),
    retailer: ["Shopora Market", "Amazon", "Flipkart", "BestBuy", "Croma"][h % 5],
    delivery: DELIVERIES[h % DELIVERIES.length],
    match: 72 + (h % 27),
    priceTrend: TRENDS[h % TRENDS.length],
    verdict:
      (base.description ?? "").slice(0, 130) || `Popular pick in ${titleCase(base.category)}.`,
    strengths: [
      rating >= 4.5 ? "Top rated" : "Well reviewed",
      originalPrice ? `${Math.round(discount)}% off` : "Fair price",
      h % 2 ? "Free delivery" : "In stock",
    ],
    image: base.image,
    accent: ACCENTS[h % ACCENTS.length],
    brand: base.brand ?? titleCase(base.name.split(" ")[0]),
  };
}

type DummyItem = {
  id: number;
  title: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  description: string;
  thumbnail: string;
  images?: string[];
  brand?: string;
  discountPercentage?: number;
  reviews?: unknown[];
};

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (!res.ok) {
      console.error(`Catalog source failed [${res.status}]: ${url}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`Catalog source error: ${url}`, err);
    return null;
  }
}

const VARIANT_LABELS: Record<string, string[]> = {
  smartphones: ["128 GB", "256 GB", "512 GB"],
  laptops: ["8 GB / 512 GB", "16 GB / 1 TB"],
  tablets: ["Wi-Fi", "Wi-Fi + 5G"],
  "mens-shoes": ["UK 8", "UK 9", "UK 10"],
  "womens-shoes": ["UK 5", "UK 6", "UK 7"],
  "mens-shirts": ["M", "L", "XL"],
  "womens-dresses": ["S", "M", "L"],
  furniture: ["Oak", "Walnut"],
  "mens-watches": ["Steel", "Leather"],
  "womens-watches": ["Rose Gold", "Silver"],
};

const FALLBACK_LABELS = ["Pack of 2", "Pack of 3", "Value Bundle"];

function expandVariants(items: CatalogProduct[], target: number): CatalogProduct[] {
  const out = [...items];
  const pool = items;
  let round = 0;
  while (out.length < target && round < 4) {
    for (const p of pool) {
      if (out.length >= target) break;
      const labels =
        VARIANT_LABELS[p.category.toLowerCase().replace(/\s+/g, "-")] ?? FALLBACK_LABELS;
      const label = labels[round % labels.length];
      if (!label || round >= labels.length) continue;
      const bump = 1 + round * 0.18;
      out.push({
        ...p,
        id: `${p.id}-v${round}`,
        name: `${p.name} (${label})`,
        price: Math.round(p.price * bump),
        originalPrice: p.originalPrice ? Math.round(p.originalPrice * bump) : undefined,
      });
    }
    round++;
  }
  return out;
}

export const fetchCatalog = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ products: CatalogProduct[]; error?: string }> => {
    const [dummy, platzi, fake] = await Promise.all([
      getJson<{ products: DummyItem[] }>("https://dummyjson.com/products?limit=0"),
      getJson<
        Array<{
          id: number;
          title: string;
          price: number;
          description: string;
          images: string[];
          category: { name: string };
        }>
      >("https://api.escuelajs.co/api/v1/products?offset=0&limit=100"),
      getJson<
        Array<{
          id: number;
          title: string;
          price: number;
          description: string;
          image: string;
          category: string;
          rating?: { rate: number; count: number };
        }>
      >("https://fakestoreapi.com/products"),
    ]);

    const products: CatalogProduct[] = [];

    for (const p of dummy?.products ?? []) {
      products.push(
        decorate({
          id: `dj-${p.id}`,
          name: p.title,
          category: p.category,
          price: p.price,
          rating: p.rating,
          reviews: (p.reviews?.length ?? 0) * 340 + p.stock * 17,
          description: p.description,
          image: realisticPhoto(p.title, p.category, `dj-${p.id}`),
          brand: p.brand,
          discountPercentage: p.discountPercentage,
        }),
      );
    }

    for (const p of platzi ?? []) {
      const image = p.images?.[0]?.replace(/^\["|"\]$/g, "");
      if (!image || image.includes("placeimg") || !/^https?:\/\//.test(image)) continue;
      products.push(
        decorate({
          id: `pz-${p.id}`,
          name: p.title.trim(),
          category: p.category?.name ?? "General",
          price: p.price,
          description: p.description,
          image: realisticPhoto(p.title, p.category?.name ?? "", `pz-${p.id}`),
        }),
      );
    }

    for (const p of fake ?? []) {
      products.push(
        decorate({
          id: `fs-${p.id}`,
          name: p.title,
          category: p.category,
          price: p.price,
          rating: p.rating?.rate,
          reviews: (p.rating?.count ?? 50) * 12,
          description: p.description,
          image: realisticPhoto(p.title, p.category, `fs-${p.id}`),
        }),
      );
    }

    if (!products.length) {
      return { products: [], error: "Product catalog is temporarily unavailable" };
    }

    return { products: expandVariants(products, 480) };
  },
);
