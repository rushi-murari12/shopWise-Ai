import { Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Free",
    price: "$0",
    tag: "For casual shoppers",
    features: [
      "50 AI queries / month",
      "Basic product search",
      "Wishlist (up to 25 items)",
      "Community support",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Premium",
    price: "$12",
    tag: "For everyday shoppers",
    features: [
      "Unlimited AI queries",
      "Real-time price tracking",
      "Review summarization",
      "AI comparison verdicts",
      "Priority support",
    ],
    cta: "Go premium",
    highlight: true,
  },
  {
    name: "Business",
    price: "$49",
    tag: "For teams & pros",
    features: [
      "Everything in Premium",
      "Team seats & shared lists",
      "API access",
      "Custom categories",
      "Dedicated success manager",
    ],
    cta: "Contact sales",
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-40" />
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="glass inline-flex rounded-full px-3 py-1 text-xs font-medium">
            Pricing
          </div>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            Simple pricing. <span className="text-gradient">Serious value.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Start free. Upgrade whenever you want more power.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative rounded-3xl border p-8 transition-all ${
                t.highlight
                  ? "border-transparent bg-card shadow-glow ring-2 ring-primary"
                  : "border-border bg-card hover:-translate-y-1 hover:shadow-soft"
              }`}
            >
              {t.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-gradient-brand px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-glow">
                    Most popular
                  </span>
                </div>
              )}
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.tag}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-5xl font-extrabold tracking-tight">{t.price}</span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>
              <Button
                className={`mt-6 w-full ${
                  t.highlight ? "bg-gradient-brand text-white shadow-glow hover:opacity-90" : ""
                }`}
                variant={t.highlight ? "default" : "outline"}
                asChild
              >
                <Link to="/login" search={{ next: "/search" }}>
                  {t.cta}
                </Link>
              </Button>
              <ul className="mt-8 space-y-3">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <span
                      className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                        t.highlight ? "bg-gradient-brand" : "bg-emerald/20"
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 ${t.highlight ? "text-white" : "text-emerald"}`}
                        strokeWidth={3}
                      />
                    </span>
                    <span className="text-foreground/90">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
