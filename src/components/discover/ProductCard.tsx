import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Bot,
  ExternalLink,
  Eye,
  GitCompare,
  Heart,
  LineChart,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import type { LiveProduct } from "@/lib/firecrawl-search.functions";
import { fromDemoProduct, fromLiveProduct, type WishlistProduct } from "@/lib/wishlist";
import { Button } from "@/components/ui/button";
import { useCart, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";

export type ViewMode = "grid" | "list" | "compact";

export const brandOf = (p: DemoProduct) => {
  if (p.brand) return p.brand;
  const first = p.name.split(" ")[0].replace(/[^A-Za-z]/g, "");
  if (["iPhone", "iPad", "AirPods", "MacBook", "HomePod"].some((k) => p.name.includes(k)))
    return "Apple";
  if (p.name.includes("Pixel")) return "Google";
  if (p.name.includes("Galaxy")) return "Samsung";
  return first;
};

export const money = (n: number, currency = "USD") => {
  const sym = currency === "INR" ? "₹" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$";
  return `${sym}${n.toLocaleString()}`;
};

export function ProductCard({
  product,
  view = "grid",
  index = 0,
  wishlisted: wishlistedProp,
  compared = false,
  onWishlist,
  onCompare,
  onAsk,
  onTrack,
  onQuickView,
}: {
  product: DemoProduct;
  view?: ViewMode;
  index?: number;
  wishlisted?: boolean;
  compared?: boolean;
  onWishlist?: () => void;
  onCompare?: () => void;
  onAsk?: () => void;
  onTrack?: () => void;
  onQuickView?: () => void;
}) {
  const { isWishlisted, toggle } = useWishlist();
  const { add: addToCart } = useCart();
  const { cacheProducts } = useShop();

  const wishlisted = wishlistedProp ?? isWishlisted(product.id);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const brand = brandOf(product);
  const isList = view === "list";
  const isCompact = view === "compact";
  const wishlistPayload = fromDemoProduct({ ...product, brand });

  function handleWishlistClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (onWishlist) {
      onWishlist();
    } else {
      void toggle(wishlistPayload);
    }
  }

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    cacheProducts([wishlistPayload]);
    addToCart(wishlistPayload, 1);
  }

  function handleNavigate() {
    cacheProducts([wishlistPayload]);
    onQuickView?.();
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-soft ${
        isList ? "flex-col sm:flex-row" : "flex-col"
      }`}
    >
      {/* Image area */}
      <div
        className={`relative overflow-hidden bg-muted/40 ${
          isList ? "sm:w-56 sm:shrink-0" : ""
        } ${isCompact ? "h-36" : "h-52"}`}
      >
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          onClick={handleNavigate}
          className="block h-full w-full"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              -{discount}%
            </span>
          )}
          <span className="rounded-full border border-border/80 bg-background/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground backdrop-blur">
            {brand}
          </span>
        </div>

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          data-testid={`wishlist-btn-${product.id}`}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border shadow-sm backdrop-blur transition-all hover:scale-105 active:scale-95 ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-950/80 dark:text-rose-400"
              : "border-border/80 bg-background/90 text-muted-foreground hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 transition-colors ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col ${isCompact ? "gap-1.5 p-3.5" : "gap-2 p-4"}`}>
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/product/$id"
            params={{ id: product.id }}
            onClick={handleNavigate}
            className={`font-semibold leading-snug text-foreground transition-colors hover:text-primary ${
              isCompact ? "text-sm" : "text-[15px]"
            }`}
          >
            {product.name}
          </Link>
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            {product.match}% match
          </span>
        </div>

        {!isCompact && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {product.verdict}
          </p>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
            <Star className="h-3.5 w-3.5 fill-amber text-amber" />
            {product.rating}
          </span>
          <span>({product.reviews.toLocaleString()})</span>
          <span className="text-emerald font-medium">· In stock</span>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span
            className={`font-bold tracking-tight text-foreground ${isCompact ? "text-lg" : "text-xl"}`}
          >
            {money(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              {money(product.originalPrice)}
            </span>
          )}
        </div>

        {!isCompact && (
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Truck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Delivery {product.delivery} · {product.retailer}
            </span>
          </p>
        )}

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          <Button
            type="button"
            size="sm"
            onClick={handleAddToCart}
            className="h-8 flex-1 rounded-xl bg-gradient-brand px-3 text-xs font-medium text-white hover:opacity-90"
          >
            <ShoppingCart className="mr-1.5 h-3.5 w-3.5" /> Add to cart
          </Button>
          {onCompare && (
            <Button
              type="button"
              size="sm"
              onClick={onCompare}
              variant={compared ? "default" : "outline"}
              className="h-8 rounded-xl px-2.5 text-xs"
            >
              <GitCompare className="mr-1 h-3.5 w-3.5" />
              {compared ? "Added" : "Compare"}
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-8 w-8 rounded-xl"
            asChild
            title="View product details"
          >
            <Link
              to="/product/$id"
              params={{ id: product.id }}
              onClick={handleNavigate}
              aria-label={`View details for ${product.name}`}
            >
              <Eye className="h-3.5 w-3.5" />
            </Link>
          </Button>
          {onTrack && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={onTrack}
              className="h-8 w-8 rounded-xl"
              aria-label={`Track price for ${product.name}`}
              title="Track price"
            >
              <LineChart className="h-3.5 w-3.5" />
            </Button>
          )}
          {onAsk && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={onAsk}
              className="h-8 w-8 rounded-xl"
              aria-label={`Ask AI about ${product.name}`}
              title="Ask AI"
            >
              <Bot className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function LiveProductCard({
  product,
  index = 0,
  compared = false,
  onCompare,
}: {
  product: LiveProduct;
  index?: number;
  compared?: boolean;
  onCompare: () => void;
}) {
  const { isWishlisted, toggle } = useWishlist();
  const { add: addToCart } = useCart();
  const { cacheProducts } = useShop();

  const normalized: WishlistProduct = fromLiveProduct(product);
  const wishlisted = isWishlisted(normalized);

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    cacheProducts([normalized]);
    void toggle(normalized);
  }

  function handleCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    cacheProducts([normalized]);
    addToCart(normalized, 1);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.25) }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-soft"
    >
      <div className="relative h-44 overflow-hidden bg-muted/50">
        <a href={product.url} target="_blank" rel="noreferrer" className="block h-full w-full">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-brand text-2xl font-bold text-white">
              {product.retailer.slice(0, 1).toUpperCase()}
            </div>
          )}
        </a>
        <span className="absolute left-3 top-3 rounded-full border border-border/80 bg-background/90 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur">
          {product.retailer}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border shadow-sm backdrop-blur transition-all hover:scale-105 active:scale-95 ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-950/80 dark:text-rose-400"
              : "border-border/80 bg-background/90 text-muted-foreground hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <a
            href={product.url}
            target="_blank"
            rel="noreferrer"
            className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            {product.name}
          </a>
          {product.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{product.description}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-foreground">
              {product.price != null
                ? money(product.price, product.currency ?? "USD")
                : "See retailer price"}
            </span>
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Visit store <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="flex gap-1.5">
            <Button
              type="button"
              size="sm"
              onClick={handleCart}
              className="h-8 flex-1 rounded-xl bg-gradient-brand px-2.5 text-xs text-white hover:opacity-90"
            >
              <ShoppingCart className="mr-1 h-3.5 w-3.5" /> Add
            </Button>
            <Button
              type="button"
              size="sm"
              variant={compared ? "default" : "outline"}
              onClick={onCompare}
              className="h-8 flex-1 rounded-xl px-2.5 text-xs"
            >
              <GitCompare className="mr-1 h-3.5 w-3.5" />
              {compared ? "Added" : "Compare"}
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="h-52 animate-pulse bg-muted" />
      <div className="space-y-2.5 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-8 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
