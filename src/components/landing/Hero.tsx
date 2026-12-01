import { useState } from "react";
import { ArrowRight, Search, ShieldCheck, Sparkles, Star, TrendingDown } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import heroOrb from "@/assets/hero-orb.png";

const quickQueries = [
  "Noise cancelling headphones",
  "MacBook Air M4",
  "Best camera phone",
  "Fitness smartwatch",
];

export function Hero() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    void navigate({
      to: "/search",
      search: q ? { q } : {},
    });
  }

  return (
    <section className="relative overflow-hidden border-b border-border/60 pt-12 pb-16 md:pt-20 md:pb-24">
      {/* Subtle ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-60" />

      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 md:grid-cols-2 md:items-center">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-gradient-brand">
              <Sparkles className="h-2.5 w-2.5 text-white" />
            </span>
            AI-Powered Commerce · Smarter Decisions
          </div>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Find the perfect <br />
            product with <span className="text-gradient">AI</span>.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Compare live prices across trusted retailers, read AI-distilled specs and reviews, and
            track your favorite finds in one streamlined workspace.
          </p>

          {/* Prominent Hero Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-soft focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search laptops, headphones, phones…"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground sm:text-base"
            />
            <Button
              type="submit"
              className="shrink-0 rounded-xl bg-gradient-brand px-4 text-white hover:opacity-90"
            >
              Search <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Popular:</span>
            {quickQueries.map((item) => (
              <Link
                key={item}
                to="/search"
                search={{ q: item }}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
              asChild
            >
              <Link to="/search">
                Explore catalog
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-xl" asChild>
              <Link to="/chat">Try AI assistant</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[
                  "from-indigo-400 to-violet-500",
                  "from-emerald-400 to-teal-500",
                  "from-amber-400 to-orange-500",
                  "from-pink-400 to-rose-500",
                ].map((g, i) => (
                  <div
                    key={i}
                    className={`h-7 w-7 rounded-full border-2 border-background bg-gradient-to-br ${g}`}
                  />
                ))}
              </div>
              <span>50k+ smart shoppers</span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber text-amber" />
              ))}
              <span className="ml-1.5 font-medium text-foreground">4.9 rating</span>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="relative">
          <div className="relative mx-auto aspect-square max-w-md">
            <div className="absolute inset-8 rounded-full bg-gradient-brand opacity-15 blur-3xl" />
            <img
              src={heroOrb}
              alt="Shopora AI assistant visual"
              width={1200}
              height={1200}
              className="relative z-10 h-full w-full object-contain drop-shadow-xl animate-float"
            />

            <FloatCard
              className="absolute -left-2 top-8 sm:-left-6"
              icon={<TrendingDown className="h-4 w-4 text-emerald" />}
              title="Price dropped"
              subtitle="Sony WH-1000XM5"
              value="-18%"
              valueClass="text-emerald"
              delay="0s"
            />
            <FloatCard
              className="absolute -right-2 top-24 sm:-right-6"
              icon={<Sparkles className="h-4 w-4 text-primary" />}
              title="AI Top Pick"
              subtitle="MacBook Air M4"
              value="95% match"
              valueClass="text-primary"
              delay="1.2s"
            />
            <FloatCard
              className="absolute bottom-6 left-2 sm:-left-4"
              icon={<ShieldCheck className="h-4 w-4 text-violet" />}
              title="Verified seller"
              subtitle="Free delivery · Warranty"
              value="Trusted"
              valueClass="text-violet"
              delay="2.4s"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function FloatCard({
  className = "",
  icon,
  title,
  subtitle,
  value,
  valueClass,
  delay,
}: {
  className?: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: string;
  valueClass: string;
  delay: string;
}) {
  return (
    <div
      className={`glass animate-float rounded-2xl p-3 shadow-soft ${className}`}
      style={{ animationDelay: delay }}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-background">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold">{title}</div>
          <div className="truncate text-[11px] text-muted-foreground">{subtitle}</div>
        </div>
        <div className={`ml-2 text-xs font-bold ${valueClass}`}>{value}</div>
      </div>
    </div>
  );
}
