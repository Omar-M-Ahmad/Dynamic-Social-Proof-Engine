import { useTranslations } from "next-intl";
import { LegalPageLayout } from "@/components/legal/legal-page-layout";

interface LegalSection {
  heading: string;
  body: string;
}

export default function PrivacyPage() {
  const t = useTranslations("legalPages.privacy");
  const sections = t.raw("sections") as LegalSection[];

  return <LegalPageLayout title={t("title")} intro={t("intro")} sections={sections} />;
}
