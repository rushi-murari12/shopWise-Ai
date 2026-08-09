import {
  Sparkles,
  GitCompare,
  MessageSquare,
  TrendingDown,
  Heart,
  FileText,
  History,
  UserCheck,
  Mic,
  Image as ImageIcon,
  Tag,
  Package,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI recommendations",
    desc: "Personalized picks tuned to your budget, taste, and habits.",
    color: "text-primary",
  },
  {
    icon: GitCompare,
    title: "Product comparison",
    desc: "Side-by-side breakdowns with an AI verdict on the best pick.",
    color: "text-violet",
  },
  {
    icon: MessageSquare,
    title: "Conversational shopping",
    desc: "Chat naturally — describe what you need, get real answers.",
    color: "text-primary",
  },
  {
    icon: TrendingDown,
    title: "Price tracking",
    desc: "Watch any product and get alerts the moment prices drop.",
    color: "text-emerald",
  },
  {
    icon: Heart,
    title: "Smart wishlist",
    desc: "Organize what you love with AI-similar suggestions built in.",
    color: "text-destructive",
  },
  {
    icon: FileText,
    title: "Review summaries",
    desc: "Thousands of reviews distilled into a clear, honest read.",
    color: "text-amber",
  },
  {
    icon: History,
    title: "Shopping history",
    desc: "A visual timeline of everything you searched and bought.",
    color: "text-violet",
  },
  {
    icon: UserCheck,
    title: "Personalized for you",
    desc: "The more you shop, the sharper your assistant gets.",
    color: "text-primary",
  },
  {
    icon: Mic,
    title: "Voice search",
    desc: "Ask out loud, hands-free. Coming soon.",
    color: "text-emerald",
    soon: true,
  },
  {
    icon: ImageIcon,
    title: "Image search",
    desc: "Snap a photo, find it (or something better). Coming soon.",
    color: "text-violet",
    soon: true,
  },
  {
    icon: Tag,
    title: "Coupon suggestions",
    desc: "Auto-surfaced discount codes at checkout.",
    color: "text-amber",
  },
  {
    icon: Package,
    title: "Accessory picks",
    desc: "Never miss the perfect case, cable, or add-on.",
    color: "text-primary",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="glass inline-flex rounded-full px-3 py-1 text-xs font-medium">
            Features
          </div>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            Everything you need to <span className="text-gradient">shop smarter</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            A complete AI toolkit built around the way you actually make buying decisions.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc, color, soon }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-brand opacity-0 transition-opacity duration-300 group-hover:opacity-[0.04]" />
              <div className="relative flex items-start gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted transition-transform group-hover:scale-110">
                  <Icon className={`h-5 w-5 ${color}`} strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{title}</h3>
                    {soon && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
                        Soon
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
