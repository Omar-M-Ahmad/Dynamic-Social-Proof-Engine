import { getTranslations } from "next-intl/server";
import { AccountSettings } from "@/components/account/account-settings";
import { LoadError } from "@/components/feedback/load-error";
import { PageHeading } from "@/components/dashboard/page-heading";
import { requireViewer } from "@/lib/auth/guards";

export default async function DemoSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("settingsPage");
  const access = await requireViewer(locale, "demo");
  if (!access.ok) return <LoadError />;

  return (
    <div className="space-y-6">
      <PageHeading title={t("title")} subtitle={t("subtitle")} />
      <AccountSettings name={access.data.name} email={access.data.email} />
    </div>
  );
}
