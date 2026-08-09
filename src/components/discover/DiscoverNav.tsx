import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Bell,
  Bot,
  Compass,
  GitCompare,
  Heart,
  Home,
  LineChart,
  LogOut,
  Menu,
  Moon,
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
import { toast } from "sonner";

const navItems = [
  { label: "Home", icon: Home, to: "/" as const },
  { label: "Discover", icon: Compass, to: "/search" as const },
  { label: "AI Assistant", icon: Bot, to: "/chat" as const },
];

const softItems = [
  { label: "Compare", icon: GitCompare },
  { label: "Wishlist", icon: Heart },
  { label: "Price Tracker", icon: LineChart },
];

export function DiscoverNav({
  userName,
  avatarUrl,
  notifications = 3,
  onScrollToCompare,
  onOpenWishlist,
  onOpenTracker,
  wishlistCount = 0,
  trackedCount = 0,
}: {
  userName: string;
  avatarUrl?: string;
  notifications?: number;
  onScrollToCompare?: () => void;
  onOpenWishlist?: () => void;
  onOpenTracker?: () => void;
  wishlistCount?: number;
  trackedCount?: number;
}) {
  const navigate = useNavigate();
  const [dark, setDark] = useState(true);
  const [open, setOpen] = useState(false);

  function handleSoft(label: string) {
    if (label === "Compare") onScrollToCompare?.();
    else if (label === "Wishlist") onOpenWishlist?.();
    else onOpenTracker?.();
  }

  const softCount = (label: string) =>
    label === "Wishlist" ? wishlistCount : label === "Price Tracker" ? trackedCount : 0;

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

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <div className="glass mx-auto flex max-w-[1600px] items-center gap-3 rounded-[20px] px-3 py-2.5 shadow-soft sm:px-4">
        <Link to="/search" className="shrink-0">
          <Logo />
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              activeProps={{ className: "bg-muted text-foreground" }}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
          {softItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleSoft(item.label)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {softCount(item.label) > 0 && (
                <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-bold text-primary">
                  {softCount(item.label)}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            aria-label="Notifications"
            onClick={() =>
              toast.success("Price dropped on Sony WH-1000XM5", {
                description: "Now $328 · was $399",
              })
            }
            className="relative grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
            {notifications > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-pulse-glow rounded-full bg-gradient-brand" />
            )}
          </button>
          <button
            aria-label="Toggle theme"
            onClick={() => setDark((d) => !d)}
            className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 rounded-full ring-offset-background transition-transform hover:scale-105">
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarImage src={avatarUrl} alt={userName} />
                  <AvatarFallback className="bg-gradient-brand text-xs font-semibold text-primary-foreground">
                    {userName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-2xl">
              <DropdownMenuLabel className="truncate">{userName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => toast.info("Profile coming soon")}>
                <UserRound className="mr-2 h-4 w-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center rounded-xl text-foreground lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass mx-auto mt-2 flex max-w-[1600px] flex-col rounded-[20px] p-2 lg:hidden"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </Link>
          ))}
          {softItems.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setOpen(false);
                handleSoft(item.label);
              }}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-muted"
            >
              <item.icon className="h-4 w-4" /> {item.label}
              {softCount(item.label) > 0 && (
                <span className="ml-auto rounded-full bg-primary/15 px-1.5 text-[10px] font-bold text-primary">
                  {softCount(item.label)}
                </span>
              )}
            </button>
          ))}

          <Button className="mt-2 bg-gradient-brand text-primary-foreground" asChild>
            <Link to="/chat" onClick={() => setOpen(false)}>
              Ask the AI assistant
            </Link>
          </Button>
        </motion.div>
      )}
    </motion.header>
  );
}

export function MobileTabBar({
  onAsk,
  onOpenWishlist,
  wishlistCount = 0,
}: {
  onAsk: () => void;
  onOpenWishlist?: () => void;
  wishlistCount?: number;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 md:hidden">
      <div className="glass flex items-center justify-around rounded-[20px] px-2 py-2 shadow-soft">
        <Link
          to="/"
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-muted-foreground"
        >
          <Home className="h-4 w-4" /> Home
        </Link>
        <Link
          to="/search"
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-foreground"
        >
          <Compass className="h-4 w-4" /> Discover
        </Link>
        <button
          onClick={onAsk}
          className="-mt-6 grid h-12 w-12 place-items-center rounded-full bg-gradient-brand text-primary-foreground shadow-glow"
          aria-label="Ask AI"
        >
          <Bot className="h-5 w-5" />
        </button>
        <button
          onClick={() => onOpenWishlist?.()}
          className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-muted-foreground"
        >
          <Heart className="h-4 w-4" /> Wishlist
          {wishlistCount > 0 && (
            <span className="absolute right-1 top-0 rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
              {wishlistCount}
            </span>
          )}
        </button>

        <button
          onClick={() => toast.info("Profile coming soon")}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-muted-foreground"
        >
          <UserRound className="h-4 w-4" /> Profile
        </button>
      </div>
    </nav>
  );
}
