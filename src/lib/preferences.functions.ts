import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const PreferencesInputSchema = z.object({
  data: z.object({
    budget_min: z.number().nullable().optional(),
    budget_max: z.number().nullable().optional(),
    categories: z.array(z.string()).nullable().optional(),
    favorite_brands: z.array(z.string()).nullable().optional(),
    rating: z.number().nullable().optional(),
    availability: z.array(z.string()).nullable().optional(),
    offers: z.array(z.string()).nullable().optional(),
    colors: z.array(z.string()).nullable().optional(),
    sellers: z.array(z.string()).nullable().optional(),
    smart: z.string().nullable().optional(),
    wishlist: z.array(z.string()).nullable().optional(),
    recently_viewed: z.array(z.string()).nullable().optional(),
  }),
});

export const getUserPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    // Fetch the preference row for this user
    const { data, error } = await supabase
      .from("preferences")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Row doesn't exist yet, return default structure
        return {
          budget_min: 0,
          budget_max: 2000,
          categories: [],
          favorite_brands: [],
          rating: 0,
          availability: [],
          offers: [],
          colors: [],
          sellers: [],
          smart: null,
          wishlist: [],
          recently_viewed: [],
        };
      }
      throw error;
    }

    // Try to parse extra fields from must_have_features[0]
    let extra: {
      rating?: number | null;
      availability?: string[] | null;
      offers?: string[] | null;
      colors?: string[] | null;
      sellers?: string[] | null;
      smart?: string | null;
      wishlist?: string[] | null;
      recently_viewed?: string[] | null;
    } = {};
    if (data.must_have_features && data.must_have_features.length > 0) {
      try {
        extra = JSON.parse(data.must_have_features[0]);
      } catch (e) {
        console.error("Failed to parse must_have_features metadata:", e);
      }
    }

    return {
      budget_min: data.budget_min,
      budget_max: data.budget_max,
      categories: data.categories || [],
      favorite_brands: data.favorite_brands || [],
      rating: extra.rating ?? 0,
      availability: extra.availability ?? [],
      offers: extra.offers ?? [],
      colors: extra.colors ?? [],
      sellers: extra.sellers ?? [],
      smart: extra.smart ?? null,
      wishlist: extra.wishlist ?? [],
      recently_viewed: extra.recently_viewed ?? [],
    };
  });

export const saveUserPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => PreferencesInputSchema.parse(input))
  .handler(async ({ data: { data }, context }) => {
    const { supabase, userId } = context;

    // Serialize extra fields into must_have_features[0]
    const extra = {
      rating: data.rating,
      availability: data.availability,
      offers: data.offers,
      colors: data.colors,
      sellers: data.sellers,
      smart: data.smart,
      wishlist: data.wishlist,
      recently_viewed: data.recently_viewed,
    };
    const serializedExtra = JSON.stringify(extra);

    const upsertData = {
      user_id: userId,
      budget_min: data.budget_min ?? null,
      budget_max: data.budget_max ?? null,
      categories: data.categories ?? [],
      favorite_brands: data.favorite_brands ?? [],
      must_have_features: [serializedExtra],
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("preferences")
      .upsert(upsertData, { onConflict: "user_id" });

    if (error) {
      throw error;
    }

    return { success: true };
  });
