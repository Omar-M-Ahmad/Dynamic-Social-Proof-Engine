"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/**
 * Friendly fallback for a failed server-side load (database down, network...).
 * Raises the error toast on mount and offers a retry, so the customer sees our
 * own UI instead of a framework error page.
 */
export function LoadError({ onRetry }: { onRetry?: () => void }) {
  const t = useTranslations("errors");
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    toast.error(t("loadFailed"));
  }, [toast, t]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
        <TriangleAlert className="h-6 w-6 text-rose-500" />
      </div>
      <h1 className="text-lg font-semibold text-gray-900">{t("title")}</h1>
      <p className="mt-1.5 max-w-sm text-sm text-gray-500">{t("description")}</p>
      <Button onClick={onRetry ?? (() => router.refresh())} className="mt-6 inline-flex items-center gap-2">
        <RefreshCw className="h-4 w-4" />
        {t("retry")}
      </Button>
    </div>
  );
}
