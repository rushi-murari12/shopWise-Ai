export type DiscoverFilters = {
  minPrice: number;
  maxPrice: number;
  categories: string[];
  brands: string[];
  rating: number;
  availability: string[];
  offers: string[];
  colors: string[];
  sellers: string[];
  smart: string | null;
};

export const filterCategories = [
  "Electronics",
  "Audio",
  "Laptops",
  "Phones",
  "Tablets",
  "Wearables",
  "Smart Home",
  "Accessories",
];

export const filterBrands = [
  "Apple",
  "Samsung",
  "Sony",
  "Dell",
  "HP",
  "Nike",
  "Adidas",
  "LG",
  "Lenovo",
  "ASUS",
  "Google",
];

export const availabilityOptions = ["In Stock", "Out of Stock", "Fast Delivery", "Prime Eligible"];
export const offerOptions = [
  "Discounts",
  "Coupons",
  "Cashback",
  "Exchange Available",
  "No Cost EMI",
];
export const sellerOptions = [
  "Amazon",
  "Flipkart",
  "Croma",
  "Reliance Digital",
  "Other trusted sellers",
];
export const colorOptions = [
  { name: "Midnight", value: "#0f172a" },
  { name: "Silver", value: "#d4d7dd" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Emerald", value: "#10b981" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Sky", value: "#0ea5e9" },
];

export const smartFilters = [
  "Best Value",
  "Most Popular",
  "Editor's Choice",
  "Best Performance",
  "Longest Battery",
  "Best Camera",
  "Highest Rated",
  "Lowest Price",
  "Newest Releases",
];

export const sortOptions = [
  "AI Recommended",
  "Newest",
  "Popularity",
  "Price: Low to High",
  "Price: High to Low",
  "Highest Rated",
  "Best Deals",
] as const;

export type SortOption = (typeof sortOptions)[number];

export const emptyFilters: DiscoverFilters = {
  minPrice: 0,
  maxPrice: 5000,
  categories: [],
  brands: [],
  rating: 0,
  availability: [],
  offers: [],
  colors: [],
  sellers: [],
  smart: null,
};

export function countActive(f: DiscoverFilters) {
  return (
    f.categories.length +
    f.brands.length +
    f.availability.length +
    f.offers.length +
    f.colors.length +
    f.sellers.length +
    (f.rating > 0 ? 1 : 0) +
    (f.smart ? 1 : 0) +
    (f.minPrice > 0 || f.maxPrice < 2000 ? 1 : 0)
  );
}
