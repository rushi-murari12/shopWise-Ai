import { motion } from "motion/react";
import {
  Clock,
  GitCompare,
  Flame,
  Headphones,
  Home,
  Laptop,
  Smartphone,
  Sparkles,
  Tablet,
  Timer,
  TrendingUp,
  Watch,
} from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import { money } from "./ProductCard";
import { Button } from "@/components/ui/button";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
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
  if (!products.length) return null;
  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Recently viewed" subtitle="Pick up where you left off" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {products.map((p) => (
          <div
            key={p.id}
            className="group flex w-56 shrink-0 items-center gap-3 rounded-[18px] border border-border/60 bg-card/70 p-2.5 transition-all hover:-translate-y-1 hover:shadow-soft"
          >
            <img
              src={p.image}
              alt={p.name}
              className="h-12 w-12 rounded-xl object-cover transition-transform group-hover:scale-105"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{p.name}</p>
              <p className="text-xs text-muted-foreground">{money(p.price)}</p>
            </div>
            {onCompare && (
              <button
                onClick={() => onCompare(p)}
                aria-label={`Compare ${p.name}`}
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border/60 transition-colors ${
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
  return (
    <motion.section {...fadeUp}>
      <SectionHeading title="Trending now" subtitle="What shoppers are watching this week" />
      <div className="grid gap-4 sm:grid-cols-2">
        {products.slice(0, 2).map((p) => (
          <motion.div
            key={p.id}
            whileHover={{ y: -4 }}
            className={`relative flex overflow-hidden rounded-[20px] border border-border/60 bg-gradient-to-br ${p.accent}`}
          >
            <img src={p.image} alt={p.name} className="h-32 w-32 object-cover" />
            <div className="flex-1 p-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-background/70 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                <TrendingUp className="h-3 w-3 text-emerald" /> Trending
              </span>
              <p className="mt-2 font-semibold">{p.name}</p>
              <p className="text-sm text-muted-foreground">{money(p.price)}</p>
            </div>
          </motion.div>
        ))}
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
      <SectionHeading title="Browse categories" subtitle="Jump straight into a world" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c, i) => {
          const isActive = active.includes(c.label);
          return (
            <motion.button
              key={c.label}
              type="button"
              onClick={() => onPick(c.label)}
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ delay: i * 0.02 }}
              className={`glass flex flex-col items-start gap-3 rounded-[20px] p-4 text-left transition-shadow hover:shadow-soft ${
                isActive ? "ring-2 ring-primary" : ""
              }`}
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
                <c.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold">{c.label}</span>
              <span className="text-xs text-muted-foreground">
                {counts[c.label] ?? 0} item{(counts[c.label] ?? 0) === 1 ? "" : "s"}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}

export function BestDeals({ products }: { products: DemoProduct[] }) {
  const deals = products.filter((p) => p.originalPrice).slice(0, 4);
  if (!deals.length) return null;
  return (
    <motion.section {...fadeUp}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <SectionHeading title="Today's best deals" subtitle="Flash prices refreshed hourly" />
        <span className="glass flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <Timer className="h-3.5 w-3.5 text-amber" /> Ends in 04:12:33
        </span>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {deals.map((p) => {
          const off = Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100);
          return (
            <motion.div
              key={p.id}
              whileHover={{ y: -5 }}
              className="w-60 shrink-0 overflow-hidden rounded-[20px] border border-border/60 bg-card/70"
            >
              <div className="relative h-32">
                <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-gradient-brand px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                  <Flame className="h-3 w-3" /> {off}% off
                </span>
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-semibold">{p.name}</p>
                <p className="text-sm">
                  <span className="font-bold">{money(p.price)}</span>{" "}
                  <span className="text-xs text-muted-foreground line-through">
                    {money(p.originalPrice!)}
                  </span>
                </p>
              </div>
            </motion.div>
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
          <div key={s.label} className="glass rounded-[20px] p-4">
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
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass flex flex-col items-center gap-4 rounded-[20px] px-6 py-16 text-center"
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-brand text-primary-foreground shadow-glow"
      >
        <Sparkles className="h-9 w-9" />
      </motion.div>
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
        <Button className="rounded-xl bg-gradient-brand text-primary-foreground" onClick={onAsk}>
          <Sparkles className="mr-1.5 h-4 w-4" /> Ask AI
        </Button>
      </div>
    </motion.div>
  );
}
