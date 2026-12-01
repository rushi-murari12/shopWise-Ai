import { useShop, type CartItem, type TrackedItem } from "@/components/ShopProvider";

export type { CartItem, TrackedItem };

export function useWishlist() {
  const {
    wishlist,
    wishlistCount,
    wishlistLoading,
    wishlistError,
    isWishlisted,
    toggleWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    retryWishlistSync,
  } = useShop();

  return {
    wishlist,
    wishlistCount,
    loading: wishlistLoading,
    error: wishlistError,
    isWishlisted,
    toggle: toggleWishlist,
    add: addToWishlist,
    remove: removeFromWishlist,
    clear: clearWishlist,
    retry: retryWishlistSync,
  };
}

export function useCart() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
  } = useShop();

  return {
    cart,
    cartCount,
    cartSubtotal,
    add: addToCart,
    remove: removeFromCart,
    updateQuantity: updateCartQuantity,
    clear: clearCart,
  };
}

export function usePriceTracker() {
  const { tracked, trackPrice, setTargetPrice, untrackPrice } = useShop();

  return {
    tracked,
    track: trackPrice,
    setTarget: setTargetPrice,
    untrack: untrackPrice,
  };
}
