import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getUserPreferences, saveUserPreferences } from "@/lib/preferences.functions";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  ExternalLink,
  GitCompare,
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
import { compareProducts } from "@/lib/compare.functions";
import type { ComparisonResult } from "@/lib/compare-core";
import { AssistantPanel, FloatingAssistantButton } from "@/components/discover/AssistantPanel";
import {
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
});

export const Route = createFileRoute("/_authenticated/search")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Discover — ShopWise AI" },
      {
        name: "description",
        content:
          "An AI shopping workspace to discover, compare and track products across stores with personalised recommendations.",
      },
      { property: "og:title", content: "Discover — ShopWise AI" },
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
  "Best gaming laptop under ₹80,000",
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

function DiscoverPage() {
  const { user } = Route.useRouteContext();
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q ?? "");
  const [focused, setFocused] = useState(false);
  const [filters, setFilters] = useState<DiscoverFilters>(emptyFilters);
  const [sort, setSort] = useState<SortOption>("AI Recommended");
  const [view, setView] = useState<ViewMode>("grid");
  const [perPage, setPerPage] = useState("9");
  const [wishlist, setWishlist] = useState<string[]>(["sony-wh-1000xm5"]);
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>(["macbook-air-m4", "pixel-10"]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantSeed, setAssistantSeed] = useState<string | undefined>();
  const [filtersOpen, setFiltersOpen] = useState(false);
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

  // Load preferences from the database on mount
  useEffect(() => {
    let active = true;
    loadPrefs()
      .then((data) => {
        if (!active) return;
        if (data) {
          setFilters({
            minPrice: data.budget_min ?? 0,
            maxPrice: data.budget_max ?? 2000,
            categories: data.categories ?? [],
            brands: data.favorite_brands ?? [],
            rating: data.rating ?? 0,
            availability: data.availability ?? [],
            offers: data.offers ?? [],
            colors: data.colors ?? [],
            sellers: data.sellers ?? [],
            smart: data.smart ?? null,
          });
          if (data.wishlist) {
            setWishlist(data.wishlist);
          }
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
  }, [loadPrefs]);

  // Debounce saving user preferences to the database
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
          wishlist,
          recently_viewed: recent,
        },
      }).catch((err) => {
        console.error("Failed to save user preferences:", err);
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [filters, wishlist, recent, dbLoading, savePrefs]);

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
  }, [q, runLiveSearch]);

  const userName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : (user.email?.split("@")[0] ?? "Shopper");
  const avatarUrl =
    typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined;

  async function fetchLive() {
    if (!query.trim()) {
      toast.info("Describe what you're looking for first");
      return;
    }
    setHasSearchedWeb(true);
    setLiveLoading(true);
    try {
      const res = await runLiveSearch({ data: { query, limit: 12 } });
      if (res.error) toast.error(res.error);
      setLiveProducts(res.products);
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
  const avgSpend = Math.round(demoProducts.reduce((t, p) => t + p.price, 0) / demoProducts.length);

  function toggleWishlist(p: DemoProduct) {
    setWishlist((c) => {
      const on = c.includes(p.id);
      toast[on ? "info" : "success"](on ? "Removed from wishlist" : "Added to wishlist", {
        description: p.name,
      });
      return on ? c.filter((i) => i !== p.id) : [...c, p.id];
    });
  }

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
      description: verdict, // Map verdict to description for the backend schema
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

  return (
    <div className="relative min-h-screen bg-background pb-32">
      <div className="pointer-events-none fixed inset-0 bg-mesh opacity-60" />

      <div className="relative">
        <DiscoverNav
          userName={userName}
          avatarUrl={avatarUrl}
          onScrollToCompare={() => gridRef.current?.scrollIntoView({ behavior: "smooth" })}
        />

        {/* Hero */}
        <section className="mx-auto max-w-4xl px-4 pb-8 pt-14 text-center sm:pt-20">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" /> AI discovery workspace
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
          >
            Discover your perfect product <span className="text-gradient">with AI</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.6 }}
            className="mx-auto mt-4 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg"
          >
            Search smarter, compare instantly, and receive personalised AI-powered recommendations
            from multiple stores.
          </motion.p>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.6 }}
            className="relative mx-auto mt-8 max-w-3xl"
          >
            <div
              className={`glass relative flex items-center gap-2 rounded-[20px] p-2 transition-all duration-300 ${
                focused ? "shadow-glow ring-2 ring-primary/40" : "shadow-soft"
              }`}
            >
              <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                onKeyDown={(e) => e.key === "Enter" && fetchLive()}
                placeholder="Describe what you're looking for..."
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground sm:text-base"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear"
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                aria-label="Voice search"
                onClick={() => toast.info("Voice search is coming soon")}
                className="hidden h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground sm:grid"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button
                aria-label="Image search"
                onClick={() => toast.info("Image search is coming soon")}
                className="hidden h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground sm:grid"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
              <button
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
                onClick={fetchLive}
                disabled={liveLoading}
                className="shrink-0 rounded-xl bg-gradient-brand px-4 text-primary-foreground hover:opacity-90"
              >
                {liveLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Globe className="h-4 w-4" />
                )}
                <span className="ml-1.5 hidden sm:inline">Search</span>
              </Button>
            </div>

            <AnimatePresence>
              {focused && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="glass absolute inset-x-0 top-full z-30 mt-2 rounded-[20px] p-4 text-left shadow-soft"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Try an example
                  </p>
                  <div className="mt-2 flex flex-col gap-1">
                    {examples.map((e) => (
                      <button
                        key={e}
                        onMouseDown={() => setQuery(e)}
                        className="rounded-lg px-2 py-1.5 text-sm text-foreground hover:bg-muted"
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
                        key={t}
                        onMouseDown={() => setQuery(t)}
                        className="rounded-full border border-border bg-background/50 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-5 flex flex-wrap justify-center gap-2"
          >
            {chips.map((c) => (
              <button
                key={c}
                onClick={() => setQuery(c)}
                className="rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-foreground"
              >
                {c}
              </button>
            ))}
          </motion.div>
        </section>

        {/* Workspace */}
        <div className="mx-auto grid max-w-[1600px] gap-6 px-4 pb-16 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)]">
              <FilterPanel filters={filters} setFilters={setFilters} />
            </div>
          </aside>

          <main className="min-w-0 space-y-10">
            {/* AI recommendation banner */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-[20px] border border-border/60 bg-gradient-to-br from-primary/15 via-card/60 to-violet/10 p-5 backdrop-blur-xl"
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground shadow-glow">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold sm:text-base">
                    Based on your browsing history, AI recommends these picks with the best value
                    for money.
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Reason: high ratings, recent price drops and strong long-term value in your
                    budget.
                  </p>
                </div>
                <Badge className="rounded-full bg-background/70 px-3 py-1 text-xs font-semibold text-foreground">
                  Confidence 93%
                </Badge>
              </div>
            </motion.div>

            {/* Toolbar */}
            <div ref={gridRef} className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                className="rounded-xl lg:hidden"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="mr-1.5 h-4 w-4" /> Filters
                {countActive(filters) > 0 && (
                  <span className="ml-1.5 text-primary">{countActive(filters)}</span>
                )}
              </Button>
              <p className="mr-auto text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{filtered.length}</span> curated
                results
              </p>

              <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                <SelectTrigger className="h-9 w-[170px] rounded-xl">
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
                <SelectTrigger className="h-9 w-[92px] rounded-xl">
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

              <div className="glass flex items-center gap-0.5 rounded-xl p-1">
                {(
                  [
                    ["grid", Grid2x2],
                    ["list", LayoutList],
                    ["compact", Rows3],
                  ] as const
                ).map(([mode, Icon]) => (
                  <button
                    key={mode}
                    aria-label={`${mode} view`}
                    onClick={() => setView(mode)}
                    className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${
                      view === mode
                        ? "bg-gradient-brand text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {liveLoading ? (
              <div className={`grid gap-5 ${gridCols}`}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                onAsk={() => setAssistantOpen(true)}
                onReset={() => setFilters(emptyFilters)}
              />
            ) : (
              <motion.div layout className={`grid gap-5 ${gridCols}`}>
                <AnimatePresence mode="popLayout">
                  {filtered.map((p, i) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      index={i}
                      view={view}
                      wishlisted={wishlist.includes(p.id)}
                      compared={compare.includes(p.id)}
                      onWishlist={() => toggleWishlist(p)}
                      onCompare={() => toggleCompare(p)}
                      onTrack={() => toast.success("Price tracking on", { description: p.name })}
                      onQuickView={() => {
                        markViewed(p);
                        toast.info(p.name, { description: `${money(p.price)} · ${p.verdict}` });
                      }}
                      onAsk={() => {
                        setAssistantSeed(`Tell me more about the ${p.name}.`);
                        setAssistantOpen(true);
                      }}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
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
                  <p className="text-sm text-muted-foreground">
                    No live results yet — try another phrasing.
                  </p>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {liveProducts.map((p, i) => {
                      const isCompared = compare.includes(p.id);
                      return (
                        <motion.div
                          key={p.url}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          whileHover={{ y: -5 }}
                          onClick={() => window.open(p.url, "_blank")}
                          className="group relative overflow-hidden rounded-[20px] border border-border/60 bg-card/70 backdrop-blur-xl transition-shadow hover:shadow-glow cursor-pointer flex flex-col h-full"
                        >
                          <div className="relative h-40 overflow-hidden bg-muted">
                            {p.image ? (
                              <img
                                src={p.image}
                                alt={p.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                              />
                            ) : (
                              <div className="grid h-full w-full place-items-center bg-gradient-brand text-2xl font-bold text-primary-foreground">
                                {p.retailer.slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <span className="glass absolute left-3 top-3 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                              {p.retailer}
                            </span>
                          </div>
                          <div className="space-y-1.5 p-4 flex-1 flex flex-col min-h-0 justify-between">
                            <div>
                              <p className="line-clamp-2 text-sm font-semibold">{p.name}</p>
                              {p.description && (
                                <p className="line-clamp-2 text-xs text-muted-foreground mt-1">
                                  {p.description}
                                </p>
                              )}
                            </div>
                            <div className="mt-auto pt-2">
                              <p className="flex items-center gap-1 text-sm font-bold text-foreground">
                                {p.price
                                  ? `${p.currency ?? "$"}${p.price.toLocaleString()}`
                                  : "See price"}
                                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                              </p>
                              <div className="mt-3">
                                <Button
                                  size="sm"
                                  variant={isCompared ? "default" : "outline"}
                                  onClick={(e) => {
                                    e.stopPropagation();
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
                                    });
                                  }}
                                  className="h-8 rounded-xl px-2.5 text-[11px] w-full"
                                >
                                  <GitCompare className="mr-1 h-3 w-3" />
                                  {isCompared ? "Added" : "Compare"}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            <RecentlyViewed products={recentProducts} />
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
            <AiInsights watched={wishlist.length + recent.length} avgSpend={avgSpend} />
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
