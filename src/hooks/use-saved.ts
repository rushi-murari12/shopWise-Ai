import { useCallback, useEffect, useState } from "react";

export type TrackedItem = { id: string; targetPrice: number; createdAt: number };

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setValue(read<T>(key, initial));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value, hydrated]);

  return [value, setValue] as const;
}

export function useWishlist() {
  const [wishlist, setWishlist] = usePersisted<string[]>("shopwise.wishlist", []);

  const toggle = useCallback(
    (id: string) => {
      let added = false;
      setWishlist((c) => {
        added = !c.includes(id);
        return added ? [...c, id] : c.filter((i) => i !== id);
      });
      return added;
    },
    [setWishlist],
  );

  const remove = useCallback(
    (id: string) => setWishlist((c) => c.filter((i) => i !== id)),
    [setWishlist],
  );

  return { wishlist, toggle, remove, clear: () => setWishlist([]) };
}

export function usePriceTracker() {
  const [tracked, setTracked] = usePersisted<TrackedItem[]>("shopwise.tracked", []);

  const track = useCallback(
    (id: string, targetPrice: number) => {
      let added = false;
      setTracked((c) => {
        added = !c.some((t) => t.id === id);
        return added ? [...c, { id, targetPrice, createdAt: Date.now() }] : c;
      });
      return added;
    },
    [setTracked],
  );

  const setTarget = useCallback(
    (id: string, targetPrice: number) =>
      setTracked((c) => c.map((t) => (t.id === id ? { ...t, targetPrice } : t))),
    [setTracked],
  );

  const untrack = useCallback(
    (id: string) => setTracked((c) => c.filter((t) => t.id !== id)),
    [setTracked],
  );

  return { tracked, track, setTarget, untrack, clear: () => setTracked([]) };
}
