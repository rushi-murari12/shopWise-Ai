import {
  ArrowDownRight,
  Bell,
  ExternalLink,
  GitCompare,
  Heart,
  LineChart,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import type { TrackedItem } from "@/hooks/use-saved";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { money } from "./ProductCard";

function Empty({ icon: Icon, title, hint }: { icon: typeof Heart; title: string; hint: string }) {
  return (
    <div className="mt-10 flex flex-col items-center gap-2 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="max-w-[240px] text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function WishlistPanel({
  open,
  onOpenChange,
  products,
  onRemove,
  onTrack,
  onCompare,
  comparedIds = [],
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  products: DemoProduct[];
  onRemove: (id: string) => void;
  onTrack: (p: DemoProduct) => void;
  onCompare?: (p: DemoProduct) => void;
  comparedIds?: string[];
}) {
  const total = products.reduce((t, p) => t + p.price, 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[92vw] max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-destructive" /> Wishlist
          </SheetTitle>
          <SheetDescription>
            {products.length
              ? `${products.length} saved · ${money(total)} total`
              : "Nothing saved yet"}
          </SheetDescription>
        </SheetHeader>

        {products.length === 0 ? (
          <Empty
            icon={Heart}
            title="Your wishlist is empty"
            hint="Tap the heart on any product to save it here for later."
          />
        ) : (
          <div className="mt-4 space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex gap-3 rounded-2xl border border-border/60 bg-card/70 p-2.5 backdrop-blur"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {money(p.price)} · {p.retailer}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 rounded-lg px-2 text-[11px]"
                      onClick={() => onTrack(p)}
                    >
                      <LineChart className="mr-1 h-3 w-3" /> Track price
                    </Button>
                    {onCompare && (
                      <Button
                        size="sm"
                        variant={comparedIds.includes(p.id) ? "default" : "outline"}
                        className="h-7 rounded-lg px-2 text-[11px]"
                        onClick={() => onCompare(p)}
                      >
                        <GitCompare className="mr-1 h-3 w-3" />
                        {comparedIds.includes(p.id) ? "Added" : "Compare"}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      className="h-7 rounded-lg bg-gradient-brand px-2 text-[11px] text-primary-foreground hover:opacity-90"
                    >
                      <ShoppingBag className="mr-1 h-3 w-3" /> Buy
                    </Button>
                  </div>
                </div>
                <button
                  aria-label={`Remove ${p.name} from wishlist`}
                  onClick={() => onRemove(p.id)}
                  className="grid h-7 w-7 shrink-0 place-items-center self-start rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function PriceTrackerPanel({
  open,
  onOpenChange,
  items,
  onUntrack,
  onTargetChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  items: { item: TrackedItem; product: DemoProduct }[];
  onUntrack: (id: string) => void;
  onTargetChange: (id: string, target: number) => void;
}) {
  const hits = items.filter(({ item, product }) => product.price <= item.targetPrice).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[92vw] max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <LineChart className="h-4 w-4 text-primary" /> Price tracker
          </SheetTitle>
          <SheetDescription>
            {items.length
              ? `${items.length} tracked · ${hits} at or below your target`
              : "Track a product to watch its price"}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <Empty
            icon={Bell}
            title="No products tracked"
            hint="Hit “Track” on any product and we'll watch the price against your target."
          />
        ) : (
          <div className="mt-4 space-y-3">
            {items.map(({ item, product }) => {
              const hit = product.price <= item.targetPrice;
              const delta = Math.round(
                ((product.price - item.targetPrice) / item.targetPrice) * 100,
              );
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border/60 bg-card/70 p-3 backdrop-blur"
                >
                  <div className="flex gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Now {money(product.price)} · {product.priceTrend} trend
                      </p>
                    </div>
                    <button
                      aria-label={`Stop tracking ${product.name}`}
                      onClick={() => onUntrack(item.id)}
                      className="grid h-7 w-7 shrink-0 place-items-center self-start rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <label
                      className="text-[11px] font-medium text-muted-foreground"
                      htmlFor={`t-${item.id}`}
                    >
                      Alert below
                    </label>
                    <Input
                      id={`t-${item.id}`}
                      type="number"
                      min={1}
                      value={item.targetPrice}
                      onChange={(e) =>
                        onTargetChange(item.id, Math.max(1, Number(e.target.value) || 1))
                      }
                      className="h-8 w-28 rounded-lg text-xs"
                    />
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        hit ? "bg-emerald/15 text-emerald" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {hit ? (
                        <span className="flex items-center gap-1">
                          <ArrowDownRight className="h-3 w-3" /> Target hit
                        </span>
                      ) : (
                        `${delta}% above target`
                      )}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-brand"
                      style={{
                        width: `${Math.min(100, Math.round((item.targetPrice / product.price) * 100))}%`,
                      }}
                    />
                  </div>

                  {hit && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald">
                      <ExternalLink className="h-3 w-3" /> Good time to buy from {product.retailer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
