import { motion, AnimatePresence } from "motion/react";
import { GitCompare, X } from "lucide-react";
import type { DemoProduct } from "@/lib/demo-products";
import { Button } from "@/components/ui/button";
import { money } from "./ProductCard";

export function CompareTray({
  products,
  onRemove,
  onCompare,
}: {
  products: DemoProduct[];
  onRemove: (id: string) => void;
  onCompare: () => void;
}) {
  return (
    <AnimatePresence>
      {products.length > 0 && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="fixed inset-x-0 bottom-20 z-40 px-3 md:bottom-4 md:px-6"
        >
          <div className="glass mx-auto flex max-w-4xl items-center gap-3 rounded-[20px] p-2.5 shadow-glow">
            <div className="flex flex-1 gap-2 overflow-x-auto">
              {products.slice(0, 4).map((p) => (
                <motion.div
                  layout
                  key={p.id}
                  className="relative flex shrink-0 items-center gap-2 rounded-2xl border border-border/60 bg-background/60 py-1.5 pl-1.5 pr-7"
                >
                  <img src={p.image} alt={p.name} className="h-9 w-9 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="max-w-[120px] truncate text-xs font-semibold">{p.name}</p>
                    <p className="text-[11px] text-muted-foreground">{money(p.price)}</p>
                  </div>
                  <button
                    onClick={() => onRemove(p.id)}
                    aria-label={`Remove ${p.name}`}
                    className="absolute right-1.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </motion.div>
              ))}
            </div>
            <Button
              onClick={onCompare}
              className="shrink-0 rounded-xl bg-gradient-brand text-primary-foreground hover:opacity-90"
            >
              <GitCompare className="mr-1.5 h-4 w-4" />
              Compare {products.length > 1 ? `(${Math.min(products.length, 4)})` : ""}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
