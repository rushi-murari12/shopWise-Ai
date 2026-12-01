import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { demoProducts } from "@/lib/demo-products";
import { dedupeWishlist, fromDemoProduct, type WishlistProduct } from "@/lib/wishlist";
import { z } from "zod";

const WishlistProductSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  price: z.number().nullable(),
  originalPrice: z.number().nullable().optional(),
  currency: z.string().optional(),
  rating: z.number().nullable().optional(),
  reviews: z.number().nullable().optional(),
  retailer: z.string(),
  delivery: z.string().optional(),
  category: z.string().optional(),
  verdict: z.string().optional(),
  image: z.string(),
  url: z.string().optional(),
  brand: z.string().optional(),
  strengths: z.array(z.string()).optional(),
  accent: z.string().optional(),
  addedAt: z.number().optional(),
});

const PreferencesInputSchema = z.object({
  data: z.object({
    budget_min: z.number().nullable().optional(),
    budget_max: z.number().nullable().optional(),
    categories: z.array(z.string()).nullable().optional(),
    favorite_brands: z.array(z.string()).nullable().optional(),
    sustainability_priority: z.boolean().nullable().optional(),
    prefer_deals: z.boolean().nullable().optional(),
    rating: z.number().nullable().optional(),
    availability: z.array(z.string()).nullable().optional(),
    offers: z.array(z.string()).nullable().optional(),
    colors: z.array(z.string()).nullable().optional(),
    sellers: z.array(z.string()).nullable().optional(),
    smart: z.string().nullable().optional(),
    wishlist: z.array(z.string()).nullable().optional(),
    wishlist_items: z.array(WishlistProductSchema).nullable().optional(),
    recently_viewed: z.array(z.string()).nullable().optional(),
  }),
});

type ExtraMetadata = {
  rating?: number | null;
  availability?: string[] | null;
  offers?: string[] | null;
  colors?: string[] | null;
  sellers?: string[] | null;
  smart?: string | null;
  wishlist?: string[] | null;
  wishlist_items?: WishlistProduct[] | null;
  recently_viewed?: string[] | null;
};

function parseExtra(mustHaveFeatures: string[] | null | undefined): ExtraMetadata {
  if (!mustHaveFeatures || mustHaveFeatures.length === 0) return {};
  try {
    const parsed = JSON.parse(mustHaveFeatures[0]);
    return parsed && typeof parsed === "object" ? (parsed as ExtraMetadata) : {};
  } catch (e) {
    console.error("Failed to parse must_have_features metadata:", e);
    return {};
  }
}

function hydrateWishlistItems(extra: ExtraMetadata): WishlistProduct[] {
  const fromItems = Array.isArray(extra.wishlist_items) ? extra.wishlist_items : [];
  if (fromItems.length > 0) {
    return dedupeWishlist(fromItems);
  }
  const ids = Array.isArray(extra.wishlist) ? extra.wishlist : [];
  const hydrated = ids
    .map((id) => demoProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map(fromDemoProduct);
  return dedupeWishlist(hydrated);
}

export const getUserPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { data, error } = await supabase
      .from("preferences")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return {
          budget_min: 0,
          budget_max: 2000,
          categories: [],
          favorite_brands: [],
          sustainability_priority: false,
          prefer_deals: true,
          rating: 0,
          availability: [],
          offers: [],
          colors: [],
          sellers: [],
          smart: null,
          wishlist: [] as string[],
          wishlist_items: [] as WishlistProduct[],
          recently_viewed: [] as string[],
        };
      }
      throw error;
    }

    const extra = parseExtra(data.must_have_features);
    const wishlistItems = hydrateWishlistItems(extra);

    return {
      budget_min: data.budget_min,
      budget_max: data.budget_max,
      categories: data.categories || [],
      favorite_brands: data.favorite_brands || [],
      sustainability_priority: data.sustainability_priority,
      prefer_deals: data.prefer_deals,
      rating: extra.rating ?? 0,
      availability: extra.availability ?? [],
      offers: extra.offers ?? [],
      colors: extra.colors ?? [],
      sellers: extra.sellers ?? [],
      smart: extra.smart ?? null,
      wishlist: wishlistItems.map((i) => i.id),
      wishlist_items: wishlistItems,
      recently_viewed: extra.recently_viewed ?? [],
    };
  });

export const saveUserPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => PreferencesInputSchema.parse(input))
  .handler(async ({ data: { data }, context }) => {
    const { supabase, userId } = context;

    const { data: existing, error: fetchError } = await supabase
      .from("preferences")
      .select("must_have_features, sustainability_priority, prefer_deals")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    const prevExtra = parseExtra(existing?.must_have_features);
    const nextWishlistItems =
      data.wishlist_items !== undefined
        ? dedupeWishlist(data.wishlist_items ?? [])
        : hydrateWishlistItems(prevExtra);

    const extra: ExtraMetadata = {
      ...prevExtra,
      rating: data.rating !== undefined ? data.rating : prevExtra.rating,
      availability: data.availability !== undefined ? data.availability : prevExtra.availability,
      offers: data.offers !== undefined ? data.offers : prevExtra.offers,
      colors: data.colors !== undefined ? data.colors : prevExtra.colors,
      sellers: data.sellers !== undefined ? data.sellers : prevExtra.sellers,
      smart: data.smart !== undefined ? data.smart : prevExtra.smart,
      wishlist:
        data.wishlist_items !== undefined
          ? nextWishlistItems.map((i) => i.id)
          : (data.wishlist ?? nextWishlistItems.map((i) => i.id)),
      wishlist_items: nextWishlistItems,
      recently_viewed:
        data.recently_viewed !== undefined ? data.recently_viewed : prevExtra.recently_viewed,
    };

    const upsertData = {
      user_id: userId,
      budget_min: data.budget_min ?? null,
      budget_max: data.budget_max ?? null,
      categories: data.categories ?? [],
      favorite_brands: data.favorite_brands ?? [],
      sustainability_priority:
        data.sustainability_priority ?? existing?.sustainability_priority ?? false,
      prefer_deals: data.prefer_deals ?? existing?.prefer_deals ?? true,
      must_have_features: [JSON.stringify(extra)],
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("preferences")
      .upsert(upsertData, { onConflict: "user_id" });

    if (error) throw error;

    return { success: true };
  });

export const saveWishlistItems = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ items: z.array(WishlistProductSchema) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: existing, error: fetchError } = await supabase
      .from("preferences")
      .select("must_have_features")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    const prevExtra = parseExtra(existing?.must_have_features);
    const deduped = dedupeWishlist(data.items);

    const nextExtra: ExtraMetadata = {
      ...prevExtra,
      wishlist: deduped.map((i) => i.id),
      wishlist_items: deduped,
    };

    const { error } = await supabase.from("preferences").upsert(
      {
        user_id: userId,
        must_have_features: [JSON.stringify(nextExtra)],
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) throw error;

    return { items: deduped };
  });

export const getUserProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("profiles")
      .select("id, user_id, full_name, avatar_url, plan, created_at, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  });

export const updateUserProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ full_name: z.string().trim().max(120).nullable() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: updated, error } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          full_name: data.full_name || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select("id, user_id, full_name, avatar_url, plan, created_at, updated_at")
      .single();

    if (error) throw error;
    return updated;
  });
