import { ArrowRight, Sparkles, Star, TrendingDown, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import heroOrb from "@/assets/hero-orb.png";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
      {/* Mesh background */}
      <div className="pointer-events-none absolute inset-0 bg-mesh animate-gradient opacity-70" />
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_6%,transparent)_1px,transparent_0)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-2 md:items-center">
        <div className="relative z-10">
          <div className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-foreground">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-gradient-brand">
              <Sparkles className="h-2.5 w-2.5 text-white" />
            </span>
            Introducing Shopora · 2026
          </div>

          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            Find the perfect <br />
            product with <span className="text-gradient">AI</span>.
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Compare products, discover better deals, summarize thousands of reviews, and shop
            smarter — powered by an intelligent assistant that understands what you actually need.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="bg-gradient-brand text-white shadow-glow transition-transform hover:opacity-90 hover:-translate-y-0.5"
              asChild
            >
              <Link to="/login" search={{ next: "/search" }}>
                Start shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-border/80 backdrop-blur" asChild>
              <Link to="/login" search={{ next: "/search" }}>
                Try AI assistant
              </Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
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
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-amber text-amber" />
              <Star className="h-4 w-4 fill-amber text-amber" />
              <Star className="h-4 w-4 fill-amber text-amber" />
              <Star className="h-4 w-4 fill-amber text-amber" />
              <Star className="h-4 w-4 fill-amber text-amber" />
              <span className="ml-1">4.9 average rating</span>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="relative">
          <div className="relative mx-auto aspect-square max-w-lg">
            <div className="absolute inset-0 bg-gradient-brand blur-3xl opacity-30 animate-pulse-glow" />
            <img
              src={heroOrb}
              alt="Shopora orb"
              width={1200}
              height={1200}
              className="relative z-10 h-full w-full object-contain drop-shadow-2xl animate-float"
            />

            {/* Floating cards */}
            <FloatCard
              className="absolute -left-4 top-8 md:-left-10"
              icon={<TrendingDown className="h-4 w-4 text-emerald" />}
              title="Price dropped"
              subtitle="Sony WH-1000XM5"
              value="-32%"
              valueClass="text-emerald"
              delay="0s"
            />
            <FloatCard
              className="absolute -right-2 top-24 md:-right-8"
              icon={<Sparkles className="h-4 w-4 text-primary" />}
              title="AI recommends"
              subtitle="MacBook Air M4"
              value="Best value"
              valueClass="text-primary"
              delay="1.2s"
            />
            <FloatCard
              className="absolute bottom-6 left-2 md:-left-6"
              icon={<ShieldCheck className="h-4 w-4 text-violet" />}
              title="Verified deal"
              subtitle="Free shipping · 2yr warranty"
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
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-background/80">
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
