import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/Logo";

// Beta helper types: keep a local typed wrapper for the three OAuth methods.
type AuthorizationDetails = {
  client?: { name?: string; redirect_uri?: string };
  redirect_url?: string;
  redirect_to?: string;
  scopes?: string[] | string;
};

type OAuthNamespace = {
  getAuthorizationDetails: (
    id: string,
  ) => Promise<{ data: AuthorizationDetails | null; error: { message: string } | null }>;
  approveAuthorization: (id: string) => Promise<{
    data: { redirect_url?: string; redirect_to?: string } | null;
    error: { message: string } | null;
  }>;
  denyAuthorization: (id: string) => Promise<{
    data: { redirect_url?: string; redirect_to?: string } | null;
    error: { message: string } | null;
  }>;
};

function oauth(): OAuthNamespace {
  return (supabase.auth as unknown as { oauth: OAuthNamespace }).oauth;
}

export const Route = createFileRoute("/.lovable/oauth/consent")({
  // Browser-only: supabase reads its session from localStorage, absent on SSR.
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    authorization_id: typeof s.authorization_id === "string" ? s.authorization_id : "",
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Missing authorization_id");
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      const next = location.pathname + location.searchStr;
      throw redirect({ to: "/login", search: { next } });
    }
  },
  loader: async ({ location }) => {
    const authorizationId = new URLSearchParams(location.search).get("authorization_id")!;
    const { data, error } = await oauth().getAuthorizationDetails(authorizationId);
    if (error) throw new Error(error.message);
    const immediate = data?.redirect_url ?? data?.redirect_to;
    if (immediate && !data?.client) {
      // Already-approved client: bounce straight to it.
      if (typeof window !== "undefined") window.location.href = immediate;
      throw redirect({ href: immediate });
    }
    return data;
  },
  component: ConsentPage,
  errorComponent: ({ error }) => (
    <ConsentShell>
      <h1 className="text-xl font-semibold">Could not load this authorization request</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {(error as Error)?.message ?? String(error)}
      </p>
    </ConsentShell>
  ),
});

function ConsentShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-60" />
      <main className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
        <div className="mb-6 self-center">
          <Logo />
        </div>
        <div className="glass rounded-3xl p-8 shadow-glow">{children}</div>
      </main>
    </div>
  );
}

function ConsentPage() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  const clientName = details?.client?.name ?? "an app";
  const redirectUri = details?.client?.redirect_uri;
  const scopeList = Array.isArray(details?.scopes)
    ? details?.scopes
    : typeof details?.scopes === "string"
      ? details.scopes.split(/\s+/).filter(Boolean)
      : [];

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error } = approve
      ? await oauth().approveAuthorization(authorization_id)
      : await oauth().denyAuthorization(authorization_id);
    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("No redirect returned by the authorization server.");
      return;
    }
    window.location.href = target;
  }

  return (
    <ConsentShell>
      <h1 className="text-xl font-semibold tracking-tight">Connect {clientName} to Shopora</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This lets {clientName} use Shopora as you.
      </p>

      <div className="mt-6 space-y-3 text-sm">
        {email && <Row label="Signed in as" value={email} />}
        {redirectUri && <Row label="Redirects to" value={redirectUri} mono />}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Access
          </div>
          <ul className="mt-2 space-y-1.5">
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                {clientName} will be able to call Shopora's tools while you are signed in.
              </span>
            </li>
            {scopeList.includes("email") && (
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Share your email address.</span>
              </li>
            )}
            {scopeList.includes("profile") && (
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>Share your basic profile.</span>
              </li>
            )}
            {scopeList
              .filter((s: string) => !["openid", "email", "profile"].includes(s))
              .map((s: string) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                  <span>Additional permission requested: {s}</span>
                </li>
              ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            This does not bypass Shopora's permissions or backend policies.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          disabled={busy}
          onClick={() => decide(false)}
        >
          Cancel connection
        </Button>
        <Button
          type="button"
          className="flex-1 bg-gradient-brand text-white shadow-glow hover:opacity-90"
          disabled={busy}
          onClick={() => decide(true)}
        >
          {busy ? "Working…" : "Approve"}
        </Button>
      </div>
    </ConsentShell>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className={`mt-1 break-all ${mono ? "font-mono text-xs" : ""}`}>{value}</div>
    </div>
  );
}
