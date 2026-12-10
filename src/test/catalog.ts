import type { Tier } from "@/lib/catalog";

export const tiers: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Ideal for individuals who want to get started with simple design tasks.",
    features: ["One editor seat", "Up to 3 projects"],
    featured: false,
    prices: { month: "pri_starter_month", year: "pri_starter_year" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "Enhanced design tools for scaling teams who need more flexibility.",
    features: ["Unlimited projects", "Version history"],
    featured: true,
    prices: { month: "pri_pro_month", year: "pri_pro_year" },
  },
  {
    id: "advanced",
    name: "Advanced",
    description: "Powerful tools designed for extensive collaboration and customization.",
    features: ["Everything in Pro", "Single sign-on"],
    featured: false,
    prices: { month: "pri_advanced_month", year: "pri_advanced_year" },
  },
];
