import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Clock,
  Flame,
  GitCompare,
  Headphones,
  Heart,
  Home,
  Laptop,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Timer,
  TrendingUp,
  Watch,
} from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import { fromDemoProduct } from "@/lib/wishlist";
import { useCart, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";
import { money } from "./ProductCard";
import { Button } from "@/components/ui/button";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
};

export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function RecentlyViewed({
  products,
  onCompare,
  comparedIds = [],
}: {
  products: DemoProduct[];
  onCompare?: (p: DemoProduct) => void;
  comparedIds?: string[];
}) {
  const { cacheProducts } = useShop();
  if (!products.length) return null;
  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Recently viewed" subtitle="Pick up where you left off" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {products.map((p) => (
          <div
            key={p.id}
            className="group flex w-60 shrink-0 items-center gap-3 rounded-2xl border border-border bg-card p-2.5 transition-all hover:-translate-y-0.5 hover:shadow-soft"
          >
            <Link
              to="/product/$id"
              params={{ id: p.id }}
              onClick={() => cacheProducts([fromDemoProduct(p)])}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <img
                src={p.image}
                alt={p.name}
                className="h-12 w-12 shrink-0 rounded-xl object-cover transition-transform group-hover:scale-105"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium group-hover:text-primary">{p.name}</p>
                <p className="text-xs text-muted-foreground">{money(p.price)}</p>
              </div>
            </Link>
            {onCompare && (
              <button
                type="button"
                onClick={() => onCompare(p)}
                aria-label={`Compare ${p.name}`}
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border transition-colors ${
                  comparedIds.includes(p.id)
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}

export function Trending({ products }: { products: DemoProduct[] }) {
  const { isWishlisted, toggle } = useWishlist();
  const { add: addToCart } = useCart();
  const { cacheProducts } = useShop();

  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Trending now" subtitle="What shoppers are watching this week" />
      <div className="grid gap-4 sm:grid-cols-2">
        {products.slice(0, 2).map((p) => {
          const wishlisted = isWishlisted(p.id);
          const item = fromDemoProduct(p);
          return (
            <div
              key={p.id}
              className="group relative flex overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-soft"
            >
              <Link
                to="/product/$id"
                params={{ id: p.id }}
                onClick={() => cacheProducts([item])}
                className="relative h-36 w-36 shrink-0 overflow-hidden bg-muted"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald/10 px-2 py-0.5 text-[11px] font-semibold text-emerald">
                      <TrendingUp className="h-3 w-3" /> Trending
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggle(item)}
                      aria-label={
                        wishlisted ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`
                      }
                      aria-pressed={wishlisted}
                      className={`grid h-8 w-8 place-items-center rounded-full border transition-colors ${
                        wishlisted
                          ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-950/80 dark:text-rose-400"
                          : "border-border bg-background text-muted-foreground hover:text-rose-600"
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
                    </button>
                  </div>
                  <Link
                    to="/product/$id"
                    params={{ id: p.id }}
                    onClick={() => cacheProducts([item])}
                    className="mt-2 block truncate font-semibold hover:text-primary"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    <Star className="mr-1 inline h-3 w-3 fill-amber text-amber" />
                    {p.rating} · {p.retailer}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-base font-bold">{money(p.price)}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg px-2.5 text-xs"
                    onClick={() => addToCart(item, 1)}
                  >
                    <ShoppingCart className="mr-1 h-3 w-3" /> Add
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

const categories = [
  { label: "Electronics", icon: Laptop },
  { label: "Audio", icon: Headphones },
  { label: "Laptops", icon: Laptop },
  { label: "Phones", icon: Smartphone },
  { label: "Tablets", icon: Tablet },
  { label: "Wearables", icon: Watch },
  { label: "Smart Home", icon: Home },
  { label: "Accessories", icon: Sparkles },
];

export function CategoryShowcase({
  onPick,
  active = [],
  counts = {},
}: {
  onPick: (label: string) => void;
  active?: string[];
  counts?: Record<string, number>;
}) {
  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Browse categories" subtitle="Jump straight into a department" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {categories.map((c) => {
          const isActive = active.includes(c.label);
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onPick(c.label)}
              className={`flex flex-col items-start gap-2.5 rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft ${
                isActive ? "border-primary ring-2 ring-primary/30" : "border-border"
              }`}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-brand text-white">
                <c.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{c.label}</p>
                <p className="text-xs text-muted-foreground">
                  {counts[c.label] ?? 0} item{(counts[c.label] ?? 0) === 1 ? "" : "s"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}

export function BestDeals({ products }: { products: DemoProduct[] }) {
  const { isWishlisted, toggle } = useWishlist();
  const { add: addToCart } = useCart();
  const { cacheProducts } = useShop();
  const deals = products.filter((p) => p.originalPrice).slice(0, 4);
  if (!deals.length) return null;

  return (
    <motion.section {...fadeUp}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <SectionHeading
          title="Today's best deals"
          subtitle="Verified price drops across top stores"
        />
        <span className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold">
          <Timer className="h-3.5 w-3.5 text-amber" /> Updated live
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {deals.map((p) => {
          const off = Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100);
          const wishlisted = isWishlisted(p.id);
          const item = fromDemoProduct(p);
          return (
            <div
              key={p.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-soft"
            >
              <div className="relative h-36 overflow-hidden bg-muted">
                <Link
                  to="/product/$id"
                  params={{ id: p.id }}
                  onClick={() => cacheProducts([item])}
                  className="block h-full w-full"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  <Flame className="h-3 w-3" /> {off}% off
                </span>
                <button
                  type="button"
                  onClick={() => void toggle(item)}
                  aria-label={
                    wishlisted ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`
                  }
                  aria-pressed={wishlisted}
                  className={`absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition-colors ${
                    wishlisted
                      ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-950/80 dark:text-rose-400"
                      : "border-border/80 bg-background/90 text-muted-foreground hover:text-rose-600"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              </div>
              <div className="space-y-2 p-3.5">
                <Link
                  to="/product/$id"
                  params={{ id: p.id }}
                  onClick={() => cacheProducts([item])}
                  className="block truncate text-sm font-semibold hover:text-primary"
                >
                  {p.name}
                </Link>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm">
                    <span className="font-bold">{money(p.price)}</span>{" "}
                    <span className="text-xs text-muted-foreground line-through">
                      {money(p.originalPrice!)}
                    </span>
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg px-2 text-xs"
                    onClick={() => addToCart(item, 1)}
                  >
                    <ShoppingCart className="mr-1 h-3 w-3" /> Add
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

export function AiInsights({ watched, avgSpend }: { watched: number; avgSpend: number }) {
  const stats = [
    { label: "Most searched", value: "Laptops" },
    { label: "Favourite brands", value: "Apple · Sony" },
    { label: "Average spend", value: money(avgSpend) },
    { label: "Products watched", value: `${watched}` },
    { label: "Upcoming price drops", value: "3 expected" },
    { label: "Today's picks", value: "6 curated" },
  ];
  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Your AI insights" subtitle="Personalised shopping analytics" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-base font-semibold">{s.value}</p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

export function EmptyState({ onAsk, onReset }: { onAsk: () => void; onReset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-16 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand text-white shadow-soft">
        <Sparkles className="h-8 w-8" />
      </div>
      <div>
        <h3 className="text-lg font-semibold">No products match your filters</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search — or let the AI find it for you.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" className="rounded-xl" onClick={onReset}>
          <Clock className="mr-1.5 h-4 w-4" /> Reset filters
        </Button>
        <Button className="rounded-xl bg-gradient-brand text-white" onClick={onAsk}>
          <Sparkles className="mr-1.5 h-4 w-4" /> Ask AI
        </Button>
      </div>
    </div>
  );
}
