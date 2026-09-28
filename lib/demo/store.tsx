"use client";

// =============================================================================
// Client-side "demo mode" data layer.
//
// The sample-data dashboard reads and writes through this single Context
// instead of a database, so every button is functional (add a review, add a
// domain, change plan...) while staying honest about what it is: local demo
// data persisted to localStorage and resettable any time.
//
// IDENTITY is the exception: name/email always come from the signed-in
// account (the `account` prop), never from storage, so the demo is shown as
// belonging to whoever is logged in. Storage is namespaced per account.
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

interface DemoProviderProps {
  /** Signed-in identity shown throughout the demo. */
  account: DemoState["account"];
  /** Stable per-user key (tenant id) so accounts on one browser don't share demo data. */
  storageScope: string;
  children: React.ReactNode;
}

export function DemoProvider({ account: accountProp, storageScope, children }: DemoProviderProps) {
  // Re-derive by value: the server re-serializes the prop on every layout render,
  // and a fresh object identity must not retrigger hydration or reset callbacks.
  const account = useMemo(
    () => ({ name: accountProp.name, email: accountProp.email }),
    [accountProp.name, accountProp.email]
  );
  const storageKey = `${DEMO_STORAGE_KEY}:${storageScope}`;
  const [state, setState] = useState<DemoState>(() => ({ ...seedDemoState(), account }));
  const [isHydrated, setIsHydrated] = useState(false);
  const taggingTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Hydrate from localStorage once, on the client only (avoids SSR mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setState({ ...(JSON.parse(raw) as DemoState), account });
    } catch {
      // Corrupt or inaccessible storage — fall back to the seed silently.
    } finally {
      setIsHydrated(true);
    }
  }, [storageKey, account]);

  // Persist on every change, once hydrated (so we never overwrite saved
  // state with the seed before the read above completes).
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Storage full or unavailable (private browsing) — demo still works
      // in-memory for the rest of the session.
    }
  }, [state, isHydrated, storageKey]);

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

  const resetDemoData = useCallback(() => {
    const fresh = { ...seedDemoState(), account };
    setState(fresh);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(fresh));
    } catch {
      // Ignore — in-memory reset already happened.
    }
  }, [account, storageKey]);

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
