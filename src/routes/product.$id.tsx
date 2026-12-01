import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bot,
  Check,
  ExternalLink,
  Heart,
  LineChart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { AppNavbar } from "@/components/AppNavbar";
import { Footer } from "@/components/landing/Footer";
import { ProductCard, money } from "@/components/discover/ProductCard";
import { Button } from "@/components/ui/button";
import { demoProducts } from "@/lib/demo-products";
import { fromDemoProduct, type WishlistProduct } from "@/lib/wishlist";
import { useCart, usePriceTracker, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";

export const Route = createFileRoute("/product/$id")({
  head: () => ({
    meta: [{ title: "Product Details — Shopora" }],
  }),
  component: ProductDetailsPage,
});

function ProductDetailsPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { cachedProducts } = useShop();
  const { wishlist, isWishlisted, toggle } = useWishlist();
  const { add: addToCart } = useCart();
  const { track } = usePriceTracker();
  const [qty, setQty] = useState(1);

  const demo = demoProducts.find((p) => p.id === id);
  const fromWishlist = wishlist.find((p) => p.id === id);
  const fromCache = cachedProducts[id];
  const product: WishlistProduct | undefined = demo
    ? fromDemoProduct(demo)
    : (fromWishlist ?? fromCache);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <AppNavbar />
        <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Product not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This product link may have expired or isn't in the current catalog.
          </p>
          <Button className="mt-6 rounded-xl bg-gradient-brand text-white" asChild>
            <Link to="/search">Browse products</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const wishlisted = isWishlisted(product);
  const discount =
    product.originalPrice && product.price && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const related = demoProducts
    .filter((p) => p.id !== product.id && (!product.category || p.category === product.category))
    .slice(0, 4);
  const fallbackRelated =
    related.length > 0 ? related : demoProducts.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <Link to="/search" className="hover:text-foreground">
            Discover
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <span>{product.category}</span>
            </>
          )}
          <span>/</span>
          <span className="truncate font-medium text-foreground">{product.name}</span>
        </div>

        <Button variant="ghost" size="sm" className="mb-4 -ml-2 rounded-lg" asChild>
          <Link to="/search">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to products
          </Link>
        </Button>

        {/* Product Hero */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          {/* Image */}
          <div className="relative overflow-hidden rounded-3xl border border-border bg-muted/30">
            <div className="aspect-[4/3] w-full">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-brand text-5xl font-bold text-white">
                  {product.name.slice(0, 1)}
                </div>
              )}
            </div>
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                Save {discount}%
              </span>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  {product.brand || product.retailer}
                </span>
                {product.category && (
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
                    {product.category}
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{product.name}</h1>

              {product.rating != null && product.rating > 0 && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Star className="h-4 w-4 fill-amber text-amber" />
                    {product.rating}
                  </span>
                  {product.reviews != null && (
                    <span className="text-muted-foreground">
                      ({product.reviews.toLocaleString()} verified reviews)
                    </span>
                  )}
                  <span className="text-emerald font-medium">· In stock</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline gap-3 border-y border-border py-4">
              <span className="text-3xl font-extrabold tracking-tight">
                {product.price != null
                  ? money(product.price, product.currency ?? "USD")
                  : "See retailer price"}
              </span>
              {product.originalPrice && (
                <span className="text-base text-muted-foreground line-through">
                  {money(product.originalPrice, product.currency ?? "USD")}
                </span>
              )}
            </div>

            {product.verdict && (
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> AI Verdict
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">{product.verdict}</p>
              </div>
            )}

            {product.strengths && product.strengths.length > 0 && (
              <ul className="grid gap-2 sm:grid-cols-2">
                {product.strengths.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald/15 text-emerald">
                      <Check className="h-3 w-3" />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.25rem] text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={() => addToCart(product, qty)}
                  className="flex-1 rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
                >
                  <ShoppingCart className="mr-2 h-4 w-4" /> Add to cart
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant={wishlisted ? "secondary" : "outline"}
                  onClick={() => void toggle(product)}
                  aria-pressed={wishlisted}
                  data-testid="detail-wishlist-btn"
                  className={`rounded-xl ${
                    wishlisted
                      ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/60 dark:text-rose-400"
                      : ""
                  }`}
                >
                  <Heart className={`mr-2 h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                  {wishlisted ? "Wishlisted" : "Add to wishlist"}
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.price != null && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => {
                      const target = Math.max(1, Math.round(product.price! * 0.9));
                      track(product.id, target);
                      toast.success("Price tracking enabled", {
                        description: `Alert set below ${money(target)}`,
                      });
                    }}
                  >
                    <LineChart className="mr-1.5 h-3.5 w-3.5" /> Track price drop
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => void navigate({ to: "/chat" })}
                >
                  <Bot className="mr-1.5 h-3.5 w-3.5" /> Ask AI Assistant
                </Button>
                {product.url && (
                  <Button variant="outline" size="sm" className="rounded-xl" asChild>
                    <a href={product.url} target="_blank" rel="noreferrer">
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Visit {product.retailer}
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-3 border-t border-border pt-4 text-xs text-muted-foreground sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <span>
                  Delivery: {product.delivery ?? "2–3 days"} from {product.retailer}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald" />
                <span>Verified listing & price protection</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight">You might also like</h2>
              <p className="text-sm text-muted-foreground">
                Similar picks with high ratings and strong value
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/search">View all</Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {fallbackRelated.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
