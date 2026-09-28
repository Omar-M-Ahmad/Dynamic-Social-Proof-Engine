"use client";

import { useToast } from "@/components/ui/toast";
import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Clipboard hook with a short "copied" confirmation. A rejected write (insecure
 * context, permission denied) is reported as a toast instead of failing silently.
 */
export function useCopy(): { copied: boolean; copy: (text: string) => Promise<void> } {
  const t = useTranslations("toast");
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      } catch {
        toast.error(t("copyFailed"));
      }
    },
    [toast, t]
  );

  return { copied, copy };
}

/** Dark, always-LTR code box with a copy button (embed snippets). */
export function CopyCodeBlock({ code, copyLabel, copiedLabel }: { code: string; copyLabel: string; copiedLabel: string }) {
  const { copied, copy } = useCopy();

  return (
    <div className="relative rounded-lg bg-[#0B1120] p-4">
      <button
        type="button"
        onClick={() => copy(code)}
          className="absolute end-3 top-3 flex rtl:end-auto rtl:start-3 items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? copiedLabel : copyLabel}
      </button>
      {/* Literal code must render LTR even inside the Arabic (RTL) layout. */}
      <pre dir="ltr" className="overflow-x-auto pe-20 text-start font-mono text-[13px] leading-relaxed text-sky-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Single-line monospace value with an inline copy icon (API key, widget id). */
export function CopyField({ value, label }: { value: string; label: string }) {
  const { copied, copy } = useCopy();

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2">
      <span dir="ltr" className="min-w-0 truncate font-mono text-sm text-gray-700">
        {value}
      </span>
      <button
        type="button"
        onClick={() => copy(value)}
        aria-label={label}
        className="shrink-0 text-gray-400 hover:text-gray-600"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
