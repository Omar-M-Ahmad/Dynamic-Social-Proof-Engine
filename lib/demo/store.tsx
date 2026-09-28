"use client";

// =============================================================================
// Client-side "demo mode" data layer.
//
// There is no real signed-in account in this build, so every dashboard page
// reads and writes through this single Context instead of a database. That
// keeps every button genuinely functional (add a review, add a domain,
// change plan...) while staying honest about what it is: a local, per-browser
// demo, persisted to localStorage and reset any time.
// =============================================================================

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  DemoDisplayRule,
  DemoDomain,
  DemoReview,
  DemoState,
  PlanId,
  ReviewCategoryKey,
} from "./types";
import { CATEGORY_KEYWORDS, DEMO_STORAGE_KEY, seedDemoState } from "./seed";

interface AddReviewInput {
  customer: string;
  roleCompany: string;
  quote: string;
  rating: number;
  source: DemoReview["source"];
}

interface AddRuleInput {
  matchType: DemoDisplayRule["matchType"];
  matchKey: string;
  matchValue: string;
  tags: ReviewCategoryKey[];
}

interface DemoContextValue {
  state: DemoState;
  isHydrated: boolean;
  addReview: (input: AddReviewInput) => void;
  removeReview: (id: string) => void;
  addDomain: (domain: string) => void;
  removeDomain: (id: string) => void;
  addRule: (input: AddRuleInput) => void;
  removeRule: (id: string) => void;
  setPlan: (plan: PlanId) => void;
  cancelSubscription: () => void;
  reactivateSubscription: () => void;
  updateAccount: (name: string, email: string) => void;
  resetDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

/** Classifies a review the way the real AI tagger would, from its role/company text. */
function classifyReview(roleCompany: string): ReviewCategoryKey {
  const haystack = roleCompany.toLowerCase();
  for (const [keyword, category] of Object.entries(CATEGORY_KEYWORDS)) {
    if (haystack.includes(keyword)) return category;
  }
  return "saas";
}

function classifySentiment(rating: number): DemoReview["sentiment"] {
  if (rating >= 4) return "positive";
  if (rating === 3) return "neutral";
  return "negative";
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(seedDemoState);
  const [isHydrated, setIsHydrated] = useState(false);
  const taggingTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Hydrate from localStorage once, on the client only (avoids SSR mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) setState(JSON.parse(raw) as DemoState);
    } catch {
      // Corrupt or inaccessible storage — fall back to the seed silently.
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist on every change, once hydrated (so we never overwrite saved
  // state with the seed before the read above completes).
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable (private browsing) — demo still works
      // in-memory for the rest of the session.
    }
  }, [state, isHydrated]);

  useEffect(() => {
    const timers = taggingTimers.current;
    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  const addReview = useCallback((input: AddReviewInput) => {
    const id = crypto.randomUUID();
    const newReview: DemoReview = {
      id,
      customer: input.customer,
      roleCompany: input.roleCompany,
      quote: input.quote,
      rating: input.rating,
      categoryKey: null,
      sentiment: null,
      taggingStatus: "pending",
      createdAt: new Date().toISOString().slice(0, 10),
      source: input.source,
    };

    setState((prev) => ({ ...prev, reviews: [newReview, ...prev.reviews] }));

    // Simulate the async AI tagging pass (real system: a background job).
    const timer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        reviews: prev.reviews.map((review) =>
          review.id === id
            ? {
                ...review,
                categoryKey: classifyReview(input.roleCompany),
                sentiment: classifySentiment(input.rating),
                taggingStatus: "done",
              }
            : review
        ),
      }));
    }, 1800);
    taggingTimers.current.push(timer);
  }, []);

  const removeReview = useCallback((id: string) => {
    setState((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r.id !== id) }));
  }, []);

  const addDomain = useCallback((domain: string) => {
    setState((prev) => ({
      ...prev,
      domains: [...prev.domains, { id: crypto.randomUUID(), domain }],
    }));
  }, []);

  const removeDomain = useCallback((id: string) => {
    setState((prev) => ({ ...prev, domains: prev.domains.filter((d) => d.id !== id) }));
  }, []);

  const addRule = useCallback((input: AddRuleInput) => {
    setState((prev) => ({
      ...prev,
      rules: [...prev.rules, { id: crypto.randomUUID(), ...input }],
    }));
  }, []);

  const removeRule = useCallback((id: string) => {
    setState((prev) => ({ ...prev, rules: prev.rules.filter((r) => r.id !== id) }));
  }, []);

  const setPlan = useCallback((plan: PlanId) => {
    setState((prev) => ({ ...prev, plan, subscriptionActive: true }));
  }, []);

  const cancelSubscription = useCallback(() => {
    setState((prev) => ({ ...prev, subscriptionActive: false }));
  }, []);

  const reactivateSubscription = useCallback(() => {
    setState((prev) => ({ ...prev, subscriptionActive: true }));
  }, []);

  const updateAccount = useCallback((name: string, email: string) => {
    setState((prev) => ({ ...prev, account: { name, email } }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = seedDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore — in-memory reset already happened.
    }
  }, []);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      isHydrated,
      addReview,
      removeReview,
      addDomain,
      removeDomain,
      addRule,
      removeRule,
      setPlan,
      cancelSubscription,
      reactivateSubscription,
      updateAccount,
      resetDemoData,
    }),
    [
      state,
      isHydrated,
      addReview,
      removeReview,
      addDomain,
      removeDomain,
      addRule,
      removeRule,
      setPlan,
      cancelSubscription,
      reactivateSubscription,
      updateAccount,
      resetDemoData,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoStore(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used within <DemoProvider>");
  }
  return ctx;
}
