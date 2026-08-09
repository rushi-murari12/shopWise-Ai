import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun, Bot } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#testimonials", label: "Reviews" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored) {
      setDark(stored === "dark");
    } else {
      setDark(document.documentElement.classList.contains("dark"));
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    setSignedIn(false);
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4">
        <div
          className={`glass flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all ${
            scrolled ? "shadow-soft" : ""
          }`}
        >
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              aria-label="Toggle theme"
              onClick={() => setDark((d) => !d)}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {signedIn ? (
              <>
                <Button variant="ghost" size="sm" className="hidden gap-1.5 md:inline-flex" asChild>
                  <Link to="/chat">
                    <Bot className="h-4 w-4" />
                    Chat
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                  onClick={signOut}
                >
                  Sign out
                </Button>
                <Button
                  size="sm"
                  className="hidden bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90 md:inline-flex"
                  asChild
                >
                  <Link to="/search">Product search</Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="hidden md:inline-flex" asChild>
                  <Link to="/login" search={{ next: "/search" }}>
                    Sign in
                  </Link>
                </Button>
                <Button
                  size="sm"
                  className="hidden bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90 md:inline-flex"
                  asChild
                >
                  <Link to="/login" search={{ next: "/search" }}>
                    Get started
                  </Link>
                </Button>
              </>
            )}

            <button
              aria-label="Menu"
              onClick={() => setOpen((o) => !o)}
              className="grid h-9 w-9 place-items-center rounded-lg text-foreground md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="glass mt-2 rounded-2xl p-3 md:hidden">
            <div className="flex flex-col">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex gap-2 border-t border-border pt-3">
                {signedIn ? (
                  <>
                    <Button variant="ghost" size="sm" className="flex-1 gap-1.5" asChild>
                      <Link to="/chat" onClick={() => setOpen(false)}>
                        <Bot className="h-4 w-4" />
                        Chat
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1" onClick={signOut}>
                      Sign out
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-gradient-brand text-primary-foreground"
                      asChild
                    >
                      <Link to="/search" onClick={() => setOpen(false)}>
                        Product search
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" className="flex-1" asChild>
                      <Link to="/login" search={{ next: "/search" }}>
                        Sign in
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-gradient-brand text-primary-foreground"
                      asChild
                    >
                      <Link to="/login" search={{ next: "/search" }}>
                        Get started
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
