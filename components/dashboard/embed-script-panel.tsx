'use client';

import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useDemoStore } from '@/lib/demo/store';

const WIDGET_ID = 'sp_8f3a7c9e2d';
const EMBED_SNIPPET = `<script
  src="https://cdn.socialproofai.com/widget.js"
  data-widget-id="${WIDGET_ID}"
  async
></script>`;

export function EmbedScriptPanel() {
  const t = useTranslations('dashboard.embedScript');
  const { state } = useDemoStore();
  const firstDomain = state.domains[0];
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  async function copySnippet() {
    await navigator.clipboard.writeText(EMBED_SNIPPET);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 1500);
  }

  async function copyId() {
    await navigator.clipboard.writeText(WIDGET_ID);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1500);
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-gray-900">{t('title')}</h2>
      <p className="mt-0.5 text-xs text-gray-400">{t.raw('subtitle')}</p>

      <div className="relative mt-4 rounded-lg bg-[#0B1120] p-4">
        <button
          type="button"
          onClick={copySnippet}
          className="absolute end-3 top-3 flex rtl:end-auto rtl:start-3 items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
        >
          {copiedSnippet ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copiedSnippet ? t('copied') : t('copy')}
        </button>
        {/* The snippet itself must always render LTR — it's literal code, not prose. */}
        <pre
          dir="ltr"
          className="overflow-x-auto pe-16 text-start font-mono text-[13px] leading-relaxed text-sky-200"
        >
          <code>{EMBED_SNIPPET}</code>
        </pre>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-lg bg-emerald-50 p-3.5">
        <CheckCircle2
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
          strokeWidth={2}
        />
        <div>
          <p className="text-sm font-medium text-emerald-800">
            {t('readyTitle')}
          </p>
          <p className="mt-0.5 text-xs text-emerald-700/80">
            {t('readyDescription')}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium text-gray-500">
          {t('widgetId')}
        </p>
        <div className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
          <span dir="ltr" className="font-mono text-sm text-gray-700">
            {WIDGET_ID}
          </span>
          <button
            type="button"
            onClick={copyId}
            className="text-gray-400 hover:text-gray-600"
          >
            {copiedId ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium text-gray-500">
          {t('allowedDomains')}
        </p>
        <div className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
          {firstDomain ? (
            <span dir="ltr" className="text-start text-sm text-gray-700">
              {firstDomain.domain}
              {state.domains.length > 1 ? ` +${state.domains.length - 1}` : ''}
            </span>
          ) : (
            <span className="text-start text-sm text-gray-400">{t('noDomainsShort')}</span>
          )}
          <Link
            href="/dashboard/widget-settings"
            className="shrink-0 text-xs font-medium text-brand-600 hover:text-brand-600/80"
          >
            {t('manage')}
          </Link>
        </div>
      </div>
    </div>
  );
}
