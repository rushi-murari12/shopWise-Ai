import type { LucideIcon } from "lucide-react";
import { Headphones, Laptop, Smartphone, Tablet, Watch, Speaker } from "lucide-react";

export type DemoProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  retailer: string;
  delivery: string;
  match: number;
  priceTrend: "Dropping" | "Stable" | "Rising";
  verdict: string;
  strengths: string[];
  icon?: LucideIcon;
  image: string;
  accent: string;
  brand?: string;
};

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

export const demoProducts: DemoProduct[] = [
  {
    id: "sony-wh-1000xm5",
    name: "Sony WH-1000XM5",
    category: "Audio",
    price: 328,
    originalPrice: 399,
    rating: 4.7,
    reviews: 18420,
    retailer: "SoundMart",
    delivery: "Tomorrow",
    match: 96,
    priceTrend: "Dropping",
    verdict: "Best noise cancellation for travel and focus work.",
    strengths: ["Elite ANC", "30h battery", "Lightweight"],
    icon: Headphones,
    image: img("photo-1583394838336-acd977736f90"),
    accent: "from-indigo-500/30 to-violet-500/10",
  },
  {
    id: "airpods-pro-2",
    name: "AirPods Pro 2",
    category: "Audio",
    price: 199,
    originalPrice: 249,
    rating: 4.6,
    reviews: 29108,
    retailer: "Apple Partner",
    delivery: "Today",
    match: 92,
    priceTrend: "Stable",
    verdict: "Most seamless choice for iPhone owners.",
    strengths: ["Spatial audio", "Pocketable", "Great calls"],
    icon: Headphones,
    image: img("photo-1600294037681-c80b4cb5b434"),
    accent: "from-sky-500/30 to-cyan-500/10",
  },
  {
    id: "macbook-air-m4",
    name: 'MacBook Air M4 13"',
    category: "Laptop",
    price: 1099,
    originalPrice: 1199,
    rating: 4.8,
    reviews: 7340,
    retailer: "TechBay",
    delivery: "2 days",
    match: 95,
    priceTrend: "Dropping",
    verdict: "Best balanced laptop for students, creators, and daily work.",
    strengths: ["Fast M4 chip", "All-day battery", "Silent"],
    icon: Laptop,
    image: img("photo-1517336714731-489689fd1ca8"),
    accent: "from-fuchsia-500/30 to-pink-500/10",
  },
  {
    id: "dell-xps-13",
    name: "Dell XPS 13",
    category: "Laptop",
    price: 999,
    rating: 4.4,
    reviews: 5120,
    retailer: "Dell Direct",
    delivery: "3 days",
    match: 88,
    priceTrend: "Stable",
    verdict: "Strong Windows ultrabook with a premium display.",
    strengths: ["Compact", "OLED option", "Windows Copilot"],
    icon: Laptop,
    image: img("photo-1496181133206-80ce9b88a853"),
    accent: "from-slate-500/30 to-zinc-500/10",
  },
  {
    id: "pixel-10",
    name: "Pixel 10",
    category: "Phone",
    price: 799,
    originalPrice: 899,
    rating: 4.5,
    reviews: 9240,
    retailer: "Mobile Hub",
    delivery: "Tomorrow",
    match: 91,
    priceTrend: "Dropping",
    verdict: "Best Android camera value with smart AI editing.",
    strengths: ["Camera AI", "Clean Android", "Value"],
    icon: Smartphone,
    image: img("photo-1598327105666-5b89351aff97"),
    accent: "from-emerald-500/30 to-teal-500/10",
  },
  {
    id: "iphone-17",
    name: "iPhone 17",
    category: "Phone",
    price: 899,
    rating: 4.7,
    reviews: 11380,
    retailer: "Apple Partner",
    delivery: "Tomorrow",
    match: 89,
    priceTrend: "Rising",
    verdict: "Best long-term phone if you prefer the Apple ecosystem.",
    strengths: ["Video quality", "Long updates", "Fast chip"],
    icon: Smartphone,
    image: img("photo-1592286927505-1def25115558"),
    accent: "from-rose-500/30 to-orange-500/10",
  },
  {
    id: "ipad-air-13",
    name: 'iPad Air 13"',
    category: "Tablet",
    price: 749,
    rating: 4.6,
    reviews: 4680,
    retailer: "Tablet World",
    delivery: "2 days",
    match: 86,
    priceTrend: "Stable",
    verdict: "Best big-screen tablet for notes, streaming, and light creation.",
    strengths: ["Large display", "Pencil support", "Thin design"],
    icon: Tablet,
    image: img("photo-1544244015-0df4b3ffc6b0"),
    accent: "from-violet-500/30 to-purple-500/10",
  },
  {
    id: "galaxy-watch-8",
    name: "Galaxy Watch 8",
    category: "Wearable",
    price: 329,
    originalPrice: 379,
    rating: 4.4,
    reviews: 3860,
    retailer: "Wearable Co.",
    delivery: "Today",
    match: 84,
    priceTrend: "Dropping",
    verdict: "Best fitness-first watch for Android users.",
    strengths: ["Health tracking", "Bright display", "Sleep coach"],
    icon: Watch,
    image: img("photo-1579586337278-3befd40fd17a"),
    accent: "from-amber-500/30 to-yellow-500/10",
  },
  {
    id: "homepod-mini-2",
    name: "HomePod mini 2",
    category: "Smart Home",
    price: 99,
    rating: 4.3,
    reviews: 6120,
    retailer: "SmartNest",
    delivery: "Today",
    match: 81,
    priceTrend: "Stable",
    verdict: "Best compact smart speaker for Apple homes.",
    strengths: ["Small footprint", "Rich sound", "Matter hub"],
    icon: Speaker,
    image: img("photo-1608043152269-423dbba4e7e1"),
    accent: "from-blue-500/30 to-indigo-500/10",
  },
];

export const productCategories = [
  "All",
  "Audio",
  "Laptop",
  "Phone",
  "Tablet",
  "Wearable",
  "Smart Home",
] as const;
