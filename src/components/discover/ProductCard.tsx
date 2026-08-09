import { motion } from "motion/react";
import {
  Bot,
  Check,
  Eye,
  GitCompare,
  Heart,
  LineChart,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import { Button } from "@/components/ui/button";

export type ViewMode = "grid" | "list" | "compact";

export const brandOf = (p: DemoProduct) => {
  const first = p.name.split(" ")[0].replace(/[^A-Za-z]/g, "");
  if (["iPhone", "iPad", "AirPods", "MacBook", "HomePod"].some((k) => p.name.includes(k)))
    return "Apple";
  if (p.name.includes("Pixel")) return "Google";
  if (p.name.includes("Galaxy")) return "Samsung";
  return first;
};

export const money = (n: number) => `$${n.toLocaleString()}`;

export function ProductCard({
  product,
  view,
  index,
  wishlisted,
  compared,
  onWishlist,
  onCompare,
  onAsk,
  onTrack,
  onQuickView,
}: {
  product: DemoProduct;
  view: ViewMode;
  index: number;
  wishlisted: boolean;
  compared: boolean;
  onWishlist: () => void;
  onCompare: () => void;
  onAsk: () => void;
  onTrack: () => void;
  onQuickView: () => void;
}) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const brand = brandOf(product);
  const isList = view === "list";
  const isCompact = view === "compact";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className={`group relative overflow-hidden rounded-[20px] border border-border/70 bg-card/70 backdrop-blur-xl transition-shadow duration-300 hover:shadow-glow ${
        isList ? "flex flex-col sm:flex-row" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 rounded-[20px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:linear-gradient(135deg,color-mix(in_oklab,var(--primary)_35%,transparent),transparent_45%)] [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [mask-composite:exclude] p-px" />

      <div
        className={`relative overflow-hidden bg-gradient-to-br ${product.accent} ${
          isList ? "sm:w-56 sm:shrink-0" : ""
        } ${isCompact ? "h-32" : "h-48"}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-gradient-brand px-2 py-0.5 text-[11px] font-bold text-primary-foreground shadow-glow">
              -{discount}%
            </span>
          )}
          <span className="glass rounded-full px-2 py-0.5 text-[11px] font-semibold">{brand}</span>
        </div>
        <button
          onClick={onWishlist}
          aria-label="Add to wishlist"
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-background/70 backdrop-blur transition-transform hover:scale-110 active:scale-90"
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? "fill-destructive text-destructive" : "text-foreground"}`}
          />
        </button>

        {!isCompact && (
          <div className="pointer-events-none absolute inset-0 translate-y-3 bg-background/92 p-4 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
              <Sparkles className="h-3 w-3" /> AI summary
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-foreground">{product.verdict}</p>
            <ul className="mt-2 space-y-1">
              {product.strengths.slice(0, 3).map((s) => (
                <li key={s} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Check className="h-3 w-3 text-emerald" /> {s}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Delivery {product.delivery} · {product.priceTrend} price
            </p>
            <div className="mt-2 flex gap-1.5">
              <Button
                size="sm"
                className="h-7 rounded-lg px-2 text-[11px]"
                variant="secondary"
                onClick={onQuickView}
              >
                <Eye className="mr-1 h-3 w-3" /> Quick view
              </Button>
              <Button
                size="sm"
                className="h-7 rounded-lg px-2 text-[11px]"
                variant="secondary"
                onClick={onAsk}
              >
                <Bot className="mr-1 h-3 w-3" /> Ask AI
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col p-4 ${isCompact ? "gap-1 p-3" : "gap-2"}`}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-semibold leading-tight ${isCompact ? "text-sm" : "text-[15px]"}`}>
            {product.name}
          </h3>
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            {product.match}% AI
          </span>
        </div>

        {!isCompact && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{product.verdict}</p>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber text-amber" />
          <span className="font-semibold text-foreground">{product.rating}</span>
          <span>({product.reviews.toLocaleString()})</span>
          <span className="text-emerald">· In stock</span>
        </div>

        <div className="flex items-end gap-2">
          <span className={`font-bold tracking-tight ${isCompact ? "text-base" : "text-xl"}`}>
            {money(product.price)}
          </span>
          {product.originalPrice && (
            <span className="pb-0.5 text-xs text-muted-foreground line-through">
              {money(product.originalPrice)}
            </span>
          )}
        </div>

        {!isCompact && (
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Truck className="h-3.5 w-3.5" /> Delivery {product.delivery} · {product.retailer}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          <Button
            size="sm"
            onClick={onCompare}
            variant={compared ? "default" : "outline"}
            className="h-8 rounded-xl px-2.5 text-[11px]"
          >
            <GitCompare className="mr-1 h-3 w-3" /> {compared ? "Added" : "Compare"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onTrack}
            className="h-8 rounded-xl px-2.5 text-[11px]"
          >
            <LineChart className="mr-1 h-3 w-3" /> Track
          </Button>
          <Button
            size="sm"
            className="h-8 flex-1 rounded-xl bg-gradient-brand px-2.5 text-[11px] text-primary-foreground hover:opacity-90"
          >
            <ShoppingBag className="mr-1 h-3 w-3" /> Buy now
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-[20px] border border-border/60 bg-card/60">
      <div className="h-48 animate-pulse bg-muted" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
