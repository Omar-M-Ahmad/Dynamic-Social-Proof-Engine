import { CheckCircle2, Clock3 } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageHeading } from "@/components/dashboard/page-heading";
import { LoadError } from "@/components/feedback/load-error";
import { CopyCodeBlock, CopyField } from "@/components/ui/copy";
import { DomainsManager } from "@/components/workspace/domains-manager";
import { getAppUrl } from "@/lib/app-url";
import { MAX_ALLOWED_DOMAINS } from "@/lib/domains";
import { loadTenant } from "@/lib/workspace/data";

const CARD = "rounded-xl border border-gray-100 bg-white p-4 sm:p-5";

export default async function ConnectSitePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("workspace.connect");
  const tEmbed = await getTranslations("dashboard.embedScript");
  const format = await getFormatter();

  const result = await loadTenant(locale);
  if (!result.ok) return <LoadError />;
  const tenant = result.data;

  const appUrl = await getAppUrl();
  // The widget derives its API origin from its own <script src>, so the snippet
  // is the only thing a customer ever has to paste.
  const snippet = `<script\n  src="${appUrl}/widget-src/widget.js"\n  data-api-key="${tenant.apiKey}"\n  async\n></script>`;

  const isLive = tenant.monthlyImpressionCount > 0;

  return (
    <div className="space-y-6">
      <PageHeading title={t("title")} subtitle={t("subtitle")} />

      <section className={CARD}>
        <h2 className="text-[15px] font-semibold text-gray-900">{t("step1Title")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("step1Description")}</p>
        <DomainsManager domains={tenant.allowedDomains} maxDomains={MAX_ALLOWED_DOMAINS} />
      </section>

      <section className={CARD}>
        <h2 className="text-[15px] font-semibold text-gray-900">{t("step2Title")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("step2Description")}</p>
        <CopyCodeBlock code={snippet} copyLabel={tEmbed("copy")} copiedLabel={tEmbed("copied")} />

        <p className="mb-1.5 mt-5 text-xs font-medium text-gray-500">{t("apiKeyLabel")}</p>
        <CopyField value={tenant.apiKey} label={tEmbed("copy")} />
        <p className="mt-2 text-xs text-gray-400">{t("apiKeyHint")}</p>
      </section>

      <section className={CARD}>
        <h2 className="text-[15px] font-semibold text-gray-900">{t("step3Title")}</h2>
        <div
          className={`mt-4 flex items-start gap-3 rounded-lg p-3.5 ${isLive ? "bg-emerald-50" : "bg-amber-50"}`}
        >
          {isLive ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <div>
            <p className={`text-sm font-medium ${isLive ? "text-emerald-800" : "text-amber-800"}`}>
              {isLive ? t("liveTitle") : t("waitingTitle")}
            </p>
            <p className={`mt-0.5 text-xs ${isLive ? "text-emerald-700/80" : "text-amber-700/80"}`}>
              {isLive
                ? t("liveDescription", { count: format.number(tenant.monthlyImpressionCount) })
                : t("waitingDescription")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
