import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowUpRight, Bot, Send, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const prompts = [
  "Which laptop is best for coding?",
  "Compare these two phones for me.",
  "Summarise customer reviews.",
  "Recommend products under my budget.",
];

export function AssistantPanel({
  open,
  onOpenChange,
  seed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  seed?: string;
}) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  function go(text: string) {
    if (!text.trim()) return;
    void navigate({ to: "/chat" });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-4 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-brand text-primary-foreground">
              <Bot className="h-4 w-4" />
            </span>
            Shopora Assistant
          </SheetTitle>
          <SheetDescription>Ask anything about products, prices, or reviews.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto px-4">
          {seed && (
            <div className="rounded-2xl border border-border/60 bg-muted/50 p-3 text-sm">
              <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                <Sparkles className="h-3 w-3" /> Context
              </p>
              {seed}
            </div>
          )}
          {prompts.map((p, i) => (
            <motion.button
              key={p}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => go(p)}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border border-border/60 bg-card/60 p-3 text-left text-sm transition-all hover:-translate-y-0.5 hover:shadow-soft"
            >
              {p}
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </motion.button>
          ))}
        </div>

        <div className="space-y-2 px-4 pb-4">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Describe what you need help with..."
            className="min-h-20 rounded-2xl"
          />
          <Button
            className="w-full rounded-xl bg-gradient-brand text-primary-foreground hover:opacity-90"
            onClick={() => go(value || prompts[0])}
          >
            <Send className="mr-1.5 h-4 w-4" /> Continue in full chat
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function FloatingAssistantButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 18 }}
      aria-label="Open AI assistant"
      className="fixed bottom-24 right-5 z-40 hidden h-14 w-14 place-items-center rounded-full bg-gradient-brand text-primary-foreground shadow-glow md:bottom-6 md:grid"
    >
      <Bot className="h-6 w-6" />
      <span className="absolute inset-0 -z-10 animate-pulse-glow rounded-full bg-gradient-brand blur-xl" />
    </motion.button>
  );
}
