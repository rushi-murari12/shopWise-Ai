import {
  Bot,
  Store,
  Target,
  MessagesSquare,
  Table2,
  Star,
  ExternalLink,
  SlidersHorizontal,
} from "lucide-react";

const capabilities = [
  {
    icon: Bot,
    title: "Conversational AI shopping assistant",
    desc: "Describe what you need in plain language and let the assistant do the hunting.",
  },
  {
    icon: Store,
    title: "Multi-store product comparison",
    desc: "Pull matching products from multiple retailers into one clean view.",
  },
  {
    icon: Target,
    title: "Personalized recommendations",
    desc: "Picks shaped by your saved budget, brands, and must-have features.",
  },
  {
    icon: MessagesSquare,
    title: "Product Q&A using AI",
    desc: "Ask anything about a product — specs, fit, trade-offs — and get a straight answer.",
  },
  {
    icon: Table2,
    title: "Detailed comparison tables",
    desc: "Spec-by-spec tables that highlight the differences that actually matter.",
  },
  {
    icon: Star,
    title: "Ratings, reviews & AI summaries",
    desc: "Thousands of reviews condensed into the pros, cons, and the honest verdict.",
  },
  {
    icon: ExternalLink,
    title: "Buy-now retailer redirection",
    desc: "One tap to the best live listing at the store selling it for less.",
  },
  {
    icon: SlidersHorizontal,
    title: "Budget & feature smart filtering",
    desc: "Filter by price, features, offers, delivery, and AI-ranked value.",
  },
];

export function CoreCapabilities() {
  return (
    <section id="capabilities" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="glass inline-flex rounded-full px-3 py-1 text-xs font-medium">
            Core capabilities
          </div>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            One assistant, <span className="text-gradient">every buying decision</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            From the first question to the checkout tab, Shopora handles the whole journey.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-brand opacity-0 transition-opacity duration-300 group-hover:opacity-[0.05]" />
              <div className="relative">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand text-primary-foreground transition-transform group-hover:scale-110">
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 text-sm font-semibold leading-snug">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
