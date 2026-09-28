import type { DemoState } from "./types";

export const DEMO_STORAGE_KEY = "spai-demo-state-v1";

export const PLAN_IMPRESSION_LIMITS: Record<DemoState["plan"], number> = {
  starter: 10000,
  growth: 50000,
};

/** Very small keyword heuristic standing in for the real AI classifier in demo mode. */
export const CATEGORY_KEYWORDS: Record<string, "healthcare" | "ecommerce" | "realEstate"> = {
  clinic: "healthcare",
  health: "healthcare",
  medical: "healthcare",
  hospital: "healthcare",
  dental: "healthcare",
  shop: "ecommerce",
  store: "ecommerce",
  retail: "ecommerce",
  commerce: "ecommerce",
  boutique: "ecommerce",
  realty: "realEstate",
  "real estate": "realEstate",
  properties: "realEstate",
  homes: "realEstate",
};

export function seedDemoState(): DemoState {
  return {
    reviews: [
      {
        id: "seed-1",
        customer: "Sarah Johnson",
        roleCompany: "Clinic Director, Northside Health",
        quote: "Excellent service! The platform is easy to use and our patients trust us more.",
        rating: 5,
        categoryKey: "healthcare",
        sentiment: "positive",
        taggingStatus: "done",
        createdAt: "2025-04-28",
        source: "google",
      },
      {
        id: "seed-2",
        customer: "Michael Chen",
        roleCompany: "CTO, Northwind SaaS",
        quote: "Very professional team and great support.",
        rating: 5,
        categoryKey: "saas",
        sentiment: "positive",
        taggingStatus: "done",
        createdAt: "2025-04-27",
        source: "manual",
      },
      {
        id: "seed-3",
        customer: "Emily Carter",
        roleCompany: "Founder, Carter Boutique",
        quote: "Fast, reliable and exactly what we needed.",
        rating: 5,
        categoryKey: "ecommerce",
        sentiment: "positive",
        taggingStatus: "done",
        createdAt: "2025-04-26",
        source: "google",
      },
      {
        id: "seed-4",
        customer: "David Wilson",
        roleCompany: "Broker, Wilson Realty",
        quote: "Highly recommend! Great results and support.",
        rating: 4,
        categoryKey: "realEstate",
        sentiment: "positive",
        taggingStatus: "done",
        createdAt: "2025-04-25",
        source: "trustpilot",
      },
    ],
    domains: [{ id: "seed-domain-1", domain: "example.com" }],
    rules: [
      {
        id: "seed-rule-1",
        matchType: "utm_param",
        matchKey: "utm_industry",
        matchValue: "medical",
        tags: ["healthcare"],
      },
      {
        id: "seed-rule-2",
        matchType: "url_path",
        matchKey: "",
        matchValue: "/solutions/real-estate",
        tags: ["realEstate"],
      },
    ],
    plan: "growth",
    subscriptionActive: true,
    account: { name: "Omar Ahmad", email: "omar@example.com" },
    invoices: [
      { id: "INV-0006", date: "2025-04-01", amount: "$79.00" },
      { id: "INV-0005", date: "2025-03-01", amount: "$79.00" },
      { id: "INV-0004", date: "2025-02-01", amount: "$29.00" },
    ],
  };
}
