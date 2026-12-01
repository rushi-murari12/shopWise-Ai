import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getUserPreferences, saveUserPreferences } from "@/lib/preferences.functions";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  Globe,
  Grid2x2,
  Image as ImageIcon,
  LayoutList,
  Loader2,
  Mic,
  Rows3,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { demoProducts, type DemoProduct } from "@/lib/demo-products";
import { searchLiveProducts, type LiveProduct } from "@/lib/firecrawl-search.functions";
import { fromDemoProduct, fromLiveProduct } from "@/lib/wishlist";
import { usePriceTracker, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { DiscoverNav, MobileTabBar } from "@/components/discover/DiscoverNav";
import { FilterPanel } from "@/components/discover/FilterPanel";
import { CompareTray } from "@/components/discover/CompareTray";
import { ComparisonView } from "@/components/discover/ComparisonView";
import { PriceTrackerPanel } from "@/components/discover/SavedPanels";
import { compareProducts } from "@/lib/compare.functions";
import type { ComparisonResult } from "@/lib/compare-core";
import { AssistantPanel, FloatingAssistantButton } from "@/components/discover/AssistantPanel";
import {
  LiveProductCard,
  ProductCard,
  ProductSkeleton,
  brandOf,
  money,
  type ViewMode,
} from "@/components/discover/ProductCard";
import {
  AiInsights,
  BestDeals,
  CategoryShowcase,
  EmptyState,
  RecentlyViewed,
  SectionHeading,
  Trending,
} from "@/components/discover/Sections";
import {
  countActive,
  emptyFilters,
  sortOptions,
  type DiscoverFilters,
  type SortOption,
} from "@/components/discover/filters";

import { z } from "zod";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/search")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Discover — Shopora" },
      {
        name: "description",
        content:
          "An AI shopping workspace to discover, compare and track products across stores with personalised recommendations.",
      },
      { property: "og:title", content: "Discover — Shopora" },
      {
        property: "og:description",
        content:
          "Discover products with AI: smart filters, instant comparison, live web results and price tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

const chips = [
  "Gaming Laptop",
  "Smartphones",
  "Smart Watches",
  "Headphones",
  "Cameras",
  "Monitors",
  "Sneakers",
  "Tablets",
];

const examples = [
  "Best gaming laptop under $1200",
  "iPhone with best camera",
  "Running shoes for beginners",
  "4K monitor for programming",
];

const trendingSearches = [
  "Noise cancelling headphones",
  "OLED monitor",
  "Budget flagship phone",
  "Air fryer deals",
];

const categoryMap: Record<string, string[]> = {
  Electronics: ["Audio", "Laptop", "Phone", "Tablet", "Wearable", "Smart Home"],
  Audio: ["Audio"],
  Laptops: ["Laptop"],
  Phones: ["Phone"],
  Tablets: ["Tablet"],
  Wearables: ["Wearable"],
  "Smart Home": ["Smart Home"],
  Accessories: ["Audio", "Wearable"],
};

const urlCategoryToFilter: Record<string, string> = {
  Audio: "Audio",
  Laptop: "Laptops",
  Laptops: "Laptops",
  Phone: "Phones",
  Phones: "Phones",
  Tablet: "Tablets",
  Tablets: "Tablets",
  Wearable: "Wearables",
  Wearables: "Wearables",
  "Smart Home": "Smart Home",
  Electronics: "Electronics",
  Accessories: "Accessories",
};

function DiscoverPage() {
  const { user } = Route.useRouteContext();
  const { q, category } = Route.useSearch();
  const { cacheProducts } = useShop();
  const { wishlistCount, isWishlisted, toggle: toggleWishlistItem } = useWishlist();
  const { tracked, track, setTarget, untrack } = usePriceTracker();

  const [query, setQuery] = useState(q ?? "");
  const [focused, setFocused] = useState(false);
  const [filters, setFilters] = useState<DiscoverFilters>(() => {
    const mapped = category ? urlCategoryToFilter[category] : undefined;
    return mapped ? { ...emptyFilters, categories: [mapped] } : emptyFilters;
  });
  const [sort, setSort] = useState<SortOption>("AI Recommended");
  const [view, setView] = useState<ViewMode>("grid");
  const [perPage, setPerPage] = useState("9");
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>(["macbook-air-m4", "pixel-10"]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantSeed, setAssistantSeed] = useState<string | undefined>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [liveProducts, setLiveProducts] = useState<LiveProduct[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [hasSearchedWeb, setHasSearchedWeb] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareData, setCompareData] = useState<ComparisonResult | null>(null);

  const [dbLoading, setDbLoading] = useState(true);
  const loadPrefs = useServerFn(getUserPreferences);
  const savePrefs = useServerFn(saveUserPreferences);
  const runLiveSearch = useServerFn(searchLiveProducts);
  const runCompare = useServerFn(compareProducts);

  // Cache demo products for seamless Product Details navigation
  useEffect(() => {
    cacheProducts(demoProducts.map(fromDemoProduct));
  }, [cacheProducts]);

  // Apply category search param if navigated from Home
  useEffect(() => {
    if (!category) return;
    const mapped = urlCategoryToFilter[category];
    if (mapped) {
      setFilters((f) => ({ ...f, categories: [mapped] }));
    }
  }, [category]);

  // Load filter & recent preferences from the database on mount
  useEffect(() => {
    let active = true;
    loadPrefs()
      .then((data) => {
        if (!active) return;
        if (data) {
          const urlCat = category ? urlCategoryToFilter[category] : undefined;
          setFilters({
            minPrice: data.budget_min ?? 0,
            maxPrice: data.budget_max ?? 5000,
            categories: urlCat ? [urlCat] : (data.categories ?? []),
            brands: data.favorite_brands ?? [],
            rating: data.rating ?? 0,
            availability: data.availability ?? [],
            offers: data.offers ?? [],
            colors: data.colors ?? [],
            sellers: data.sellers ?? [],
            smart: data.smart ?? null,
          });
          if (data.recently_viewed) {
            setRecent(data.recently_viewed);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load user preferences:", err);
      })
      .finally(() => {
        if (active) {
          setDbLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loadPrefs, category]);

  // Debounce saving filter & recent preferences (wishlist is persisted atomically by ShopProvider)
  useEffect(() => {
    if (dbLoading) return;

    const timer = setTimeout(() => {
      savePrefs({
        data: {
          budget_min: filters.minPrice,
          budget_max: filters.maxPrice,
          categories: filters.categories,
          favorite_brands: filters.brands,
          rating: filters.rating,
          availability: filters.availability,
          offers: filters.offers,
          colors: filters.colors,
          sellers: filters.sellers,
          smart: filters.smart,
          recently_viewed: recent,
        },
      }).catch((err) => {
        console.error("Failed to save user preferences:", err);
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [filters, recent, dbLoading, savePrefs]);

  // Run live search if search parameter `q` is provided
  useEffect(() => {
    if (q?.trim()) {
      setQuery(q);
      setHasSearchedWeb(true);
      setLiveLoading(true);
      runLiveSearch({ data: { query: q, limit: 12 } })
        .then((res) => {
          if (res.error) toast.error(res.error);
          setLiveProducts(res.products);
          cacheProducts(res.products.map(fromLiveProduct));
          if (!res.error && res.products.length === 0) toast.info("No live results found");
        })
        .catch((err) => {
          console.error(err);
          toast.error("Live search failed");
        })
        .finally(() => {
          setLiveLoading(false);
        });
    }
  }, [q, runLiveSearch, cacheProducts]);

  const userName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : (user.email?.split("@")[0] ?? "Shopper");
  const avatarUrl =
    typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined;

  async function fetchLive(overrideQuery?: string) {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery) {
      toast.info("Describe what you're looking for first");
      return;
    }
    setHasSearchedWeb(true);
    setLiveLoading(true);
    try {
      const res = await runLiveSearch({ data: { query: activeQuery, limit: 12 } });
      if (res.error) toast.error(res.error);
      setLiveProducts(res.products);
      cacheProducts(res.products.map(fromLiveProduct));
      if (!res.error && res.products.length === 0) toast.info("No live results found");
    } catch (err) {
      console.error(err);
      toast.error("Live search failed");
    } finally {
      setLiveLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const allowedCats = filters.categories.flatMap((c) => categoryMap[c] ?? []);
    let list = demoProducts.filter((p) => {
      if (p.price < filters.minPrice || p.price > filters.maxPrice) return false;
      if (filters.categories.length && !allowedCats.includes(p.category)) return false;
      if (filters.brands.length && !filters.brands.includes(brandOf(p))) return false;
      if (filters.rating > 0 && p.rating < filters.rating) return false;
      if (
        filters.availability.includes("Fast Delivery") &&
        !["Today", "Tomorrow"].includes(p.delivery)
      )
        return false;
      if (filters.offers.includes("Discounts") && !p.originalPrice) return false;
      if (terms.length) {
        const hay =
          `${p.name} ${p.category} ${p.verdict} ${p.strengths.join(" ")} ${brandOf(p)}`.toLowerCase();
        if (!terms.some((t) => hay.includes(t))) return false;
      }
      return true;
    });

    const sorters: Record<SortOption, (a: DemoProduct, b: DemoProduct) => number> = {
      "AI Recommended": (a, b) => b.match - a.match,
      Newest: (a, b) => b.reviews - a.reviews,
      Popularity: (a, b) => b.reviews - a.reviews,
      "Price: Low to High": (a, b) => a.price - b.price,
      "Price: High to Low": (a, b) => b.price - a.price,
      "Highest Rated": (a, b) => b.rating - a.rating,
      "Best Deals": (a, b) =>
        (b.originalPrice ?? b.price) - b.price - ((a.originalPrice ?? a.price) - a.price),
    };
    const smartSort: Record<string, (a: DemoProduct, b: DemoProduct) => number> = {
      "Lowest Price": (a, b) => a.price - b.price,
      "Highest Rated": (a, b) => b.rating - a.rating,
      "Most Popular": (a, b) => b.reviews - a.reviews,
      "Best Value": (a, b) => b.match / b.price - a.match / a.price,
    };
    list = [...list].sort(
      filters.smart && smartSort[filters.smart] ? smartSort[filters.smart] : sorters[sort],
    );
    return list.slice(0, Number(perPage));
  }, [filters, perPage, query, sort]);

  const comparedProducts = useMemo(() => {
    return compare
      .map((id) => {
        const demo = demoProducts.find((p) => p.id === id);
        if (demo) return demo;
        const live = liveProducts.find((p) => p.id === id);
        if (live) {
          return {
            id: live.id,
            name: live.name,
            price: live.price ?? 0,
            image: live.image ?? "",
            retailer: live.retailer,
            delivery: "Standard",
            category: "Live Search",
            rating: 0,
            reviews: 0,
            match: 100,
            priceTrend: "Stable",
            verdict: live.description || "",
            strengths: [],
            accent: "",
          } as DemoProduct;
        }
        return undefined;
      })
      .filter(Boolean) as DemoProduct[];
  }, [compare, liveProducts]);

  const recentProducts = recent
    .map((id) => demoProducts.find((p) => p.id === id))
    .filter(Boolean) as DemoProduct[];

  const trackedItems = useMemo(
    () =>
      tracked
        .map((item) => {
          const product = demoProducts.find((p) => p.id === item.id);
          return product ? { item, product } : null;
        })
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry)),
    [tracked],
  );

  const avgSpend = Math.round(demoProducts.reduce((t, p) => t + p.price, 0) / demoProducts.length);

  function toggleCompare(p: DemoProduct) {
    setCompare((c) => {
      if (c.includes(p.id)) return c.filter((i) => i !== p.id);
      if (c.length >= 4) {
        toast.info("You can compare up to four products");
        return c;
      }
      toast.success("Added to comparison", { description: p.name });
      return [...c, p.id];
    });
  }

  const sanitizeCompareInput = (products: DemoProduct[]) => {
    return products.map(({ icon, verdict, ...rest }) => ({
      ...rest,
      description: verdict,
    }));
  };

  async function handleCompare() {
    if (comparedProducts.length < 2) {
      toast.info("Please select at least two products to compare");
      return;
    }
    setCompareOpen(true);
    setCompareLoading(true);
    try {
      const sanitized = sanitizeCompareInput(comparedProducts);
      const res = await runCompare({ data: { products: sanitized } });
      setCompareData(res);
    } catch (err) {
      console.error("Comparison failed:", err);
      toast.error("Failed to generate comparison result");
      setCompareOpen(false);
    } finally {
      setCompareLoading(false);
    }
  }

  async function handleSwap() {
    if (comparedProducts.length < 2) return;
    setCompareLoading(true);
    try {
      const swapped = [...compare].reverse();
      setCompare(swapped);
      const swappedProducts = swapped
        .map((id) => {
          const demo = demoProducts.find((p) => p.id === id);
          if (demo) return demo;
          const live = liveProducts.find((p) => p.id === id);
          if (live) {
            return {
              id: live.id,
              name: live.name,
              price: live.price ?? 0,
              image: live.image ?? "",
              retailer: live.retailer,
              delivery: "Standard",
              category: "Live Search",
              rating: 0,
              reviews: 0,
              match: 100,
              priceTrend: "Stable",
              verdict: live.description || "",
              strengths: [],
              accent: "",
            } as DemoProduct;
          }
          return undefined;
        })
        .filter(Boolean) as DemoProduct[];

      const sanitized = sanitizeCompareInput(swappedProducts);
      const res = await runCompare({
        data: {
          products: sanitized,
        },
      });
      setCompareData(res);
    } catch (err) {
      console.error("Failed to swap:", err);
      toast.error("Failed to swap comparison");
    } finally {
      setCompareLoading(false);
    }
  }

  function handleClear() {
    setCompare([]);
    setCompareOpen(false);
    setCompareData(null);
  }

  function markViewed(p: DemoProduct) {
    setRecent((c) => [p.id, ...c.filter((i) => i !== p.id)].slice(0, 6));
  }

  const gridCols =
    view === "list"
      ? "grid-cols-1"
      : view === "compact"
        ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  const activeFilterCount = countActive(filters);

  return (
    <div className="relative min-h-screen bg-background pb-28">
      <div className="pointer-events-none fixed inset-0 bg-mesh opacity-40" />

      <div className="relative">
        <DiscoverNav
          userName={userName}
          avatarUrl={avatarUrl}
          onScrollToCompare={() => gridRef.current?.scrollIntoView({ behavior: "smooth" })}
          onOpenTracker={() => setTrackerOpen(true)}
          searchValue={query}
          onSearchChange={setQuery}
          onSearchSubmit={(val) => void fetchLive(val)}
        />

        {/* Hero Search Section */}
        <section className="mx-auto max-w-4xl px-4 pb-8 pt-10 text-center sm:pt-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Discovery & Live Comparison
          </span>
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
            Discover your perfect product <span className="text-gradient">with AI</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm text-muted-foreground sm:text-base">
            Search live across online retailers, compare specs side-by-side, and save favorites to
            your wishlist.
          </p>

          {/* Search bar */}
          <div className="relative mx-auto mt-7 max-w-3xl">
            <div
              className={`flex items-center gap-2 rounded-2xl border bg-card p-1.5 transition-all duration-200 ${
                focused
                  ? "border-primary/60 shadow-glow ring-2 ring-primary/20"
                  : "border-border shadow-soft"
              }`}
            >
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                onKeyDown={(e) => e.key === "Enter" && void fetchLive()}
                placeholder="Describe what you're looking for (e.g. ANC headphones under $350)…"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                aria-label="Voice search"
                onClick={() => toast.info("Voice search is coming soon")}
                className="hidden h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground sm:grid"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Image search"
                onClick={() => toast.info("Image search is coming soon")}
                className="hidden h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground sm:grid"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="AI assistant"
                onClick={() => {
                  setAssistantSeed(query || undefined);
                  setAssistantOpen(true);
                }}
                className="grid h-9 w-9 place-items-center rounded-xl text-primary hover:bg-muted"
              >
                <Bot className="h-4 w-4" />
              </button>
              <Button
                type="button"
                onClick={() => void fetchLive()}
                disabled={liveLoading}
                className="shrink-0 rounded-xl bg-gradient-brand px-4 text-white hover:opacity-90"
              >
                {liveLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Globe className="h-4 w-4" />
                )}
                <span className="ml-1.5 hidden sm:inline">Live Search</span>
              </Button>
            </div>

            <AnimatePresence>
              {focused && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-border bg-card p-4 text-left shadow-soft"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Try an example
                  </p>
                  <div className="mt-2 flex flex-col gap-1">
                    {examples.map((e) => (
                      <button
                        type="button"
                        key={e}
                        onMouseDown={() => setQuery(e)}
                        className="rounded-lg px-2 py-1.5 text-left text-sm text-foreground hover:bg-muted"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Trending searches
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trendingSearches.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onMouseDown={() => setQuery(t)}
                        className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {chips.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setQuery(c)}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* Workspace */}
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[270px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)]">
              <FilterPanel filters={filters} setFilters={setFilters} />
            </div>
          </aside>

          <main className="min-w-0 space-y-10">
            {/* AI recommendation banner */}
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-violet/10 p-5">
              <div className="flex flex-wrap items-center gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-brand text-white shadow-sm">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold sm:text-base">
                    Curated picks tailored to your saved budget and preferences
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    High ratings, verified sellers, and real-time multi-store comparison ready.
                  </p>
                </div>
                <Badge className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground border border-border">
                  AI Match Enabled
                </Badge>
              </div>
            </div>

            {/* Active filter pills */}
            {(activeFilterCount > 0 || query.trim()) && (
              <div className="flex flex-wrap items-center gap-2">
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setHasSearchedWeb(false);
                      setLiveProducts([]);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                  >
                    Query: “{query.trim()}” <X className="h-3 w-3" />
                  </button>
                )}
                {filters.categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        categories: f.categories.filter((c) => c !== cat),
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
                  >
                    {cat} <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                ))}
                {filters.brands.map((b) => (
                  <button
                    type="button"
                    key={b}
                    onClick={() =>
                      setFilters((f) => ({ ...f, brands: f.brands.filter((x) => x !== b) }))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
                  >
                    {b} <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                ))}
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters(emptyFilters)}
                    className="text-xs font-medium text-muted-foreground underline hover:text-foreground"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            )}

            {/* Toolbar */}
            <div ref={gridRef} className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                className="rounded-xl lg:hidden"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="mr-1.5 h-4 w-4" /> Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1.5 font-bold text-primary">{activeFilterCount}</span>
                )}
              </Button>
              <p className="mr-auto text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{filtered.length}</span> curated
                results
              </p>

              <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                <SelectTrigger className="h-9 w-[170px] rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={perPage} onValueChange={setPerPage}>
                <SelectTrigger className="h-9 w-[96px] rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["6", "9", "12"].map((n) => (
                    <SelectItem key={n} value={n}>
                      {n} / page
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex items-center gap-0.5 rounded-xl border border-border bg-card p-1">
                {(
                  [
                    ["grid", Grid2x2],
                    ["list", LayoutList],
                    ["compact", Rows3],
                  ] as const
                ).map(([mode, Icon]) => (
                  <button
                    type="button"
                    key={mode}
                    aria-label={`${mode} view`}
                    onClick={() => setView(mode)}
                    className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${
                      view === mode
                        ? "bg-gradient-brand text-white"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Curated Grid */}
            {liveLoading && !hasSearchedWeb ? (
              <div className={`grid gap-5 ${gridCols}`}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                onAsk={() => setAssistantOpen(true)}
                onReset={() => {
                  setFilters(emptyFilters);
                  setQuery("");
                }}
              />
            ) : (
              <div className={`grid gap-5 ${gridCols}`}>
                {filtered.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    index={i}
                    view={view}
                    wishlisted={isWishlisted(p.id)}
                    compared={compare.includes(p.id)}
                    onWishlist={() => void toggleWishlistItem(fromDemoProduct(p))}
                    onCompare={() => toggleCompare(p)}
                    onTrack={() => {
                      const target = Math.max(1, Math.round(p.price * 0.9));
                      track(p.id, target);
                      toast.success("Price tracking enabled", {
                        description: `${p.name} · Alert below ${money(target)}`,
                      });
                    }}
                    onQuickView={() => markViewed(p)}
                    onAsk={() => {
                      setAssistantSeed(`Tell me more about the ${p.name}.`);
                      setAssistantOpen(true);
                    }}
                  />
                ))}
              </div>
            )}

            {/* Live web results */}
            {hasSearchedWeb && (
              <section>
                <SectionHeading
                  title="Live from the web"
                  subtitle={`Real listings for “${query}”`}
                />
                {liveLoading ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <ProductSkeleton key={i} />
                    ))}
                  </div>
                ) : liveProducts.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                    No live results yet — try another phrasing.
                  </p>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {liveProducts.map((p, i) => (
                      <LiveProductCard
                        key={p.url}
                        product={p}
                        index={i}
                        compared={compare.includes(p.id)}
                        onCompare={() =>
                          toggleCompare({
                            id: p.id,
                            name: p.name,
                            price: p.price ?? 0,
                            image: p.image ?? "",
                            retailer: p.retailer,
                            delivery: "Standard",
                            category: "Live Search",
                            rating: 0,
                            reviews: 0,
                            match: 100,
                            priceTrend: "Stable",
                            verdict: p.description || "",
                            strengths: [],
                            accent: "",
                          })
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            <RecentlyViewed
              products={recentProducts}
              onCompare={toggleCompare}
              comparedIds={compare}
            />
            <Trending products={demoProducts} />
            <CategoryShowcase
              active={filters.categories}
              counts={Object.fromEntries(
                Object.entries(categoryMap).map(([label, cats]) => [
                  label,
                  demoProducts.filter((p) => cats.includes(p.category)).length,
                ]),
              )}
              onPick={(label) => {
                const isActive = filters.categories.includes(label);
                setFilters((f) => ({
                  ...f,
                  minPrice: emptyFilters.minPrice,
                  maxPrice: emptyFilters.maxPrice,
                  categories: isActive ? [] : [label],
                }));
                setQuery("");
                setHasSearchedWeb(false);
                setLiveProducts([]);
                if (!isActive) toast.success(`Showing ${label}`);
                requestAnimationFrame(() =>
                  gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
                );
              }}
            />

            <BestDeals products={demoProducts} />
            <AiInsights watched={wishlistCount + recent.length} avgSpend={avgSpend} />
          </main>
        </div>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left" className="w-[88vw] max-w-sm p-3">
          <FilterPanel
            filters={filters}
            setFilters={setFilters}
            onClose={() => setFiltersOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <PriceTrackerPanel
        open={trackerOpen}
        onOpenChange={setTrackerOpen}
        items={trackedItems}
        onUntrack={untrack}
        onTargetChange={setTarget}
      />

      <CompareTray
        products={comparedProducts}
        onRemove={(id) => setCompare((c) => c.filter((i) => i !== id))}
        onCompare={handleCompare}
      />
      <ComparisonView
        open={compareOpen}
        onOpenChange={setCompareOpen}
        loading={compareLoading}
        data={compareData}
        onSwap={handleSwap}
        onClear={handleClear}
      />
      <FloatingAssistantButton onClick={() => setAssistantOpen(true)} />
      <AssistantPanel open={assistantOpen} onOpenChange={setAssistantOpen} seed={assistantSeed} />
      <MobileTabBar onAsk={() => setAssistantOpen(true)} />
    </div>
  );
}
