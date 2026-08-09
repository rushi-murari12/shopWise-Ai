import { MessageSquare, Brain, Search, GitCompare, Check } from "lucide-react";

const steps = [
  {
    icon: MessageSquare,
    title: "Tell AI what you need",
    desc: "In plain language — budget, use case, must-haves.",
  },
  {
    icon: Brain,
    title: "AI understands",
    desc: "It maps your preferences to real product attributes.",
  },
  {
    icon: Search,
    title: "Searches everywhere",
    desc: "Live results across the retailers you trust.",
  },
  {
    icon: GitCompare,
    title: "Compares options",
    desc: "Specs, price, reviews and value — all weighed.",
  },
  {
    icon: Check,
    title: "Recommends the best",
    desc: "One clear answer with the reasoning behind it.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative overflow-hidden bg-muted/40 py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="glass inline-flex rounded-full px-3 py-1 text-xs font-medium">
            How it works
          </div>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            From question to purchase in <span className="text-gradient">five steps</span>
          </h2>
        </div>

        <div className="relative mt-16">
          {/* Connector line */}
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent lg:block" />
          <ol className="grid gap-8 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="relative z-10 mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-brand text-white shadow-glow">
                  <s.icon className="h-5 w-5" strokeWidth={2.4} />
                  <span className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full border border-border bg-background text-[10px] font-bold text-foreground">
                    {i + 1}
                  </span>
                </div>
                <div className="mt-5 text-center">
                  <h3 className="font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
