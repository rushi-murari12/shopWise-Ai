const brands = [
  "Amazon",
  "Flipkart",
  "Apple",
  "Samsung",
  "Sony",
  "Dell",
  "HP",
  "Nike",
  "Adidas",
  "Croma",
  "Reliance",
];

export function Brands() {
  return (
    <section className="border-y border-border/60 bg-muted/30 py-10">
      <div className="mx-auto max-w-7xl px-4">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Search across every major retailer
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {brands.map((b) => (
            <span
              key={b}
              className="text-lg font-bold tracking-tight text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
