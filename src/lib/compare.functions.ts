import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { searchLiveProducts } from "@/lib/firecrawl-search.functions";
import {
  baseProduct,
  buildComparePrompt,
  cheapestOfferOf,
  clean,
  cleanList,
  CompareInputSchema,
  extractJson,
  isTrustedUrl,
  preferencesText,
  withDerivedHighlights,
  type CompareHighlight,
  type CompareOffer,
  type ComparisonResult,
} from "@/lib/compare-core";

export const compareProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CompareInputSchema.parse(input))
  .handler(async ({ data, context }): Promise<ComparisonResult> => {
    const { supabase, userId } = context;
    const products = data.products.map(baseProduct);

    // Multi-retailer offers through the existing Firecrawl search (best effort).
    await Promise.all(
      data.products.map(async (seed, i) => {
        try {
          const res = await searchLiveProducts({
            data: { query: `${seed.name} price buy`, limit: 5 },
          });
          const offers: CompareOffer[] = (res.products ?? []).map((p) => ({
            retailer: p.retailer,
            price: p.price,
            currency: p.currency,
            url: p.url,
            trusted: isTrustedUrl(p.url),
          }));
          products[i].offers = [
            ...offers.filter((o) => o.price != null),
            ...offers.filter((o) => o.price == null),
          ].slice(0, 5);
          if (!products[i].image) {
            products[i].image = res.products?.find((p) => p.image)?.image ?? null;
          }
        } catch {
          // Comparison still renders without live offers.
        }
      }),
    );

    const { data: preferences } = await supabase
      .from("preferences")
      .select(
        "budget_min, budget_max, categories, favorite_brands, must_have_features, sustainability_priority, prefer_deals",
      )
      .eq("user_id", userId)
      .maybeSingle();

    let aiError: string | null = null;
    let highlights: CompareHighlight[] = [];
    let recommendation = "";
    let bestOverallId: string | null = null;

    const key = process.env["GOOGLE_GEMINI_API_KEY"];
    if (!key) {
      aiError = "AI insights are not configured (Missing GOOGLE_GEMINI_API_KEY).";
    } else {
      try {
        const google = createGoogleGenerativeAI({ apiKey: key });
        const result = streamText({
          model: google("gemini-2.0-flash"),
          prompt: buildComparePrompt(products, preferencesText(preferences)),
        });
        const parsed = extractJson(await result.text) as {
          products?: Array<Record<string, unknown>>;
          highlights?: Array<Record<string, unknown>>;
          bestOverallId?: string;
          recommendation?: string;
        } | null;

        if (!parsed) {
          aiError = "The AI comparison could not be parsed — showing the data we have.";
        } else {
          for (const entry of parsed.products ?? []) {
            const id = clean(entry["id"], "");
            const target =
              products.find((p) => p.id === id) ??
              products.find((p) => p.name === clean(entry["name"], ""));
            if (!target) continue;
            if (target.brand === "Not Available") target.brand = clean(entry["brand"]);
            if (target.description === "Not Available")
              target.description = clean(entry["description"]);
            target.warranty = clean(entry["warranty"]);
            target.returnPolicy = clean(entry["returnPolicy"]);
            target.availability = clean(entry["availability"], target.availability);
            const feats = cleanList(entry["keyFeatures"], 6);
            if (feats.length) target.keyFeatures = feats;
            target.pros = cleanList(entry["pros"], 5);
            target.cons = cleanList(entry["cons"], 5);
            const specs = entry["specs"];
            if (specs && typeof specs === "object") {
              for (const [k, raw] of Object.entries(specs as Record<string, unknown>)) {
                const key = k.trim();
                if (!key) continue;
                target.specs[key] = clean(raw);
              }
            }
          }

          highlights = (parsed.highlights ?? [])
            .map((h) => ({
              label: clean(h["label"], ""),
              emoji: clean(h["emoji"], "🏅"),
              productId: clean(h["productId"], ""),
              reason: clean(h["reason"], ""),
            }))
            .filter((h) => h.label && products.some((p) => p.id === h.productId));
          recommendation = clean(parsed.recommendation, "");
          bestOverallId = clean(parsed.bestOverallId, "") || null;
        }
      } catch (err) {
        console.error("compareProducts AI error", err);
        const message = err instanceof Error ? err.message : "";
        aiError = /429/.test(message)
          ? "AI is rate limited right now — retry in a moment."
          : /402/.test(message)
            ? "AI credits are exhausted. Add credits to re-enable AI insights."
            : "AI insights are unavailable right now — showing the data we have.";
      }
    }

    return {
      products,
      highlights: withDerivedHighlights(highlights, products),
      recommendation,
      bestOverallId,
      cheapestOffer: cheapestOfferOf(products),
      aiError,
    };
  });
