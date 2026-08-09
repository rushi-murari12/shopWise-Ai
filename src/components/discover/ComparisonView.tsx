import { Fragment, useMemo } from "react";
import { motion } from "motion/react";
import {
  ArrowLeftRight,
  Check,
  Download,
  ExternalLink,
  Minus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { specGroupsOf, type ComparisonResult } from "@/lib/compare-core";

const money = (n: number | null, currency = "USD") =>
  n == null
    ? "Not Available"
    : `${currency === "INR" ? "₹" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$"}${n.toLocaleString()}`;

function Cell({ children, highlight }: { children: React.ReactNode; highlight?: "good" | "bad" }) {
  return (
    <td
      className={`border-t border-border/60 px-3 py-2.5 align-top text-sm ${
        highlight === "good"
          ? "bg-emerald-500/10 font-semibold text-emerald-600 dark:text-emerald-400"
          : highlight === "bad"
            ? "text-muted-foreground"
            : ""
      }`}
    >
      {children}
    </td>
  );
}

function RowLabel({ children }: { children: React.ReactNode }) {
  return (
    <th className="sticky left-0 z-10 border-t border-border/60 bg-card/95 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
      {children}
    </th>
  );
}

export function ComparisonSkeleton({ count }: { count: number }) {
  return (
    <div className="space-y-4">
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0,1fr))` }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="space-y-2 rounded-2xl border border-border/60 p-3">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full rounded-lg" />
        ))}
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 animate-pulse text-primary" /> Gathering specs, prices and
        retailer offers…
      </p>
    </div>
  );
}

export function ComparisonView({
  open,
  onOpenChange,
  loading,
  data,
  onSwap,
  onClear,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  loading: boolean;
  data: ComparisonResult | null;
  onSwap: () => void;
  onClear: () => void;
}) {
  const products = data?.products ?? [];
  const specGroups = useMemo(() => specGroupsOf(products), [products]);

  const winnerBySpec = useMemo(() => {
    const map: Record<string, string | null> = {};
    for (const h of data?.highlights ?? []) {
      map[h.label.toLowerCase()] = h.productId;
    }
    return map;
  }, [data]);

  const cheapestId = useMemo(() => {
    const priced = products.filter((p) => p.price != null);
    if (!priced.length) return null;
    return priced.reduce((a, b) => ((a.price as number) <= (b.price as number) ? a : b)).id;
  }, [products]);

  const bestRatedId = useMemo(() => {
    const rated = products.filter((p) => p.rating != null);
    if (!rated.length) return null;
    return rated.reduce((a, b) => ((a.rating as number) >= (b.rating as number) ? a : b)).id;
  }, [products]);

  function exportPdf() {
    const win = window.open("", "_blank", "width=1100,height=800");
    if (!win) return;
    const rows = [
      ["Brand", (p: (typeof products)[number]) => p.brand],
      ["Price", (p: (typeof products)[number]) => money(p.price, p.currency)],
      ["Original price", (p: (typeof products)[number]) => money(p.originalPrice, p.currency)],
      [
        "Discount",
        (p: (typeof products)[number]) => (p.discount ? `${p.discount}%` : "Not Available"),
      ],
      [
        "Rating",
        (p: (typeof products)[number]) =>
          p.rating ? `${p.rating} (${p.reviews ?? 0} reviews)` : "Not Available",
      ],
      ["Seller", (p: (typeof products)[number]) => p.seller],
      ["Availability", (p: (typeof products)[number]) => p.availability],
      ["Delivery", (p: (typeof products)[number]) => p.delivery],
      ["Warranty", (p: (typeof products)[number]) => p.warranty],
      ["Return policy", (p: (typeof products)[number]) => p.returnPolicy],
      ...specGroups.flatMap((g) =>
        g.keys.map(
          (k) => [k, (p: (typeof products)[number]) => p.specs[k] ?? "Not Available"] as const,
        ),
      ),
      ["Pros", (p: (typeof products)[number]) => p.pros.join("; ") || "Not Available"],
      ["Cons", (p: (typeof products)[number]) => p.cons.join("; ") || "Not Available"],
    ] as const;

    const esc = (s: string) =>
      s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string);
    win.document.write(`<!doctype html><html><head><title>Shopora comparison</title>
      <style>
        body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:28px;color:#111}
        h1{font-size:20px;margin:0 0 4px}p.sub{color:#666;font-size:12px;margin:0 0 18px}
        table{border-collapse:collapse;width:100%;font-size:12px}
        th,td{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:top}
        thead th{background:#f4f4f5}
        .rec{margin-top:18px;padding:12px;border:1px solid #ddd;border-radius:8px;background:#fafafa;font-size:12px}
      </style></head><body>
      <h1>Product comparison</h1><p class="sub">Generated by Shopora · ${new Date().toLocaleString()}</p>
      <table><thead><tr><th>Attribute</th>${products.map((p) => `<th>${esc(p.name)}</th>`).join("")}</tr></thead>
      <tbody>${rows
        .map(
          ([label, get]) =>
            `<tr><th>${esc(String(label))}</th>${products.map((p) => `<td>${esc(String((get as (x: typeof p) => string)(p)))}</td>`).join("")}</tr>`,
        )
        .join("")}</tbody></table>
      ${data?.recommendation ? `<div class="rec"><b>AI recommendation:</b> ${esc(data.recommendation)}</div>` : ""}
      </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[96vw] max-w-6xl overflow-hidden p-0">
        <DialogHeader className="border-b border-border/60 px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <ArrowLeftRight className="h-4 w-4 text-primary" /> Product comparison
          </DialogTitle>
          <DialogDescription>
            {loading
              ? "Building a side-by-side breakdown…"
              : `${products.length} products · specs, prices, retailers and an AI recommendation`}
          </DialogDescription>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl"
              onClick={onSwap}
              disabled={loading}
            >
              <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" /> Swap products
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl"
              onClick={onClear}
              disabled={loading}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear comparison
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl"
              onClick={exportPdf}
              disabled={loading || !products.length}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export as PDF
            </Button>
          </div>
        </DialogHeader>

        <div className="max-h-[calc(92vh-140px)] overflow-auto px-5 pb-6 pt-4">
          {loading ? (
            <ComparisonSkeleton count={Math.max(products.length, 2)} />
          ) : !data ? null : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              {data.aiError && (
                <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                  {data.aiError}
                </p>
              )}

              {data.highlights.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {data.highlights.map((h) => {
                    const p = products.find((x) => x.id === h.productId);
                    if (!p) return null;
                    return (
                      <span
                        key={`${h.label}-${h.productId}`}
                        title={h.reason}
                        className="rounded-full border border-border/70 bg-card/80 px-3 py-1 text-xs font-medium backdrop-blur"
                      >
                        {h.emoji} {h.label}: <span className="text-primary">{p.name}</span>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="overflow-x-auto rounded-2xl border border-border/60">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead className="sticky top-0 z-20">
                    <tr>
                      <th className="sticky left-0 z-30 w-40 bg-card/95 px-3 py-3 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
                        Attribute
                      </th>
                      {products.map((p) => (
                        <th key={p.id} className="bg-card/95 px-3 py-3 text-left backdrop-blur">
                          <div className="flex gap-3">
                            {p.image ? (
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-14 w-14 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-brand text-primary-foreground">
                                <Sparkles className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{p.name}</p>
                              <p className="text-xs text-muted-foreground">{p.brand}</p>
                              {data.bestOverallId === p.id && (
                                <span className="mt-1 inline-block rounded-full bg-gradient-brand px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                                  🏆 Best overall
                                </span>
                              )}
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <RowLabel>Price</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id} highlight={p.id === cheapestId ? "good" : undefined}>
                          <span className="text-base font-bold">{money(p.price, p.currency)}</span>
                          {p.originalPrice && (
                            <span className="ml-2 text-xs text-muted-foreground line-through">
                              {money(p.originalPrice, p.currency)}
                            </span>
                          )}
                          {p.id === cheapestId && <span className="ml-1">✅</span>}
                        </Cell>
                      ))}
                    </tr>
                    <tr>
                      <RowLabel>Discount</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id}>
                          {p.discount ? `${p.discount}% off` : "Not Available"}
                        </Cell>
                      ))}
                    </tr>
                    <tr>
                      <RowLabel>Rating</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id} highlight={p.id === bestRatedId ? "good" : undefined}>
                          {p.rating == null ? (
                            "Not Available"
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                              {p.rating} · {(p.reviews ?? 0).toLocaleString()} reviews
                            </span>
                          )}
                        </Cell>
                      ))}
                    </tr>
                    {(
                      [
                        ["Seller", (p: (typeof products)[number]) => p.seller],
                        ["Availability", (p: (typeof products)[number]) => p.availability],
                        ["Delivery", (p: (typeof products)[number]) => p.delivery],
                        ["Description", (p: (typeof products)[number]) => p.description],
                        ["Warranty", (p: (typeof products)[number]) => p.warranty],
                        ["Return policy", (p: (typeof products)[number]) => p.returnPolicy],
                      ] as const
                    ).map(([label, get]) => (
                      <tr key={label}>
                        <RowLabel>{label}</RowLabel>
                        {products.map((p) => (
                          <Cell
                            key={p.id}
                            highlight={get(p) === "Not Available" ? "bad" : undefined}
                          >
                            {get(p)}
                          </Cell>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <RowLabel>Key features</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id}>
                          {p.keyFeatures.length ? (
                            <ul className="space-y-1">
                              {p.keyFeatures.map((f) => (
                                <li key={f} className="flex gap-1.5 text-xs">
                                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" /> {f}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">Not Available</span>
                          )}
                        </Cell>
                      ))}
                    </tr>

                    {specGroups.map((group) => (
                      <Fragment key={group.group}>
                        <tr>
                          <th
                            colSpan={products.length + 1}
                            className="border-t border-border/60 bg-muted/50 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide"
                          >
                            {group.group}
                          </th>
                        </tr>
                        {group.keys.map((k) => {
                          const winner =
                            winnerBySpec[`best ${k.toLowerCase()}`] ??
                            winnerBySpec[`fastest ${k.toLowerCase()}`];
                          return (
                            <tr key={k}>
                              <RowLabel>{k}</RowLabel>
                              {products.map((p) => {
                                const v = p.specs[k] ?? "Not Available";
                                return (
                                  <Cell
                                    key={p.id}
                                    highlight={
                                      p.id === winner
                                        ? "good"
                                        : v === "Not Available"
                                          ? "bad"
                                          : undefined
                                    }
                                  >
                                    {v}
                                    {p.id === winner && " ⭐"}
                                  </Cell>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </Fragment>
                    ))}

                    <tr>
                      <RowLabel>Pros</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id}>
                          {p.pros.length ? (
                            <ul className="space-y-1">
                              {p.pros.map((x) => (
                                <li
                                  key={x}
                                  className="flex gap-1.5 text-xs text-emerald-600 dark:text-emerald-400"
                                >
                                  <Check className="mt-0.5 h-3 w-3 shrink-0" /> {x}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">Not Available</span>
                          )}
                        </Cell>
                      ))}
                    </tr>
                    <tr>
                      <RowLabel>Cons</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id}>
                          {p.cons.length ? (
                            <ul className="space-y-1">
                              {p.cons.map((x) => (
                                <li key={x} className="flex gap-1.5 text-xs text-destructive">
                                  <X className="mt-0.5 h-3 w-3 shrink-0" /> {x}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">Not Available</span>
                          )}
                        </Cell>
                      ))}
                    </tr>
                    <tr>
                      <RowLabel>Retailer offers</RowLabel>
                      {products.map((p) => (
                        <Cell key={p.id}>
                          {p.offers.length ? (
                            <ul className="space-y-1">
                              {p.offers.map((o) => (
                                <li key={o.url} className="text-xs">
                                  <a
                                    href={o.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-primary"
                                  >
                                    {o.trusted && (
                                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                                    )}
                                    {o.retailer}
                                    <span className="font-semibold">
                                      {money(o.price, o.currency ?? "USD")}
                                    </span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Minus className="h-3 w-3" /> Not Available
                            </span>
                          )}
                        </Cell>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {data.cheapestOffer && (
                <p className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm">
                  💰 Cheapest trusted seller:{" "}
                  <a
                    href={data.cheapestOffer.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                  >
                    {data.cheapestOffer.retailer}
                  </a>{" "}
                  at {money(data.cheapestOffer.price, data.cheapestOffer.currency ?? "USD")}
                </p>
              )}

              {data.recommendation && (
                <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                    <Sparkles className="h-3.5 w-3.5" /> AI recommendation
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed">{data.recommendation}</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
