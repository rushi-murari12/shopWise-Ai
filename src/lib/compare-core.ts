import { z } from "zod";

export const SPEC_GROUPS = [
  {
    group: "Performance",
    keys: [
      "Processor",
      "GPU",
      "RAM",
      "RAM Type",
      "Storage",
      "Storage Type",
      "Expandable Storage",
      "Benchmark Score",
    ],
  },
  {
    group: "Display",
    keys: [
      "Display",
      "Display Size",
      "Resolution",
      "Display Type",
      "Refresh Rate",
      "Peak Brightness",
      "Screen Protection",
    ],
  },
  {
    group: "Camera",
    keys: ["Camera", "Rear Camera", "Front Camera", "Video Recording", "Camera Features"],
  },
  {
    group: "Battery & Charging",
    keys: ["Battery", "Battery Life", "Charging Speed", "Wireless Charging", "Charger In Box"],
  },
  {
    group: "Software",
    keys: ["Operating System", "UI / Skin", "Software Updates", "AI Features"],
  },
  {
    group: "Connectivity",
    keys: ["Connectivity", "Network", "SIM", "Wi-Fi", "Bluetooth", "NFC", "Ports", "Audio Jack"],
  },
  {
    group: "Design & Build",
    keys: ["Weight", "Dimensions", "Build Material", "Colours", "Water Resistance"],
  },
  {
    group: "Audio & Sensors",
    keys: ["Speakers", "Audio Features", "Sensors", "Biometrics"],
  },
  {
    group: "Other",
    keys: ["Special Features", "In The Box", "Launch Date", "Country Of Origin"],
  },
] as const;

export const SPEC_KEYS = SPEC_GROUPS.flatMap((g) => g.keys as readonly string[]);

export type SpecKey = string;

/** Groups every spec present on the compared products, including extra AI-provided keys. */
export function specGroupsOf(products: { specs: Record<string, string> }[]) {
  const known = new Set(SPEC_KEYS);
  const extras: string[] = [];
  for (const p of products) {
    for (const k of Object.keys(p.specs)) {
      if (!known.has(k) && !extras.includes(k)) extras.push(k);
    }
  }
  const groups = SPEC_GROUPS.map((g) => ({ group: g.group, keys: [...g.keys] as string[] }));
  if (extras.length) {
    const other = groups.find((g) => g.group === "Other")!;
    other.keys = [...other.keys, ...extras];
  }
  return groups
    .map((g) => ({
      group: g.group,
      keys: g.keys.filter((k) => products.some((p) => (p.specs[k] ?? NA) !== NA)),
    }))
    .filter((g) => g.keys.length > 0);
}

export const NA = "Not Available";

export type CompareOffer = {
  retailer: string;
  price: number | null;
  currency: string | null;
  url: string;
  trusted: boolean;
};

export type ComparedProduct = {
  id: string;
  name: string;
  brand: string;
  image: string | null;
  price: number | null;
  originalPrice: number | null;
  discount: number | null;
  currency: string;
  rating: number | null;
  reviews: number | null;
  seller: string;
  availability: string;
  delivery: string;
  description: string;
  keyFeatures: string[];
  specs: Record<string, string>;
  warranty: string;
  returnPolicy: string;
  pros: string[];
  cons: string[];
  offers: CompareOffer[];
};

export type CompareHighlight = {
  label: string;
  emoji: string;
  productId: string;
  reason: string;
};

export type ComparisonResult = {
  products: ComparedProduct[];
  highlights: CompareHighlight[];
  recommendation: string;
  bestOverallId: string | null;
  cheapestOffer: (CompareOffer & { productId: string }) | null;
  aiError: string | null;
};

export const CompareSeedSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string().optional(),
  image: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  originalPrice: z.number().nullable().optional(),
  rating: z.number().nullable().optional(),
  reviews: z.number().nullable().optional(),
  retailer: z.string().optional(),
  delivery: z.string().optional(),
  description: z.string().optional(),
  strengths: z.array(z.string()).optional(),
});

export type CompareSeed = z.infer<typeof CompareSeedSchema>;

export const CompareInputSchema = z.object({
  products: z.array(CompareSeedSchema).min(2).max(4),
});

export const TRUSTED_RETAILERS = [
  "amazon",
  "flipkart",
  "bestbuy",
  "apple",
  "samsung",
  "walmart",
  "target",
  "croma",
  "reliance",
  "newegg",
  "bhphotovideo",
  "costco",
];

export function isTrustedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    return TRUSTED_RETAILERS.some((t) => host.includes(t));
  } catch {
    return false;
  }
}

export function baseProduct(seed: CompareSeed): ComparedProduct {
  const discount =
    seed.originalPrice && seed.price && seed.originalPrice > seed.price
      ? Math.round(((seed.originalPrice - seed.price) / seed.originalPrice) * 100)
      : null;
  return {
    id: seed.id,
    name: seed.name,
    brand: seed.brand ?? NA,
    image: seed.image ?? null,
    price: seed.price ?? null,
    originalPrice: seed.originalPrice ?? null,
    discount,
    currency: "USD",
    rating: seed.rating ?? null,
    reviews: seed.reviews ?? null,
    seller: seed.retailer ?? NA,
    availability: "In stock",
    delivery: seed.delivery ?? NA,
    description: seed.description ?? NA,
    keyFeatures: seed.strengths ?? [],
    specs: Object.fromEntries(SPEC_KEYS.map((k) => [k, NA])),
    warranty: NA,
    returnPolicy: NA,
    pros: [],
    cons: [],
    offers: [],
  };
}

export function extractJson(text: string): unknown | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

export function clean(value: unknown, fallback = NA): string {
  if (typeof value === "number") return String(value);
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (!v || /^(n\/?a|unknown|null|undefined|-)$/i.test(v)) return fallback;
  return v;
}

export function cleanList(value: unknown, max = 5): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => clean(v, ""))
    .filter((v) => v.length > 0)
    .slice(0, max);
}

export function cheapestOfferOf(products: ComparedProduct[]) {
  return (
    products
      .flatMap((p) => p.offers.map((o) => ({ ...o, productId: p.id })))
      .filter((o) => o.price != null)
      .sort(
        (a, b) =>
          Number(a.trusted ? 0 : 1) - Number(b.trusted ? 0 : 1) ||
          (a.price as number) - (b.price as number),
      )[0] ?? null
  );
}

export function withDerivedHighlights(
  highlights: CompareHighlight[],
  products: ComparedProduct[],
): CompareHighlight[] {
  const out = [...highlights];
  const priced = products
    .filter((p) => p.price != null)
    .sort((a, b) => (a.price as number) - (b.price as number));
  if (priced.length && !out.some((h) => /price/i.test(h.label))) {
    out.unshift({
      label: "Lowest Price",
      emoji: "✅",
      productId: priced[0].id,
      reason: `Cheapest of the ${products.length} compared`,
    });
  }
  const rated = products
    .filter((p) => p.rating != null)
    .sort((a, b) => (b.rating as number) - (a.rating as number));
  if (rated.length && !out.some((h) => /rated|rating/i.test(h.label))) {
    out.push({
      label: "Highest Rated",
      emoji: "⭐",
      productId: rated[0].id,
      reason: `${rated[0].rating} average rating`,
    });
  }
  return out;
}

export function buildComparePrompt(products: ComparedProduct[], prefsText: string) {
  return `Compare these products for a shopper and answer with JSON only.

Products:
${products
  .map(
    (p, i) =>
      `${i + 1}. id="${p.id}" name="${p.name}" known price=${p.price ?? "unknown"} rating=${p.rating ?? "unknown"} retailer=${p.seller}`,
  )
  .join("\n")}

Shopper preferences: ${prefsText || "none provided"}

Return JSON with this exact shape:
{
  "products": [
    {
      "id": "<matching id>",
      "brand": "",
      "description": "one sentence",
      "keyFeatures": ["", "", ""],
      "specs": { "<spec name>": "<value>" },
      "warranty": "",
      "returnPolicy": "",
      "availability": "",
      "pros": ["", "", ""],
      "cons": ["", ""]
    }
  ],
  "highlights": [
    { "label": "Lowest Price", "emoji": "✅", "productId": "", "reason": "" },
    { "label": "Best Camera", "emoji": "⭐", "productId": "", "reason": "" },
    { "label": "Best Battery", "emoji": "🔋", "productId": "", "reason": "" },
    { "label": "Fastest Processor", "emoji": "⚡", "productId": "", "reason": "" },
    { "label": "Best Display", "emoji": "📺", "productId": "", "reason": "" },
    { "label": "Best Overall", "emoji": "🏆", "productId": "", "reason": "" }
  ],
  "bestOverallId": "",
  "recommendation": "2-3 sentences that explicitly reference the shopper's saved preferences"
}
Fill "specs" as exhaustively as possible — every spec a buyer could compare for this product category, using the SAME spec names for every product so the columns line up.
Use these names where they apply: ${SPEC_KEYS.join(", ")}.
Also add any extra category-specific specs that matter (for example: Fabric, Fit, Care Instructions, SPF, Skin Type, Volume, Ingredients, Wattage, Capacity, Noise Cancellation, Driver Size, Lens Mount, Engine, Mileage, Warranty Type). Aim for at least 15 filled specs per product.
Use real known specifications for these exact products. Omit a spec entirely rather than inventing it; if it exists but you truly don't know the value use "Not Available". Only include highlight categories that make sense for these products. JSON only, no prose.`;
}

export function preferencesText(
  preferences: {
    budget_min?: number | null;
    budget_max?: number | null;
    categories?: string[] | null;
    favorite_brands?: string[] | null;
    must_have_features?: string[] | null;
    sustainability_priority?: boolean | null;
    prefer_deals?: boolean | null;
  } | null,
): string {
  if (!preferences) return "";
  return [
    preferences.budget_min || preferences.budget_max
      ? `Budget: ${preferences.budget_min ?? 0} - ${preferences.budget_max ?? "open"} USD.`
      : "",
    preferences.favorite_brands?.length
      ? `Favourite brands: ${preferences.favorite_brands.join(", ")}.`
      : "",
    preferences.categories?.length
      ? `Categories of interest: ${preferences.categories.join(", ")}.`
      : "",
    preferences.must_have_features?.length
      ? `Must-have features: ${preferences.must_have_features.join(", ")}.`
      : "",
    preferences.prefer_deals ? "Prefers deals and discounts." : "",
    preferences.sustainability_priority ? "Cares about sustainability." : "",
  ]
    .filter(Boolean)
    .join(" ");
}
