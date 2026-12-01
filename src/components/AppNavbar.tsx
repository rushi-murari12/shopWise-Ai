import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  Compass,
  GitCompare,
  Heart,
  Home,
  LineChart,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/landing/Logo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useCart, usePriceTracker, useWishlist } from "@/hooks/use-saved";
import type { User } from "@supabase/supabase-js";

export function AppNavbar({
  onScrollToCompare,
  onOpenTracker,
  searchValue,
  onSearchChange,
  onSearchSubmit,
}: {
  onScrollToCompare?: () => void;
  onOpenTracker?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (query: string) => void;
} = {}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();
  const { tracked } = usePriceTracker();

  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchValue ?? "");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (searchValue !== undefined) {
      setLocalSearch(searchValue);
    }
  }, [searchValue]);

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
    try {
      void supabase.auth
        .getSession()
        .then(({ data }) => {
          if (active) setUser(data.session?.user ?? null);
        })
        .catch(() => {
          if (active) setUser(null);
        });
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });
      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    } catch {
      return () => {
        active = false;
      };
    }
  }, []);

  const userName =
    typeof user?.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name
      : (user?.email?.split("@")[0] ?? "Account");
  const avatarUrl =
    typeof user?.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined;

  async function signOut() {
    await supabase.auth.signOut();
    setMenuOpen(false);
    void navigate({ to: "/" });
  }

  function handleSearchForm(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = localSearch.trim();
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
      return;
    }
    setMenuOpen(false);
    if (user) {
      void navigate({
        to: "/search",
        search: trimmed ? { q: trimmed } : {},
      });
    } else {
      const next = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search";
      void navigate({ to: "/login", search: { next } });
    }
  }

  const navLinks = [
    { label: "Home", icon: Home, to: "/" as const },
    { label: "Discover", icon: Compass, to: "/search" as const },
    { label: "AI Assistant", icon: Bot, to: "/chat" as const },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Primary nav */}
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {onScrollToCompare && (
            <button
              type="button"
              onClick={onScrollToCompare}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <GitCompare className="h-4 w-4" />
              Compare
            </button>
          )}
          {onOpenTracker && (
            <button
              type="button"
              onClick={onOpenTracker}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LineChart className="h-4 w-4" />
              Price Tracker
              {tracked.length > 0 && (
                <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                  {tracked.length}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Global Search */}
        <form
          onSubmit={handleSearchForm}
          className="ml-auto hidden max-w-sm flex-1 items-center rounded-xl border border-border bg-muted/50 px-3 py-1.5 transition-colors focus-within:border-primary/50 focus-within:bg-background md:flex"
        >
          <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              onSearchChange?.(e.target.value);
            }}
            placeholder="Search products, brands…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </form>

        {/* Action controls */}
        <div className="ml-auto flex items-center gap-1.5 md:ml-2">
          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className={`relative grid h-9 w-9 place-items-center rounded-lg border border-transparent transition-colors hover:bg-muted ${
              pathname === "/wishlist"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Heart
              className={`h-[18px] w-[18px] ${
                wishlistCount > 0 ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span
                data-testid="nav-wishlist-count"
                className="absolute -right-1 -top-1 grid min-w-[18px] h-[18px] place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white"
              >
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart (${cartCount} items)`}
            className={`relative grid h-9 w-9 place-items-center rounded-lg border border-transparent transition-colors hover:bg-muted ${
              pathname === "/cart"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span
                data-testid="nav-cart-count"
                className="absolute -right-1 -top-1 grid min-w-[18px] h-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
              >
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setDark((d) => !d)}
            className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Account menu"
                  className="ml-1 flex items-center gap-2 rounded-full border border-border/70 p-0.5 pr-2 transition-colors hover:bg-muted"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={avatarUrl} alt={userName} />
                    <AvatarFallback className="bg-gradient-brand text-[11px] font-semibold text-white">
                      {userName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[90px] truncate text-xs font-medium sm:inline">
                    {userName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-xl">
                <DropdownMenuLabel className="truncate font-normal">
                  <p className="truncate text-sm font-semibold">{userName}</p>
                  {user.email && (
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="cursor-pointer">
                    <UserRound className="mr-2 h-4 w-4" /> Profile & Preferences
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/wishlist" className="cursor-pointer">
                    <Heart className="mr-2 h-4 w-4" /> Wishlist ({wishlistCount})
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/cart" className="cursor-pointer">
                    <ShoppingCart className="mr-2 h-4 w-4" /> Cart ({cartCount})
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button variant="ghost" size="sm" className="rounded-lg" asChild>
                <Link to="/login" search={{ next: "/search" }}>
                  Sign in
                </Link>
              </Button>
              <Button
                size="sm"
                className="rounded-lg bg-gradient-brand text-white shadow-soft hover:opacity-90"
                asChild
              >
                <Link to="/login" search={{ next: "/search" }}>
                  Get started
                </Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center rounded-lg text-foreground lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <form
            onSubmit={handleSearchForm}
            className="mb-3 flex items-center rounded-xl border border-border bg-muted/50 px-3 py-2 md:hidden"
          >
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                onSearchChange?.(e.target.value);
              }}
              placeholder="Search products, brands…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </form>

          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === item.to
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="h-4 w-4" /> Wishlist
              </span>
              {wishlistCount > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingCart className="h-4 w-4" /> Cart
              </span>
              {cartCount > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
            {onOpenTracker && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenTracker();
                }}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground hover:bg-muted"
              >
                <span className="flex items-center gap-2.5">
                  <LineChart className="h-4 w-4" /> Price Tracker
                </span>
                {tracked.length > 0 && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">
                    {tracked.length}
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="mt-3 flex gap-2 border-t border-border pt-3">
            {user ? (
              <>
                <Button variant="outline" size="sm" className="flex-1 rounded-lg" asChild>
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    <UserRound className="mr-1.5 h-4 w-4" /> Profile
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 rounded-lg text-destructive"
                  onClick={signOut}
                >
                  <LogOut className="mr-1.5 h-4 w-4" /> Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" className="flex-1 rounded-lg" asChild>
                  <Link to="/login" search={{ next: "/search" }} onClick={() => setMenuOpen(false)}>
                    <LogIn className="mr-1.5 h-4 w-4" /> Sign in
                  </Link>
                </Button>
                <Button
                  size="sm"
                  className="flex-1 rounded-lg bg-gradient-brand text-white"
                  asChild
                >
                  <Link to="/login" search={{ next: "/search" }} onClick={() => setMenuOpen(false)}>
                    Get started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
