import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Headphones,
  Laptop,
  Smartphone,
  Sparkles,
  Tablet,
  Watch,
  Speaker,
} from "lucide-react";
import { demoProducts } from "@/lib/demo-products";
import { ProductCard } from "@/components/discover/ProductCard";
import { Button } from "@/components/ui/button";

const homeCategories = [
  { label: "Audio", count: "Headphones & Earbuds", icon: Headphones },
  { label: "Laptop", count: "Ultrabooks & Pro", icon: Laptop },
  { label: "Phone", count: "Flagship Phones", icon: Smartphone },
  { label: "Tablet", count: "Tablets & iPads", icon: Tablet },
  { label: "Wearable", count: "Smart Watches", icon: Watch },
  { label: "Smart Home", count: "Connected Speakers", icon: Speaker },
];

export function FeaturedCatalog() {
  const recommended = [...demoProducts].sort((a, b) => b.match - a.match).slice(0, 4);

  return (
    <section className="border-b border-border/60 bg-muted/20 py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] space-y-14 px-4 sm:px-6">
        {/* Categories */}
        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Shop by Category</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Curated departments with live multi-store price comparison
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/search">
                Browse all <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {homeCategories.map((cat) => (
              <Link
                key={cat.label}
                to="/search"
                search={{ category: cat.label }}
                className="group flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-gradient-brand group-hover:text-white">
                  <cat.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{cat.label}</p>
                  <p className="text-xs text-muted-foreground">{cat.count}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Recommended Products */}
        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" /> AI Picks
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Top Recommended Products
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Highest-rated picks right now — save to your wishlist or add straight to cart
              </p>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl" asChild>
              <Link to="/search">
                Open full workspace <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
