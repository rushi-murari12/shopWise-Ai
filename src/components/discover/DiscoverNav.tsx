import { Link } from "@tanstack/react-router";
import { Bot, Compass, Heart, Home, ShoppingCart } from "lucide-react";
import { AppNavbar } from "@/components/AppNavbar";
import { useCart, useWishlist } from "@/hooks/use-saved";

export function DiscoverNav({
  onScrollToCompare,
  onOpenTracker,
  searchValue,
  onSearchChange,
  onSearchSubmit,
}: {
  userName?: string;
  avatarUrl?: string;
  notifications?: number;
  onScrollToCompare?: () => void;
  onOpenWishlist?: () => void;
  onOpenTracker?: () => void;
  wishlistCount?: number;
  trackedCount?: number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (query: string) => void;
}) {
  return (
    <AppNavbar
      onScrollToCompare={onScrollToCompare}
      onOpenTracker={onOpenTracker}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      onSearchSubmit={onSearchSubmit}
    />
  );
}

export function MobileTabBar({ onAsk }: { onAsk: () => void }) {
  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-2 py-1.5 backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-around">
        <Link
          to="/"
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-muted-foreground"
        >
          <Home className="h-4 w-4" /> Home
        </Link>
        <Link
          to="/search"
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-foreground"
        >
          <Compass className="h-4 w-4" /> Discover
        </Link>
        <button
          type="button"
          onClick={onAsk}
          className="-mt-5 grid h-11 w-11 place-items-center rounded-full bg-gradient-brand text-white shadow-glow"
          aria-label="Ask AI"
        >
          <Bot className="h-5 w-5" />
        </button>
        <Link
          to="/wishlist"
          className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-muted-foreground"
        >
          <Heart className={`h-4 w-4 ${wishlistCount > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
          Wishlist
          {wishlistCount > 0 && (
            <span className="absolute right-1.5 top-0 grid h-4 min-w-[16px] place-items-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
              {wishlistCount}
            </span>
          )}
        </Link>
        <Link
          to="/cart"
          className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-muted-foreground"
        >
          <ShoppingCart className="h-4 w-4" /> Cart
          {cartCount > 0 && (
            <span className="absolute right-1.5 top-0 grid h-4 min-w-[16px] place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
