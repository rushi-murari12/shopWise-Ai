import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Eye,
  Heart,
  LogIn,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { AppNavbar } from "@/components/AppNavbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { money } from "@/components/discover/ProductCard";
import { useCart, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [{ title: "Wishlist — Shopora" }],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { userId, authReady, cacheProducts } = useShop();
  const { wishlist, wishlistCount, loading, error, remove, clear, retry } = useWishlist();
  const { add: addToCart } = useCart();

  const totalValue = wishlist.reduce((sum, item) => sum + (item.price ?? 0), 0);

  function handleMoveAllToCart() {
    for (const item of wishlist) {
      addToCart(item, 1);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <Heart className="h-3.5 w-3.5 fill-current" /> Saved items
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">Your Wishlist</h1>
            <p className="mt-1 text-sm text-muted-foreground" data-testid="wishlist-summary">
              {wishlistCount === 0
                ? "No products saved yet"
                : `${wishlistCount} ${wishlistCount === 1 ? "item" : "items"} saved · Estimated total ${money(totalValue)}`}
            </p>
          </div>

          {wishlistCount > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={handleMoveAllToCart}
              >
                <ShoppingCart className="mr-1.5 h-4 w-4" /> Add all to cart
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-xl text-muted-foreground hover:text-destructive"
                onClick={() => void clear()}
              >
                <Trash2 className="mr-1.5 h-4 w-4" /> Clear wishlist
              </Button>
            </div>
          )}
        </div>

        {/* Guest persistence notice */}
        {authReady && !userId && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-primary" />
              <span>
                You're browsing as a guest. Sign in to sync your wishlist to your Shopora account
                across devices.
              </span>
            </div>
            <Button size="sm" className="rounded-xl bg-gradient-brand text-white" asChild>
              <Link to="/login" search={{ next: "/wishlist" }}>
                <LogIn className="mr-1.5 h-3.5 w-3.5" /> Sign in to sync
              </Link>
            </Button>
          </div>
        )}

        {/* Database error banner */}
        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Could not sync wishlist with the database: {error}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-xl border-destructive/30"
              onClick={() => void retry()}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Retry
            </Button>
          </div>
        )}

        {/* Loading state */}
        {loading && wishlistCount === 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="h-48 animate-pulse bg-muted" />
                <div className="space-y-2.5 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-8 w-full animate-pulse rounded-xl bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : wishlistCount === 0 ? (
          /* Empty state */
          <div
            data-testid="wishlist-empty-state"
            className="mx-auto mt-12 flex max-w-lg flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-soft"
          >
            <div className="relative grid h-20 w-20 place-items-center rounded-3xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Heart className="h-10 w-10" />
              <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-gradient-brand text-white shadow-sm">
                <ShoppingBag className="h-3.5 w-3.5" />
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight">Your wishlist is waiting!</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Save your favorite tech, gadgets, and everyday finds while you browse so you can
              compare prices and pick the best deal later.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
                asChild
              >
                <Link to="/search">
                  Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-xl" asChild>
                <Link to="/">Browse featured picks</Link>
              </Button>
            </div>
          </div>
        ) : (
          /* Wishlist Grid */
          <div
            data-testid="wishlist-grid"
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {wishlist.map((item) => {
              const discount =
                item.originalPrice && item.price && item.originalPrice > item.price
                  ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                  : 0;
              return (
                <article
                  key={item.id}
                  data-testid={`wishlist-card-${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-soft"
                >
                  <div className="relative h-52 overflow-hidden bg-muted/40">
                    <Link
                      to="/product/$id"
                      params={{ id: item.id }}
                      onClick={() => cacheProducts([item])}
                      className="block h-full w-full"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center bg-gradient-brand text-2xl font-bold text-white">
                          {item.name.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
                      {discount > 0 && (
                        <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          -{discount}%
                        </span>
                      )}
                      <span className="rounded-full border border-border/80 bg-background/90 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur">
                        {item.retailer}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => void remove(item)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 shadow-sm transition-transform hover:scale-105 active:scale-95 dark:border-rose-500/40 dark:bg-rose-950/80 dark:text-rose-400"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to="/product/$id"
                        params={{ id: item.id }}
                        onClick={() => cacheProducts([item])}
                        className="line-clamp-2 text-[15px] font-semibold leading-snug hover:text-primary"
                      >
                        {item.name}
                      </Link>
                    </div>

                    {item.verdict && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">{item.verdict}</p>
                    )}

                    {item.rating != null && item.rating > 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                          {item.rating}
                        </span>
                        {item.reviews != null && (
                          <span>({item.reviews.toLocaleString()} reviews)</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-baseline gap-2 pt-0.5">
                      <span className="text-xl font-bold tracking-tight">
                        {item.price != null
                          ? money(item.price, item.currency ?? "USD")
                          : "See retailer price"}
                      </span>
                      {item.originalPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          {money(item.originalPrice, item.currency ?? "USD")}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 flex-1 rounded-xl bg-gradient-brand text-xs text-white hover:opacity-90"
                        onClick={() => addToCart(item, 1)}
                      >
                        <ShoppingCart className="mr-1.5 h-3.5 w-3.5" /> Add to cart
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-xl px-2.5 text-xs"
                        asChild
                      >
                        <Link
                          to="/product/$id"
                          params={{ id: item.id }}
                          onClick={() => cacheProducts([item])}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" /> Details
                        </Link>
                      </Button>
                      {item.url && (
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-xl"
                          asChild
                          title="Open retailer page"
                        >
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-xl text-muted-foreground hover:text-destructive"
                        onClick={() => void remove(item)}
                        aria-label={`Delete ${item.name} from wishlist`}
                        title="Remove"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
