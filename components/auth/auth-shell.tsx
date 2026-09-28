import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface AuthShellProps {
  title: string;
  subtitle: string;
  /** Form body. */
  children: React.ReactNode;
  /** Small "switch to the other auth page" line rendered under the card. */
  footer: React.ReactNode;
}

/**
 * Shared chrome for the login / register pages: centered card, brand mark
 * linking back to the landing page, and a footer slot. Purely presentational
 * so both pages stay visually identical by construction.
 */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  const tSidebar = useTranslations("sidebar");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50/60 to-white px-4 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
          <Sparkles className="h-[18px] w-[18px] text-white" strokeWidth={2.25} />
        </div>
        <span className="text-[15px] font-semibold text-gray-900">{tSidebar("brand")}</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{title}</h1>
        <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>

      <div className="mt-6 text-sm text-gray-500">{footer}</div>
    </div>
  );
}
