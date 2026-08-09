import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, Sparkles, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  availabilityOptions,
  colorOptions,
  countActive,
  emptyFilters,
  filterBrands,
  filterCategories,
  offerOptions,
  sellerOptions,
  smartFilters,
  type DiscoverFilters,
} from "./filters";

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/60 py-3 last:border-none">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left text-[13px] font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
      >
        {title}
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-sm text-foreground transition-colors hover:bg-muted/60">
      <Checkbox checked={checked} onCheckedChange={onToggle} />
      <span className="truncate">{label}</span>
    </label>
  );
}

export function FilterPanel({
  filters,
  setFilters,
  onClose,
}: {
  filters: DiscoverFilters;
  setFilters: React.Dispatch<React.SetStateAction<DiscoverFilters>>;
  onClose?: () => void;
}) {
  const [brandQuery, setBrandQuery] = useState("");

  const toggle = (key: keyof DiscoverFilters, value: string) =>
    setFilters((f) => {
      const list = f[key] as string[];
      return {
        ...f,
        [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
      };
    });

  const active = countActive(filters);

  return (
    <div className="glass flex h-full flex-col rounded-[20px] p-4">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">Filters</h2>
        {active > 0 && (
          <Badge className="ml-1 h-5 rounded-full bg-gradient-brand px-2 text-[11px] text-primary-foreground">
            {active}
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setFilters(emptyFilters)}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Reset filters"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 flex-1 overflow-y-auto pr-1">
        <Section title="AI smart filters">
          <div className="flex flex-wrap gap-1.5">
            {smartFilters.map((s) => {
              const on = filters.smart === s;
              return (
                <button
                  key={s}
                  onClick={() => setFilters((f) => ({ ...f, smart: on ? null : s }))}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all hover:scale-[1.03] ${
                    on
                      ? "border-transparent bg-gradient-brand text-primary-foreground shadow-glow"
                      : "border-border bg-background/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {on && <Sparkles className="mr-1 inline h-3 w-3" />}
                  {s}
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Budget">
          <Slider
            value={[filters.maxPrice]}
            min={100}
            max={5000}
            step={50}
            onValueChange={([v]) => setFilters((f) => ({ ...f, maxPrice: v }))}
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-muted-foreground">Min</label>
              <Input
                type="number"
                value={filters.minPrice}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minPrice: Number(e.target.value) || 0 }))
                }
                className="h-9 rounded-xl"
              />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Max</label>
              <Input
                type="number"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) || 0 }))
                }
                className="h-9 rounded-xl"
              />
            </div>
          </div>
        </Section>

        <Section title="Categories">
          {filterCategories.map((c) => (
            <CheckRow
              key={c}
              label={c}
              checked={filters.categories.includes(c)}
              onToggle={() => toggle("categories", c)}
            />
          ))}
        </Section>

        <Section title="Brands">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder="Search brands"
              className="h-9 rounded-xl pl-8 text-sm"
            />
          </div>
          <div className="max-h-44 overflow-y-auto">
            {filterBrands
              .filter((b) => b.toLowerCase().includes(brandQuery.toLowerCase()))
              .map((b) => (
                <CheckRow
                  key={b}
                  label={b}
                  checked={filters.brands.includes(b)}
                  onToggle={() => toggle("brands", b)}
                />
              ))}
          </div>
        </Section>

        <Section title="Ratings" defaultOpen={false}>
          <div className="flex flex-col gap-1">
            {[4, 3, 2, 1].map((r) => (
              <button
                key={r}
                onClick={() => setFilters((f) => ({ ...f, rating: f.rating === r ? 0 : r }))}
                className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                  filters.rating === r
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60"
                }`}
              >
                {Array.from({ length: r }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber text-amber" />
                ))}
                <span className="ml-1">& up</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Availability" defaultOpen={false}>
          {availabilityOptions.map((a) => (
            <CheckRow
              key={a}
              label={a}
              checked={filters.availability.includes(a)}
              onToggle={() => toggle("availability", a)}
            />
          ))}
        </Section>

        <Section title="Offers" defaultOpen={false}>
          {offerOptions.map((o) => (
            <CheckRow
              key={o}
              label={o}
              checked={filters.offers.includes(o)}
              onToggle={() => toggle("offers", o)}
            />
          ))}
        </Section>

        <Section title="Colour" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map((c) => {
              const on = filters.colors.includes(c.name);
              return (
                <button
                  key={c.name}
                  title={c.name}
                  aria-label={c.name}
                  onClick={() => toggle("colors", c.name)}
                  style={{ background: c.value }}
                  className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-background transition-all hover:scale-110 ${
                    on ? "ring-2 ring-primary" : "ring-1 ring-border"
                  }`}
                />
              );
            })}
          </div>
        </Section>

        <Section title="Seller" defaultOpen={false}>
          {sellerOptions.map((s) => (
            <CheckRow
              key={s}
              label={s}
              checked={filters.sellers.includes(s)}
              onToggle={() => toggle("sellers", s)}
            />
          ))}
        </Section>
      </div>

      {onClose && (
        <Button
          className="mt-3 w-full rounded-xl bg-gradient-brand text-primary-foreground lg:hidden"
          onClick={onClose}
        >
          Show results
        </Button>
      )}
    </div>
  );
}
