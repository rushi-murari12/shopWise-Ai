import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getUserPreferences, saveWishlistItems } from "@/lib/preferences.functions";
import {
  dedupeWishlist,
  isSameWishlistItem,
  wishlistKey,
  type WishlistProduct,
} from "@/lib/wishlist";

export type TrackedItem = { id: string; targetPrice: number; createdAt: number };

export type CartItem = {
  product: WishlistProduct;
  quantity: number;
};

type ShopContextValue = {
  userId: string | null;
  authReady: boolean;

  // Wishlist
  wishlist: WishlistProduct[];
  wishlistCount: number;
  wishlistLoading: boolean;
  wishlistError: string | null;
  isWishlisted: (item: Pick<WishlistProduct, "id" | "url"> | string) => boolean;
  toggleWishlist: (product: WishlistProduct) => Promise<boolean>;
  addToWishlist: (product: WishlistProduct) => Promise<boolean>;
  removeFromWishlist: (item: Pick<WishlistProduct, "id" | "url"> | string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  retryWishlistSync: () => Promise<void>;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: WishlistProduct, quantity?: number) => void;
  removeFromCart: (item: Pick<WishlistProduct, "id" | "url"> | string) => void;
  updateCartQuantity: (
    item: Pick<WishlistProduct, "id" | "url"> | string,
    quantity: number,
  ) => void;
  clearCart: () => void;

  // Price tracker
  tracked: TrackedItem[];
  trackPrice: (id: string, targetPrice: number) => boolean;
  setTargetPrice: (id: string, targetPrice: number) => void;
  untrackPrice: (id: string) => void;

  // Recently viewed / ephemeral live product cache for product detail page
  cachedProducts: Record<string, WishlistProduct>;
  cacheProducts: (products: WishlistProduct[]) => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

const GUEST_WISHLIST_KEY = "shopora.wishlist.guest";
const GUEST_CART_KEY = "shopora.cart.guest";
const TRACKED_KEY = "shopwise.tracked";
const PRODUCT_CACHE_KEY = "shopora.product_cache";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

function removeStorage(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

function matchesRef(
  candidate: Pick<WishlistProduct, "id" | "url">,
  target: Pick<WishlistProduct, "id" | "url"> | string,
): boolean {
  if (typeof target === "string") {
    return candidate.id === target;
  }
  return isSameWishlistItem(candidate, target);
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [wishlist, setWishlist] = useState<WishlistProduct[]>(() =>
    dedupeWishlist(readStorage<WishlistProduct[]>(GUEST_WISHLIST_KEY, [])),
  );
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistError, setWishlistError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(GUEST_CART_KEY, []));
  const [tracked, setTracked] = useState<TrackedItem[]>(() =>
    readStorage<TrackedItem[]>(TRACKED_KEY, []),
  );
  const [cachedProducts, setCachedProducts] = useState<Record<string, WishlistProduct>>(() =>
    readStorage<Record<string, WishlistProduct>>(PRODUCT_CACHE_KEY, {}),
  );

  const wishlistRef = useRef(wishlist);
  wishlistRef.current = wishlist;
  const userIdRef = useRef(userId);
  userIdRef.current = userId;
  const mutationSeqRef = useRef(0);

  const loadPrefsFn = useServerFn(getUserPreferences);
  const saveWishlistFn = useServerFn(saveWishlistItems);

  const syncUserWishlistFromDb = useCallback(
    async (uid: string) => {
      setWishlistLoading(true);
      setWishlistError(null);
      try {
        const prefs = await loadPrefsFn();
        if (userIdRef.current !== uid) return;

        const dbItems = dedupeWishlist(prefs.wishlist_items ?? []);
        const guestItems = dedupeWishlist(readStorage<WishlistProduct[]>(GUEST_WISHLIST_KEY, []));

        let finalItems = dbItems;
        if (guestItems.length > 0) {
          finalItems = dedupeWishlist([...dbItems, ...guestItems]);
          if (finalItems.length !== dbItems.length) {
            const saved = await saveWishlistFn({ data: { items: finalItems } });
            finalItems = saved.items;
          }
          removeStorage(GUEST_WISHLIST_KEY);
        }

        wishlistRef.current = finalItems;
        setWishlist(finalItems);
        writeStorage(`shopora.wishlist.user.${uid}`, finalItems);
      } catch (err) {
        console.error("Failed to sync wishlist from Supabase:", err);
        setWishlistError(
          err instanceof Error ? err.message : "Could not load your saved wishlist.",
        );
      } finally {
        if (userIdRef.current === uid) {
          setWishlistLoading(false);
        }
      }
    },
    [loadPrefsFn, saveWishlistFn],
  );

  // Subscribe to Supabase auth state
  useEffect(() => {
    let active = true;

    const handleSession = (uid: string | null) => {
      if (!active) return;
      userIdRef.current = uid;
      setUserId(uid);
      setAuthReady(true);

      if (uid) {
        // Hydrate cart for signed-in user (merge guest cart if any)
        const userCartKey = `shopora.cart.user.${uid}`;
        const userCart = readStorage<CartItem[]>(userCartKey, []);
        const guestCart = readStorage<CartItem[]>(GUEST_CART_KEY, []);
        if (guestCart.length > 0) {
          const merged = [...userCart];
          for (const g of guestCart) {
            const idx = merged.findIndex((c) => isSameWishlistItem(c.product, g.product));
            if (idx >= 0) {
              merged[idx] = { ...merged[idx], quantity: merged[idx].quantity + g.quantity };
            } else {
              merged.push(g);
            }
          }
          setCart(merged);
          writeStorage(userCartKey, merged);
          removeStorage(GUEST_CART_KEY);
        } else {
          setCart(userCart);
        }

        // Optimistically show cached user wishlist while verifying with Supabase
        const cachedUserWishlist = readStorage<WishlistProduct[] | null>(
          `shopora.wishlist.user.${uid}`,
          null,
        );
        if (cachedUserWishlist) {
          wishlistRef.current = cachedUserWishlist;
          setWishlist(cachedUserWishlist);
        }
        void syncUserWishlistFromDb(uid);
      } else {
        // Signed out: use guest storage only (never leak previous user's DB wishlist)
        const guestItems = dedupeWishlist(readStorage<WishlistProduct[]>(GUEST_WISHLIST_KEY, []));
        wishlistRef.current = guestItems;
        setWishlist(guestItems);
        setWishlistError(null);
        setWishlistLoading(false);
        setCart(readStorage<CartItem[]>(GUEST_CART_KEY, []));
      }
    };

    try {
      void supabase.auth
        .getSession()
        .then(({ data }) => {
          handleSession(data.session?.user?.id ?? null);
        })
        .catch(() => {
          handleSession(null);
        });

      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") {
          handleSession(null);
        } else if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "INITIAL_SESSION"
        ) {
          const nextUid = session?.user?.id ?? null;
          if (nextUid !== userIdRef.current) {
            handleSession(nextUid);
          }
        }
      });

      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    } catch {
      handleSession(null);
      return () => {
        active = false;
      };
    }
  }, [syncUserWishlistFromDb]);

  // Persist cart changes
  useEffect(() => {
    if (!authReady) return;
    const key = userId ? `shopora.cart.user.${userId}` : GUEST_CART_KEY;
    writeStorage(key, cart);
  }, [cart, userId, authReady]);

  // Persist tracked prices
  useEffect(() => {
    writeStorage(TRACKED_KEY, tracked);
  }, [tracked]);

  const persistWishlist = useCallback(
    async (nextItems: WishlistProduct[], prevItems: WishlistProduct[]) => {
      const uid = userIdRef.current;
      const seq = ++mutationSeqRef.current;

      if (!uid) {
        writeStorage(GUEST_WISHLIST_KEY, nextItems);
        return;
      }

      writeStorage(`shopora.wishlist.user.${uid}`, nextItems);
      setWishlistError(null);

      try {
        const res = await saveWishlistFn({ data: { items: nextItems } });
        if (mutationSeqRef.current === seq && userIdRef.current === uid) {
          wishlistRef.current = res.items;
          setWishlist(res.items);
          writeStorage(`shopora.wishlist.user.${uid}`, res.items);
        }
      } catch (err) {
        console.error("Failed to persist wishlist:", err);
        if (mutationSeqRef.current === seq && userIdRef.current === uid) {
          wishlistRef.current = prevItems;
          setWishlist(prevItems);
          writeStorage(`shopora.wishlist.user.${uid}`, prevItems);
          const message = err instanceof Error ? err.message : "Failed to save wishlist changes";
          setWishlistError(message);
          toast.error("Wishlist could not be saved", { description: message });
        }
      }
    },
    [saveWishlistFn],
  );

  const isWishlisted = useCallback(
    (target: Pick<WishlistProduct, "id" | "url"> | string) =>
      wishlist.some((item) => matchesRef(item, target)),
    [wishlist],
  );

  const addToWishlist = useCallback(
    async (product: WishlistProduct): Promise<boolean> => {
      const prev = wishlistRef.current;
      if (prev.some((item) => isSameWishlistItem(item, product))) {
        return false;
      }
      const next = dedupeWishlist([{ ...product, addedAt: Date.now() }, ...prev]);
      wishlistRef.current = next;
      setWishlist(next);
      toast.success("Added to wishlist", {
        description: userIdRef.current
          ? product.name
          : `${product.name} · Sign in to sync across devices`,
      });
      await persistWishlist(next, prev);
      return true;
    },
    [persistWishlist],
  );

  const removeFromWishlist = useCallback(
    async (target: Pick<WishlistProduct, "id" | "url"> | string): Promise<void> => {
      const prev = wishlistRef.current;
      const removed = prev.find((item) => matchesRef(item, target));
      if (!removed) return;
      const next = prev.filter((item) => !matchesRef(item, target));
      wishlistRef.current = next;
      setWishlist(next);
      toast.info("Removed from wishlist", { description: removed.name });
      await persistWishlist(next, prev);
    },
    [persistWishlist],
  );

  const toggleWishlist = useCallback(
    async (product: WishlistProduct): Promise<boolean> => {
      const exists = wishlistRef.current.some((item) => isSameWishlistItem(item, product));
      if (exists) {
        await removeFromWishlist(product);
        return false;
      }
      await addToWishlist(product);
      return true;
    },
    [addToWishlist, removeFromWishlist],
  );

  const clearWishlist = useCallback(async () => {
    const prev = wishlistRef.current;
    if (prev.length === 0) return;
    wishlistRef.current = [];
    setWishlist([]);
    toast.info("Wishlist cleared");
    await persistWishlist([], prev);
  }, [persistWishlist]);

  const retryWishlistSync = useCallback(async () => {
    if (userIdRef.current) {
      await syncUserWishlistFromDb(userIdRef.current);
    }
  }, [syncUserWishlistFromDb]);

  const addToCart = useCallback((product: WishlistProduct, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setCart((prev) => {
      const idx = prev.findIndex((c) => isSameWishlistItem(c.product, product));
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + safeQty };
        return updated;
      }
      return [...prev, { product, quantity: safeQty }];
    });
    toast.success("Added to cart", { description: product.name });
  }, []);

  const removeFromCart = useCallback((target: Pick<WishlistProduct, "id" | "url"> | string) => {
    setCart((prev) => prev.filter((c) => !matchesRef(c.product, target)));
  }, []);

  const updateCartQuantity = useCallback(
    (target: Pick<WishlistProduct, "id" | "url"> | string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((c) => !matchesRef(c.product, target)));
        return;
      }
      setCart((prev) =>
        prev.map((c) =>
          matchesRef(c.product, target) ? { ...c, quantity: Math.floor(quantity) } : c,
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setCart([]), []);

  const trackPrice = useCallback((id: string, targetPrice: number) => {
    let added = false;
    setTracked((prev) => {
      if (prev.some((t) => t.id === id)) return prev;
      added = true;
      return [...prev, { id, targetPrice, createdAt: Date.now() }];
    });
    return added;
  }, []);

  const setTargetPrice = useCallback((id: string, targetPrice: number) => {
    setTracked((prev) => prev.map((t) => (t.id === id ? { ...t, targetPrice } : t)));
  }, []);

  const untrackPrice = useCallback((id: string) => {
    setTracked((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const cacheProducts = useCallback((products: WishlistProduct[]) => {
    if (!products.length) return;
    setCachedProducts((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const p of products) {
        if (!p.id) continue;
        const key = wishlistKey(p);
        if (!next[p.id]) {
          next[p.id] = p;
          changed = true;
        }
        if (!next[key]) {
          next[key] = p;
          changed = true;
        }
      }
      if (!changed) return prev;
      // Cap cached entries to keep localStorage lean
      const entries = Object.entries(next);
      const trimmed =
        entries.length > 80 ? Object.fromEntries(entries.slice(entries.length - 80)) : next;
      writeStorage(PRODUCT_CACHE_KEY, trimmed);
      return trimmed;
    });
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0),
    [cart],
  );

  const value = useMemo<ShopContextValue>(
    () => ({
      userId,
      authReady,
      wishlist,
      wishlistCount: wishlist.length,
      wishlistLoading,
      wishlistError,
      isWishlisted,
      toggleWishlist,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      retryWishlistSync,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      tracked,
      trackPrice,
      setTargetPrice,
      untrackPrice,
      cachedProducts,
      cacheProducts,
    }),
    [
      userId,
      authReady,
      wishlist,
      wishlistLoading,
      wishlistError,
      isWishlisted,
      toggleWishlist,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      retryWishlistSync,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      tracked,
      trackPrice,
      setTargetPrice,
      untrackPrice,
      cachedProducts,
      cacheProducts,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within ShopProvider");
  }
  return ctx;
}
