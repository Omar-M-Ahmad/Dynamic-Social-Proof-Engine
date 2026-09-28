"use client";

import { LoadError } from "@/components/feedback/load-error";

/**
 * Route-level safety net for anything not handled by attempt(): renders our
 * fallback UI + toast, and `reset` re-renders the failed segment.
 */
export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <LoadError onRetry={reset} />;
}
