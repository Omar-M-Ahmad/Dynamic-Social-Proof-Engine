'use client';

import { CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CopyCodeBlock, CopyField } from '@/components/ui/copy';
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

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-gray-900">{t('title')}</h2>
      <p className="mt-0.5 text-xs text-gray-400">{t.raw('subtitle')}</p>

      <div className="mt-4">
        <CopyCodeBlock code={EMBED_SNIPPET} copyLabel={t('copy')} copiedLabel={t('copied')} />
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
        <p className="mb-1.5 text-xs font-medium text-gray-500">{t('widgetId')}</p>
        <CopyField value={WIDGET_ID} label={t('copy')} />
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
