import { useState, useEffect, useMemo, useRef } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { motion } from "motion/react";
import { DefaultChatTransport, type UIMessage, isToolUIPart, type TextUIPart } from "ai";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Send,
  ShoppingBag,
  Sparkles,
  Plus,
  Bot,
  User,
  ExternalLink,
  ShoppingCart,
  ArrowRight,
  MessageSquare,
  Trash2,
  AlertCircle,
  RotateCcw,
  History,
  Loader2,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import {
  listThreads,
  createThread,
  loadThreadMessages,
  saveMessages,
  updateThreadTitle,
  deleteThread,
} from "@/lib/chat.functions";
import { cn } from "@/lib/utils";
import { AppNavbar } from "@/components/AppNavbar";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/chat")({
  component: ChatPage,
});

function ChatPage() {
  const navigate = useNavigate();
  const [threadId, setThreadId] = useState<string>(() => crypto.randomUUID());
  const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);
  const [threads, setThreads] = useState<Array<{ id: string; title: string; updated_at: string }>>(
    [],
  );
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [input, setInput] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const fetchThreads = useServerFn(listThreads);
  const createThreadFn = useServerFn(createThread);
  const loadMessagesFn = useServerFn(loadThreadMessages);
  const saveMessagesFn = useServerFn(saveMessages);
  const updateTitleFn = useServerFn(updateThreadTitle);
  const deleteThreadFn = useServerFn(deleteThread);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        headers: async () => {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
        },
      }),
    [],
  );

  const { messages, status, error, sendMessage, setMessages, clearError, regenerate } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
    onError: (err) => {
      toast.error(err.message || "Assistant failed to respond");
    },
    onFinish: async ({ message, messages: current }) => {
      const unsaved = current
        .filter((m) => !savedIds.has(m.id) && m.role !== "system")
        .map((m) => ({
          id: m.id,
          role: m.role as "user" | "assistant" | "tool",
          content: textFromParts(m),
          parts: m.parts as unknown,
        }));
      if (unsaved.length > 0) {
        try {
          await saveMessagesFn({ data: { threadId, messages: unsaved } });
          setSavedIds((prev) => {
            const next = new Set(prev);
            unsaved.forEach((m) => next.add(m.id));
            return next;
          });
        } catch (e) {
          console.error("Failed to save messages", e);
        }
      }
      // Ensure auto-created threads appear in chat history immediately and have a title.
      if (message.role === "assistant") {
        const firstUser = current.find((m) => m.role === "user");
        const derivedTitle = firstUser?.parts
          ? textFromParts(firstUser).slice(0, 40) +
            (textFromParts(firstUser).length > 40 ? "…" : "")
          : "";
        const currentThread = threads.find((t) => t.id === threadId);

        if (!currentThread) {
          const title = derivedTitle || "New conversation";
          if (derivedTitle) {
            updateTitleFn({ data: { threadId, title } }).catch(() => {});
          }
          setThreads((prev) =>
            prev.some((t) => t.id === threadId)
              ? prev
              : [{ id: threadId, title, updated_at: new Date().toISOString() }, ...prev],
          );
        } else if (currentThread.title === "New conversation" && derivedTitle) {
          updateTitleFn({ data: { threadId, title: derivedTitle } }).catch(() => {});
          setThreads((prev) =>
            prev.map((t) => (t.id === threadId ? { ...t, title: derivedTitle } : t)),
          );
        }
      }
    },
  });

  useEffect(() => {
    let mounted = true;
    fetchThreads()
      .then(({ threads }) => {
        if (!mounted) return;
        setThreads(threads);
        setLoadingThreads(false);
      })
      .catch(() => setLoadingThreads(false));
    return () => {
      mounted = false;
    };
  }, [fetchThreads]);

  useEffect(() => {
    const saved = initialMessages.map((m) => m.id);
    setSavedIds(new Set(saved));
  }, [initialMessages, threadId]);

  // Redirect to search page when search_products tool call is initiated
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "assistant" && lastMessage.parts) {
      for (const part of lastMessage.parts) {
        if (isToolUIPart(part)) {
          const toolPart = part as any;
          if (toolPart.toolName === "search_products") {
            const query = toolPart.args?.query || toolPart.input?.query;
            if (query) {
              void navigate({
                to: "/search",
                search: { q: query },
              });
              break;
            }
          }
        }
      }
    }
  }, [messages, navigate]);

  const requestDeleteThread = (e: React.MouseEvent, thread: { id: string; title: string }) => {
    e.stopPropagation();
    if (deletingId) return;
    setPendingDelete(thread);
  };

  const confirmDeleteThread = async () => {
    if (!pendingDelete || deletingId) return;
    const target = pendingDelete;
    setDeletingId(target.id);
    try {
      await deleteThreadFn({ data: { threadId: target.id } });
      setThreads((prev) => prev.filter((t) => t.id !== target.id));
      toast.success("Conversation deleted successfully.");
      if (target.id === threadId) {
        const newId = crypto.randomUUID();
        setThreadId(newId);
        setInitialMessages([]);
        setMessages([]);
        setInput("");
        clearError();
      }
      setPendingDelete(null);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Could not delete conversation. Please try again.";
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleNewThread = async () => {
    try {
      const thread = await createThreadFn({ data: {} });
      setThreadId(thread.id);
      setInitialMessages([]);
      setMessages([]);
      setInput("");
      setThreads((prev) => [thread, ...prev]);
    } catch {
      toast.error("Could not start a new thread");
    }
  };

  const selectThread = async (id: string) => {
    if (id === threadId) return;
    setThreadId(id);
    const { messages } = await loadMessagesFn({ data: { threadId: id } });
    const uiMessages: UIMessage[] = messages.map((m) => ({
      id: m.id,
      role: m.role as UIMessage["role"],
      parts: Array.isArray(m.parts) ? (m.parts as UIMessage["parts"]) : [],
    }));
    setInitialMessages(uiMessages);
    setMessages(uiMessages);
    setInput("");
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || status === "submitted" || status === "streaming") return;
    sendMessage({ text: input.trim() });
    setInput("");
  };

  const isLoading = status === "submitted" || status === "streaming";

  const renderThreadList = (onAfterSelect?: () => void) => (
    <>
      <div className="p-4">
        <Button
          onClick={() => {
            void handleNewThread();
            onAfterSelect?.();
          }}
          className="w-full gap-2 bg-gradient-brand text-white shadow-glow"
        >
          <Plus className="h-4 w-4" />
          New chat
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3">
        <div className="space-y-1">
          {loadingThreads ? (
            <>
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </>
          ) : threads.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              No saved conversations yet.
            </p>
          ) : (
            threads.map((t) => {
              const isDeleting = deletingId === t.id;
              return (
                <div
                  key={t.id}
                  data-testid={`thread-item-${t.id}`}
                  className={cn(
                    "group relative flex w-full min-w-0 items-center gap-1 rounded-lg pr-1.5 transition-colors",
                    threadId === t.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      void selectThread(t.id);
                      onAfterSelect?.();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left text-sm font-medium"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 text-current opacity-70" />
                    <span className="truncate">{t.title}</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(deletingId)}
                    onClick={(e) => requestDeleteThread(e, t)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground opacity-100 transition-all hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-40 md:opacity-65 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                    title="Delete conversation"
                    aria-label={`Delete ${t.title}`}
                    data-testid={`delete-thread-${t.id}`}
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
      <div className="border-t border-border p-4">
        <Button variant="outline" className="w-full gap-2" asChild>
          <Link to="/search">
            <ShoppingBag className="h-4 w-4" />
            Product search
          </Link>
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppNavbar />
      <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-background">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 flex-col border-r border-border bg-muted/30 md:flex">
          {renderThreadList()}
        </aside>

        {/* Mobile Chat History Sheet */}
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetContent side="left" className="flex w-80 flex-col p-0">
            <SheetHeader className="border-b border-border px-4 py-3 text-left">
              <SheetTitle className="text-sm font-semibold">Chat History</SheetTitle>
            </SheetHeader>
            {renderThreadList(() => setHistoryOpen(false))}
          </SheetContent>
        </Sheet>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={Boolean(pendingDelete)}
          onOpenChange={(open) => {
            if (!open && !deletingId) setPendingDelete(null);
          }}
        >
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete conversation</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this conversation?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={Boolean(deletingId)} className="rounded-xl">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={Boolean(deletingId)}
                onClick={(e) => {
                  e.preventDefault();
                  void confirmDeleteThread();
                }}
                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deletingId ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Deleting…
                  </>
                ) : (
                  "Delete"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Main chat */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-brand">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-semibold">Shopora Assistant</h1>
                <p className="text-xs text-muted-foreground">Powered by Gemini AI</p>
              </div>
            </div>
            <div className="flex items-center gap-1 md:hidden">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open chat history"
                onClick={() => setHistoryOpen(true)}
              >
                <History className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="New chat" onClick={handleNewThread}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 px-4 py-6">
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.length === 0 && (
                <div className="py-12 text-center">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand shadow-glow">
                    <Sparkles className="h-7 w-7 text-white" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold tracking-tight">
                    What are you shopping for?
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    Ask me to compare products, find deals, or check live retailer prices.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      "Best wireless earbuds under $200",
                      "Compare OLED vs QLED TVs",
                      "Find a durable laptop backpack",
                      "Is the iPhone 17 worth it?",
                    ].map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          if (isLoading) return;

                          sendMessage({ text: s });
                        }}
                        className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-left text-sm transition-colors hover:bg-muted"
                      >
                        {s}
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading &&
                messages.length > 0 &&
                messages[messages.length - 1]?.role !== "assistant" && (
                  <div className="flex gap-3">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div className="space-y-2 rounded-2xl bg-muted p-4">
                      <div className="flex gap-1">
                        <span
                          className="h-2 w-2 animate-bounce rounded-full bg-primary"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="h-2 w-2 animate-bounce rounded-full bg-primary"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="h-2 w-2 animate-bounce rounded-full bg-primary"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Shopora is thinking…</p>
                    </div>
                  </div>
                )}
              {error && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="min-w-0 break-words">
                      {error.message || "Assistant failed to respond."}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg border-destructive/30 bg-background text-xs text-foreground"
                      onClick={() => {
                        clearError();
                        void regenerate();
                      }}
                    >
                      <RotateCcw className="mr-1 h-3 w-3" /> Retry
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/15"
                      onClick={clearError}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t border-border bg-background p-4">
            <form onSubmit={handleSubmit} className="mx-auto flex max-w-3xl gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Ask about products, prices, or comparisons…"
                className="min-h-[52px] resize-none rounded-xl bg-muted/50"
                rows={1}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
                className="h-[52px] w-[52px] shrink-0 rounded-xl bg-gradient-brand text-white shadow-glow disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="min-w-0 break-words">
                    {error.message || "Assistant failed to respond."}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg border-destructive/30 bg-background text-xs text-foreground"
                    onClick={() => {
                      clearError();
                      void regenerate();
                    }}
                  >
                    <RotateCcw className="mr-1 h-3 w-3" /> Retry
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/15"
                    onClick={clearError}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function textFromParts(message: UIMessage): string {
  return message.parts
    .filter((p): p is TextUIPart => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function ChatMessage({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";
  const text = textFromParts(message);
  const toolParts = message.parts.filter((p) => isToolUIPart(p));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "")}
    >
      <div
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-primary" />}
      </div>
      <div className={cn("max-w-[85%] space-y-2", isUser ? "items-end" : "")}>
        {text && (
          <Card
            className={cn(
              "px-4 py-3 text-sm leading-relaxed",
              isUser ? "bg-primary text-primary-foreground" : "bg-muted/50",
            )}
          >
            <div className="whitespace-pre-wrap">{text}</div>
          </Card>
        )}

        {toolParts.map((part, i) => {
          const tool = part as unknown as {
            type: string;
            toolName?: string;
            state: string;
            input?: Record<string, unknown>;
            output?: { products?: Array<Record<string, unknown>>; error?: string };
            errorText?: string;
          };
          const toolName = tool.type.startsWith("tool-")
            ? tool.type.slice(5)
            : tool.toolName || "tool";
          const resultObj = tool.output;
          const isLoading =
            tool.state !== "output-available" &&
            tool.state !== "output-error" &&
            tool.state !== "output-denied";
          return (
            <div key={i} className="rounded-xl border border-border bg-card p-3 text-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ShoppingCart className="h-3.5 w-3.5" />
                {isLoading ? `Searching ${toolName}…` : `Results from ${toolName}`}
              </div>
              {!isLoading && resultObj && (
                <div className="mt-2 grid gap-2">
                  {resultObj.error ? (
                    <p className="text-xs text-destructive">{resultObj.error}</p>
                  ) : (
                    resultObj.products?.slice(0, 3).map((product, idx) => (
                      <a
                        key={idx}
                        href={String(product.url ?? "#")}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-lg bg-muted p-2 transition-colors hover:bg-muted/70"
                      >
                        <div className="grid h-8 w-8 place-items-center rounded bg-background text-xs font-bold">
                          {String(product.retailer ?? "?")[0]}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">
                            {String(product.name ?? "Product")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {product.price ? `$${product.price}` : "Price unavailable"}
                          </p>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      </a>
                    ))
                  )}
                </div>
              )}
              {tool.state === "output-error" && tool.errorText && (
                <p className="mt-2 text-xs text-destructive">{tool.errorText}</p>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
