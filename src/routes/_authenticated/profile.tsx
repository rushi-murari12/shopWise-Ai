import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Heart, Loader2, Save, ShoppingCart, Sparkles, UserRound } from "lucide-react";
import { toast } from "sonner";
import { AppNavbar } from "@/components/AppNavbar";
import { Footer } from "@/components/landing/Footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { filterBrands, filterCategories } from "@/components/discover/filters";
import { useCart, useWishlist } from "@/hooks/use-saved";
import {
  getUserPreferences,
  getUserProfile,
  saveUserPreferences,
  updateUserProfile,
} from "@/lib/preferences.functions";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [{ title: "Profile & Preferences — Shopora" }],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = Route.useRouteContext();
  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();

  const loadProfile = useServerFn(getUserProfile);
  const saveProfile = useServerFn(updateUserProfile);
  const loadPrefs = useServerFn(getUserPreferences);
  const savePrefs = useServerFn(saveUserPreferences);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "",
  );
  const [plan, setPlan] = useState("free");
  const [budgetMin, setBudgetMin] = useState(0);
  const [budgetMax, setBudgetMax] = useState(2000);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [preferDeals, setPreferDeals] = useState(true);
  const [sustainability, setSustainability] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadProfile(), loadPrefs()])
      .then(([profile, prefs]) => {
        if (!active) return;
        if (profile) {
          if (profile.full_name) setFullName(profile.full_name);
          setPlan(profile.plan || "free");
        }
        if (prefs) {
          setBudgetMin(prefs.budget_min ?? 0);
          setBudgetMax(prefs.budget_max ?? 2000);
          setCategories(prefs.categories ?? []);
          setBrands(prefs.favorite_brands ?? []);
          setPreferDeals(prefs.prefer_deals ?? true);
          setSustainability(prefs.sustainability_priority ?? false);
        }
      })
      .catch((err) => {
        console.error("Failed to load profile:", err);
        toast.error("Could not load profile details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadProfile, loadPrefs]);

  function toggleItem(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        saveProfile({ data: { full_name: fullName.trim() || null } }),
        savePrefs({
          data: {
            budget_min: budgetMin,
            budget_max: budgetMax,
            categories,
            favorite_brands: brands,
            prefer_deals: preferDeals,
            sustainability_priority: sustainability,
          },
        }),
      ]);
      toast.success("Profile & shopping preferences saved");
    } catch (err) {
      console.error("Failed to save profile:", err);
      toast.error("Failed to save profile changes");
    } finally {
      setSaving(false);
    }
  }

  const avatarUrl =
    typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined;
  const displayName = fullName || user.email?.split("@")[0] || "Shopper";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border border-border">
              <AvatarImage src={avatarUrl} alt={displayName} />
              <AvatarFallback className="bg-gradient-brand text-lg font-bold text-white">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{displayName}</h1>
                <Badge variant="secondary" className="rounded-full uppercase text-[10px]">
                  {plan} plan
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="rounded-xl" asChild>
              <Link to="/wishlist">
                <Heart className="mr-1.5 h-4 w-4 text-rose-500" /> Wishlist ({wishlistCount})
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="rounded-xl" asChild>
              <Link to="/cart">
                <ShoppingCart className="mr-1.5 h-4 w-4 text-primary" /> Cart ({cartCount})
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 space-y-4">
            <div className="h-32 animate-pulse rounded-2xl bg-muted" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-8 space-y-6">
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <UserRound className="h-4 w-4 text-primary" /> Account Information
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="full-name">Display name</Label>
                  <Input
                    id="full-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email address</Label>
                  <Input id="email" value={user.email ?? ""} disabled className="rounded-xl" />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Sparkles className="h-4 w-4 text-primary" /> AI Shopping Preferences
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Shopora uses these preferences to tailor product searches, comparisons, and chat
                recommendations.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="budget-min">Minimum budget ($)</Label>
                  <Input
                    id="budget-min"
                    type="number"
                    min={0}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(Math.max(0, Number(e.target.value) || 0))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="budget-max">Maximum budget ($)</Label>
                  <Input
                    id="budget-max"
                    type="number"
                    min={0}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(Math.max(0, Number(e.target.value) || 0))}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div className="mt-5">
                <Label className="text-sm font-medium">Interested categories</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {filterCategories.map((c) => {
                    const active = categories.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleItem(categories, c, setCategories)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <Label className="text-sm font-medium">Favourite brands</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {filterBrands.map((b) => {
                    const active = brands.includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => toggleItem(brands, b, setBrands)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={preferDeals}
                    onCheckedChange={(v) => setPreferDeals(Boolean(v))}
                  />
                  Prioritize deals & discounts
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={sustainability}
                    onCheckedChange={(v) => setSustainability(Boolean(v))}
                  />
                  Prioritize sustainable products
                </label>
              </div>
            </section>

            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                disabled={saving}
                className="rounded-xl bg-gradient-brand text-white shadow-soft hover:opacity-90"
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save preferences
              </Button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
