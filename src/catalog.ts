import type { Tier } from "@/lib/catalog";

// The plans you sell. Create a product for each tier in Paddle with a monthly and a yearly recurring price,
// then paste the price IDs below. See docs/pricing-and-checkout.md, which also has a prompt for the Paddle MCP server.
export const tiers: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Ideal for individuals who want to get started with simple design tasks.",
    features: ["One editor seat", "Up to 3 projects", "Export to PNG and SVG", "Community support"],
    featured: false,
    prices: { month: "pri_REPLACE_ME", year: "pri_REPLACE_ME" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "Enhanced design tools for scaling teams who need more flexibility.",
    features: ["Up to 10 editor seats", "Unlimited projects", "Shared team libraries", "Version history", "Email support"],
    featured: true,
    prices: { month: "pri_REPLACE_ME", year: "pri_REPLACE_ME" },
  },
  {
    id: "advanced",
    name: "Advanced",
    description: "Powerful tools designed for extensive collaboration and customization.",
    features: [
      "Unlimited editor seats",
      "Everything in Pro",
      "Custom roles and permissions",
      "Single sign-on",
      "Priority support",
    ],
    featured: false,
    prices: { month: "pri_REPLACE_ME", year: "pri_REPLACE_ME" },
  },
];
