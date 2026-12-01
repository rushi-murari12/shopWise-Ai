import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { AppNavbar } from "@/components/AppNavbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { money } from "@/components/discover/ProductCard";
import { useCart, useWishlist } from "@/hooks/use-saved";
import { useShop } from "@/components/ShopProvider";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [{ title: "Shopping Cart — Shopora" }],
  }),
  component: CartPage,
});

function CartPage() {
  const { cacheProducts } = useShop();
  const { cart, cartCount, cartSubtotal, updateQuantity, remove, clear } = useCart();
  const { add: addToWishlist, isWishlisted } = useWishlist();

  const totalSavings = cart.reduce((sum, { product, quantity }) => {
    if (product.originalPrice && product.price && product.originalPrice > product.price) {
      return sum + (product.originalPrice - product.price) * quantity;
    }
    return sum;
  }, 0);

  function handleMoveToWishlist(item: (typeof cart)[number]) {
    void addToWishlist(item.product);
    remove(item.product);
  }

  function handleCheckout() {
    toast.success("Order summary ready!", {
      description: `${cartCount} item${cartCount === 1 ? "" : "s"} totaling ${money(cartSubtotal)}. Redirecting to retailer checkout is simulated in demo mode.`,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShoppingCart className="h-3.5 w-3.5" /> Shopping Cart
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">Your Cart</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {cartCount === 0
                ? "Your cart is currently empty"
                : `${cartCount} ${cartCount === 1 ? "item" : "items"} ready for checkout`}
            </p>
          </div>
          {cart.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-xl text-muted-foreground hover:text-destructive"
              onClick={clear}
            >
              <Trash2 className="mr-1.5 h-4 w-4" /> Clear cart
            </Button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="mx-auto mt-12 flex max-w-lg flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-soft">
            <div className="grid h-20 w-20 place-items-center rounded-3xl bg-primary/10 text-primary">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight">Your cart is empty</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Explore AI-curated products across trusted retailers or move saved favorites from your
              wishlist.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
                asChild
              >
                <Link to="/search">
                  Explore products <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-xl" asChild>
                <Link to="/wishlist">
                  <Heart className="mr-1.5 h-4 w-4" /> View wishlist
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            {/* Items */}
            <div className="space-y-4">
              {cart.map(({ product, quantity }) => {
                const wishlisted = isWishlisted(product);
                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                  >
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      onClick={() => cacheProducts([product])}
                      className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-24"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center bg-gradient-brand text-xl font-bold text-white">
                          {product.name.slice(0, 1)}
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            to="/product/$id"
                            params={{ id: product.id }}
                            onClick={() => cacheProducts([product])}
                            className="text-base font-semibold hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Sold by {product.retailer}
                            {product.delivery ? ` · Delivery ${product.delivery}` : ""}
                          </p>
                        </div>
                        <p className="text-lg font-bold">
                          {product.price != null
                            ? money(product.price * quantity, product.currency ?? "USD")
                            : "N/A"}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-0.5">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(product, quantity - 1)}
                            className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2rem] text-center text-sm font-semibold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(product, quantity + 1)}
                            className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {!wishlisted && (
                          <button
                            type="button"
                            onClick={() => handleMoveToWishlist({ product, quantity })}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-rose-600"
                          >
                            <Heart className="h-3.5 w-3.5" /> Move to wishlist
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => remove(product)}
                          className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-soft">
              <h2 className="text-lg font-semibold">Order Summary</h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal ({cartCount} items)</dt>
                  <dd className="font-medium">{money(cartSubtotal)}</dd>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-emerald">
                    <dt>Deal savings</dt>
                    <dd className="font-medium">-{money(totalSavings)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Estimated shipping</dt>
                  <dd className="font-medium text-emerald">Free</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                  <dt>Total</dt>
                  <dd>{money(cartSubtotal)}</dd>
                </div>
              </dl>

              <Button
                type="button"
                size="lg"
                onClick={handleCheckout}
                className="mt-6 w-full rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" /> Proceed to checkout
              </Button>

              <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 text-primary" /> Free shipping on curated items
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald" /> Verified retailer listings
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
