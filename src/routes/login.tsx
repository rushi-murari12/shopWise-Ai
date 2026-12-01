import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/landing/Logo";
import { AppNavbar } from "@/components/AppNavbar";

// Validate `next` as a same-origin relative path before honoring it.
function safeNext(next: string | undefined): string {
  if (!next || next === "/") return "/search";
  if (!next.startsWith("/") || next.startsWith("//")) return "/search";
  return next;
}

function formatAuthError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : err &&
          typeof err === "object" &&
          "message" in err &&
          typeof (err as { message: unknown }).message === "string"
        ? (err as { message: string }).message
        : "Something went wrong";

  if (/failed to fetch|networkerror|load failed/i.test(raw)) {
    return "Unable to reach the authentication server. Check your internet connection and Supabase configuration.";
  }
  return raw;
}

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({
    next: typeof s.next === "string" && s.next.startsWith("/") ? s.next : undefined,
  }),
  component: LoginPage,
});

const AUTH_NEXT_KEY = "shopora.auth.next";

function readPendingNext(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.sessionStorage.getItem(AUTH_NEXT_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function savePendingNext(value: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(AUTH_NEXT_KEY, value);
  } catch {
    /* ignore */
  }
}

function clearPendingNext() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(AUTH_NEXT_KEY);
  } catch {
    /* ignore */
  }
}

function LoginPage() {
  const { next } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Post-auth listener: catches Google popup completion and email-confirmation links.
  useEffect(() => {
    let active = true;
    const redirectToNext = () => {
      const target = safeNext(next || readPendingNext());
      clearPendingNext();
      window.location.assign(target);
    };

    const queryParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const urlError =
      queryParams.get("error_description") ||
      hashParams.get("error_description") ||
      queryParams.get("error") ||
      hashParams.get("error");
    if (urlError) {
      setNotice(urlError);
    }

    try {
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) redirectToNext();
      });

      // If the confirmation email already hydrated a session before the listener ran,
      // redirect after the first paint instead of leaving the user on the form.
      window.setTimeout(() => {
        void supabase.auth
          .getSession()
          .then(({ data }) => {
            if (active && data.session) redirectToNext();
          })
          .catch((err) => {
            if (active) setNotice(formatAuthError(err));
          });
      }, 0);

      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    } catch (err) {
      setNotice(formatAuthError(err));
      return () => {
        active = false;
      };
    }
  }, [next]);

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    const trimmedEmail = email.trim();
    try {
      if (mode === "signup") {
        const targetNext = safeNext(next);
        savePendingNext(targetNext);
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (error) throw error;
        if (data.session) {
          window.location.assign(safeNext(next));
          return;
        }
        setNotice("Confirmation email sent. Open it on this device to finish signing in.");
        toast.success("Check your email to confirm your account.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) {
          setNotice("Check your inbox and confirm your email before signing in.");
          return;
        }
        window.location.assign(safeNext(next));
      }
    } catch (err) {
      const message = formatAuthError(err);
      setNotice(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setNotice(null);

    try {
      savePendingNext(safeNext(next));
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) throw error;
    } catch (err) {
      const message = formatAuthError(err);

      setNotice(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <AppNavbar />
      <div className="pointer-events-none fixed inset-0 bg-mesh opacity-50" />
      <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <Link to="/" className="mb-8 self-center">
          <Logo />
        </Link>
        <section
          className="rounded-3xl border border-border bg-card p-8 shadow-soft"
          aria-labelledby="login-title"
        >
          <h1 id="login-title" className="text-2xl font-bold tracking-tight">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin"
              ? "Sign in to continue to ShopWise AI."
              : "Join ShopWise AI to shop smarter with AI."}
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-6 w-full"
            onClick={signInWithGoogle}
            disabled={busy}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.24 1.5-1.7 4.4-5.5 4.4-3.3 0-6-2.75-6-6.1s2.7-6.1 6-6.1c1.9 0 3.15.8 3.87 1.5l2.65-2.55C16.9 3.6 14.7 2.5 12 2.5 6.75 2.5 2.5 6.75 2.5 12s4.25 9.5 9.5 9.5c5.5 0 9.15-3.85 9.15-9.3 0-.62-.07-1.1-.15-1.5H12z"
              />
            </svg>
            Continue with Google
          </Button>

          {notice && (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 rounded-xl border border-border bg-muted/60 p-3 text-sm text-foreground"
            >
              {notice}
            </p>
          )}

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={submitEmail} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="w-full bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90"
            >
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setNotice(null);
                  }}
                  className="font-semibold text-foreground hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setNotice(null);
                  }}
                  className="font-semibold text-foreground hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </section>
      </main>
    </div>
  );
}
