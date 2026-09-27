'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
// import { Globe2 } from "lucide-react";

/**
 * A polished segmented-control style language toggle.
 * Deliberately avoids transform/translate-based sliding indicators: those
 * are physical (LTR-only) by default and need extra logic to mirror
 * correctly in RTL. Color-swap on the active segment achieves the same
 * "pill toggle" feel without any direction-specific math.
 */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(nextLocale: string) {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white p-1 shadow-sm ${className}`}
    >
      {/* <Globe2 className="ms-2 h-4 w-4 shrink-0 text-gray-400" aria-hidden /> */}
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchTo(code)}
          aria-current={locale === code}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
            locale === code
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
          }`}
        >
          {code === 'en' ? t('english') : t('arabic')}
        </button>
      ))}
    </div>
  );
}
