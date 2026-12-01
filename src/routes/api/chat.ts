import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, isStepCount, streamText, tool, type UIMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { searchLiveProducts } from "@/lib/firecrawl-search.functions";
import { formatGeminiError, getGeminiApiKey, getGeminiModelId } from "@/lib/gemini-errors";
import type { Database } from "@/integrations/supabase/types";

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => {
        headers.set(key, value);
      });
    }

    if (
      isNewSupabaseApiKey(supabaseKey) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }

    headers.set("apikey", supabaseKey);

    if (typeof Request !== "undefined" && input instanceof Request) {
      const clonedRequest = input.clone();
      const newInit: RequestInit = {
        ...init,
        method: clonedRequest.method,
        headers,
      };

      if (clonedRequest.method !== "GET" && clonedRequest.method !== "HEAD") {
        newInit.body = clonedRequest.body;
        if (clonedRequest.body) {
          (newInit as any).duplex = "half";
        }
      }

      return fetch(new Request(clonedRequest.url, newInit));
    }

    return fetch(input, {
      ...init,
      headers,
    });
  };
}

async function getAuthenticatedSupabase(request: Request) {
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const SUPABASE_PUBLISHABLE_KEY =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Response("Supabase not configured", {
      status: 500,
    });
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Response("Unauthorized", {
      status: 401,
    });
  }

  const token = authHeader.replace("Bearer ", "");

  if (!token || token.split(".").length !== 3) {
    throw new Response("Unauthorized", {
      status: 401,
    });
  }

  const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: {
      fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getClaims(token);

  if (error || !data?.claims?.sub) {
    throw new Response("Unauthorized", {
      status: 401,
    });
  }

  return {
    supabase,
    userId: data.claims.sub as string,
  };
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          let payload: { messages?: unknown };
          try {
            payload = (await request.json()) as { messages?: unknown };
          } catch {
            return new Response("Malformed JSON request body.", {
              status: 400,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }

          const { messages } = payload;

          if (!Array.isArray(messages) || messages.length === 0) {
            return new Response("Messages array is required.", {
              status: 400,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }

          // -----------------------------------------
          // AUTHENTICATION
          // -----------------------------------------

          const { supabase, userId } = await getAuthenticatedSupabase(request);

          // -----------------------------------------
          // GEMINI
          // -----------------------------------------

          const geminiKey = getGeminiApiKey();

          if (!geminiKey) {
            console.error("Gemini API key is missing");

            return new Response(
              "Missing Gemini API key. Add a valid GEMINI_API_KEY to your server environment.",
              {
                status: 500,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              },
            );
          }

          const google = createGoogleGenerativeAI({
            apiKey: geminiKey,
          });

          const model = google(getGeminiModelId());

          // -----------------------------------------
          // USER PREFERENCES
          // -----------------------------------------

          const { data: preferences } = await supabase
            .from("preferences")
            .select(
              `
                budget_min,
                budget_max,
                categories,
                favorite_brands,
                must_have_features,
                sustainability_priority,
                prefer_deals
                `,
            )
            .eq("user_id", userId)
            .maybeSingle();

          // -----------------------------------------
          // USER PROFILE
          // -----------------------------------------

          const { data: profile } = await supabase
            .from("profiles")
            .select("plan, full_name")
            .eq("user_id", userId)
            .maybeSingle();

          const plan = profile?.plan ?? "free";

          // -----------------------------------------
          // PERSONALIZATION
          // -----------------------------------------

          const budgetHint = preferences?.budget_max
            ? `The user's maximum budget is approximately $${preferences.budget_max}.`
            : "The user has not specified a maximum budget.";

          const prefsText = [
            preferences?.categories?.length
              ? `Interested categories: ${preferences.categories.join(", ")}.`
              : "",

            preferences?.favorite_brands?.length
              ? `Preferred brands: ${preferences.favorite_brands.join(", ")}.`
              : "",

            preferences?.must_have_features?.length
              ? `Must-have features: ${preferences.must_have_features.join(", ")}.`
              : "",

            preferences?.sustainability_priority
              ? "Prioritize sustainable products when relevant."
              : "",

            preferences?.prefer_deals ? "The user prefers deals and good value." : "",
          ]
            .filter(Boolean)
            .join(" ");

          // -----------------------------------------
          // SYSTEM PROMPT
          // -----------------------------------------

          const systemPrompt = `
You are Shopora, an intelligent AI shopping assistant.

Your job is to help users:

- Find products
- Compare products
- Find good deals
- Compare prices
- Understand product specifications
- Recommend products
- Explain pros and cons
- Make purchasing decisions
- Find live products from online retailers

USER INFORMATION

Plan: ${plan}

${budgetHint}

${prefsText}

IMPORTANT RULES

1. Never invent product prices.
2. Never invent retailer information.
3. Never claim that a product is available unless search results provide evidence.
4. When the user asks for current products, prices, sellers or deals, use the search_products tool.
5. When the user asks to compare products, use compare_products.
6. Clearly explain trade-offs.
7. Respect the user's budget and saved preferences.
8. If information is unavailable, say "Not Available".
9. Keep answers clear, user-friendly, and actionable.
10. Be conversational, helpful, and warm. Use emojis naturally to structure your replies and make them friendly.
11. Structure your answers with clear headings, bullet points, and highlight features (like deals or major specifications) using bold text to make it easy to scan.

PRODUCT SEARCH

Use search_products when the user asks things like:

"Find me headphones under $200"

"Best laptops for coding"

"Find Nike shoes"

"Show me Samsung phones"

"Find cheap gaming monitors"

COMPARISON

If the user asks:

"Compare iPhone 17 and Samsung S26"

you MUST use compare_products.

Then provide:

1. Comparison table
2. Price comparison
3. Important specifications
4. Pros and cons
5. Best value
6. Best overall
7. Recommendation based on user preferences

Do not make up specifications that aren't present in the search results.

If the user asks to compare only one product, ask for the second product.

Be concise but useful.
`;

          // -----------------------------------------
          // AI RESPONSE
          // -----------------------------------------

          let modelMessages;
          try {
            modelMessages = await convertToModelMessages(messages as UIMessage[]);
          } catch (err) {
            console.error("Malformed chat messages:", err);
            return new Response("Invalid chat message format.", {
              status: 400,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }

          const result = streamText({
            model,
            system: systemPrompt,
            stopWhen: isStepCount(5),
            messages: modelMessages,
            onError: ({ error }) => {
              console.error("Gemini streamText error:", formatGeminiError(error));
            },

            tools: {
              // -------------------------------------
              // SEARCH PRODUCTS
              // -------------------------------------

              search_products: tool({
                description: "Search live products across online retailers.",

                inputSchema: z.object({
                  query: z.string().describe("The product search query."),

                  max_price_usd: z.number().optional().describe("Maximum price in USD."),
                }),

                execute: async ({ query, max_price_usd }) => {
                  try {
                    const result = await searchLiveProducts({
                      data: {
                        query,
                        limit: 8,
                      },
                    });

                    if (result.error) {
                      return {
                        products: [],
                        error: result.error,
                      };
                    }

                    let products = result.products;

                    if (max_price_usd !== undefined) {
                      products = products.filter(
                        (product) => product.price === null || product.price <= max_price_usd,
                      );
                    }

                    return {
                      products,
                    };
                  } catch (error) {
                    console.error("Product search error:", error);

                    return {
                      products: [],
                      error: "Unable to search products right now.",
                    };
                  }
                },
              }),

              // -------------------------------------
              // COMPARE PRODUCTS
              // -------------------------------------

              compare_products: tool({
                description:
                  "Search for 2 to 4 products separately and return live retailer listings for comparison.",

                inputSchema: z.object({
                  products: z.array(z.string()).min(2).max(4).describe("Product names to compare."),
                }),

                execute: async ({ products }) => {
                  const results = await Promise.all(
                    products.map(async (productName) => {
                      try {
                        const result = await searchLiveProducts({
                          data: {
                            query: `${productName} price buy`,
                            limit: 5,
                          },
                        });

                        return {
                          productName,
                          products: result.products,
                          error: result.error ?? null,
                        };
                      } catch {
                        return {
                          productName,
                          products: [],
                          error: "Search failed",
                        };
                      }
                    }),
                  );

                  return {
                    comparison: results,
                    userPreferences: preferences ?? null,
                  };
                },
              }),

              // -------------------------------------
              // GET PREFERENCES
              // -------------------------------------

              get_preferences: tool({
                description: "Get the user's saved shopping preferences.",

                inputSchema: z.object({}),

                execute: async () => {
                  return {
                    preferences: preferences ?? null,
                  };
                },
              }),
            },
          });

          return result.toUIMessageStreamResponse({
            originalMessages: messages as UIMessage[],
            onError: (error) => {
              const message = formatGeminiError(error);
              console.error("Chat stream error:", message);
              return message;
            },
          });
        } catch (error) {
          if (error instanceof Response) {
            return error;
          }

          const message = formatGeminiError(error);
          console.error("Chat API error:", message, error);

          return new Response(message, {
            status: 500,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      },
    },
  },
});
