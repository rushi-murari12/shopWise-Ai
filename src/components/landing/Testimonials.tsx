import { Star } from "lucide-react";

const items = [
  {
    quote:
      "Shopora saved me hours before buying a laptop. The comparison verdict was spot on and I got it 22% cheaper.",
    name: "Priya Sharma",
    role: "Product Designer",
    initials: "PS",
    grad: "from-indigo-400 to-violet-500",
  },
  {
    quote:
      "The review summaries are magical. I trust the AI more than the star rating at this point.",
    name: "Marcus Chen",
    role: "Software Engineer",
    initials: "MC",
    grad: "from-emerald-400 to-teal-500",
  },
  {
    quote: "Price tracking pinged me the same day my headphones went on sale. Instant fan.",
    name: "Ava Rodriguez",
    role: "Marketing Lead",
    initials: "AR",
    grad: "from-amber-400 to-orange-500",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="glass inline-flex rounded-full px-3 py-1 text-xs font-medium">
            Loved by shoppers
          </div>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">The reviews are in</h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <figure
              key={t.name}
              className="glass rounded-3xl p-7 transition-all hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber text-amber" />
                ))}
              </div>
              <blockquote className="mt-4 text-[15px] leading-relaxed text-foreground">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div
                  className={`grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold text-white ${t.grad}`}
                >
                  {t.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
